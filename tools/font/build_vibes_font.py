"""Builds the "Vibes Cord" typeface.

Takes the pen path (centre line) of every Dancing Script letter, makes it wavy,
and re-inks it at one constant round width, like a piece of gift cord.

  python tools/font/build_vibes_font.py      (needs: fonttools brotli numpy pillow)

Outputs
  src/styles/fonts/VibesCord.woff2           the webfont, for normal text
  src/components/ui/cord/glyphs.json         centre lines, for the draw-in SVG
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(HERE, "DancingScript-latin.woff2")
OUT_FONT = os.path.join(ROOT, "src/styles/fonts/VibesCord.woff2")
OUT_JSON = os.path.join(ROOT, "src/components/ui/cord/glyphs.json")

S = 0.32            # raster pixels per font unit
PAD = 90            # units of margin around a glyph
RADIUS = 25         # half cord width, units
WAVE_AMP = 17       # sideways sway of the pen
WAVE_LEN = 760      # one sway per this many units of height
WIDEN = 1.16        # open the letters up, so loops breathe
CHARS = [chr(c) for c in range(33, 127)] + list("\u2018\u2019\u201c\u201d\u2013\u2014\u2022")


def raster(font, gs, name):
    """Even simpler than a real rasteriser: nonzero fill via signed polygon sums."""
    pen = DecomposingRecordingPen(gs)
    gs[name].draw(pen)
    contours, cur = [], []
    for op, a in pen.value:
        if op == "moveTo":
            cur = [a[0]]
        elif op == "lineTo":
            cur.append(a[0])
        elif op == "qCurveTo":
            pts = list(a)
            if pts[-1] is None:
                pts = pts[:-1]
                st = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2)
                cur = [st]
                pts.append(st)
            p0 = cur[-1]
            for i in range(len(pts) - 1):
                c = pts[i]
                e = pts[i + 1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                for t in np.linspace(0, 1, 9)[1:]:
                    cur.append(((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t * t * e[0],
                                (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t * t * e[1]))
                p0 = e
        elif op in ("closePath", "endPath") and len(cur) > 2:
            contours.append(np.array(cur))
    if not contours:
        return None
    allp = np.vstack(contours)
    x0, y0 = allp.min(0) - PAD
    x1, y1 = allp.max(0) + PAD
    w, h = int((x1 - x0) * S) + 1, int((y1 - y0) * S) + 1
    acc = np.zeros((h, w), int)
    for c in contours:
        im = Image.new("1", (w, h))
        px = [((x - x0) * S, (y1 - y) * S) for x, y in c]
        ImageDraw.Draw(im).polygon(px, fill=1)
        area = np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1])
        acc += np.array(im, int) * (1 if area > 0 else -1)
    return acc != 0, x0, y1


def thin(im):
    """Zhang-Suen thinning."""
    a = im.astype(np.uint8)
    while True:
        changed = False
        for step in (0, 1):
            P = [np.roll(a, s, (0, 1)) for s in
                 [(1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1)]]
            B = sum(p.astype(int) for p in P)
            A = sum(((P[i] == 0) & (P[(i + 1) % 8] == 1)).astype(int) for i in range(8))
            p2, p4, p6, p8 = P[0], P[2], P[4], P[6]
            c = (p2 * p4 * p6 == 0) & (p4 * p6 * p8 == 0) if step == 0 else (p2 * p4 * p8 == 0) & (p2 * p6 * p8 == 0)
            d = (a == 1) & (B >= 2) & (B <= 6) & (A == 1) & c
            if d.any():
                a[d] = 0
                changed = True
        if not changed:
            return a


def components(im):
    todo = set(zip(*np.nonzero(im)))
    out = []
    while todo:
        st = [todo.pop()]
        comp = set(st)
        while st:
            y, x = st.pop()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = (y + dy, x + dx)
                    if q in todo:
                        todo.remove(q); comp.add(q); st.append(q)
        out.append(comp)
    return out


def branches(comp):
    """Skeleton pixels -> list of (points, endNodeA, endNodeB) + node positions."""
    def nb(p):
        y, x = p
        orth = [q for q in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)) if q in comp]
        diag = []
        for q in ((y-1, x-1), (y-1, x+1), (y+1, x-1), (y+1, x+1)):
            if q in comp and (q[0], x) not in comp and (y, q[1]) not in comp:
                diag.append(q)
        return orth + diag
    N = {p: nb(p) for p in comp}
    junc = {p for p in comp if len(N[p]) >= 3}
    node_of, nodes = {}, []
    for p in list(junc):
        if p in node_of:
            continue
        st, grp = [p], [p]
        node_of[p] = len(nodes)
        while st:
            for q in N[st.pop()]:
                if q in junc and q not in node_of:
                    node_of[q] = len(nodes); st.append(q); grp.append(q)
        nodes.append(np.mean(grp, 0))
    for p in comp:
        if len(N[p]) <= 1:
            node_of[p] = len(nodes); nodes.append(np.array(p, float))
    seen, out = set(), []
    for p in list(node_of):
        for q in N[p]:
            if node_of.get(q) == node_of[p] or (p, q) in seen:
                continue
            path = [p, q]
            while path[-1] not in node_of:
                nxt = [r for r in N[path[-1]] if r != path[-2]]
                if not nxt:
                    break
                path.append(nxt[0])
            seen.add((path[0], path[1])); seen.add((path[-1], path[-2]))
            if path[-1] not in node_of:
                continue
            a, b = node_of[path[0]], node_of[path[-1]]
            pts = np.vstack([nodes[a]] + [np.array(r, float) for r in path[1:-1]] + [nodes[b]])
            out.append([pts, a, b])
    if not out and len(comp) > 8:                       # a clean ring
        start = min(comp); path = [start, N[start][0]]
        while path[-1] != start:
            nxt = [r for r in N[path[-1]] if r != path[-2]]
            path.append(nxt[0])
        out.append([np.array(path, float), -1, -1])
    return out


def plen(p):
    return float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0.0


def prune(br, minlen):
    """Drop whisker spurs, re-joining what they had split."""
    while True:
        deg = {}
        for _, a, b in br:
            deg[a] = deg.get(a, 0) + 1; deg[b] = deg.get(b, 0) + 1
        spurs = [i for i, (p, a, b) in enumerate(br)
                 if a != b and plen(p) < minlen and ((deg[a] == 1) != (deg[b] == 1))]
        if not spurs:
            return br
        br.pop(min(spurs, key=lambda i: plen(br[i][0])))
        deg = {}
        for _, a, b in br:
            deg[a] = deg.get(a, 0) + 1; deg[b] = deg.get(b, 0) + 1
        for n, d in deg.items():
            if d != 2:
                continue
            ix = [i for i, (_, a, b) in enumerate(br) if n in (a, b)]
            if len(ix) != 2:
                continue
            i, j = ix
            p, a, b = br[i]; q, c, e = br[j]
            if b != n: p, a, b = p[::-1], b, a
            if c != n: q, c, e = q[::-1], e, c
            br[i] = [np.vstack([p, q[1:]]), a, e]; br.pop(j)
            break


def link(br, reach):
    """Join branches through junctions along the straightest line, like a pen would."""
    def direction(p, at_end):
        q = p[::-1] if at_end else p
        k = min(len(q) - 1, reach)
        v = q[k] - q[min(2, k - 1) if k > 1 else 0]
        return v / (np.hypot(*v) + 1e-9)
    ends = {}
    for i, (p, a, b) in enumerate(br):
        ends.setdefault(a, []).append((i, 0)); ends.setdefault(b, []).append((i, 1))
    mate = {}
    for n, es in ends.items():
        if n < 0 or len(es) < 2:
            continue
        cand = sorted((float(np.dot(direction(br[i][0], s), direction(br[j][0], t))), (i, s), (j, t))
                      for x, (i, s) in enumerate(es) for (j, t) in es[x + 1:])
        for dot, u, v in cand:
            if dot < -0.45 and u not in mate and v not in mate:
                mate[u] = v; mate[v] = u
    used, out = set(), []
    def walk(i, s):
        pts = []
        while i not in used:
            used.add(i)
            p = br[i][0] if s == 0 else br[i][0][::-1]
            pts.append(p if not pts else p[1:])
            nx = mate.get((i, 1 - s))
            if nx is None:
                break
            i, s = nx
        return np.vstack(pts)
    for i in range(len(br)):
        for s in (0, 1):
            if i not in used and (i, s) not in mate:
                out.append(walk(i, s))
    for i in range(len(br)):
        if i not in used:
            out.append(walk(i, 0))
    return out


def resample(p, step):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    keep = np.r_[True, np.diff(d) > 1e-9]
    p, d = p[keep], d[keep]
    n = max(2, int(round(d[-1] / step)) + 1)
    t = np.linspace(0, d[-1], n)
    return np.c_[np.interp(t, d, p[:, 0]), np.interp(t, d, p[:, 1])]


def smooth(p, sigma, closed):
    r = int(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    if closed:
        q = p[:-1]
        ext = np.vstack([q[(np.arange(-r, len(q) + r)) % len(q)]])
        s = np.c_[np.convolve(ext[:, 0], k, "valid"), np.convolve(ext[:, 1], k, "valid")]
        return np.vstack([s, s[:1]])
    r = min(r, len(p) - 1)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    ext = np.vstack([2 * p[0] - p[r:0:-1], p, 2 * p[-1] - p[-2:-r - 2:-1]])   # reflect: ends stay put
    return np.c_[np.convolve(ext[:, 0], k, "valid"), np.convolve(ext[:, 1], k, "valid")]


def strokes(font, gs, name):
    r = raster(font, gs, name)
    if r is None:
        return []
    im, x0, y1 = r
    res = []
    for blob in components(im):
        m = np.zeros_like(im); m[tuple(np.array(list(blob)).T)] = True
        ys, xs = np.nonzero(m)
        size = max(np.ptp(ys), np.ptp(xs)) / S
        cen = np.array([[xs.mean() / S + x0, y1 - ys.mean() / S]])
        if size < 85:                                                     # a dot
            res.append(np.vstack([cen, cen + [[14, 6]]])); continue
        sk = thin(m)
        width = m.sum() / max(1, sk.sum())
        for comp in components(sk):
            br = prune(branches(comp), width * 0.95)
            for p in link(br, int(width * 1.6)):
                q = np.c_[p[:, 1] / S + x0, y1 - p[:, 0] / S]
                closed = np.hypot(*(q[0] - q[-1])) < 6 and plen(q) > 100
                if plen(q) < 12:
                    continue
                q = smooth(resample(q, 5), 7, closed)
                res.append(q if closed else q)
    out = []
    for q in res:
        q = q.copy()
        q[:, 0] *= WIDEN
        q[:, 0] += WAVE_AMP * np.sin(2 * math.pi * q[:, 1] / WAVE_LEN)    # same height => same sway, so joins still meet
        if q[0, 0] > q[-1, 0] and plen(q) > 30:
            q = q[::-1]
        out.append(q)
    return sorted(out, key=lambda q: (plen(q) < 60, q[:, 0].min()))


def bezier(p):
    """Catmull-Rom through coarse points -> compact SVG path (y down)."""
    if len(p) <= 3:
        return "M%d %dl16 -6" % (round(p[0, 0]), -round(p[0, 1]))
    c = resample(p, 46); c = c * [1, -1]
    d = "M%d %d" % tuple(np.round(c[0]))
    e = np.vstack([c[:1], c, c[-1:]])
    if np.hypot(*(c[0] - c[-1])) < 8:
        e[0], e[-1] = c[-2], c[1]
    for i in range(1, len(e) - 2):
        a, b = e[i] + (e[i + 1] - e[i - 1]) / 6, e[i + 1] - (e[i + 2] - e[i]) / 6
        d += "C%d %d %d %d %d %d" % (*np.round(a), *np.round(b), *np.round(e[i + 1]))
    return d


def ink(paths, radius):
    """Constant-width outline: contour of the distance field around the centre lines."""
    g = 5.0
    seg = []
    for p in paths:
        q = resample(p, 8) if len(p) > 3 else p
        seg += [(q[i], q[i + 1]) for i in range(len(q) - 1)]
    P = np.array(seg)
    lo = P.reshape(-1, 2).min(0) - radius - 3 * g
    hi = P.reshape(-1, 2).max(0) + radius + 3 * g
    X, Y = np.arange(lo[0], hi[0], g), np.arange(lo[1], hi[1], g)
    D = np.full((len(Y), len(X)), 1e9)
    for a, b in P:
        i0, i1 = np.searchsorted(X, [min(a[0], b[0]) - 45, max(a[0], b[0]) + 45])
        j0, j1 = np.searchsorted(Y, [min(a[1], b[1]) - 45, max(a[1], b[1]) + 45])
        gx, gy = np.meshgrid(X[i0:i1], Y[j0:j1])
        v = b - a; L = v @ v + 1e-9
        t = np.clip(((gx - a[0]) * v[0] + (gy - a[1]) * v[1]) / L, 0, 1)
        D[j0:j1, i0:i1] = np.minimum(D[j0:j1, i0:i1], np.hypot(gx - a[0] - t * v[0], gy - a[1] - t * v[1]))
    F = radius - D                                                       # > 0 is ink
    H, W = F.shape
    def cross(k):
        o, j, i = k
        if o == "h":
            t = F[j, i] / (F[j, i] - F[j, i + 1]); return (X[i] + t * g, Y[j])
        t = F[j, i] / (F[j, i] - F[j + 1, i]); return (X[i], Y[j] + t * g)
    nxt = {}
    ins = F > 0
    mixed = np.argwhere((ins[:-1, :-1].astype(int) + ins[1:, :-1] + ins[:-1, 1:] + ins[1:, 1:]) % 4)
    for j, i in mixed:
        cor = [ins[j, i], ins[j, i + 1], ins[j + 1, i + 1], ins[j + 1, i]]          # ccw
        edge = [("h", j, i), ("v", j, i + 1), ("h", j + 1, i), ("v", j, i)]
        outs = [edge[k] for k in range(4) if cor[k] and not cor[(k + 1) % 4]]
        inn = [edge[k] for k in range(4) if not cor[k] and cor[(k + 1) % 4]]
        if len(outs) == 1:
            nxt[outs[0]] = inn[0]
        else:
            k0 = [k for k in range(4) if cor[k] and not cor[(k + 1) % 4]]
            for k in k0:
                nxt[edge[k]] = edge[(k + 1) % 4]
    loops = []
    while nxt:
        s, e = nxt.popitem(); loop = [s]
        while e != s:
            loop.append(e); e = nxt.pop(e)
        c = np.array([cross(k) for k in loop])
        area = 0.5 * np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1])
        if abs(area) > 60:
            loops.append(resample(np.vstack([c, c[:1]]), 11)[:-1])
    return loops


def kerning(font, names):
    out = {}
    if "GPOS" not in font:
        return out
    gpos = font["GPOS"].table
    idx = {i for f in gpos.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}
    for li in sorted(idx):
        hit = set()
        for st in gpos.LookupList.Lookup[li].SubTable:
            st = getattr(st, "ExtSubTable", st)
            if st.LookupType != 2:
                continue
            for n1 in st.Coverage.glyphs:
                if n1 not in names:
                    continue
                if st.Format == 1:
                    for r in st.PairSet[st.Coverage.glyphs.index(n1)].PairValueRecord:
                        k = (n1, r.SecondGlyph)
                        if k[1] in names and k not in hit:
                            hit.add(k); out[k] = getattr(r.Value1, "XAdvance", 0) or 0
                else:
                    rec = st.Class1Record[st.ClassDef1.classDefs.get(n1, 0)].Class2Record
                    for n2 in names:
                        k = (n1, n2)
                        if k not in hit:
                            hit.add(k)
                            out[k] = getattr(rec[st.ClassDef2.classDefs.get(n2, 0)].Value1, "XAdvance", 0) or 0
    return {k: v for k, v in out.items() if abs(v) >= 4}


def main():
    font = instancer.instantiateVariableFont(TTFont(SRC), {"wght": 400})
    opt = subset.Options(); opt.layout_features = ["kern"]; opt.name_IDs = ["*"]; opt.notdef_outline = True
    sb = subset.Subsetter(opt); sb.populate(unicodes=[32, 160] + [ord(c) for c in CHARS]); sb.subset(font)
    cmap, gs = font.getBestCmap(), font.getGlyphSet()
    data, new = {}, {}
    for ch in CHARS:
        n = cmap.get(ord(ch))
        if not n:
            print("no source glyph for", repr(ch)); continue
        st = strokes(font, gs, n)
        data[ch] = {"w": round(font["hmtx"][n][0] * WIDEN), "d": [bezier(p) for p in st]}
        pen = TTGlyphPen(None)
        for loop in ink(st, RADIUS):
            pts = [(round(x), round(y)) for x, y in loop[::-1]]
            pen.qCurveTo(*pts, None); pen.closePath()                    # all off-curve: smooth B-spline
        new[n] = pen.glyph()
    for n, g in new.items():
        g.recalcBounds(font["glyf"]); font["glyf"][n] = g
        font["hmtx"][n] = (round(font["hmtx"][n][0] * WIDEN), g.xMin if g.numberOfContours else 0)
    font["hmtx"]["space"] = (260, 0)
    back = {n: ch for ch in data for n in [cmap[ord(ch)]]}
    kern = {back[a] + back[b]: v for (a, b), v in kerning(font, set(back)).items() if back[a].isalpha() and back[b].isalpha()}

    for tag in ("STAT", "fpgm", "prep", "cvt ", "gasp", "DSIG"):
        if tag in font: del font[tag]
    nm = font["name"]; nm.names = [r for r in nm.names if r.nameID == 0]
    for i, s in {1: "Vibes Cord", 2: "Regular", 3: "VibesCord-1.0", 4: "Vibes Cord", 5: "Version 1.0", 6: "VibesCord-Regular",
                 10: "A cord-like monoline script derived from an OFL script typeface.",
                 13: "Licensed under the SIL Open Font License, Version 1.1.", 14: "https://openfontlicense.org"}.items():
        nm.setName(s, i, 3, 1, 0x409)
    font.flavor = "woff2"; font.save(OUT_FONT)
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    json.dump({"glyphs": data, "kern": kern}, open(OUT_JSON, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("font", os.path.getsize(OUT_FONT), "json", os.path.getsize(OUT_JSON), "kern pairs", len(kern))


main()

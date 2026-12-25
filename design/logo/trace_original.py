"""Traces original.jpeg into smooth, transparent SVGs: the full logo and the bag alone.
Run from this folder: python trace_original.py"""
import warnings
import numpy as np
from PIL import Image, ImageFilter

warnings.simplefilter("ignore")
COLOR = "#FC0E7E"  # sampled from the artwork
im = Image.open("original.jpeg").convert("RGB").filter(ImageFilter.GaussianBlur(0.8))
ink = np.clip((255 - np.asarray(im)[:, :, 1].astype(float)) / 241, 0, 1)
ink = np.pad(ink, 1)

def contours(f, level=0.5):
    """Marching squares with sub-pixel edge positions, joined into closed loops."""
    a = f > level
    code = a[:-1, :-1] * 1 + a[:-1, 1:] * 2 + a[1:, 1:] * 4 + a[1:, :-1] * 8
    links = {}
    def pos(e):
        kind, y, x = e
        p, q = (f[y, x], f[y, x + 1]) if kind == "h" else (f[y, x], f[y + 1, x])
        t = (level - p) / (q - p)
        return (x + t, y) if kind == "h" else (x, y + t)
    table = {1: "LT", 2: "TR", 3: "LR", 4: "RB", 6: "TB", 7: "LB", 8: "BL", 9: "BT", 11: "BR", 12: "RL", 13: "RT", 14: "TL", 5: "LTRB", 10: "TRBL"}
    for y, x in zip(*np.nonzero((code > 0) & (code < 15))):
        side = {"T": ("h", y, x), "B": ("h", y + 1, x), "L": ("v", y, x), "R": ("v", y, x + 1)}
        s = table[int(code[y, x])]
        for i in range(0, len(s), 2):
            links[side[s[i]]] = side[s[i + 1]]
    loops = []
    while links:
        start = next(iter(links)); e = start; pts = []
        while e in links:
            pts.append(pos(e)); e = links.pop(e)
        loops.append(np.array(pts) - 0.5)  # undo the padding, use pixel centres
    return loops

def area(p):
    x, y = p[:, 0], p[:, 1]
    return 0.5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)

def resample(p, step=1.0):
    q = np.vstack([p, p[:1]]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    t = np.linspace(0, d[-1], max(12, int(d[-1] / step)), endpoint=False)
    return np.c_[np.interp(t, d, q[:, 0]), np.interp(t, d, q[:, 1])]

def corners(p, reach=6, limit=46):
    v1, v2 = p - np.roll(p, reach, 0), np.roll(p, -reach, 0) - p
    ang = np.degrees(np.abs(np.arctan2(v1[:, 0] * v2[:, 1] - v1[:, 1] * v2[:, 0], (v1 * v2).sum(1))))
    n = len(p); found = []
    for i in np.argsort(-ang):
        if ang[i] < limit: break
        if all(min(abs(i - j), n - abs(i - j)) > reach for j in found): found.append(int(i))
    return sorted(found)

unit = lambda v: v / (np.hypot(*v) or 1)
bez = lambda c, t: ((1 - t) ** 3)[:, None] * c[0] + (3 * t * (1 - t) ** 2)[:, None] * c[1] + (3 * t * t * (1 - t))[:, None] * c[2] + (t ** 3)[:, None] * c[3]

def fit(p, t1, t2, tol):
    """Schneider's least-squares curve fitting."""
    if len(p) <= 3:
        d = np.hypot(*(p[-1] - p[0])) / 3
        return [(p[0], p[0] + t1 * d, p[-1] + t2 * d, p[-1])]
    u = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; u /= u[-1]
    for _ in range(12):
        b0, b1, b2, b3 = (1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3
        A1, A2 = b1[:, None] * t1, b2[:, None] * t2
        r = p - (b0 + b1)[:, None] * p[0] - (b2 + b3)[:, None] * p[-1]
        c = np.array([[np.sum(A1 * A1), np.sum(A1 * A2)], [np.sum(A1 * A2), np.sum(A2 * A2)]])
        y = np.array([np.sum(A1 * r), np.sum(A2 * r)])
        L = np.hypot(*(p[-1] - p[0]))
        al = np.linalg.solve(c, y) if abs(np.linalg.det(c)) > 1e-9 else np.array([L / 3, L / 3])
        if min(al) < 1e-3 * L: al = np.array([L / 3, L / 3])
        cv = (p[0], p[0] + t1 * al[0], p[-1] + t2 * al[1], p[-1])
        q = bez(cv, u); err = np.hypot(*(q - p).T); k = int(err.argmax())
        if err[k] < tol: return [cv]
        d1 = 3 * ((1 - u) ** 2)[:, None] * (cv[1] - cv[0]) + 6 * (u * (1 - u))[:, None] * (cv[2] - cv[1]) + 3 * (u * u)[:, None] * (cv[3] - cv[2])
        d2 = 6 * (1 - u)[:, None] * (cv[2] - 2 * cv[1] + cv[0]) + 6 * u[:, None] * (cv[3] - 2 * cv[2] + cv[1])
        den = (d1 * d1).sum(1) + ((q - p) * d2).sum(1)
        u = np.clip(u - np.where(np.abs(den) > 1e-9, ((q - p) * d1).sum(1) / np.where(den == 0, 1, den), 0), 0, 1)
        if np.any(np.diff(u) < 0): u = np.sort(u)
    k = min(max(k, 2), len(p) - 3); w = min(6, k, len(p) - 1 - k)
    m = unit(p[k - w] - p[k + w])
    return fit(p[:k + 1], t1, m, tol) + fit(p[k:], -m, t2, tol)

def smooth(p, passes=5):
    p = p.copy()
    for _ in range(passes): p[1:-1] = p[1:-1] * 0.5 + (p[:-2] + p[2:]) * 0.25
    return p

def straight_runs(p, sharp, shortest=14):
    """Longest stretches with no real bend, as (start, length); indexes wrap round."""
    n = len(p); q = np.vstack([p, p, p]); free = np.ones(n, bool); runs = []
    def ok(i, L):
        z = q[i:i + L + 1]; m = z.mean(0); ax = np.linalg.svd(z - m, full_matrices=False)[2][0]
        t = (z - m) @ ax; r = (z - m) @ np.array([-ax[1], ax[0]])
        return np.abs(r).max() < 0.75 and abs(np.polyfit(t, r, 2)[0]) * (L / 2) ** 2 / L < (0.004 if L >= 44 else 0.008)
    best = []
    for i in range(0, n, 2):
        L = shortest
        if not ok(i, L): continue
        while L + 4 < n and ok(i, L + 4): L += 4
        best.append((L, i))
    near = lambda i: any(min(abs(i % n - c), n - abs(i % n - c)) <= 9 for c in sharp)
    for L, i in sorted(best, reverse=True):
        idx = np.arange(i, i + L + 1) % n
        good = free[idx]
        if not good.all():  # keep the part no longer line has taken
            k = np.flatnonzero(good)
            if len(k) < shortest or k[-1] - k[0] + 1 != len(k): continue
            i, L = i + int(k[0]), len(k) - 1; idx = np.arange(i, i + L + 1) % n
        # a short straight piece only counts between two real corners; elsewhere it is part of a curve
        if L < 44 and not (near(i) and near(i + L)) and not (L >= 20 and (near(i) or near(i + L))): continue
        free[idx] = False; runs.append((i % n, L))
    return sorted(runs)

def path(loop, tol=0.8):
    p = resample(loop); n = len(p); q = np.vstack([p, p, p])
    sharp = corners(p)
    ends = []  # the clean line for each straight run: start, end, direction, and where it stops
    for i, L in straight_runs(p, sharp):
        trim = 2 if L > 24 else 1
        z = q[i + trim:i + L + 1 - trim]; m = z.mean(0); ax = np.linalg.svd(z - m, full_matrices=False)[2][0]
        if (z[-1] - z[0]) @ ax < 0: ax = -ax
        ends.append((m + ax * ((z[0] - m) @ ax), m + ax * ((z[-1] - m) @ ax), ax, i + trim, i + L - trim))
    f = lambda v: "%.1f %.1f" % tuple(v)
    curve = lambda cs: "".join("C" + " ".join(f(v) for v in c[1:]) for c in cs)

    def bend(a, b, start, t1, end, t2):
        """Curve through points a..b of q, split at any sharp corner well inside it."""
        cuts = [c + k * n for k in range(3) for c in sharp if a + 9 < c + k * n < b - 9]
        out, pts = [], [a, *sorted(cuts), b]
        for j in range(len(pts) - 1):
            raw = q[pts[j]:pts[j + 1] + 1]; seg = smooth(raw, 24 if len(raw) > 50 else 8 if len(raw) > 26 else 3)
            if j == 0: seg[0] = start
            if j == len(pts) - 2: seg[-1] = end
            w = min(8, len(seg) - 1)
            out += fit(seg, t1 if j == 0 else unit(seg[w] - seg[0]), t2 if j == len(pts) - 2 else unit(seg[-1 - w] - seg[-1]), tol)
        return curve(out)

    if not ends:
        c = sharp[0] if sharp else 0
        t1 = unit(q[c + n + 8] - q[c + n]) if sharp else unit(q[c + n + 8] - q[c + n - 8])
        t2 = unit(q[c + n - 8] - q[c + n]) if sharp else -t1
        return "M" + f(p[c]) + bend(c, c + n, p[c], t1, p[c], t2) + "Z"
    out = "M" + f(ends[0][0])
    for k, (a, b, ax, _, stop) in enumerate(ends):
        a2, _, ax2, go, _ = ends[(k + 1) % len(ends)]
        while go <= stop: go += n
        # Where two lines meet in a crisp corner, let them meet exactly.
        cross = ax[0] * ax2[1] - ax[1] * ax2[0]
        if go - stop < 26 and abs(cross) > 0.3:
            t = ((a2 - b)[0] * ax2[1] - (a2 - b)[1] * ax2[0]) / cross; x = b + ax * t
            half = (np.pi - np.arctan2(abs(cross), ax @ ax2)) / 2
            if t > 0 and (a2 - x) @ ax2 > 0 and np.hypot(*(q[stop:go + 1] - x).T).min() < 0.62 / np.sin(half):
                out += "L" + f(x) + "L" + f(a2); continue
        out += "L" + f(b) + bend(stop, go, b, ax, a2, -ax2)
    return out + "Z"

loops = [l for l in contours(ink) if len(l) > 8 and abs(area(l)) > 60]
bag = [l for l in loops if l[:, 1].max() < 690]
print(len(loops), "shapes,", len(bag), "in the bag")

def save(name, shapes, square=False, pad=10):
    allp = np.vstack(shapes); (x0, y0), (x1, y1) = allp.min(0) - pad, allp.max(0) + pad
    if square:
        s = max(x1 - x0, y1 - y0); x0 -= (s - x1 + x0) / 2; y0 -= (s - y1 + y0) / 2; x1, y1 = x0 + s, y0 + s
    d = "".join(path(l) for l in shapes)
    open(name, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1 - x0:.0f} {y1 - y0:.0f}"><path fill="{COLOR}" fill-rule="evenodd" d="{d}"/></svg>')
    print(name, f"{x1 - x0:.0f} x {y1 - y0:.0f}", len(d), "bytes,", d.count("C"), "curves")

save("combo-vibes-logo.svg", loops)
save("combo-vibes-bag.svg", bag, square=True)

import { useId } from "react";
import { cn } from "@/lib/utils";
import data from "./glyphs.json";
import InView from "./InView";

/**
 * Text written with a length of gift cord. Each letter is the real pen path of
 * our own "Vibes Cord" typeface, so it can be drawn on screen stroke by stroke.
 *
 * Keep this out of "use client" files (pass it in as a prop instead): the glyph
 * table is ~100 KB and should stay on the server.
 */

type Glyph = { w: number; d: string[] };
const glyphs = data.glyphs as unknown as Record<string, Glyph>;
const kern = data.kern as unknown as Record<string, number>;

const PAD = 170; // room for strokes that swing past the letter; globals.css pulls it back in
const TOP = 930;
const HEIGHT = 1270;
const SECONDS_PER_UNIT = 1 / 5200;

type Stroke = { d: string; x: number; len: number };

function layout(word: string) {
  const strokes: Stroke[] = [];
  let x = 0;
  let prev = "";
  for (const ch of word) {
    x += kern[prev + ch] ?? 0;
    const g = glyphs[ch];
    // every curve in the table is ~46 units long, which is close enough for timing
    for (const d of g.d) strokes.push({ d, x, len: Math.max(1, d.split("C").length - 1) * 46 });
    x += g.w;
    prev = ch;
  }
  return { strokes, width: x };
}

function CordWord({ word, startAt, speed }: { word: string; startAt: number; speed: number }) {
  const id = "cord" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { strokes, width } = layout(word);
  const box = { x: -PAD, y: -TOP, width: width + PAD * 2, height: HEIGHT };
  let t = startAt;

  return (
    <svg
      className="cord-word"
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      style={{ width: `${box.width / 1000}em`, height: `${HEIGHT / 1000}em` }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <g id={id}>
          {strokes.map((s, i) => (
            <path key={i} d={s.d} transform={`translate(${s.x})`} />
          ))}
        </g>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" {...box}>
          {strokes.map((s, i) => {
            const dur = Math.max(0.08, s.len * SECONDS_PER_UNIT * speed);
            const delay = t;
            t += dur * 0.8;
            return (
              <path
                key={i}
                className="cord-ink"
                d={s.d}
                transform={`translate(${s.x})`}
                pathLength={1}
                style={{ animationDelay: `${delay.toFixed(2)}s`, animationDuration: `${dur.toFixed(2)}s` }}
              />
            );
          })}
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <use href={`#${id}`} className="cord-shadow" transform="translate(5 12)" />
        <use href={`#${id}`} className="cord-edge" />
        <use href={`#${id}`} className="cord-body" />
        <use href={`#${id}`} className="cord-twist" />
        <use href={`#${id}`} className="cord-shine" transform="translate(-5 -8)" />
      </g>
    </svg>
  );
}

type Props = {
  text: string;
  as?: "h1" | "h2" | "h3" | "span";
  color?: string | null;
  className?: string;
  /** Draw as soon as the page loads, rather than when scrolled into view. */
  immediate?: boolean;
};

export default function CordText({ text, as: Tag = "h2", color, className, immediate }: Props) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const isDrawable = (w: string) => Array.from(w).every((c) => glyphs[c]);

  // Long headings get a faster pen, so nothing takes more than ~1.8s.
  const total = words.filter(isDrawable).reduce((n, w) => n + layout(w).strokes.reduce((m, s) => m + s.len, 0), 0);
  const speed = Math.min(1, 1.8 / (total * SECONDS_PER_UNIT * 0.8 || 1));
  let startAt = 0.1;

  const drawing = words.map((word, i) => {
    // Emoji, Hindi, Bengali, ₹ … have no cord glyphs: show them as normal text.
    if (!isDrawable(word)) return <span key={i} className="cord-plain">{word}</span>;
    const at = startAt;
    startAt += layout(word).strokes.reduce((m, s) => m + s.len, 0) * SECONDS_PER_UNIT * speed * 0.8;
    return <CordWord key={i} word={word} startAt={at} speed={speed} />;
  });

  return (
    <Tag className={cn("cord", className)} style={color ? { color } : undefined}>
      <span className="sr-only">{text}</span>
      {immediate ? (
        <span aria-hidden="true" data-view="run">{drawing}</span>
      ) : (
        <InView as="span" aria-hidden="true">{drawing}</InView>
      )}
    </Tag>
  );
}

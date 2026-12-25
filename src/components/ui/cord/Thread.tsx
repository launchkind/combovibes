import { useId } from "react";

type Props = { d: string; at?: number; time?: number; color?: string; fill?: string };

/**
 * One length of thread that stitches itself in, then fills with felt. Place it in
 * an <svg className="cord-line"> inside an InView, which starts the drawing.
 */
export default function Thread({ d, at = 0, time = 0.6, color = "#D81B60", fill }: Props) {
  const id = "thread" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g style={{ color }}>
      {fill && <path d={d} className="thread-felt" style={{ fill, stroke: "none", animationDelay: `${(at + time * 0.6).toFixed(2)}s` }} />}
      <mask id={id} maskUnits="userSpaceOnUse" x="-50" y="-50" width="350" height="350">
        <path className="cord-ink" d={d} pathLength={1} style={{ animationDelay: `${at.toFixed(2)}s`, animationDuration: `${time}s` }} />
      </mask>
      <g mask={`url(#${id})`}>
        <path d={d} className="cord-edge" />
        <path d={d} className="cord-body" />
        <path d={d} className="cord-twist" />
      </g>
    </g>
  );
}

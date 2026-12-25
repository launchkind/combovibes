import InView from "./InView";

const PATH =
  "M6 40C70 8 120 72 190 40S300 14 350 40C385 58 398 66 400 78C398 60 352 52 354 28C356 8 392 10 400 34C408 10 444 8 446 28C448 52 402 60 400 78C402 66 415 58 450 40C500 14 540 72 610 40S730 8 794 40";

/** A loose length of cord with a heart looped into the middle. */
export default function CordDivider({ color = "#D81B60" }: { color?: string }) {
  return (
    <InView className="mx-auto w-[min(88%,620px)]" aria-hidden="true">
      <svg viewBox="0 0 800 96" className="cord-line block w-full h-auto overflow-visible" style={{ color }}>
        <mask id="cord-divider" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="96">
          <path className="cord-ink" d={PATH} pathLength={1} style={{ animationDuration: "1.6s" }} />
        </mask>
        <g mask="url(#cord-divider)">
          <path d={PATH} className="cord-edge" />
          <path d={PATH} className="cord-body" />
          <path d={PATH} className="cord-twist" />
        </g>
      </svg>
    </InView>
  );
}

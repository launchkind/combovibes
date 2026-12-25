import type { ReactNode } from "react";
import Thread from "./Thread";

/**
 * Small thread drawings for the shop's promises. Each has one moving part, set in
 * globals.css (.pic-*): it plays once after drawing and again on hover.
 */
type Props = { className?: string; /** seconds before drawing starts */ at?: number };

const BLUSH = "#F9CCDA";
const PINK = "#F48FB1";
const CREAM = "#FFF6EC";
const HONEY = "#FFD27A";
const HEART = "M0 9C-7 4-11 0-11-5-11-12-2-12 0-5 2-12 11-12 11-5 11 0 7 4 0 9";

const Picture = ({ className, children }: { className?: string; children: ReactNode }) => (
  <svg viewBox="0 0 120 120" className={`thread-pic cord-line overflow-visible ${className ?? ""}`} aria-hidden="true">
    {children}
  </svg>
);

/** Plain felt or stitches that fade in once the outline is there. */
const Felt = ({ at, children }: { at: number; children: ReactNode }) => (
  <g className="thread-felt" style={{ animationDelay: `${at.toFixed(2)}s` }}>{children}</g>
);

const ring = (count: number, radius: (i: number) => number, cx: number, cy: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    return `${(cx + radius(i) * Math.cos(a)).toFixed(1)} ${(cy + radius(i) * Math.sin(a)).toFixed(1)}`;
  });
const scallops = ring(10, () => 28, 60, 46);
const SCALLOP = `M${scallops[0]}${scallops.slice(1).concat(scallops[0]).map((p) => `A9.5 9.5 0 0 1 ${p}`).join("")}`;
const STAR = `M${ring(10, (i) => (i % 2 ? 5.5 : 12), 60, 47).join("L")}Z`;

export const RosettePicture = ({ className, at = 0 }: Props) => (
  <Picture className={className}>
    <Thread at={at + 0.5} fill={PINK} d="M44 68L32 108 46 101 55 111 64 76" />
    <Thread at={at + 0.6} fill={PINK} d="M76 68L88 108 74 101 65 111 56 76" />
    <g className="pic-rosette"><Thread at={at} time={0.9} fill={BLUSH} d={SCALLOP} /></g>
    <Thread at={at + 0.8} time={0.4} fill={CREAM} d="M60 64C49 64 42 56 42 46 42 36 50 28 60 28 70 28 78 36 78 46 78 56 71 64 60 64" />
    <Felt at={at + 1.1}><path d={STAR} style={{ fill: "#E9A23B" }} /></Felt>
  </Picture>
);

export const LockPicture = ({ className, at = 0 }: Props) => (
  <Picture className={className}>
    <g className="pic-shackle"><Thread at={at + 0.5} d="M39 60V40C39 12 81 12 81 40V60" /></g>
    <Thread at={at} time={0.9} fill={BLUSH} d="M60 54H88C94 54 98 58 98 64V98C98 104 94 108 88 108H32C26 108 22 104 22 98V64C22 58 26 54 32 54H60" />
    <Felt at={at + 1}>
      <path transform="translate(60 80) scale(1.3)" d={HEART} style={{ fill: "#C2185B" }} />
      <path d="M60 88V97" stroke="#C2185B" strokeWidth="5" strokeLinecap="round" />
    </Felt>
  </Picture>
);

export const VanPicture = ({ className, at = 0 }: Props) => (
  <Picture className={className}>
    <Felt at={at + 1.4}>
      <path className="pic-speed" d="M3 52H-9M3 65H-17M3 78H-7" stroke="#F48FB1" strokeWidth="3.5" strokeLinecap="round" />
    </Felt>
    <g className="pic-van">
      <Thread at={at + 0.5} fill={HONEY} d="M74 54H90C95 54 98 56 100 60L110 75V90H74" />
      <Thread at={at} time={0.9} fill={BLUSH} d="M44 90H18C14 90 12 88 12 84V48C12 44 14 42 18 42H70C74 42 76 44 76 48V90H44" />
      <Thread at={at + 0.9} time={0.4} color="#C2185B" d="M44 42V88" />
      <Thread at={at + 1} fill={PINK} color="#C2185B" d="M44 42C38 27 20 23 22 33 24 43 38 43 44 42 50 43 64 43 66 33 68 23 50 27 44 42" />
      <Felt at={at + 1}><path d="M83 61H91L99 74H83Z" style={{ fill: CREAM }} /></Felt>
      <g className="pic-wheel"><Thread at={at + 1.1} time={0.4} color="#8A4B2A" fill={CREAM} d="M34 101C28 101 23 96 23 90 23 84 28 79 34 79 40 79 45 84 45 90 45 96 40 101 34 101M34 90V80" /></g>
      <g className="pic-wheel"><Thread at={at + 1.2} time={0.4} color="#8A4B2A" fill={CREAM} d="M90 101C84 101 79 96 79 90 79 84 84 79 90 79 96 79 101 84 101 90 101 96 96 101 90 101M90 90V80" /></g>
    </g>
  </Picture>
);

export const TagPicture = ({ className, at = 0 }: Props) => (
  <Picture className={className}>
    <g className="pic-tag">
      <Thread at={at} time={1} fill={HONEY} color="#D81B60" d="M24 62L56 30C58 28 61 27 64 27H92C97 27 100 30 100 35V63C100 66 99 69 97 71L65 103C61 107 55 107 51 103L24 76C20 72 20 66 24 62" />
      <Felt at={at + 0.9}><circle cx="85" cy="42" r="6" fill="#FFF7F5" stroke="#D81B60" strokeWidth="3" /></Felt>
      <Thread at={at + 0.8} color="#8A4B2A" d="M85 42C88 24 106 26 106 12 106 0 90 2 94 13" />
      <Thread at={at + 1.1} color="#A30F45" d="M43 56H71M43 66H71M43 56H52C67 56 67 76 52 76H45L61 93" />
    </g>
  </Picture>
);

export const GiftPicture = ({ className, at = 0, mended }: Props & { mended?: boolean }) => (
  <Picture className={className}>
    <Thread at={at} time={0.9} fill={BLUSH} d="M26 58V102C26 106 28 108 32 108H88C92 108 94 106 94 102V58" />
    <g className="pic-lid">
      <Thread at={at + 0.5} fill={PINK} d="M60 42H98C100 42 101 43 101 45V56C101 58 100 59 98 59H22C20 59 19 58 19 56V45C19 43 20 42 22 42H60" />
      <Thread at={at + 0.9} color="#C2185B" fill={BLUSH} d="M60 41C52 22 29 15 31 30 33 42 50 42 60 41 70 42 87 42 89 30 91 15 68 22 60 41" />
    </g>
    {!mended && <Thread at={at + 1.1} time={0.3} color="#C2185B" d="M60 60V106" />}
    {mended && <g transform="rotate(-16 60 84)">
      <Thread at={at + 1.2} color="#C98545" fill="#FFE2BD" d="M60 75H78C90 75 90 93 78 93H42C30 93 30 75 42 75H60" />
      <Felt at={at + 1.6}>
        <path d={HEART} transform="translate(60 84) scale(.62)" style={{ fill: "#D81B60" }} />
        <path d="M41 81V81.1M41 87V87.1M79 81V81.1M79 87V87.1" stroke="#C98545" strokeWidth="2.6" strokeLinecap="round" />
      </Felt>
    </g>}
  </Picture>
);

/** The same gift with a plaster on it: damage is made good. */
export const MendedGiftPicture = (p: Props) => <GiftPicture {...p} mended />;

export const ChatPicture = ({ className, at = 0 }: Props) => (
  <Picture className={className}>
    <Thread at={at} time={1} fill={BLUSH} d="M60 22C88 22 106 38 106 58 106 78 88 92 62 92 56 92 50 91 45 90L24 104 29 82C19 76 14 68 14 58 14 38 32 22 60 22" />
    <Felt at={at + 0.9}>
      <g className="pic-beat"><path transform="translate(60 59) scale(1.7)" d={HEART} style={{ fill: "#D81B60" }} /></g>
    </Felt>
  </Picture>
);

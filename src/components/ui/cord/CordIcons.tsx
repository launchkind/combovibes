import type { ReactNode } from "react";

type Props = { className?: string };

/**
 * Navbar icons drawn as one length of ribbon, to match the cord headings.
 * `.cord-icon-fill` is the soft blush shape behind the line.
 */
function CordIcon({ className = "w-7 h-7", children }: Props & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`cord-icon shrink-0 ${className}`} aria-hidden="true">
      {children}
    </svg>
  );
}

/** Magnifier with a curled ribbon handle and a heart in the lens. */
export const SearchIcon = (p: Props) => (
  <CordIcon {...p}>
    <circle className="cord-icon-fill" cx="14" cy="14.5" r="8.5" />
    <circle cx="13" cy="13" r="8.7" />
    <path d="M19.3 19.2c2.4 1.9 2.6 5 5 6.2 2.2 1 4-.9 2.9-2.5-1-1.3-3-.6-3.4 1.3" />
    <path d="M13 16.6c-2.2-1.5-3.6-2.8-3.6-4.4 0-2.1 2.7-2.6 3.6-.7.9-1.9 3.6-1.4 3.6.7 0 1.6-1.4 2.9-3.6 4.4z" fill="currentColor" stroke="none" />
  </CordIcon>
);

/** Heart tied from one cord, with the two ends crossing below. */
export const HeartIcon = (p: Props) => (
  <CordIcon {...p}>
    <path className="cord-icon-fill" d="M17 26.5C10 21.7 6 17.6 6 13c0-6.5 8-7.8 11-1.7C20 5.2 28 6.5 28 13c0 4.6-4 8.7-11 13.5z" />
    <path d="M20.5 28.8C12.5 24.5 4.3 18.5 4.3 11.7c0-7.2 9-8.7 11.7-1.5 2.7-7.2 11.7-5.7 11.7 1.5 0 6.8-8.2 12.8-16.2 17.1" />
  </CordIcon>
);

/** Gift bag closed with a bow, stitched along the bottom. */
export const GiftBagIcon = (p: Props) => (
  <CordIcon {...p}>
    <path className="cord-icon-fill" d="M8.5 14h18l1.4 15.3H7.2z" />
    <path d="M7 12.2h18l1.7 14.6a1.7 1.7 0 0 1-1.7 1.9H7a1.7 1.7 0 0 1-1.7-1.9z" />
    <path d="M16 12.2C13.5 5.5 7.6 2.6 7.4 6.9c-.1 3.6 5 5.1 8.6 5.3 3.6-.2 8.7-1.7 8.6-5.3-.2-4.3-6.1-1.4-8.6 5.3z" fill="#FFF7F5" />
    <path d="M16 12.2c-.4 2.8-1.5 4.7-3.3 6.1M16 12.2c.4 2.8 1.5 4.7 3.3 6.1" />
    <path d="M9.2 24.6h13.6" strokeWidth={1.5} strokeDasharray="1.8 2.9" />
  </CordIcon>
);

/** Person with a small heart on the chest. */
export const PersonIcon = (p: Props) => (
  <CordIcon {...p}>
    <path className="cord-icon-fill" d="M7 28.5c.6-6 4.6-9 10-9s9.4 3 10 9z" />
    <circle cx="16" cy="9.5" r="5.5" />
    <path d="M4.8 28c.8-6.3 5.2-9.3 11.2-9.3s10.4 3 11.2 9.3" />
    <path d="M16 27.8c-2-1.4-3.2-2.5-3.2-3.9 0-1.9 2.4-2.3 3.2-.6.8-1.7 3.2-1.3 3.2.6 0 1.4-1.2 2.5-3.2 3.9z" fill="currentColor" stroke="none" />
  </CordIcon>
);

/** Three wavy ribbons. */
export const MenuIcon = (p: Props) => (
  <CordIcon {...p}>
    <path strokeWidth={2.3} d="M4.5 8.5c3.8-3 7.7 3 11.5 0s7.7 3 11.5 0M4.5 16c3.8-3 7.7 3 11.5 0s7.7 3 11.5 0M4.5 23.5c3.8-3 7.7 3 11.5 0s7.7 3 11.5 0" />
  </CordIcon>
);

/** Two ribbons crossing. */
export const CloseIcon = (p: Props) => (
  <CordIcon {...p}>
    <path strokeWidth={2.3} d="M7 8c2 5.5 16 10.5 18 16M25 8c-2 5.5-16 10.5-18 16" />
  </CordIcon>
);

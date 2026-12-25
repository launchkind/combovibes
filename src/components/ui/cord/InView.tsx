"use client";

import { useEffect, useRef, useState, type HTMLAttributes } from "react";

/**
 * Marks its element data-view="wait" while it is still below the fold and
 * data-view="run" once scrolled to; globals.css does the animating.
 * Without JavaScript nothing is ever hidden.
 */
export default function InView({
  as: Tag = "div",
  children,
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "div" | "span" }) {
  const ref = useRef<HTMLElement>(null);
  const [view, setView] = useState<"wait" | "run">();

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setView("wait");
    const io = new IntersectionObserver(
      ([entry]) => {
        // Also reveal anything jumped past (End key, anchor links).
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setView("run");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as never} data-view={view} {...rest}>
      {children}
    </Tag>
  );
}

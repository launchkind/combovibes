"use client";

import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import InView from "@/components/ui/cord/InView";
import { Review } from "@/types/review.types";

type Props = { data: Review[]; heading: ReactNode };

const Stars = ({ rating }: { rating: number }) => (
  <p className="tracking-[0.15em] text-[#C98A12]" role="img" aria-label={`${rating} out of 5 stars`}>
    {"★".repeat(Math.round(rating))}
    <span className="text-black/15">{"★".repeat(Math.max(0, 5 - Math.round(rating)))}</span>
  </p>
);

export default function Reviews({ data, heading }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => scrollRef.current?.scrollBy({ left: dir * 350, behavior: "smooth" });

  return (
    <section className="py-10 md:py-16">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        {heading}
        <div className="relative">
          <div ref={scrollRef} className="overflow-x-auto no-scrollbar -mx-3 px-3 py-5">
            <InView className="rise flex gap-6 w-max mx-auto">
              {data.map((review) => (
                <figure key={review.id} className="note-card w-[280px] sm:w-[320px] flex flex-col">
                  <Stars rating={review.rating} />
                  <blockquote className="text-[15px] text-cv-charcoal leading-relaxed mt-3 mb-5">{review.content}</blockquote>
                  <figcaption className="mt-auto font-cord text-[28px] leading-none text-[#C2185B]">{review.user}</figcaption>
                </figure>
              ))}
            </InView>
          </div>
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous reviews" className="round-btn hidden sm:flex absolute -left-5 top-1/2 -mt-5 z-10">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="More reviews" className="round-btn hidden sm:flex absolute -right-5 top-1/2 -mt-5 z-10">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

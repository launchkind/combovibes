"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import InView from "@/components/ui/cord/InView";
import DBProductCard from "@/components/common/DBProductCard";
import { DBProduct } from "@/types/category.types";

type Props = { products: DBProduct[]; buttonColor?: string | null };

export default function ProductCarousel({ products, buttonColor }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const updateArrows = () => {
      setCanScrollLeft(el.scrollLeft > 4);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };

    updateArrows();
    el.addEventListener("scroll", updateArrows);
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [products]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    el.scrollBy({ left: direction === "left" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <div className="relative">
      {canScrollLeft && (
        <button
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="round-btn hidden sm:flex absolute -left-5 top-[34%] z-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      <div
        ref={scrollRef}
        className="overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory -mx-3 px-3 scroll-px-3 pt-5 pb-3"
      >
        <InView className="rise flex gap-4 sm:gap-7">
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[62%] xs:w-[46%] sm:w-[calc((100%-56px)/3)] lg:w-[calc((100%-84px)/4)] shrink-0 snap-start first:ml-auto last:mr-auto"
          >
            <DBProductCard data={product} buttonColor={buttonColor ?? undefined} />
          </div>
        ))}
        </InView>
      </div>

      {canScrollRight && (
        <button
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          className="round-btn hidden sm:flex absolute -right-5 top-[34%] z-10"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

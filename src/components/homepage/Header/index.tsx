"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { integralCF } from "@/styles/fonts";
import * as motion from "framer-motion/client";

export type HeroBanner = {
  id: string;
  title: string;
  image_url: string;
  mobile_image_url?: string | null;
  link_url?: string | null;
  link_target?: string | null;
  cta_text?: string | null;
  alt_text?: string | null;
  title_color?: string | null;
  title_text?: string | null;
  tagline_color?: string | null;
  subtitle_color?: string | null;
  cta_text_color?: string | null;
};

type Props = {
  heroBanners?: HeroBanner[];
  /** Server-rendered cord lettering, one per banner. */
  titles?: ReactNode[];
};

export default function Header({ heroBanners = [], titles = [] }: Props) {
  const hasCms = heroBanners.length > 0;
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);

  const goTo = useCallback((idx: number) => {
    setFading(true);
    setTimeout(() => {
      setCurrent(idx);
      setFading(false);
    }, 250);
  }, []);

  const next = useCallback(() => {
    if (!hasCms) return;
    goTo((current + 1) % heroBanners.length);
  }, [current, heroBanners.length, hasCms, goTo]);

  const prev = useCallback(() => {
    if (!hasCms) return;
    goTo((current - 1 + heroBanners.length) % heroBanners.length);
  }, [current, heroBanners.length, hasCms, goTo]);

  useEffect(() => {
    if (!hasCms || heroBanners.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [hasCms, heroBanners.length, next]);

  /* ── CMS banner carousel ── */
  if (hasCms) {
    const b = heroBanners[current];
    return (
      <section className="hero" aria-label="Featured">
        <Image
          key={b.id}
          src={b.image_url}
          alt={b.alt_text || ""}
          fill
          sizes="100vw"
          className="hero-photo object-cover"
          style={{ opacity: fading ? 0 : 1 }}
          priority
        />
        <div className="relative z-10 max-w-[1320px] mx-auto px-6 sm:px-14 min-h-[540px] lg:min-h-[640px] flex items-center py-16">
          <div key={b.id} className="max-w-[680px] transition-opacity duration-200" style={{ opacity: fading ? 0 : 1 }}>
            <p className="text-sm font-bold mb-3" style={{ color: b.tagline_color || "rgba(255,255,255,0.9)" }}>
              {b.title}
            </p>
            {titles[current]}
            <p className="text-base sm:text-lg mt-3" style={{ color: b.subtitle_color || "rgba(255,255,255,0.9)" }}>
              {b.alt_text || "Jewellery | Men & Women Accessories | Gift Combo"}
            </p>
            <p className="font-cord text-[30px] sm:text-[38px] leading-tight mt-1 mb-8" style={{ color: b.cta_text_color || "#ffc2d4" }}>
              {b.cta_text || "For Every Vibe, For Everyone"}
            </p>
            <div className="flex gap-5 flex-wrap">
              <Link href={b.link_url || "/shop"} className="btn-tag">Shop now</Link>
              <Link href="/shop" className="btn-tag btn-tag-light">View combos</Link>
            </div>
          </div>
        </div>

        {heroBanners.length > 1 && (
          <>
            <button type="button" onClick={prev} aria-label="Previous banner" className="round-btn hidden sm:flex absolute left-4 top-1/2 -mt-5 z-20">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button type="button" onClick={next} aria-label="Next banner" className="round-btn hidden sm:flex absolute right-4 top-1/2 -mt-5 z-20">
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-8 inset-x-0 flex justify-center gap-1 z-20">
              {heroBanners.map((banner, i) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to banner ${i + 1}`}
                  aria-current={i === current}
                  className="group p-2"
                >
                  <span className={`block h-2.5 rounded-full transition-all duration-300 ${i === current ? "w-7 bg-[#D81B60]" : "w-2.5 bg-white/80 group-hover:bg-white"}`} />
                </button>
              ))}
            </div>
          </>
        )}
      </section>
    );
  }

  /* ── Static fallback ── */
  return (
    <header className="bg-gradient-to-br from-[#FFF5F7] to-[#FFF0F3] pt-10 md:pt-20 pb-10 md:pb-0 overflow-hidden">
      <div className="md:max-w-frame mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="max-w-frame px-4">
          <div className="mb-4">
            <span className="inline-block bg-red-100 text-red-600 text-xs font-semibold px-3 py-1 rounded-full tracking-widest uppercase">
              🎁 Same-Day Delivery Available
            </span>
          </div>
          <motion.h2
            initial={{ y: "100px", opacity: 0, rotate: 5 }}
            whileInView={{ y: "0", opacity: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className={cn([
              integralCF.className,
              "text-4xl lg:text-[56px] lg:leading-[1.1] mb-5 lg:mb-6 font-black",
            ])}
          >
            SEND GIFTS<br />THAT FEEL<br />
            <span className="text-red-500">PERSONAL.</span>
          </motion.h2>
          <motion.p
            initial={{ y: "100px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-black/60 text-sm lg:text-base mb-8 max-w-[480px] leading-relaxed"
          >
            Flowers, cakes, chocolates & curated hampers — delivered same day across India with a personalized message.
          </motion.p>
          <motion.div
            initial={{ y: "100px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-3 mb-10"
          >
            <Link
              href="/shop"
              className="inline-block text-center bg-red-500 hover:bg-red-600 transition-all text-white px-8 py-3.5 text-sm font-bold rounded-xl shadow-lg shadow-red-200"
            >
              SEND A GIFT NOW
            </Link>
            <Link
              href="/shop#same-day"
              className="inline-block text-center border-2 border-black/20 hover:border-black/50 transition-all text-black px-8 py-3.5 text-sm font-semibold rounded-xl"
            >
              SAME-DAY DELIVERY
            </Link>
          </motion.div>

          {/* Occasion quick links */}
          <motion.div
            initial={{ y: "50px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="flex flex-wrap gap-2 mb-10"
          >
            {["🎂 Birthday", "💍 Anniversary", "💐 Just Because", "🏆 Congratulations", "❤️ Romance"].map((tag) => (
              <Link
                key={tag}
                href="/shop"
                className="text-xs bg-white border border-black/10 hover:border-red-300 hover:text-red-500 transition-all px-3 py-1.5 rounded-full font-medium shadow-sm"
              >
                {tag}
              </Link>
            ))}
          </motion.div>

          <motion.div
            initial={{ y: "50px", opacity: 0 }}
            whileInView={{ y: "0", opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="flex items-center gap-6 md:gap-8 md:mb-16 flex-wrap"
          >
            <div className="flex flex-col">
              <span className="font-bold text-2xl lg:text-3xl">
                <AnimatedCounter from={0} to={50} />k+
              </span>
              <span className="text-xs text-black/50 text-nowrap">Happy Recipients</span>
            </div>
            <Separator className="h-10 bg-black/10" orientation="vertical" />
            <div className="flex flex-col">
              <span className="font-bold text-2xl lg:text-3xl">
                <AnimatedCounter from={0} to={20} />+
              </span>
              <span className="text-xs text-black/50 text-nowrap">Cities Covered</span>
            </div>
            <Separator className="h-10 bg-black/10" orientation="vertical" />
            <div className="flex flex-col">
              <span className="font-bold text-2xl lg:text-3xl">
                <AnimatedCounter from={0} to={500} />+
              </span>
              <span className="text-xs text-black/50 text-nowrap">Gift Options</span>
            </div>
          </motion.div>
        </section>

        <motion.section
          initial={{ y: "60px", opacity: 0 }}
          whileInView={{ y: "0", opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="relative px-4 md:px-0 flex items-center justify-center"
        >
          {/* Gift showcase grid */}
          <div className="grid grid-cols-2 gap-3 w-full max-w-sm md:max-w-full md:pr-4">
            {[
              { emoji: "🌹", label: "Fresh Flowers", sublabel: "From ₹399", bg: "bg-pink-50 border-pink-200" },
              { emoji: "🎂", label: "Custom Cakes", sublabel: "From ₹599", bg: "bg-yellow-50 border-yellow-200" },
              { emoji: "🍫", label: "Chocolates", sublabel: "From ₹299", bg: "bg-amber-50 border-amber-200" },
              { emoji: "🎁", label: "Gift Hampers", sublabel: "From ₹899", bg: "bg-purple-50 border-purple-200" },
            ].map((item, idx) => (
              <Link
                key={item.label}
                href="/shop"
                className={`${item.bg} border rounded-2xl p-5 flex flex-col items-center text-center hover:shadow-md transition-all group cursor-pointer`}
              >
                <span className="text-4xl mb-2 group-hover:scale-110 transition-transform">{item.emoji}</span>
                <span className="font-semibold text-sm text-black">{item.label}</span>
                <span className="text-xs text-black/50 mt-0.5">{item.sublabel}</span>
              </Link>
            ))}
          </div>
        </motion.section>
      </div>
    </header>
  );
}

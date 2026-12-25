"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Heart, ShoppingBag } from "lucide-react";
import { DBProduct } from "@/types/category.types";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

const BADGES: Record<string, string> = {
  "best-seller": "Best seller",
  new: "New",
  "price-drop": "Price drop",
};

/** Cord that wraps the photo and ties itself in a bow on hover. */
const GiftWrap = () => (
  <svg className="gift-wrap" viewBox="0 0 100 100" aria-hidden="true">
    <path className="gift-wrap-cord" pathLength={1} d="M50 3H88Q97 3 97 12V88Q97 97 88 97H12Q3 97 3 88V12Q3 3 12 3H50" />
    <g className="gift-wrap-bow">
      <path d="M50 3.5C44-5 33-4 35 2.5C36 8 45 7 50 3.5C56-5 67-4 65 2.5C64 8 55 7 50 3.5" />
      <path d="M50 3.5C48 8 45 11 41 14M50 3.5C52 8 55 11 59 14" />
    </g>
  </svg>
);

const DBProductCard = ({ data, buttonColor }: { data: DBProduct; buttonColor?: string }) => {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const inWishlist = useWishlistStore((s) => s.isInWishlist(data.id));
  const [mounted, setMounted] = useState(false);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // The wishlist lives in localStorage, so wait for mount to avoid a hydration mismatch.
  useEffect(() => {
    setMounted(true);
    return () => clearTimeout(timer.current);
  }, []);
  const isSaved = mounted && inWishlist;

  const hasDiscount = (data.discount_percent ?? 0) > 0;
  const href = `/shop/product/${data.id}/${data.slug}`;
  const accent = buttonColor || "#D81B60";
  const badge = data.badge ? BADGES[data.badge] : undefined;
  const item = { id: data.id, title: data.name, price: data.base_price, srcUrl: data.primary_image_url || "" };

  const handleAdd = () => {
    addItem(item);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="gift-card" style={{ "--btn": accent } as React.CSSProperties}>
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="gift-card-photo">
          {data.primary_image_url ? (
            <Image
              src={data.primary_image_url}
              alt=""
              fill
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 31vw, 330px"
              className="object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-cv-gray-light text-xs">No image</span>
          )}
        </Link>
        <GiftWrap />

        {badge && <span className="stitch-chip absolute top-3 left-3">{badge}</span>}

        <button
          type="button"
          onClick={() => toggleWishlist(item)}
          aria-label={isSaved ? `Remove ${data.name} from wishlist` : `Add ${data.name} to wishlist`}
          aria-pressed={isSaved}
          className="gift-card-heart"
        >
          <Heart className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="flex flex-col flex-1 items-center text-center pt-4 px-1">
        <h3 className="text-[15px] md:text-base font-bold text-cv-charcoal leading-snug line-clamp-2">
          <Link href={href} className="hover:text-[#D81B60] transition-colors">{data.name}</Link>
        </h3>

        {data.review_count > 0 && (
          <p className="text-xs text-cv-gray mt-1">
            <span className="text-[#C98A12]" aria-hidden="true">★</span> {data.average_rating.toFixed(1)} ({data.review_count})
          </p>
        )}

        <p className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 mt-1.5 mb-4">
          <span className="text-lg font-bold text-[#C2185B]">₹{data.base_price.toLocaleString("en-IN")}</span>
          {hasDiscount && data.mrp && (
            <>
              <s className="text-xs text-cv-gray">₹{data.mrp.toLocaleString("en-IN")}</s>
              <span className="text-xs font-bold text-cv-green">{Math.round(data.discount_percent)}% off</span>
            </>
          )}
        </p>

        <button type="button" onClick={handleAdd} className="btn-tag btn-tag-sm mt-auto">
          {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
          <span aria-live="polite">{added ? "Added" : "Add to cart"}</span>
        </button>
      </div>
    </article>
  );
};

export default DBProductCard;

import Header, { HeroBanner } from "@/components/homepage/Header";
import Reviews from "@/components/homepage/Reviews";
import OccasionSection from "@/components/homepage/OccasionSection";
import HeroCategories from "@/components/homepage/HeroCategories";
import TrustBadges from "@/components/homepage/TrustBadges";
import PromoCards, { PromoCard } from "@/components/homepage/PromoCards";
import CordText from "@/components/ui/cord/CordText";
import SectionHeading from "@/components/ui/cord/SectionHeading";
import DynamicHomepageSections from "@/components/homepage/DynamicHomepageSections";
import { createAdminClient } from "@/lib/supabase/admin";
import { CategoryWithProducts, Category } from "@/types/category.types";
import { Review } from "@/types/review.types";

export const dynamic = "force-dynamic";

async function fetchHeroBanners(): Promise<HeroBanner[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("banners")
      .select("id, title, image_url, mobile_image_url, link_url, link_target, cta_text, alt_text, title_color, title_text, tagline_color, subtitle_color, cta_text_color")
      .eq("placement", "hero")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    return (data ?? []) as HeroBanner[];
  } catch { return []; }
}

async function fetchHomepageCategories(): Promise<CategoryWithProducts[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("categories")
      .select(`*, product_categories(sort_order, products(id, name, slug, base_price, mrp, discount_percent, primary_image_url, badge, average_rating, review_count, status, is_featured, is_bestseller, is_new, sort_order))`)
      .eq("show_on_homepage", true)
      .eq("is_active", true)
      .order("sort_order");
    return (data ?? []) as CategoryWithProducts[];
  } catch { return []; }
}

async function fetchOccasionCategories(): Promise<CategoryWithProducts[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("categories")
      .select(`*, product_categories(sort_order, products(id, name, slug, base_price, mrp, discount_percent, primary_image_url, badge, average_rating, review_count, status, is_featured, is_bestseller, is_new, sort_order))`)
      .eq("show_in_occasions", true)
      .eq("is_active", true)
      .order("sort_order");
    return (data ?? []) as CategoryWithProducts[];
  } catch { return []; }
}

async function fetchHeroCategories(): Promise<Category[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("categories")
      .select("id, name, slug, image_url, color, icon")
      .eq("show_after_hero", true)
      .eq("is_active", true)
      .order("sort_order");
    return (data ?? []) as Category[];
  } catch { return []; }
}

async function fetchReviews(): Promise<Review[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("site_reviews")
      .select("id, user_name, content, rating, review_date")
      .eq("is_active", true)
      .order("sort_order")
      .limit(12);
    if (!data) return [];
    return data.map((r) => ({
      id:      r.id,
      user:    r.user_name,
      content: r.content,
      rating:  r.rating,
      date:    r.review_date ?? "",
    })) as Review[];
  } catch { return []; }
}

async function fetchPromoCards(): Promise<PromoCard[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("banners")
      .select("id, title, image_url, link_url, cta_text, alt_text, title_color, title_text, bg_color")
      .eq("placement", "promo_cards")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(3);
    return (data ?? []) as PromoCard[];
  } catch { return []; }
}

async function fetchReviewsTitleColor(): Promise<string> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("site_settings")
      .select("value")
      .eq("key", "reviews_title_color")
      .maybeSingle();
    return data?.value || "#D81B60";
  } catch { return "#D81B60"; }
}

export default async function Home() {
  const [heroBanners, homepageCategories, occasionCategories, heroCategories, promoCards, reviews, reviewsTitleColor] =
    await Promise.all([
      fetchHeroBanners(),
      fetchHomepageCategories(),
      fetchOccasionCategories(),
      fetchHeroCategories(),
      fetchPromoCards(),
      fetchReviews(),
      fetchReviewsTitleColor(),
    ]);

  return (
    <>
      <Header
        heroBanners={heroBanners}
        titles={heroBanners.map((b, i) => (
          <CordText
            key={b.id}
            as={i === 0 ? "h1" : "h2"}
            immediate
            text={b.title_text || "Combo Vibes"}
            color={b.title_color || "#fff"}
            className="text-[58px] sm:text-[84px] lg:text-[112px] -ml-[0.07em]"
          />
        ))}
      />
      <HeroCategories categories={heroCategories} />

      <main className="mb-10">
        <DynamicHomepageSections categories={homepageCategories} />

        <PromoCards cards={promoCards} />

        {occasionCategories.length > 0 && (
          <OccasionSection
            categories={occasionCategories}
            heading={<SectionHeading title="Tailored for your occasions" />}
          />
        )}

        <TrustBadges />

        {reviews.length > 0 && (
          <Reviews
            data={reviews}
            heading={<SectionHeading title="What our customers say" color={reviewsTitleColor} />}
          />
        )}
      </main>
    </>
  );
}

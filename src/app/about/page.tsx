import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import InView from "@/components/ui/cord/InView";
import { createAdminClient } from "@/lib/supabase/admin";
import { POLICY, getStoreInfo } from "@/lib/store-info";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "About Us",
  description: "Combo Vibes is a gift shop from West Bengal for bouquets, jewellery, accessories and gift combos.",
};

type Pick = { id: string; name: string; slug: string; primary_image_url: string };

async function fetchPicks(): Promise<Pick[]> {
  try {
    const { data } = await createAdminClient()
      .from("products")
      .select("id, name, slug, primary_image_url")
      .eq("status", "active")
      .not("primary_image_url", "is", null)
      .order("sort_order")
      .limit(3);
    return (data ?? []) as Pick[];
  } catch { return []; }
}

const steps = [
  { title: "You choose", text: "Pick a bouquet, a piece of jewellery or a ready-made combo, for any occasion." },
  { title: "You add your words", text: "Write a gift message at checkout and give us the address of the person you're surprising." },
  { title: "We pack and send it", text: `We pack your gift and hand it to a courier. It usually arrives in ${POLICY.deliveryTime}.` },
];

export default async function AboutPage() {
  const [picks, { address }] = await Promise.all([fetchPicks(), getStoreInfo()]);
  return (
    <InfoPage wide title="About Combo Vibes" intro={`We're a gift shop from ${address}, and we believe a good gift says what words sometimes can't.`}>
      {picks.length > 0 && (
        <InView className="rise grid grid-cols-3 gap-3 sm:gap-7 mb-14 md:mb-20">
          {picks.map((p) => (
            <Link key={p.id} href={`/shop/product/${p.id}/${p.slug}`} className="gift-card-photo">
              <Image src={p.primary_image_url} alt={p.name} fill sizes="(max-width: 1120px) 33vw, 360px" className="object-cover" />
            </Link>
          ))}
        </InView>
      )}

      <div className="grid md:grid-cols-2 gap-10 md:gap-16">
        <section>
          <h2 className="text-2xl md:text-3xl font-semibold text-[#B0134F] mb-4">Style meets gifting</h2>
          <div className="policy-text">
            <p>Combo Vibes brings together the things people love to give: handmade bouquets, jewellery, accessories for women and men, hair accessories, and gift combos that are ready to surprise someone.</p>
            <p>Finding a gift should not take all day or cost too much. So we put matching pieces together for you, for birthdays, anniversaries, weddings, or simply because you were thinking of someone.</p>
          </div>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl font-semibold text-[#B0134F] mb-4">What you can expect</h2>
          <div className="policy-text">
            <ul>
              <li>Real people who answer on WhatsApp, {POLICY.supportHours}</li>
              <li>Secure online payment through Cashfree Payments</li>
              <li>A replacement or refund if your item arrives damaged or wrong</li>
              <li>Tracking for your parcel once it ships</li>
            </ul>
          </div>
        </section>
      </div>

      <section className="mt-14 md:mt-20">
        <h2 className="text-2xl md:text-3xl font-semibold text-[#B0134F] text-center mb-8">How it works</h2>
        <InView className="rise grid md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.title} className="note-card">
              <h3 className="font-cord text-[34px] leading-none text-[#C2185B] mb-3">{s.title}</h3>
              <p className="text-cv-charcoal leading-relaxed">{s.text}</p>
            </div>
          ))}
        </InView>
      </section>
    </InfoPage>
  );
}

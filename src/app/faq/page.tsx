import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import InfoPage from "@/components/info/InfoPage";
import { DELIVERY_CHARGE_TEXT, POLICY, getStoreInfo } from "@/lib/store-info";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about ordering, delivery, payment, gift messages and refunds at Combo Vibes.",
};

export default async function FaqPage() {
  const { whatsapp } = await getStoreInfo();
  const wa = <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>;

  const groups: { title: string; items: { q: string; a: ReactNode }[] }[] = [
    {
      title: "Ordering",
      items: [
        { q: "How do I place an order?", a: <>Add gifts to your cart, enter the delivery details, write a gift message if you like, and pay online. You can also order on {wa}.</> },
        { q: "Do I need an account?", a: <>No, you can check out as a guest. With an account you can see past orders and save addresses.</> },
        { q: "Can I send a gift straight to someone else?", a: <>Yes. Enter their name, phone number and address as the recipient at checkout, and your own details as the sender.</> },
        { q: "Can I add a message?", a: <>Yes, there is a step for your gift message during checkout.</> },
        { q: "Can I cancel or change my order?", a: <>Orders cannot be cancelled after payment. If you made a mistake in the address, message us on {wa} right away; we can correct it until the parcel ships.</> },
      ],
    },
    {
      title: "Delivery",
      items: [
        { q: "How long does delivery take?", a: <>Usually {POLICY.deliveryTime} after payment. Details are in our <Link href="/shipping">Shipping Policy</Link>.</> },
        { q: "How much is delivery?", a: <>{DELIVERY_CHARGE_TEXT}</> },
        { q: "Will it arrive on the exact date I choose?", a: <>We do our best, but couriers can be delayed, so we cannot guarantee an exact date or time. For an important day, please order a few days early.</> },
        { q: "Where is my order?", a: <>Enter your order number and phone number on the <Link href="/track-order">Track Order</Link> page.</> },
      ],
    },
    {
      title: "Payment",
      items: [
        { q: "How can I pay?", a: <>You pay online through Cashfree Payments. The options available to you, such as UPI or cards, are shown at checkout.</> },
        { q: "Is cash on delivery available?", a: <>Not at the moment. All website orders are paid online.</> },
        { q: "Money was deducted but my order failed. What now?", a: <>Your bank normally returns it automatically. If it is not back after {POLICY.refundTime}, send us the payment details on {wa}.</> },
      ],
    },
    {
      title: "Returns and refunds",
      items: [
        { q: "My item arrived damaged or wrong. What do I do?", a: <>Send us your order number and photos within {POLICY.reportWindow} of delivery. We will replace it or refund you.</> },
        { q: "Can I return something because I changed my mind?", a: <>Sorry, no. We accept returns only for damaged, defective, wrong or missing items. See the <Link href="/refund">Return &amp; Refund Policy</Link>.</> },
        { q: "When will I get my refund?", a: <>It usually shows in your account {POLICY.refundTime} after we approve it, by the same method you paid with.</> },
      ],
    },
  ];

  return (
    <InfoPage title="Questions & Answers" intro="Quick answers to what customers ask us most.">
      <div className="max-w-[760px] mx-auto space-y-12">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="text-xl md:text-2xl font-semibold text-[#B0134F] mb-4">{g.title}</h2>
            <div className="space-y-3">
              {g.items.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary>{item.q}</summary>
                  <div className="policy-text px-5 pb-5">{item.a}</div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </InfoPage>
  );
}

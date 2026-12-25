import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import PolicyBody from "@/components/info/PolicyBody";
import { DELIVERY_CHARGE_TEXT, POLICY, getStoreInfo } from "@/lib/store-info";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shipping Policy",
  description: `Delivery times, charges and tracking for Combo Vibes orders across India.`,
};

export default async function ShippingPage() {
  const { whatsapp } = await getStoreInfo();
  return (
    <InfoPage title="Shipping Policy" intro="How your gift travels from us to the person you're sending it to.">
      <PolicyBody
        summary={[
          `Delivery usually takes ${POLICY.deliveryTime}.`,
          DELIVERY_CHARGE_TEXT,
          "You get a tracking link once your parcel is with the courier.",
        ]}
        sections={[
          {
            id: "where", title: "Where we deliver",
            body: <p>We deliver to addresses in India through courier partners. If the courier does not serve your pincode, we will contact you and refund your order in full.</p>,
          },
          {
            id: "time", title: "Delivery time",
            body: <>
              <p>Orders usually arrive within {POLICY.deliveryTime} after your payment is confirmed. Business days do not include Sundays and public holidays.</p>
              <p>The date and time slot you choose at checkout tell us when you would like the gift to arrive. We do our best to match them, but because parcels travel by courier we cannot guarantee an exact date or hour. For a birthday or anniversary, please order a few days early.</p>
            </>,
          },
          { id: "charges", title: "Delivery charges", body: <p>{DELIVERY_CHARGE_TEXT} The final amount is always shown before you pay.</p> },
          {
            id: "tracking", title: "Tracking your order",
            body: <>
              <p>When your parcel ships, we email you the courier name and tracking number. You can also check any time on the <Link href="/track-order">Track Order</Link> page with your order number and phone number.</p>
              <p>If your order has items from more than one seller, it may arrive in separate parcels, each with its own tracking.</p>
            </>,
          },
          {
            id: "delays", title: "Delays",
            body: <p>Weather, festivals, strikes or remote locations can slow a courier down. If your order has not arrived after {POLICY.deliveryTime}, <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a> with your order number and we will follow it up with the courier.</p>,
          },
          {
            id: "address", title: "Wrong address or missed delivery",
            body: <p>Please check the address, pincode and recipient&apos;s phone number carefully before paying. If you spot a mistake, tell us straight away; we can correct it only until the parcel ships. If a parcel comes back to us because the address was wrong or nobody was available, we will contact you to arrange sending it again, which may cost extra.</p>,
          },
          {
            id: "damaged", title: "Damaged parcels",
            body: <p>If the parcel looks open or damaged, take photos before you unpack it. Then see our <Link href="/refund">Return &amp; Refund Policy</Link> for how we put it right.</p>,
          },
        ]}
      />
    </InfoPage>
  );
}

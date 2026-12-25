import type { Metadata } from "next";
import InfoPage from "@/components/info/InfoPage";
import TrackOrderForm from "./TrackOrderForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Track Order",
  description: "See where your Combo Vibes gift is, with your order number and phone number.",
};

export default function TrackOrderPage() {
  return (
    <InfoPage title="Track Your Order" intro="Enter your order number and phone number to see where your gift is. No login needed.">
      <TrackOrderForm />
    </InfoPage>
  );
}

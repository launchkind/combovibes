import type { Metadata } from "next";
import InfoPage from "@/components/info/InfoPage";
import PolicyBody from "@/components/info/PolicyBody";
import { POLICY, getStoreInfo } from "@/lib/store-info";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description: "What to do if your Combo Vibes order arrives damaged, defective or wrong.",
};

export default async function RefundPage() {
  const { whatsapp, email } = await getStoreInfo();
  return (
    <InfoPage title="Return & Refund" intro="If something arrives damaged or isn't what you ordered, we'll make it right.">
      <PolicyBody
        summary={[
          "Damaged, defective or wrong item: you get a replacement or a refund.",
          `Tell us within ${POLICY.reportWindow} of delivery and send photos.`,
          "Orders cannot be cancelled once payment is made.",
        ]}
        sections={[
          {
            id: "covered", title: "What we cover",
            body: <>
              <p>You can ask for a replacement or refund if:</p>
              <ul>
                <li>the item arrived damaged or broken</li>
                <li>the item is defective</li>
                <li>you received the wrong item</li>
                <li>something is missing from your order</li>
              </ul>
            </>,
          },
          {
            id: "not-covered", title: "What we can't accept",
            body: <>
              <ul>
                <li>returns because you changed your mind or no longer need the item</li>
                <li>damage caused by use, water, perfume or careless handling after delivery</li>
                <li>problems reported more than {POLICY.reportWindow} after delivery</li>
              </ul>
              <p>Many of our products are made by hand. Small differences in colour, shape or finish compared with the photos are normal and are not defects.</p>
            </>,
          },
          {
            id: "how", title: "How to report a problem",
            body: <>
              <ol>
                <li>Message us within {POLICY.reportWindow} of delivery on <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a> or at <a href={`mailto:${email}`}>{email}</a>.</li>
                <li>Send your order number and clear photos of the item, the problem and the packaging.</li>
                <li>Keep the item and its packaging until we reply. We may need to collect it.</li>
              </ol>
              <p>We will check the photos and tell you the next step. Please do not send anything back before we confirm. If we ask for the item back, we pay for the return.</p>
            </>,
          },
          {
            id: "refunds", title: "Replacement or refund",
            body: <>
              <p>We first offer to replace the item. If it is out of stock, or you prefer your money back, we refund what you paid for it.</p>
              <p>Refunds go to the same payment method you used. After we approve a refund, it usually takes {POLICY.refundTime} to show in your account, depending on your bank.</p>
            </>,
          },
          {
            id: "cancel", title: "Cancelling an order",
            body: <>
              <p>We start preparing gifts soon after payment, so an order cannot be cancelled once it is paid. Please check your items, address and message before you pay.</p>
              <p>If we are unable to fulfil your order, for example because an item is out of stock or your pincode cannot be served, we will cancel it and refund you in full.</p>
            </>,
          },
          {
            id: "failed", title: "Money deducted but no order",
            body: <p>If your payment failed but money left your account, your bank normally returns it automatically. If you do not have it back after {POLICY.refundTime}, send us the payment details and we will check with our payment partner.</p>,
          },
          {
            id: "rights", title: "Your legal rights",
            body: <p>This policy does not take away any rights you have under Indian consumer protection law.</p>,
          },
        ]}
      />
    </InfoPage>
  );
}

import type { Metadata } from "next";
import { Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import InfoPage from "@/components/info/InfoPage";
import { EXTRA_CONTACT, POLICY, getStoreInfo } from "@/lib/store-info";
import ContactForm from "./ContactForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact Us",
  description: "Message, call or email Combo Vibes about an order, a gift idea or a bulk request.",
};

export default async function ContactPage() {
  const s = await getStoreInfo();
  const phones = [s.phone, EXTRA_CONTACT.phone];
  const emails = [s.email, EXTRA_CONTACT.email];
  const rows = [
    { Icon: MessageCircle, label: "WhatsApp", links: [{ text: "Fastest way to reach us", href: `https://wa.me/${s.whatsapp}` }] },
    { Icon: Phone, label: "Call", links: phones.map((p) => ({ text: `+91 ${p}`, href: `tel:+91${p}` })) },
    { Icon: Mail, label: "Email", links: emails.map((e) => ({ text: e, href: `mailto:${e}` })) },
    ...(s.instagram ? [{ Icon: Instagram, label: "Instagram", links: [{ text: "See our latest gifts", href: s.instagram }] }] : []),
  ];

  return (
    <InfoPage wide title="Contact Us" intro="Question about an order, or need help choosing a gift? We're happy to help.">
      <div className="grid md:grid-cols-[1fr_1.2fr] gap-10 md:gap-14 items-start">
        <div>
          <ul className="space-y-2">
            {rows.map(({ Icon, label, links }) => (
              <li key={label} className="flex items-start gap-4 py-2">
                <Icon className="w-6 h-6 mt-0.5 text-[#D81B60] shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold text-cv-charcoal">{label}</p>
                  {links.map(({ text, href }) => (
                    <a
                      key={href}
                      href={href}
                      {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                      className="block py-1.5 text-cv-gray hover:text-[#D81B60] transition-colors [overflow-wrap:anywhere]"
                    >
                      {text}
                    </a>
                  ))}
                </div>
              </li>
            ))}
            <li className="flex items-start gap-4 py-2">
              <MapPin className="w-6 h-6 mt-0.5 text-[#D81B60] shrink-0" strokeWidth={1.7} aria-hidden="true" />
              <span>
                <span className="block font-semibold text-cv-charcoal">Where we are</span>
                <span className="block py-1 text-cv-gray">{s.address}</span>
                <span className="block py-1 text-cv-gray">{EXTRA_CONTACT.address}</span>
              </span>
            </li>
          </ul>
          <p className="mt-5 text-cv-gray">Open {POLICY.supportHours}.</p>
        </div>
        <ContactForm whatsapp={s.whatsapp} />
      </div>
    </InfoPage>
  );
}

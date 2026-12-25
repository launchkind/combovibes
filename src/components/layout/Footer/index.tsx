import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import CordText from "@/components/ui/cord/CordText";
import InView from "@/components/ui/cord/InView";
import { createAdminClient } from "@/lib/supabase/admin";
import ThreadTeddy from "./ThreadTeddy";

type FooterLink = { label: string; href: string };

const helpLinks: FooterLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Track Order", href: "/track-order" },
  { label: "Shipping Policy", href: "/shipping" },
  { label: "Return & Refund", href: "/refund" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "FAQ", href: "/faq" },
];

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/** The pink panel's top edge; flat in the middle, where the teddy sits. */
const EDGE = "M0 110C200 160 420 60 640 60H800C1020 60 1240-10 1440 50";

const Column = ({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) => (
  <div className={className}>
    <h3 className="font-cord text-[34px] leading-none text-[#C2185B] mb-3">{title}</h3>
    {children}
  </div>
);

const LinkList = ({ items, className = "" }: { items: FooterLink[]; className?: string }) => (
  <ul className={className}>
    {items.map((l) => (
      <li key={l.label} className="break-inside-avoid">
        <Link href={l.href} className="footer-link">{l.label}</Link>
      </li>
    ))}
  </ul>
);

async function getFooterSettings() {
  try {
    const { data } = await createAdminClient()
      .from("site_settings")
      .select("key, value")
      .in("key", ["address", "phone", "email", "whatsapp", "instagram_url"]);
    const map: Record<string, string> = {};
    data?.forEach((row) => { map[row.key] = row.value; });
    return map;
  } catch {
    return {} as Record<string, string>;
  }
}

/** Categories shown in the navbar go under Shop, the remaining ones under Occasions. */
async function getCategoryLinks() {
  const shop: FooterLink[] = [];
  const occasions: FooterLink[] = [];
  try {
    const { data } = await createAdminClient()
      .from("categories")
      .select("name, slug, show_in_navbar")
      .eq("is_active", true)
      .order("sort_order");
    data?.forEach((c) => (c.show_in_navbar ? shop : occasions).push({ label: c.name, href: `/shop?category=${c.slug}` }));
  } catch {
    // the fixed links below still show
  }
  return {
    shop: [{ label: "All Gifts", href: "/shop" }, ...shop, { label: "New Arrivals", href: "/shop?sort=newest" }],
    occasions,
  };
}

const Footer = async () => {
  const [settings, links] = await Promise.all([getFooterSettings(), getCategoryLinks()]);

  const address = settings.address ?? "Islampur, West Bengal";
  const phone = settings.phone ?? "7810952116";
  const email = settings.email ?? "bussniseatau1@gmail.com";
  const whatsapp = settings.whatsapp ?? "917810952116";

  const socials = [
    { label: "Instagram", href: settings.instagram_url ?? "https://instagram.com", icon: <Instagram className="w-[18px] h-[18px]" /> },
    { label: "Facebook", href: "https://facebook.com", icon: <Facebook className="w-[18px] h-[18px]" /> },
    { label: "YouTube", href: "https://youtube.com", icon: <Youtube className="w-[18px] h-[18px]" /> },
    { label: "WhatsApp", href: `https://wa.me/${whatsapp}`, icon: <WhatsAppIcon className="w-[18px] h-[18px]" /> },
  ];

  return (
    <footer className="relative overflow-hidden pt-14">
      <ThreadTeddy className="relative z-10 mx-auto w-[168px] sm:w-[200px] md:w-[224px]" />

      {/* Thread laid along the edge of the panel; the teddy sits on it */}
      <InView className="thread-edge -mt-[19px] sm:-mt-[29px] md:-mt-[34px]" aria-hidden="true">
        <svg className="cord-line block w-full h-16 sm:h-24 md:h-28 -mb-px overflow-visible text-[#D81B60]" viewBox="0 0 1440 200" preserveAspectRatio="none">
          <path d={`${EDGE}V200H0Z`} style={{ fill: "#FFE3ED" }} />
          <g className="thread-edge-line">
            {["cord-edge", "cord-body", "cord-twist"].map((c) => (
              <path key={c} d={EDGE} className={c} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>
      </InView>

      <div className="bg-gradient-to-b from-[#FFE3ED] to-[#FFD3E2] text-[#54303F]">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pb-24 sm:pb-10">
          <div className="text-center">
            <CordText as="span" text="Combo Vibes" color="#D81B60" className="block text-[60px] sm:text-[80px] md:text-[96px]" />
            <p className="mt-3 text-balance">Premium gift combos for every vibe, for every occasion.</p>
            <ul className="flex justify-center gap-3 mt-6">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="round-btn footer-social flex">{s.icon}</a>
                </li>
              ))}
            </ul>
          </div>

          <InView className="rise grid grid-cols-2 lg:grid-cols-[1fr_0.9fr_1.9fr_1.3fr] gap-x-6 md:gap-x-10 gap-y-10 mt-12 md:mt-16">
            <Column title="Shop"><LinkList items={links.shop} /></Column>
            <Column title="Occasions"><LinkList items={links.occasions} /></Column>
            <Column title="Help" className="col-span-2 sm:col-span-1">
              <LinkList items={helpLinks} className="columns-2 gap-x-4" />
            </Column>
            <Column title="Say hello" className="col-span-2 sm:col-span-1">
              <ul className="mb-5">
                <li className="flex items-start gap-2.5 py-1.5">
                  <MapPin className="w-4 h-4 mt-1 text-[#D81B60] shrink-0" aria-hidden="true" />{address}
                </li>
                <li>
                  <a href={`tel:+91${phone}`} className="footer-contact">
                    <Phone className="w-4 h-4 mt-1 text-[#D81B60] shrink-0" aria-hidden="true" />+91 {phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${email}`} className="footer-contact">
                    <Mail className="w-4 h-4 mt-1 text-[#D81B60] shrink-0" aria-hidden="true" /><span className="[overflow-wrap:anywhere]">{email}</span>
                  </a>
                </li>
              </ul>
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-tag btn-tag-sm">
                <WhatsAppIcon className="w-4 h-4" />Chat with us
              </a>
              <p className="text-sm mt-3">Every day, 10 AM to 9 PM</p>
            </Column>
          </InView>

          <div className="mt-14 text-center">
            <p className="font-semibold mb-4">We accept</p>
          <div className="flex flex-wrap gap-2.5 sm:gap-3 justify-center max-w-[300px] sm:max-w-none mx-auto">
            <span className="w-14 sm:w-16 h-10 bg-white rounded-lg border border-[#F8BBD0]/60 shadow-sm flex items-center justify-center">
              <Image src="/icons/Visa.svg" alt="Visa" width={30} height={11} />
            </span>
            <span className="w-14 sm:w-16 h-10 bg-white rounded-lg border border-[#F8BBD0]/60 shadow-sm flex items-center justify-center">
              <Image src="/icons/mastercard.svg" alt="Mastercard" width={22} height={14} />
            </span>
            <span className="w-14 sm:w-16 h-10 bg-white rounded-lg border border-[#F8BBD0]/60 shadow-sm flex items-center justify-center font-black text-xs sm:text-[13px] tracking-tight text-gray-800">
              UPI
            </span>
            <span className="w-14 sm:w-16 h-10 bg-white rounded-lg border border-[#F8BBD0]/60 shadow-sm flex items-center justify-center text-xs sm:text-[13px] font-bold">
              <span className="text-[#0B4EA2]">Ru</span><span className="text-[#F58220]">Pay</span>
            </span>
            <span className="w-14 sm:w-16 h-10 bg-white rounded-lg border border-[#F8BBD0]/60 shadow-sm flex items-center justify-center text-xs sm:text-[13px] font-bold">
              <span className="text-[#002E6E]">pay</span><span className="text-[#00BAF2]">tm</span>
            </span>
            <span className="w-16 sm:w-20 h-10 bg-white rounded-lg border border-[#F8BBD0]/60 shadow-sm flex items-center justify-center gap-1 px-1">
              <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#5F259F] text-white text-[7px] sm:text-[8px] font-bold flex items-center justify-center shrink-0">₹</span>
              <span className="text-[10px] sm:text-[11px] font-bold text-[#5F259F] whitespace-nowrap">PhonePe</span>
            </span>
            <span className="w-14 sm:w-16 h-10 bg-white rounded-lg border border-[#F8BBD0]/60 shadow-sm flex items-center justify-center">
              <Image src="/icons/googlePay.svg" alt="Google Pay" width={26} height={12} />
            </span>
          </div>
          </div>

          <p className="text-center text-sm mt-12 pt-6 border-t-2 border-dashed border-[#D81B60]/25">
            © {new Date().getFullYear()} Combo Vibes. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

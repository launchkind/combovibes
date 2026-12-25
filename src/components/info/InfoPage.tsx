import Link from "next/link";
import type { ReactNode } from "react";
import CordText from "@/components/ui/cord/CordText";
import CordDivider from "@/components/ui/cord/CordDivider";
import { POLICY, getStoreInfo } from "@/lib/store-info";

type Props = { title: string; intro: ReactNode; children: ReactNode; wide?: boolean };

/** Shared frame for About, Contact, FAQ and the policy pages. */
export default async function InfoPage({ title, intro, children, wide }: Props) {
  const { whatsapp } = await getStoreInfo();
  return (
    <main className="px-5 sm:px-8 pt-10 md:pt-16 pb-16">
      <header className="text-center max-w-[720px] mx-auto mb-10 md:mb-14">
        <CordText as="h1" immediate text={title} color="#D81B60" className="text-[50px] sm:text-[68px] md:text-[84px]" />
        <p className="text-base md:text-lg text-cv-gray leading-relaxed mt-4 text-balance">{intro}</p>
      </header>

      <div className={`${wide ? "max-w-[1120px]" : "max-w-[960px]"} mx-auto`}>{children}</div>

      <aside className="text-center mt-14 md:mt-20">
        <CordDivider />
        <h2 className="text-xl md:text-2xl font-semibold text-cv-charcoal mt-8">Need a hand?</h2>
        <p className="text-cv-gray mt-2 mb-6">We reply on WhatsApp {POLICY.supportHours}.</p>
        <div className="flex flex-wrap justify-center gap-5">
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-tag">Chat on WhatsApp</a>
          <Link href="/shop" className="btn-tag btn-tag-light">Browse gifts</Link>
        </div>
      </aside>
    </main>
  );
}

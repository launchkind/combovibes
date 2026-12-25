import InView from "@/components/ui/cord/InView";
import { LockPicture, MendedGiftPicture, RosettePicture, TagPicture, VanPicture } from "@/components/ui/cord/ThreadPictures";

const badges = [
  { Picture: RosettePicture, label: "Premium Quality", sub: "Best quality products" },
  { Picture: LockPicture, label: "Secure Payment", sub: "100% secure payment" },
  { Picture: VanPicture, label: "Fast Delivery", sub: "Quick delivery at your door" },
  { Picture: TagPicture, label: "Best Price", sub: "Affordable prices" },
  { Picture: MendedGiftPicture, label: "Damage Cover", sub: "Replaced or refunded" },
];

export default function TrustBadges() {
  return (
    <section className="scallop-band my-10 md:my-14">
      <InView className="rise max-w-[1320px] mx-auto px-5 sm:px-8 py-14 grid grid-cols-2 md:grid-cols-5 gap-x-4 gap-y-10">
        {badges.map(({ Picture, label, sub }, i) => (
          <div key={label} className="thread-pic-host flex flex-col items-center text-center last:col-span-2 md:last:col-span-1">
            <Picture at={0.2 + i * 0.2} className="w-24 h-24 md:w-28 md:h-28 mb-4" />
            <p className="font-bold text-cv-charcoal leading-tight">{label}</p>
            <p className="text-sm text-cv-gray mt-1">{sub}</p>
          </div>
        ))}
      </InView>
    </section>
  );
}

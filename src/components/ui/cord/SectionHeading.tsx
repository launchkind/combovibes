import CordText from "./CordText";

type Props = { title: string; description?: string | null; color?: string | null };

export default function SectionHeading({ title, description, color }: Props) {
  // Descriptions are typed in the admin panel and sometimes carry **markdown** marks.
  const copy = description?.replace(/\*\*/g, "").trim();
  return (
    <div className="text-center mb-7 md:mb-10">
      <CordText text={title} color={color || "#D81B60"} className="text-[46px] sm:text-[60px] md:text-[76px]" />
      {copy && (
        <p className="text-sm md:text-base text-cv-gray leading-relaxed mt-2 max-w-[56ch] mx-auto line-clamp-3 text-balance">
          {copy}
        </p>
      )}
    </div>
  );
}

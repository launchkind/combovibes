import InView from "@/components/ui/cord/InView";
import Thread from "@/components/ui/cord/Thread";

const FUR = "#B4713C";
const PINK = "#D81B60";
const CREAM = "#FFF1E3";

const HEART = "M0 9C-7 4-11 0-11-5-11-12-2-12 0-5 2-12 11-12 11-5 11 0 7 4 0 9";

/**
 * Teddy drawn from thread, like the headings. It stitches itself when scrolled
 * to, waves hello, and waves again when hovered or tapped.
 */
export default function ThreadTeddy({ className }: { className?: string }) {
  return (
    <InView className={className} aria-hidden="true">
      <svg viewBox="20 6 200 229" className="teddy cord-line block w-full h-auto overflow-visible">
        <Thread color={FUR} at={0.5} fill={CREAM} d="M82 58C66 54 57 41 62 28 67 14 87 12 95 25 98 30 99 36 98 43" />
        <Thread color={FUR} at={0.6} fill={CREAM} d="M158 58C174 54 183 41 178 28 173 14 153 12 145 25 142 30 141 36 142 43" />
        <g className="teddy-arm">
          <Thread color={FUR} at={1.2} fill={CREAM} d="M150 130C165 129 176 118 183 105 188 96 202 98 204 109 206 122 190 144 164 154" />
        </g>
        <Thread color={FUR} at={0.9} time={0.8} fill={CREAM} d="M92 119C74 135 66 160 70 184 74 208 94 221 120 221 146 221 166 208 170 184 174 160 166 135 148 119" />
        <Thread color={FUR} at={0.2} time={0.9} fill={CREAM} d="M120 126C90 126 69 107 69 82 69 55 92 38 120 38 148 38 171 55 171 82 171 107 150 126 120 126" />
        <Thread color={FUR} at={1.4} fill={CREAM} d="M76 232C62 232 53 222 53 210 53 197 63 188 76 188 89 188 99 197 99 210 99 222 90 232 76 232" />
        <Thread color={FUR} at={1.5} fill={CREAM} d="M164 232C150 232 141 222 141 210 141 197 151 188 164 188 177 188 187 197 187 210 187 222 178 232 164 232" />
        <Thread color={FUR} at={1.1} time={0.4} fill="#FFFFFF" d="M120 114C107 114 98 107 98 97 98 87 108 81 120 81 132 81 142 87 142 97 142 107 133 114 120 114" />

        <g className="thread-felt" style={{ animationDelay: "1.5s" }}>
          <g className="teddy-eyes" fill="#4A2A18">
            <circle cx="100" cy="74" r="4.2" />
            <circle cx="140" cy="74" r="4.2" />
          </g>
          <path d="M113 89C113 85 127 85 127 89 127 93 122 95 120 95 118 95 113 93 113 89" style={{ fill: "#4A2A18" }} />
          <path d="M120 95V99M120 99C117 105 110 105 108 100M120 99C123 105 130 105 132 100" fill="none" stroke="#4A2A18" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="84" cy="92" rx="7" ry="4.5" fill="#F8BBD0" />
          <ellipse cx="156" cy="92" rx="7" ry="4.5" fill="#F8BBD0" />
          <path transform="translate(76 211)" d={HEART} style={{ fill: "#F48FB1" }} />
          <path transform="translate(164 211)" d={HEART} style={{ fill: "#F48FB1" }} />
        </g>

        <g className="teddy-heart">
          <Thread at={1.9} time={0.7} color={PINK} fill="#F06292" d="M120 196C103 184 89 173 89 159 89 143 111 139 120 154 129 139 151 143 151 159 151 173 137 184 120 196" />
        </g>
        <Thread color={FUR} at={1.6} time={0.5} fill={CREAM} d="M80 133C63 143 58 160 69 170 79 178 94 175 100 166 104 159 97 152 90 154" />
        <Thread at={2.2} color={PINK} fill="#F8BBD0" d="M120 129C111 117 94 117 95 128 96 139 111 137 120 129 129 137 144 139 145 128 146 117 129 117 120 129" />

        <g fill="none" stroke={PINK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <g transform="translate(40 60)"><path className="teddy-love" d={HEART} /></g>
          <g transform="translate(208 52) scale(.8)"><path className="teddy-love" style={{ animationDelay: "3.1s" }} d={HEART} /></g>
          <g transform="translate(28 116) scale(.65)"><path className="teddy-love" style={{ animationDelay: "3.4s" }} d={HEART} /></g>
        </g>
      </svg>
    </InView>
  );
}

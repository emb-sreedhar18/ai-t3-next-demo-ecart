import { useId } from "react";
import type { ProductKind } from "../domain/shop";

export default function ProductArt({ kind, color }: { kind: ProductKind; color: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 280" fill="none" aria-hidden="true" className={`product-art art-${kind}`}>
      <defs>
        <linearGradient id={`${id}-shade`} x1="65" y1="50" x2="250" y2="260" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" stopOpacity=".3" /><stop offset=".5" stopColor="white" stopOpacity="0" /><stop offset="1" stopColor="black" stopOpacity=".3" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <ellipse cx="160" cy="247" rx="83" ry="10" fill="#202820" opacity=".13" filter={`url(#${id}-shadow)`} />
      <g fill={color} strokeLinejoin="round">
        {kind === "headphones" && <g transform="rotate(-16 160 145)">
          <path d="M81 160v-46a79 79 0 0 1 158 0v46" stroke="#1f2c23" strokeWidth="20" />
          <path d="M81 142v-28a79 79 0 0 1 158 0v28" stroke={color} strokeWidth="15" />
          <path d="M94 111a66 66 0 0 1 132 0" stroke="#849180" strokeWidth="5" />
          <rect x="64" y="130" width="49" height="93" rx="23" fill="#26362c" />
          <rect x="207" y="130" width="49" height="93" rx="23" fill="#26362c" />
          <rect x="59" y="135" width="42" height="83" rx="20" />
          <rect x="219" y="135" width="42" height="83" rx="20" />
          <path d="M75 151v43m160-43v43" stroke="white" strokeOpacity=".15" strokeWidth="2" />
          <path d="M80 224v8m159-8v8" stroke="#b5ac8b" strokeWidth="3" />
        </g>}
        {kind === "backpack" && <g transform="rotate(8 160 140)">
          <path d="M138 62v-9a22 22 0 0 1 44 0v9" stroke="#7b5c3c" strokeWidth="9" />
          <path d="M104 84c-23 42-26 104-17 145m129-145c23 42 26 104 17 145" stroke="#796246" strokeWidth="13" />
          <rect x="89" y="58" width="142" height="184" rx="38" />
          <path d="M103 104c20-12 94-12 114 0" stroke="#7b5c3c" strokeWidth="3" />
          <rect x="107" y="150" width="106" height="71" rx="15" fill="#a17c55" />
          <path d="M111 168h98" stroke="#d3ba99" strokeWidth="3" />
          <rect x="147" y="112" width="27" height="18" rx="2" fill="#eee0c8" />
          <path d="M201 102v17" stroke="#e1cfb1" strokeWidth="4" />
        </g>}
        {kind === "lamp" && <g>
          <ellipse cx="161" cy="235" rx="60" ry="11" fill="#9d4c30" />
          <path d="M160 112v119" stroke="#9d4c30" strokeWidth="11" />
          <path d="M160 112v119" stroke={color} strokeWidth="6" />
          <path d="M78 127c4-63 40-91 82-91s78 28 82 91Z" />
          <ellipse cx="160" cy="127" rx="82" ry="12" fill="#9d4c30" />
          <ellipse cx="160" cy="128" rx="61" ry="5" fill="#f3d9b7" />
          <path d="M179 143v48" stroke="#855d46" strokeWidth="2" />
          <circle cx="179" cy="194" r="4" fill="#855d46" />
        </g>}
        {kind === "sneakers" && <g transform="rotate(-12 160 150)">
          <path d="m73 110 37-27 56 48 68 18c16 4 25 16 25 32v13H65c-7-32-3-60 8-84Z" fill="#c7c7b9" transform="translate(8 -23)" />
          <path d="m64 142 39-28 55 48 76 16c17 4 27 16 27 35v12H56c-3-31-1-60 8-83Z" />
          <path d="M56 212h205v17c-53 9-151 8-205 0Z" fill="#fbfaf4" />
          <path d="m110 141 36 23m-45-14 35 23m-44-13 34 22" stroke="white" strokeWidth="5" />
          <path d="m166 175 19 23 25-12" stroke="#83917d" strokeWidth="8" />
          <path d="M63 226h188" stroke="#b8b8aa" strokeWidth="2" />
        </g>}
        {kind === "watch" && <g transform="rotate(25 160 140)">
          <rect x="134" y="24" width="52" height="230" rx="12" />
          <path d="M141 32v210m38-210v210" stroke="#e6c6a0" strokeDasharray="3 4" />
          <circle cx="160" cy="140" r="58" fill="#a6a99f" />
          <circle cx="160" cy="140" r="52" fill="#faf8ef" />
          <path d="M160 95v9m0 72v9m-45-45h9m72 0h9" stroke="#575b50" strokeWidth="2" />
          <path d="M160 112v28l21 13" stroke="#333d32" strokeWidth="3" strokeLinecap="round" />
          <circle cx="160" cy="140" r="4" fill="#b8955b" />
          <rect x="217" y="133" width="7" height="14" rx="2" fill="#96988f" />
        </g>}
        {kind === "chair" && <g>
          <path d="m104 184-18 61m135-61 16 61M98 117l-11 71m135-71 15 71" stroke="#a27e52" strokeWidth="11" />
          <rect x="103" y="54" width="116" height="120" rx="32" transform="rotate(-5 160 114)" />
          <path d="M99 164c29-9 88-9 122 0l8 34H93Z" fill="#59684f" />
          <rect x="91" y="158" width="140" height="36" rx="16" />
          <path d="M81 143h32m99 0h29" stroke="#b38e61" strokeWidth="11" strokeLinecap="round" />
          <path d="M116 71c15-7 58-10 78-6" stroke="white" strokeOpacity=".15" strokeWidth="3" />
        </g>}
        {kind === "bottle" && <g transform="rotate(12 160 140)">
          <rect x="137" y="31" width="46" height="29" rx="7" fill="#605846" />
          <path d="M137 59h46v15c0 12 19 17 19 34v118a15 15 0 0 1-15 15h-54a15 15 0 0 1-15-15V108c0-17 19-22 19-34Z" />
          <path d="M131 110v109" stroke="white" strokeOpacity=".18" strokeWidth="7" strokeLinecap="round" />
          <path d="M144 177h32m-25 7h18" stroke="#f6e5cf" strokeWidth="2" />
        </g>}
        {kind === "keyboard" && <g transform="translate(23 70) rotate(-12 137 70)">
          <rect x="0" y="0" width="274" height="136" rx="10" fill="#aaa594" />
          <rect x="0" y="0" width="274" height="126" rx="10" />
          {Array.from({ length: 4 }, (_, row) => Array.from({ length: 12 }, (_, col) =>
            <rect key={`${row}-${col}`} x={9 + col * 21.5} y={9 + row * 22} width="18" height="18" rx="3" fill={col === 0 && row === 0 ? "#8b9a7f" : (col > 9 ? "#b3b09e" : "#f1eee5")} stroke="#aaa594" strokeWidth=".7" />,
          ))}
          <rect x="75" y="99" width="127" height="18" rx="3" fill="#f1eee5" />
          <rect x="10" y="99" width="56" height="18" rx="3" fill="#b3b09e" />
          <rect x="211" y="99" width="53" height="18" rx="3" fill="#8b9a7f" />
        </g>}
      </g>
      <path d="M0 0h320v280H0z" fill={`url(#${id}-shade)`} style={{ mixBlendMode: "soft-light" }} opacity=".3" />
    </svg>
  );
}

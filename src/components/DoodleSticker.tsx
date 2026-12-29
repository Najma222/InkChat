"use client";

import { getFontEmbedCSS, toPng } from "html-to-image";
import type { ReactNode } from "react";
import type { DoodleStickerData, StickerArchetype, StickerExpression } from "@/types/inkchat";

const INK = "#18181B";

/* ---------- Faces: drawn around 0,0 and roughly 60 wide ---------- */

const star = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

const FACES: Record<StickerExpression, ReactNode> = {
  shocked: (
    <>
      <path d="M-24 -20 q7 -7 14 -3 M10 -23 q8 -4 14 3" fill="none" />
      <circle cx="-15" cy="-4" r="10" fill="#fff" />
      <circle cx="15" cy="-4" r="10" fill="#fff" />
      <circle cx="-14" cy="-3" r="2.5" fill={INK} />
      <circle cx="14" cy="-3" r="2.5" fill={INK} />
      <ellipse cx="0" cy="19" rx="7" ry="9" fill={INK} />
    </>
  ),
  smug: (
    <>
      <path d="M-25 -13 l16 3 M8 -19 q9 -6 17 1" fill="none" />
      <path d="M-25 -4 h18 a9 9 0 0 1 -18 0z M7 -4 h18 a9 9 0 0 1 -18 0z" fill="#fff" />
      <circle cx="-12" cy="0" r="2.8" fill={INK} />
      <circle cx="20" cy="0" r="2.8" fill={INK} />
      <path d="M-9 16 q13 8 21 -5 M10 8 q4 1 5 5" fill="none" />
    </>
  ),
  panicked: (
    <>
      <path d="M-25 -13 l12 -7 M25 -13 l-12 -7" fill="none" />
      <circle cx="-15" cy="-3" r="9" fill="#fff" />
      <circle cx="15" cy="-3" r="7" fill="#fff" />
      <circle cx="-17" cy="-1" r="2" fill={INK} />
      <circle cx="13" cy="-2" r="2" fill={INK} />
      <path d="M-15 18 q4 -8 8 0 t8 0 t8 0 t6 -2" fill="none" />
      <path d="M31 -20 q8 11 0 14 q-8 -3 0 -14z" fill="#7DD3FC" strokeWidth="2.5" />
    </>
  ),
  genius: (
    <>
      <polygon points={star(-14, -4, 12)} fill="#fff" strokeWidth="2.8" />
      <polygon points={star(14, -4, 12)} fill="#fff" strokeWidth="2.8" />
      <path d="M-13 11 h26 q-2 15 -13 15 t-13 -15z" fill="#fff" />
    </>
  ),
  dramatic: (
    <>
      <path d="M-25 -16 q8 -8 15 -1 M10 -17 q8 -7 15 1" fill="none" />
      <path d="M-23 -4 q8 8 15 0 M8 -4 q8 8 15 0" fill="none" />
      <path d="M-19 5 v15 q4 5 7 0 v-15 M12 5 v15 q4 5 7 0 v-15" fill="#7DD3FC" strokeWidth="2.5" />
      <path d="M-7 26 q0 -15 7 -15 t7 15z" fill={INK} />
    </>
  ),
  laughing: (
    <>
      <path d="M-24 -10 l13 7 l-13 7 M24 -10 l-13 7 l13 7" fill="none" />
      <path d="M-15 10 h30 q-1 18 -15 18 t-15 -18z" fill={INK} />
      <path d="M-7 24 q7 -6 14 0" fill="none" stroke="#FF6B6B" />
      <path d="M-31 2 q-8 9 -1 12 q7 -2 1 -12z" fill="#7DD3FC" strokeWidth="2.5" />
    </>
  ),
  sleepy: (
    <>
      <path d="M-24 -3 q8 7 16 0 M8 -3 q8 7 16 0" fill="none" />
      <ellipse cx="0" cy="16" rx="5" ry="6" fill={INK} />
      <path d="M22 -32 h9 l-9 10 h9 M37 -46 h7 l-7 8 h7" fill="none" strokeWidth="2.8" />
    </>
  ),
  lovestruck: (
    <>
      <path d="M-15 7 C-31 -5 -25 -18 -15 -10 C-5 -18 1 -5 -15 7z M15 7 C31 -5 25 -18 15 -10 C5 -18 -1 -5 15 7z" fill="#FF6B6B" strokeWidth="2.8" stroke={INK} />
      <path d="M-11 15 q11 13 22 0" fill="none" />
    </>
  ),
};

/* ---------- Bodies: 200 x 200, [art, faceX, faceY, faceScale] ---------- */

const legs = (y: number, l = 84, r = 116) => (
  <path d={`M${l} ${y} v${184 - y} q-1 4 -12 4 M${r} ${y} v${184 - y} q1 4 12 4`} fill="none" />
);

type Body = [(c: string) => ReactNode, number, number, number];

const BODIES: Record<StickerArchetype, Body> = {
  "scribble-thinker": [
    (c) => (
      <>
        {legs(144)}
        <path d="M54 104 q-20 10 -22 30" fill="none" />
        <path d="M100 48 C140 46 156 74 152 102 C150 136 128 152 98 151 C64 150 47 128 48 98 C49 68 66 49 100 48z" fill={c} />
        <path d="M70 58 q-8 -20 8 -22 q-2 -16 14 -12 q8 -14 18 -2 q16 -6 16 10 q14 2 6 16 M80 52 q4 -18 14 -8 t14 -4 t12 10" fill="none" />
        <path d="M150 118 q18 14 2 28 q-12 8 -26 -4" fill="#fff" />
        <circle cx="160" cy="54" r="5" fill="#fff" />
        <path d="M160 34 q-8 -14 8 -16 q8 -10 16 0 q12 4 4 14 q-4 8 -14 5 q-10 5 -14 -3z" fill="#fff" />
      </>
    ),
    100, 98, 1.05,
  ],
  "crown-blob": [
    (c) => (
      <>
        {legs(152)}
        <path d="M46 114 q-20 0 -22 -18 M154 114 q20 0 22 -18" fill="none" />
        <path d="M100 60 C136 58 158 88 158 120 C158 148 140 160 100 160 C60 160 42 148 42 120 C42 88 64 62 100 60z" fill={c} />
        <path d="M64 66 L58 26 L80 44 L100 16 L120 44 L142 26 L136 66 q-36 -10 -72 0z" fill="#FFE066" />
        <circle cx="100" cy="50" r="4.5" fill="#FF6B6B" />
        <circle cx="58" cy="24" r="4" fill="#fff" />
        <circle cx="100" cy="14" r="4" fill="#fff" />
        <circle cx="142" cy="24" r="4" fill="#fff" />
      </>
    ),
    100, 112, 1.1,
  ],
  "detective-specs": [
    (c) => (
      <>
        {legs(156)}
        <path d="M58 116 q-24 4 -26 26" fill="none" />
        <path d="M56 158 q-2 -28 14 -34 h60 q16 6 14 34z" fill="#D6B98C" />
        <path d="M86 126 l14 16 l14 -16" fill="#fff" />
        <path d="M100 48 C134 48 148 70 146 94 C144 122 124 134 100 134 C76 134 56 122 54 94 C52 70 66 48 100 48z" fill={c} />
        <path d="M44 60 q56 -20 112 0 q8 6 -6 9 q-50 -14 -100 0 q-14 -3 -6 -9z" fill="#D6B98C" />
        <path d="M62 54 q0 -36 38 -36 t38 36 q-38 -11 -76 0z" fill="#D6B98C" />
        <path d="M63 46 q37 -11 74 0" fill="none" />
        <path d="M144 138 q14 4 18 -8" fill="none" />
        <circle cx="168" cy="106" r="17" fill="#E0F7FA" />
        <path d="M164 123 l-4 20 M160 100 q3 -6 9 -6" fill="none" />
      </>
    ),
    100, 94, 1,
  ],
  "lightning-twist": [
    (c) => (
      <>
        <path d="M58 104 q-22 -4 -26 -24 M146 92 q22 -2 26 -24" fill="none" />
        <path d="M112 12 L46 104 q-3 6 4 6 L84 112 L66 184 q0 6 6 2 L156 82 q4 -7 -4 -7 L118 74 L128 18 q-6 -14 -16 -6z" fill={c} />
        <path d="M24 40 l14 8 M20 58 h14 M178 126 l-14 -6 M172 144 l-12 -10" fill="none" />
      </>
    ),
    101, 92, 0.86,
  ],
  "skeptical-cat": [
    (c) => (
      <>
        <path d="M146 158 q36 2 30 -30 q-3 -14 -13 -6" fill="none" />
        <path d="M60 182 q-8 -52 40 -54 q48 2 40 54z" fill={c} />
        <path d="M86 182 v-16 M114 182 v-16" fill="none" />
        <path d="M50 92 L48 28 q2 -6 8 -1 L80 48 q20 -6 40 0 L144 27 q6 -5 8 1 L150 92 C152 124 130 138 100 138 C70 138 48 124 50 92z" fill={c} />
        <path d="M59 42 l3 20 l12 -8z M141 42 l-3 20 l-12 -8z" fill="#fff" />
        <path d="M96 48 v11 M104 48 v11 M42 100 h-22 M44 111 l-20 6 M158 100 h22 M156 111 l20 6" fill="none" />
      </>
    ),
    100, 94, 1.05,
  ],
  "trophy-mic": [
    (c) => (
      <>
        <path d="M52 48 q-30 -4 -26 24 q4 28 38 30 M148 48 q30 -4 26 24 q-4 28 -38 30" fill="none" />
        <path d="M90 130 h20 v24 h-20z" fill={c} />
        <path d="M62 186 v-16 q0 -14 14 -16 h48 q14 2 14 16 v16z" fill="#fff" />
        <path d="M50 34 h100 q4 98 -50 98 t-50 -98z" fill={c} />
        <path d="M44 24 h112 q6 0 6 6 t-6 6 h-112 q-6 0 -6 -6 t6 -6z" fill="#fff" />
        <path d="M158 178 l10 -36" fill="none" strokeWidth="8" />
        <circle cx="171" cy="131" r="13" fill="#FF6B6B" />
        <path d="M162 127 l18 8 M168 120 l6 22" fill="none" strokeWidth="2" />
        <path d="M80 171 h40" fill="none" />
      </>
    ),
    100, 72, 1,
  ],
  "book-buddy": [
    (c) => (
      <>
        {legs(154)}
        <path d="M44 104 q-20 4 -20 -20 M158 104 q22 -6 20 18" fill="none" />
        <path d="M144 34 h10 q6 0 6 6 v106 q0 8 -8 8 h-8z" fill="#fff" />
        <path d="M150 38 v110" fill="none" strokeWidth="2" />
        <path d="M52 30 h84 q10 0 10 10 v106 q0 10 -10 10 h-84 q-10 0 -10 -10 v-106 q0 -10 10 -10z" fill={c} />
        <path d="M58 31 v124" fill="none" />
        <path d="M112 30 v28 l9 -8 l9 8 v-28z" fill="#FF6B6B" />
        <path d="M74 134 h46" fill="none" />
      </>
    ),
    102, 94, 1,
  ],
  "brain-flex": [
    (c) => (
      <>
        {legs(144)}
        <path d="M50 112 Q22 122 20 98 Q18 84 28 76 q10 -2 10 8 q-6 14 14 14z M150 112 Q178 122 180 98 Q182 84 172 76 q-10 -2 -10 8 q6 14 -14 14z" fill={c} />
        <path d="M100 38 Q112 22 128 34 Q146 32 148 52 Q164 62 156 82 Q168 100 152 114 Q152 138 128 138 Q114 154 100 142 Q86 154 72 138 Q48 138 48 114 Q32 100 44 82 Q36 62 52 52 Q54 32 72 34 Q88 22 100 38z" fill={c} />
        <path d="M100 38 v18 M74 48 q12 2 8 14 M126 48 q-12 2 -8 14 M56 72 q10 -4 14 4 M144 72 q-10 -4 -14 4 M100 142 v-8 M66 124 q8 -8 14 0 M134 124 q-8 -8 -14 0" fill="none" />
      </>
    ),
    100, 92, 0.92,
  ],
  "chai-glass": [
    (c) => (
      <>
        {legs(162)}
        <path d="M54 110 q-22 0 -24 -22 M146 110 q22 0 24 -22" fill="none" />
        <path d="M50 52 h100 l-12 104 q-2 10 -12 10 h-52 q-10 0 -12 -10z" fill="#fff" />
        <path d="M54 70 q12 -8 23 0 t23 0 t23 0 t23 0 l-10 84 q-2 8 -10 8 h-52 q-8 0 -10 -8z" fill={c} />
        <path d="M76 40 q-8 -10 0 -18 t0 -14 M100 38 q-8 -10 0 -18 t0 -14 M124 40 q-8 -10 0 -18 t0 -14" fill="none" />
      </>
    ),
    100, 106, 0.98,
  ],
  "auto-rickshaw": [
    (c) => (
      <>
        <path d="M30 118 q-4 -76 40 -80 h62 q34 2 40 78z" fill="#FFE066" />
        <path d="M46 112 q0 -56 28 -58 h54 q22 2 28 58z" fill="#fff" />
        <path d="M22 116 h156 q8 0 7 10 l-5 30 q-2 8 -10 8 h-140 q-8 0 -10 -8 l-5 -30 q-1 -10 7 -10z" fill={c} />
        <circle cx="52" cy="166" r="17" fill="#fff" />
        <circle cx="148" cy="166" r="17" fill="#fff" />
        <circle cx="52" cy="166" r="4" fill={INK} />
        <circle cx="148" cy="166" r="4" fill={INK} />
        <circle cx="36" cy="134" r="7" fill="#FFF7C2" />
        <circle cx="164" cy="134" r="7" fill="#FFF7C2" />
        <path d="M78 140 h44 M100 38 v-14 M100 24 l16 5 l-16 6" fill="none" />
      </>
    ),
    100, 84, 0.9,
  ],
  "plot-ghost": [
    (c) => (
      <>
        <path d="M44 110 q-22 -2 -26 -26 q8 -8 14 2 q2 8 14 6z M156 110 q22 -2 26 -26 q-8 -8 -14 2 q-2 8 -14 6z" fill={c} />
        <path d="M44 178 V84 Q46 26 100 24 Q154 26 156 84 V178 q-9 12 -19 0 t-18 0 t-19 0 t-19 0 t-18 0 t-19 0z" fill={c} />
        <path d="M66 58 q8 -14 22 -17" fill="none" stroke="#fff" />
        <path d="M80 140 h40 M86 152 h28" fill="none" />
      </>
    ),
    100, 90, 1.12,
  ],
  "bright-bulb": [
    (c) => (
      <>
        <path d="M48 104 q-22 6 -24 26 M152 104 q22 6 24 26" fill="none" />
        <path d="M100 24 C138 24 158 52 156 82 C154 112 130 118 126 146 H74 C70 118 46 112 44 82 C42 52 62 24 100 24z" fill={c} />
        <path d="M76 146 h48 q5 0 5 6 t-5 6 h-48 q-5 0 -5 -6 t5 -6z M80 158 h40 q5 0 5 6 t-5 6 h-40 q-5 0 -5 -6 t5 -6z M90 170 h20 q0 14 -10 14 t-10 -14z" fill="#fff" />
        <path d="M100 6 v8 M40 26 l7 7 M160 26 l-7 7 M18 70 h10 M182 70 h-10" fill="none" />
      </>
    ),
    100, 82, 1.1,
  ],
  "owl-scholar": [
    (c) => (
      <>
        <path d="M82 178 v10 M118 178 v10 M74 189 h16 M110 189 h16" fill="none" />
        <path d="M46 66 q-4 -20 4 -28 q14 6 24 12 q26 -8 52 0 q10 -6 24 -12 q8 8 4 28 q10 34 4 68 q-8 46 -58 46 t-58 -46 q-6 -34 4 -68z" fill={c} />
        <path d="M46 104 q-24 18 -10 52 q14 -4 16 -20 M154 104 q24 18 10 52 q-14 -4 -16 -20" fill={c} />
        <path d="M78 140 q8 8 15 0 q7 8 14 0 q7 8 15 0 M85 156 q7 8 15 0 q8 8 15 0" fill="none" />
        <path d="M100 12 L156 32 L100 50 L44 32z" fill="#3F3F46" />
        <path d="M100 31 L150 38 v22" fill="none" stroke="#FFE066" />
        <circle cx="150" cy="64" r="5" fill="#FFE066" />
      </>
    ),
    100, 92, 1.1,
  ],
  "samosa-snack": [
    (c) => (
      <>
        {legs(158)}
        <path d="M44 118 q-18 -2 -22 -22 M156 118 q18 -2 22 -22" fill="none" />
        <path d="M92 24 q8 -10 16 0 L170 144 q6 16 -10 18 q-60 8 -120 0 q-16 -2 -10 -18z" fill={c} />
        <path d="M36 146 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" />
        <path d="M94 44 l-8 14 M108 50 l5 10" fill="none" />
      </>
    ),
    100, 106, 1,
  ],
  "rocket-idea": [
    (c) => (
      <>
        <path d="M82 152 q-10 22 6 36 q4 -10 12 -4 q8 -6 12 4 q16 -14 6 -36z" fill="#FFE066" />
        <path d="M66 104 q-28 14 -26 50 q14 -10 32 -10z M134 104 q28 14 26 50 q-14 -10 -32 -10z" fill="#fff" />
        <path d="M100 10 C132 34 144 72 138 112 Q136 136 126 152 H74 Q64 136 62 112 C56 72 68 34 100 10z" fill={c} />
        <path d="M75 42 q25 10 50 0" fill="none" />
        <path d="M24 60 h12 M30 54 v12 M168 40 h12 M174 34 v12" fill="none" />
      </>
    ),
    100, 90, 1,
  ],
  "alarm-clock": [
    (c) => (
      <>
        <path d="M66 156 l-14 26 M134 156 l14 26" fill="none" />
        <path d="M40 62 q-16 -30 14 -38 q18 -4 24 12z M160 62 q16 -30 -14 -38 q-18 -4 -24 12z" fill="#fff" />
        <path d="M100 34 v-14 M90 18 h20" fill="none" />
        <circle cx="100" cy="102" r="66" fill={c} />
        <circle cx="100" cy="102" r="52" fill="#fff" />
        <path d="M100 54 v7 M100 143 v7 M52 102 h5 M143 102 h5" fill="none" />
        <path d="M20 84 l-10 -6 M18 104 h-12 M180 84 l10 -6 M182 104 h12" fill="none" />
      </>
    ),
    100, 102, 1.05,
  ],
  "heart-reader": [
    (c) => (
      <>
        {legs(146)}
        <path d="M100 160 C30 116 28 74 40 54 C56 30 88 34 100 58 C112 34 144 30 160 54 C172 74 170 116 100 160z" fill={c} />
        <path d="M52 66 q4 -12 16 -13" fill="none" stroke="#fff" />
        <path d="M100 138 L62 126 V158 L100 170 L138 158 V126z" fill="#fff" />
        <path d="M100 138 v32 M72 138 l18 6 M128 138 l-18 6" fill="none" />
        <path d="M40 104 q-14 24 20 38 M160 104 q14 24 -20 38" fill="none" />
      </>
    ),
    100, 90, 0.98,
  ],
  "pencil-pal": [
    (c) => (
      <>
        <path d="M66 96 q-22 2 -30 -18 M134 96 q22 2 30 -18" fill="none" />
        <path d="M66 46 h68 v88 l-34 54 l-34 -54z" fill={c} />
        <path d="M66 134 q8 -9 17 0 q8 9 17 0 q9 -9 17 0 q9 9 17 0 L100 188z" fill="#FCE3C5" />
        <path d="M91 173 h18 l-9 15z" fill={INK} />
        <path d="M66 32 h68 v16 h-68z" fill="#E4E4E7" />
        <path d="M68 32 q-2 -20 14 -20 h36 q16 0 14 20z" fill="#FF6B6B" />
        <path d="M150 168 q10 -10 18 0 t18 -2" fill="none" />
      </>
    ),
    100, 88, 0.98,
  ],
};

function Mascot({ archetype, expression, color }: { archetype: StickerArchetype; expression: StickerExpression; color: string }) {
  const [art, x, y, s] = BODIES[archetype];
  return (
    <>
      {art(color)}
      <g transform={`translate(${x} ${y}) scale(${s})`}>{FACES[expression]}</g>
    </>
  );
}

const svgProps = {
  stroke: INK,
  strokeWidth: 3.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** Mascot without the die-cut border, for avatars and pickers. */
export function DoodleFace({
  archetype,
  expression = "smug",
  color,
  className,
}: {
  archetype: StickerArchetype;
  expression?: StickerExpression;
  color: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} {...svgProps}>
      <Mascot archetype={archetype} expression={expression} color={color} />
    </svg>
  );
}

export function DoodleSticker({
  sticker,
  elementId,
  size = 150,
}: {
  sticker: DoodleStickerData;
  /** Unique DOM id, used by downloadStickerPng. */
  elementId: string;
  size?: number;
}) {
  const { archetype, expression, caption, accentColor, tilt } = sticker;
  return (
    // The outer box is what gets exported; the tilt sits inside it so corners are not clipped.
    <div id={elementId} className="inline-block p-3" role="img" aria-label={`${caption} (${expression} doodle sticker)`}>
      <div className="flex flex-col items-center" style={{ width: size, transform: `rotate(${tilt}deg)`, filter: "drop-shadow(0 3px 5px rgba(24,24,27,.28))" }}>
        <svg viewBox="-8 -8 216 212" fill="none" width={size * 0.94} height={size * 0.92} {...svgProps}>
          <g className="diecut">
            <Mascot archetype={archetype} expression={expression} color={accentColor} />
          </g>
          <Mascot archetype={archetype} expression={expression} color={accentColor} />
        </svg>
        <div
          className="font-hand relative -mt-3 max-w-full rounded-2xl border-4 border-white px-3 py-1 text-center font-bold leading-tight text-[#18181B]"
          style={{ background: accentColor, fontSize: Math.max(12, size * 0.1), boxShadow: "inset 0 0 0 1.5px #18181B" }}
        >
          {caption}
        </div>
      </div>
    </div>
  );
}

/* ---------- Export ---------- */

let fontCss: Promise<string> | undefined;

export async function elementToPng(elementId: string, backgroundColor?: string) {
  const el = document.getElementById(elementId);
  if (!el) throw new Error(`Missing element ${elementId}`);
  fontCss ??= getFontEmbedCSS(document.body, { preferredFontFormat: "woff2" }).catch(() => "");
  return toPng(el, { pixelRatio: backgroundColor ? 2 : 4, fontEmbedCSS: await fontCss, backgroundColor, filter: (n) => !(n instanceof HTMLElement && "noExport" in n.dataset) });
}

export function saveUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}

export async function downloadStickerPng(elementId: string, filename: string) {
  saveUrl(await elementToPng(elementId), filename.endsWith(".png") ? filename : `${filename}.png`);
}

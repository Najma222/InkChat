import { DoodleFace } from "./DoodleSticker";

/** Original illustration for the empty chat: a reader whose book is coming to life. */
export function ReadingScene() {
  return (
    <div className="relative mx-auto h-[270px] w-full max-w-[400px]" aria-hidden>
      <svg viewBox="0 0 400 270" className="absolute inset-0 h-full w-full" fill="none" stroke="#18181B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M46 214 C10 150 60 70 140 74 C190 20 320 30 344 106 C400 140 376 214 344 222 C260 240 120 236 46 214z" fill="#EFEAFE" stroke="none" />
        <path d="M40 246 H362" />
        {/* plant */}
        <path d="M330 246 l-6 -34 h36 l-6 34z" fill="#FF6B6B" />
        <path d="M342 212 q-4 -30 -24 -38 q0 28 24 38 q-2 -40 10 -52 q12 26 -10 52 q8 -22 28 -24 q-4 22 -28 24z" fill="#4ECDC4" />
        {/* beanbag */}
        <path d="M112 246 C82 236 86 178 128 164 C178 146 250 170 262 206 C270 232 262 246 246 246z" fill="#A78BFA" />
        <path d="M130 184 q-16 14 -12 40" />
        {/* legs */}
        <path d="M196 218 C224 190 246 188 258 206 L280 240 q2 6 18 4 q4 -12 -8 -14 L272 196 C258 170 222 176 184 200z" fill="#3F3F46" />
        <path d="M190 226 C222 214 238 218 250 228 L258 246 h-70z" fill="#52525B" />
        {/* body and head */}
        <path d="M144 222 C138 176 150 154 176 152 C204 152 210 180 206 222z" fill="#FFE066" />
        <path d="M168 154 v-14 h18 v14 q-9 8 -18 0z" fill="#C98B5E" />
        <path d="M152 112 C152 92 200 88 202 114 C203 136 192 146 178 146 C162 146 152 134 152 112z" fill="#C98B5E" />
        <path d="M150 124 C136 92 160 74 184 80 C208 80 212 102 202 112 C188 112 174 106 168 98 C168 110 160 112 158 126 C154 134 150 130 150 124z" fill="#27272A" />
        <circle cx="146" cy="92" r="13" fill="#27272A" />
        <path d="M180 119 q4 4 8 0 M194 119 q3 4 6 0 M184 132 q7 6 12 0" strokeWidth="2.5" />
        {/* book and arm */}
        <path d="M206 186 L238 170 L272 184 L270 152 L238 140 L204 156z" fill="#fff" />
        <path d="M238 170 V140 M214 164 l16 -7 M214 174 l16 -7 M246 153 l16 6 M246 163 l16 6" strokeWidth="2" />
        <path d="M156 174 C160 202 186 206 214 188 q8 -8 -4 -10 C194 186 180 186 176 170" fill="#FFE066" />
        {/* things leaving the book */}
        <path d="M240 128 q4 -16 -6 -26 M256 130 q16 -10 18 -24 M226 130 q-6 -8 -4 -14" strokeDasharray="1 8" />
        <path d="M76 120 h48 q8 0 8 8 v16 q0 8 -8 8 h-30 l-12 11 v-11 h-6 q-8 0 -8 -8 v-16 q0 -8 8 -8z" fill="#fff" />
        <path d="M84 132 h32 M84 141 h20" strokeWidth="2.5" />
      </svg>
      <DoodleFace archetype="plot-ghost" expression="shocked" color="#4ECDC4" className="float-a absolute left-[51%] top-[2%] w-[19%]" />
      <DoodleFace archetype="lightning-twist" expression="genius" color="#FFE066" className="float-b absolute left-[72%] top-[9%] w-[21%]" />
      <DoodleFace archetype="crown-blob" expression="smug" color="#FF6B6B" className="float-c absolute left-[22%] top-0 w-[18%]" />
    </div>
  );
}

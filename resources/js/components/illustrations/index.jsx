// ============================================================
// SIAGA AKADEMIK — Ilustrasi vektor flat mahasiswa Indonesia
// Palet konsisten: navy, biru, baby blue, emas, hijab lembut.
// ============================================================

const C = {
  navy: '#1B2A5E', navy2: '#24306B', navy3: '#2E4BC6',
  blue: '#5B8DEF', baby: '#A9C4EE', soft: '#DCE8FA', softer: '#E4EEFC',
  gold: '#F0B429', goldSoft: '#FCE9C0',
  skin: '#F4C79E', skin2: '#E8B28A', blush: '#F0A98F',
  hair: '#33334F',
  hijabPink: '#F2A6C4', hijabPurple: '#B4A5EA', hijabNavy: '#5B8DEF',
  green: '#B7E0BD', green2: '#A9D8B8',
  white: '#FFFFFF',
  ink: '#33334F',
}

// Wajah sederhana (mata, senyum, blush)
function Face({ x, y, s = 1, surprised = false, sad = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-6.5" cy="-1" r="1.7" fill={C.ink} />
      <circle cx="6.5" cy="-1" r="1.7" fill={C.ink} />
      {surprised ? (
        <>
          <path d="M-9 -6 Q-6.5 -9 -4 -6" stroke={C.ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M4 -6 Q6.5 -9 9 -6" stroke={C.ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <ellipse cx="0" cy="5.5" rx="2.4" ry="3" fill={C.ink} />
        </>
      ) : sad ? (
        <path d="M-4 6.5 Q0 3.5 4 6.5" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M-4 4.5 Q0 8.5 4 4.5" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
      <circle cx="-11.5" cy="3.5" r="2.5" fill={C.blush} opacity="0.65" />
      <circle cx="11.5" cy="3.5" r="2.5" fill={C.blush} opacity="0.65" />
    </g>
  )
}

// Kilau bintang kecil
function Sparkle({ x, y, size = 10, color = C.gold }) {
  const X = Number(x), Y = Number(y), S = Number(size)
  return (
    <path
      d={`M${X} ${Y - S} L${X + S * 0.28} ${Y - S * 0.28} L${X + S} ${Y} L${X + S * 0.28} ${Y + S * 0.28} L${X} ${Y + S} L${X - S * 0.28} ${Y + S * 0.28} L${X - S} ${Y} L${X - S * 0.28} ${Y - S * 0.28} Z`}
      fill={color}
    />
  )
}

// ============================================================
// 1. HERO — 4 mahasiswa di depan gedung kampus
// ============================================================
export function HeroIllustration(props) {
  return (
    <svg viewBox="0 0 560 440" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* tanah */}
      <ellipse cx="280" cy="402" rx="242" ry="27" fill="#D9E7FA" />

      {/* gedung kampus */}
      <g>
        <rect x="242" y="104" width="76" height="230" rx="9" fill="#D2E2F8" />
        <path d="M238 106 L280 62 L322 106 Z" fill={C.navy} />
        <line x1="280" y1="62" x2="280" y2="42" stroke={C.navy} strokeWidth="3" strokeLinecap="round" />
        <path d="M280 42 L308 50 L280 58 Z" fill={C.gold} />
        <circle cx="280" cy="134" r="13" fill={C.white} stroke="#C3D6F1" strokeWidth="2" />
        <path d="M280 134 V126 M280 134 L286 134" stroke={C.navy} strokeWidth="2" strokeLinecap="round" />
        <rect x="170" y="180" width="220" height="152" rx="10" fill="#E4EEFC" />
        <rect x="158" y="164" width="244" height="22" rx="9" fill={C.navy} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={190 + i * 50} y="204" width="24" height="18" rx="4" fill="#A8C6EE" />
            <rect x={190 + i * 50} y="236" width="24" height="18" rx="4" fill="#A8C6EE" />
          </g>
        ))}
        <rect x="263" y="282" width="34" height="50" rx="8" fill={C.navy} />
        <circle cx="280" cy="300" r="3.5" fill={C.gold} />
        <rect x="246" y="332" width="68" height="12" rx="5" fill="#EAF2FC" />
        <rect x="236" y="344" width="88" height="12" rx="5" fill="#DAE8FA" />
      </g>

      {/* semak */}
      <g>
        <circle cx="128" cy="378" r="24" fill={C.green} />
        <circle cx="152" cy="386" r="16" fill={C.green2} />
        <circle cx="436" cy="380" r="22" fill={C.green} />
        <circle cx="412" cy="388" r="14" fill={C.green2} />
      </g>

      {/* Gadis 1 — hijab pink, memegang laptop (tengah kiri) */}
      <g transform="translate(190 398)">
        <rect x="-13" y="-86" width="11" height="62" rx="5.5" fill="#20305F" />
        <rect x="3" y="-86" width="11" height="62" rx="5.5" fill="#20305F" />
        <rect x="-19" y="-28" width="24" height="9" rx="4.5" fill={C.gold} />
        <rect x="-2" y="-28" width="24" height="9" rx="4.5" fill={C.gold} />
        <rect x="-25" y="-158" width="50" height="82" rx="17" fill={C.navy} />
        <rect x="-8" y="-152" width="16" height="44" rx="7" fill={C.white} />
        <rect x="-33" y="-152" width="10" height="46" rx="5" fill={C.navy2} />
        <rect x="23" y="-152" width="10" height="46" rx="5" fill={C.navy2} />
        <circle cx="-30" cy="-104" r="5.5" fill={C.skin} />
        <circle cx="30" cy="-104" r="5.5" fill={C.skin} />
        {/* laptop */}
        <g transform="translate(0 -116)">
          <rect x="-22" y="0" width="44" height="6" rx="3" fill="#16305F" />
          <rect x="-20" y="-30" width="40" height="31" rx="5" fill={C.navy} />
          <rect x="-16" y="-26" width="32" height="23" rx="2.5" fill={C.blue} />
          <rect x="-13" y="-9" width="4" height="6" rx="1.5" fill={C.white} opacity="0.9" />
          <rect x="-6" y="-13" width="4" height="10" rx="1.5" fill={C.white} opacity="0.9" />
          <rect x="1" y="-16" width="4" height="13" rx="1.5" fill={C.gold} />
          <rect x="8" y="-11" width="4" height="8" rx="1.5" fill={C.gold} />
        </g>
        <path d="M-33 -116 Q-24 -120 -22 -110" stroke={C.navy} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M33 -116 Q24 -120 22 -110" stroke={C.navy} strokeWidth="9" strokeLinecap="round" fill="none" />
        {/* kepala + hijab */}
        <circle cx="0" cy="-196" r="26" fill={C.hijabPink} />
        <circle cx="0" cy="-191" r="17.5" fill={C.skin} />
        <path d="M-22 -176 Q0 -162 22 -176 Q20 -156 0 -154 Q-20 -156 -22 -176 Z" fill={C.hijabPink} />
        <path d="M-21 -175 Q0 -168 21 -175 L21 -170 Q0 -161 -21 -170 Z" fill="#E695B8" />
        <Face x="0" y="-191" />
      </g>

      {/* Gadis 2 — hijab ungu, melambai (kiri) */}
      <g transform="translate(92 392)">
        <rect x="-11" y="-80" width="10" height="58" rx="5" fill="#20305F" />
        <rect x="2" y="-80" width="10" height="58" rx="5" fill="#20305F" />
        <rect x="-19" y="-25" width="22" height="8" rx="4" fill={C.gold} />
        <rect x="-4" y="-25" width="22" height="8" rx="4" fill={C.gold} />
        <rect x="-23" y="-148" width="46" height="76" rx="16" fill={C.navy} />
        <rect x="-7" y="-142" width="14" height="40" rx="6" fill={C.white} />
        <rect x="-31" y="-142" width="9" height="42" rx="4.5" fill={C.navy2} />
        <path d="M22 -142 Q31 -138 32 -146" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M32 -146 Q38 -162 30 -174" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="30" cy="-176" r="5.5" fill={C.skin} />
        <circle cx="-27" cy="-98" r="5" fill={C.skin} />
        <circle cx="0" cy="-184" r="24" fill={C.hijabPurple} />
        <circle cx="0" cy="-180" r="16" fill={C.skin} />
        <path d="M-20 -166 Q0 -154 20 -166 Q18 -148 0 -146 Q-18 -148 -20 -166 Z" fill={C.hijabPurple} />
        <Face x="0" y="-180" />
        <Sparkle x="34" y="-196" size="7" />
      </g>

      {/* Mahasiswa pria — memegang buku (kanan tengah) */}
      <g transform="translate(360 396)">
        <rect x="-13" y="-88" width="11" height="64" rx="5.5" fill="#20305F" />
        <rect x="3" y="-88" width="11" height="64" rx="5.5" fill="#20305F" />
        <rect x="-21" y="-28" width="24" height="9" rx="4.5" fill={C.gold} />
        <rect x="-2" y="-28" width="24" height="9" rx="4.5" fill={C.gold} />
        <rect x="-26" y="-160" width="52" height="80" rx="17" fill={C.navy} />
        <rect x="-9" y="-154" width="18" height="42" rx="7" fill={C.white} />
        <path d="M0 -154 L-4 -142 L4 -142 Z" fill={C.gold} />
        <rect x="-34" y="-154" width="10" height="48" rx="5" fill={C.navy2} />
        <rect x="24" y="-154" width="10" height="48" rx="5" fill={C.navy2} />
        {/* buku di depan dada */}
        <g transform="translate(0 -128) rotate(-4)">
          <rect x="-17" y="-12" width="34" height="24" rx="4" fill={C.white} stroke={C.navy} strokeWidth="2.5" />
          <path d="M0 -12 V12" stroke={C.navy} strokeWidth="2" />
          <path d="M-13 -6 H-4 M-13 0 H-4 M4 -6 H13 M4 0 H13" stroke={C.baby} strokeWidth="2" strokeLinecap="round" />
        </g>
        <circle cx="-31" cy="-104" r="5.5" fill={C.skin2} />
        <circle cx="31" cy="-104" r="5.5" fill={C.skin2} />
        <circle cx="0" cy="-196" r="23" fill={C.skin2} />
        <path d="M-23 -200 Q-24 -222 0 -222 Q24 -222 23 -200 Q16 -212 8 -210 Q2 -206 -2 -208 Q-12 -212 -23 -200 Z" fill={C.hair} />
        <path d="M-23 -201 Q-16 -206 -8 -204 M23 -201 Q16 -206 8 -204" stroke={C.hair} strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="0" cy="-224" rx="8" ry="5" fill={C.hair} />
        <Face x="0" y="-194" />
      </g>

      {/* Gadis 3 — hijab biru navy, memegang HP (kanan) */}
      <g transform="translate(462 390)">
        <rect x="-10" y="-72" width="9" height="52" rx="4.5" fill="#20305F" />
        <rect x="2" y="-72" width="9" height="52" rx="4.5" fill="#20305F" />
        <rect x="-17" y="-24" width="20" height="8" rx="4" fill={C.gold} />
        <rect x="-3" y="-24" width="20" height="8" rx="4" fill={C.gold} />
        <rect x="-21" y="-136" width="42" height="70" rx="15" fill={C.navy} />
        <rect x="-6" y="-130" width="12" height="38" rx="5.5" fill={C.white} />
        <rect x="-29" y="-130" width="8" height="40" rx="4" fill={C.navy2} />
        <rect x="21" y="-130" width="8" height="40" rx="4" fill={C.navy2} />
        <rect x="-14" y="-114" width="10" height="14" rx="4" fill={C.blue} transform="rotate(-8 -9 -107)" />
        <circle cx="-25" cy="-88" r="5" fill={C.skin} />
        <circle cx="25" cy="-88" r="5" fill={C.skin} />
        <circle cx="0" cy="-170" r="22" fill={C.hijabNavy} />
        <circle cx="0" cy="-166" r="15" fill={C.skin} />
        <path d="M-18 -152 Q0 -142 18 -152 Q16 -138 0 -136 Q-16 -138 -18 -152 Z" fill={C.hijabNavy} />
        <Face x="0" y="-166" />
      </g>

      {/* Kartu grafik mengambang */}
      <g transform="translate(60 84)">
        <rect width="118" height="88" rx="13" fill={C.white} />
        <rect x="0" y="0" width="118" height="88" rx="13" fill={C.white} />
        <rect x="80" y="84" width="10" height="10" fill="#DCE8FA" rx="2" />
        <rect x="14" y="14" width="56" height="8" rx="4" fill="#D9E3F6" />
        <rect x="14" y="34" width="90" height="40" rx="7" fill="#F2F7FE" />
        <rect x="20" y="58" width="9" height="10" rx="2.5" fill={C.baby} />
        <rect x="34" y="52" width="9" height="16" rx="2.5" fill={C.blue} />
        <rect x="48" y="46" width="9" height="22" rx="2.5" fill={C.baby} />
        <rect x="62" y="40" width="9" height="28" rx="2.5" fill={C.gold} />
        <rect x="76" y="50" width="9" height="18" rx="2.5" fill={C.blue} />
        <Sparkle x="112" y="14" size="7" />
      </g>

      {/* Gelembung nilai A */}
      <g transform="translate(500 158)">
        <circle r="26" fill={C.gold} />
        <circle r="26" fill={C.gold} />
        <text x="0" y="9" textAnchor="middle" fontSize="26" fontWeight="800" fill={C.white} fontFamily="Poppins, sans-serif">A</text>
        <circle cx="22" cy="-18" r="8" fill="#E5484D" />
        <text x="22" y="-14.5" textAnchor="middle" fontSize="10" fontWeight="800" fill={C.white} fontFamily="Poppins, sans-serif">1</text>
      </g>

      <Sparkle x="40" y="212" size="9" />
      <Sparkle x="524" y="86" size="8" />
      <Sparkle x="150" y="46" size="7" />
      <circle cx="516" cy="300" r="5" fill={C.baby} opacity="0.8" />
      <circle cx="44" cy="300" r="4" fill={C.gold} opacity="0.8" />
    </svg>
  )
}

// ============================================================
// 2. LOGIN — mahasiswa belajar dengan topi wisuda
// ============================================================
export function LoginIllustration(props) {
  return (
    <svg viewBox="0 0 460 400" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="230" cy="196" r="178" fill="#DDEAFB" />
      <circle cx="230" cy="196" r="178" fill="#DDEAFB" />
      <ellipse cx="230" cy="342" rx="150" ry="18" fill="#C7DAF4" />

      {/* daun dekoratif */}
      <g>
        <path d="M28 386 Q20 350 4 342 Q34 338 40 376 Z" fill={C.green} />
        <path d="M52 390 Q58 362 76 356 Q60 384 60 392 Z" fill={C.green2} />
        <circle cx="438" cy="370" r="16" fill={C.green} opacity="0.8" />
        <circle cx="416" cy="382" r="10" fill={C.green2} opacity="0.8" />
      </g>

      {/* tumpukan buku di atas meja */}
      <g transform="translate(276 237)">
        <rect x="-34" y="40" width="86" height="15" rx="4" fill={C.navy} />
        <rect x="-28" y="26" width="74" height="15" rx="4" fill={C.gold} />
        <rect x="-36" y="12" width="82" height="15" rx="4" fill={C.blue} />
        <rect x="-24" y="-2" width="58" height="15" rx="4" fill={C.navy2} />
      </g>

      {/* meja */}
      <rect x="72" y="288" width="262" height="16" rx="8" fill="#B9D2F1" />
      <rect x="96" y="304" width="12" height="46" rx="5" fill={C.navy} />
      <rect x="298" y="304" width="12" height="46" rx="5" fill={C.navy} />

      {/* mahasiswa (hijab navy) duduk di belakang meja */}
      <g transform="translate(206 292)">
        <rect x="-40" y="-96" width="80" height="100" rx="20" fill={C.navy} />
        <rect x="-14" y="-88" width="28" height="56" rx="12" fill={C.white} />
        <path d="M-40 -60 Q-56 -52 -52 -12" stroke={C.navy2} strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M40 -60 Q56 -52 52 -12" stroke={C.navy2} strokeWidth="11" strokeLinecap="round" fill="none" />
        <circle cx="-52" cy="-10" r="6" fill={C.skin} />
        <circle cx="52" cy="-10" r="6" fill={C.skin} />
        <circle cx="0" cy="-130" r="30" fill={C.hijabNavy} />
        <circle cx="0" cy="-124" r="20" fill={C.skin} />
        <path d="M-25 -112 Q0 -98 25 -112 Q22 -92 0 -90 Q-22 -92 -25 -112 Z" fill={C.hijabNavy} />
        <Face x="0" y="-124" />
        {/* topi wisuda */}
        <g transform="translate(0 -158) rotate(-8)">
          <path d="M-34 -6 L0 -18 L34 -6 L0 6 Z" fill={C.navy} />
          <rect x="-16" y="-6" width="32" height="10" rx="4" fill="#16305F" />
          <line x1="28" y1="-2" x2="34" y2="16" stroke={C.gold} strokeWidth="3" strokeLinecap="round" />
          <circle cx="34" cy="19" r="4" fill={C.gold} />
        </g>
      </g>

      {/* laptop di meja */}
      <g transform="translate(206 288)">
        <rect x="-30" y="-4" width="60" height="8" rx="4" fill="#16305F" />
        <rect x="-27" y="-42" width="54" height="39" rx="6" fill={C.navy} />
        <rect x="-22" y="-37" width="44" height="29" rx="3" fill={C.blue} />
        <path d="M-16 -18 L-8 -27 M-2 -14 L10 -28" stroke={C.white} strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        <circle cx="12" cy="-16" r="4" fill={C.gold} />
      </g>

      <Sparkle x="92" y="150" size="10" />
      <Sparkle x="372" y="120" size="9" />
      <Sparkle x="404" y="212" size="7" />
      <circle cx="70" cy="230" r="5" fill={C.gold} opacity="0.7" />
      <circle cx="390" cy="70" r="6" fill={C.baby} />
    </svg>
  )
}

// ============================================================
// 3. STUDY — mahasiswa belajar dengan lampu ide (laporan kendala)
// ============================================================
export function StudyIllustration(props) {
  return (
    <svg viewBox="0 0 420 340" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="210" cy="168" r="150" fill="#DDEAFB" />
      <ellipse cx="210" cy="292" rx="128" ry="15" fill="#C7DAF4" />

      {/* meja */}
      <rect x="52" y="240" width="248" height="14" rx="7" fill="#B9D2F1" />
      <rect x="72" y="254" width="11" height="40" rx="5" fill={C.navy} />
      <rect x="268" y="254" width="11" height="40" rx="5" fill={C.navy} />

      {/* mahasiswa duduk memegang dagu */}
      <g transform="translate(170 244)">
        <rect x="-34" y="-76" width="68" height="80" rx="18" fill={C.navy} />
        <rect x="-12" y="-68" width="24" height="46" rx="10" fill={C.white} />
        <path d="M-34 -46 Q-48 -38 -46 -22" stroke={C.navy2} strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M34 -46 Q48 -40 46 -26" stroke={C.navy2} strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="-46" cy="-20" r="6" fill={C.skin2} />
        {/* tangan ke dagu */}
        <path d="M46 -26 Q50 -12 36 -8" stroke={C.navy2} strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="36" cy="-8" r="6" fill={C.skin2} />
        <circle cx="0" cy="-104" r="26" fill={C.skin2} />
        <path d="M-26 -108 Q-27 -128 0 -128 Q27 -128 26 -108 Q18 -120 9 -118 Q2 -114 -2 -116 Q-13 -120 -26 -108 Z" fill={C.hair} />
        <path d="M-26 -109 Q-18 -114 -10 -112 M26 -109 Q18 -114 10 -112" stroke={C.hair} strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="0" cy="-130" rx="9" ry="5" fill={C.hair} />
        <Face x="0" y="-102" />
      </g>

      {/* laptop di meja */}
      <g transform="translate(262 240)">
        <rect x="-24" y="-4" width="48" height="7" rx="3.5" fill="#16305F" />
        <rect x="-21" y="-34" width="42" height="31" rx="5" fill={C.navy} />
        <rect x="-17" y="-30" width="34" height="23" rx="3" fill={C.blue} />
        <path d="M-12 -15 L-4 -22 M2 -12 L12 -24" stroke={C.white} strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
      </g>

      {/* gelas + buku di meja */}
      <g transform="translate(96 240)">
        <rect x="-10" y="-16" width="20" height="16" rx="4" fill={C.blue} opacity="0.85" />
        <path d="M-10 -12 H10" stroke={C.white} strokeWidth="2" opacity="0.8" />
        <rect x="-18" y="0" width="36" height="7" rx="3.5" fill={C.gold} />
      </g>

      {/* gelembung bohlam */}
      <g transform="translate(296 92)">
        <circle r="34" fill={C.white} />
        <circle r="34" fill={C.white} />
        <path d="M-14 -16 Q-10 -26 0 -26 Q10 -26 13 -18 Q17 -8 8 -3 L8 2 L-8 2 L-8 -3 Q-15 -9 -14 -16 Z" fill={C.gold} />
        <rect x="-7" y="5" width="14" height="4" rx="2" fill={C.gold} />
        <rect x="-5" y="11" width="10" height="3.5" rx="1.75" fill={C.navy} opacity="0.6" />
        <path d="M-6 30 L-14 44 L2 36 Z" fill={C.white} />
        <Sparkle x="34" y="-16" size="7" />
      </g>

      <Sparkle x="66" y="96" size="9" />
      <Sparkle x="352" y="196" size="7" />
      <circle cx="360" cy="72" r="5" fill={C.baby} />
    </svg>
  )
}

// ============================================================
// 4. WARNING — mahasiswi terkejut, peringatan dini
// ============================================================
export function WarningIllustration(props) {
  return (
    <svg viewBox="0 0 420 340" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="210" cy="170" r="150" fill="#E3E2FA" />
      <ellipse cx="210" cy="296" rx="130" ry="15" fill="#C9CDF2" />

      {/* meja */}
      <rect x="60" y="244" width="244" height="14" rx="7" fill="#B4BEEA" />
      <rect x="82" y="258" width="11" height="38" rx="5" fill={C.navy} />
      <rect x="270" y="258" width="11" height="38" rx="5" fill={C.navy} />

      {/* mahasiswi hijab ungu terkejut */}
      <g transform="translate(172 248)">
        <rect x="-36" y="-78" width="72" height="82" rx="19" fill={C.navy} />
        <rect x="-13" y="-70" width="26" height="48" rx="11" fill={C.white} />
        <path d="M-36 -48 Q-52 -40 -48 -22" stroke={C.navy2} strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M36 -48 Q52 -40 48 -22" stroke={C.navy2} strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="-48" cy="-20" r="6" fill={C.skin} />
        <path d="M48 -22 Q54 -10 44 -6" stroke={C.navy2} strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="44" cy="-6" r="6" fill={C.skin} />
        <circle cx="0" cy="-108" r="28" fill={C.hijabPurple} />
        <circle cx="0" cy="-102" r="19" fill={C.skin} />
        <path d="M-24 -90 Q0 -78 24 -90 Q21 -70 0 -68 Q-21 -70 -24 -90 Z" fill={C.hijabPurple} />
        <Face x="0" y="-102" surprised />
      </g>

      {/* laptop dengan grafik turun */}
      <g transform="translate(258 244)">
        <rect x="-26" y="-4" width="52" height="7" rx="3.5" fill="#16305F" />
        <rect x="-23" y="-36" width="46" height="33" rx="5" fill={C.navy} />
        <rect x="-19" y="-32" width="38" height="25" rx="3" fill={C.white} />
        <path d="M-12 -15 L-4 -20 L3 -13 L12 -24" stroke="#E5484D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="-24" r="2.6" fill="#E5484D" />
      </g>

      {/* gelembung peringatan */}
      <g transform="translate(306 84)">
        <circle r="36" fill={C.white} />
        <path d="M0 -18 L17 12 H-17 Z" fill="#E5484D" />
        <line x1="0" y1="-9" x2="0" y2="3" stroke={C.white} strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="0" cy="7.5" r="1.9" fill={C.white} />
        <path d="M-12 28 L-20 42 L-4 35 Z" fill={C.white} />
        <Sparkle x="36" y="-14" size="7" color="#E5484D" />
      </g>

      <circle cx="70" cy="88" r="6" fill="#E5484D" opacity="0.35" />
      <circle cx="354" cy="196" r="5" fill="#E5484D" opacity="0.3" />
      <Sparkle x="80" y="200" size="8" color="#F5A623" />
    </svg>
  )
}

// ============================================================
// 5. CONSULT — konsultasi dosen wali dengan mahasiswi
// ============================================================
export function ConsultIllustration(props) {
  return (
    <svg viewBox="0 0 460 340" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="230" cy="166" r="152" fill="#DDEAFB" />
      <ellipse cx="230" cy="300" rx="150" ry="16" fill="#C7DAF4" />

      {/* tanaman pot */}
      <g transform="translate(402 266)">
        <path d="M-10 0 H10 L7 26 H-7 Z" fill={C.gold} />
        <path d="M0 0 Q-16 -8 -14 -26 Q-2 -18 -2 -4 Z" fill={C.green} />
        <path d="M0 0 Q16 -8 14 -26 Q2 -18 2 -4 Z" fill={C.green2} />
      </g>
      <g transform="translate(58 272)">
        <path d="M-9 0 H9 L6 22 H-6 Z" fill={C.navy} />
        <path d="M0 0 Q-13 -7 -11 -22 Q-2 -15 -2 -3 Z" fill={C.green2} />
        <path d="M0 0 Q13 -7 11 -22 Q2 -15 2 -3 Z" fill={C.green} />
      </g>

      {/* dosen (kiri) — berjas, kacamata, memegang papan klip */}
      <g transform="translate(140 300)">
        <rect x="-13" y="-88" width="11" height="62" rx="5.5" fill="#20305F" />
        <rect x="3" y="-88" width="11" height="62" rx="5.5" fill="#20305F" />
        <rect x="-21" y="-30" width="23" height="9" rx="4.5" fill="#24306B" />
        <rect x="-3" y="-30" width="23" height="9" rx="4.5" fill="#24306B" />
        <rect x="-27" y="-162" width="54" height="80" rx="17" fill={C.navy} />
        <rect x="-10" y="-156" width="20" height="44" rx="8" fill={C.white} />
        <path d="M0 -156 L-4 -145 L4 -145 Z" fill={C.gold} />
        <rect x="-35" y="-156" width="9" height="46" rx="4.5" fill={C.navy2} />
        <path d="M35 -156 Q46 -148 44 -132" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="44" cy="-128" r="5.5" fill={C.skin2} />
        <circle cx="-31" cy="-108" r="5.5" fill={C.skin2} />
        <circle cx="0" cy="-198" r="24" fill={C.skin2} />
        <path d="M-24 -202 Q-25 -222 0 -222 Q25 -222 24 -202 Q16 -214 7 -212 Q1 -208 -3 -210 Q-13 -214 -24 -202 Z" fill="#585873" />
        <path d="M-24 -203 Q-15 -208 -7 -206 M24 -203 Q15 -208 7 -206" stroke="#585873" strokeWidth="6.5" strokeLinecap="round" />
        <ellipse cx="0" cy="-224" rx="8" ry="4.5" fill="#585873" />
        {/* kacamata */}
        <g stroke={C.navy} strokeWidth="2" fill="none">
          <circle cx="-8" cy="-197" r="5" />
          <circle cx="8" cy="-197" r="5" />
          <path d="M-3 -197 H3 M-13 -198 L-18 -200 M13 -198 L18 -200" />
        </g>
        <circle cx="-8" cy="-197" r="1.5" fill={C.ink} />
        <circle cx="8" cy="-197" r="1.5" fill={C.ink} />
        <path d="M-4 -186 Q0 -183 4 -186" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {/* papan klip */}
        <g transform="translate(44 -118) rotate(10)">
          <rect x="-11" y="-16" width="22" height="30" rx="3" fill="#F5D678" stroke={C.navy} strokeWidth="2" />
          <rect x="-5" y="-19" width="10" height="6" rx="2" fill={C.navy} />
          <path d="M-6 -7 H6 M-6 -1 H6 M-6 5 H2" stroke={C.navy} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </g>
      </g>

      {/* mahasiswi (kanan) — hijab pink */}
      <g transform="translate(322 298)">
        <rect x="-12" y="-82" width="10" height="58" rx="5" fill="#20305F" />
        <rect x="3" y="-82" width="10" height="58" rx="5" fill="#20305F" />
        <rect x="-20" y="-26" width="22" height="8" rx="4" fill={C.gold} />
        <rect x="-3" y="-26" width="22" height="8" rx="4" fill={C.gold} />
        <rect x="-24" y="-150" width="48" height="76" rx="16" fill={C.navy} />
        <rect x="-8" y="-144" width="16" height="40" rx="6.5" fill={C.white} />
        <path d="M-24 -144 Q-36 -136 -34 -122" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M24 -144 Q36 -138 34 -124" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="-34" cy="-120" r="5" fill={C.skin} />
        <circle cx="34" cy="-122" r="5" fill={C.skin} />
        <circle cx="0" cy="-178" r="24" fill={C.hijabPink} />
        <circle cx="0" cy="-173" r="16" fill={C.skin} />
        <path d="M-21 -160 Q0 -149 21 -160 Q19 -143 0 -141 Q-19 -143 -21 -160 Z" fill={C.hijabPink} />
        <Face x="0" y="-173" />
      </g>

      {/* gelembung percakapan dengan checklist */}
      <g transform="translate(230 88)">
        <rect x="-72" y="-40" width="144" height="80" rx="16" fill={C.white} />
        <path d="M-6 40 L-2 54 L10 40 Z" fill={C.white} />
        <g>
          <circle cx="-52" cy="-20" r="7" fill={C.green} />
          <path d="M-55 -20 L-52.5 -17.5 L-49 -23" stroke={C.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="-38" y="-24" width="70" height="7" rx="3.5" fill="#DCE8FA" />
          <circle cx="-52" cy="-2" r="7" fill={C.green} />
          <path d="M-55 -2 L-52.5 0.5 L-49 -5" stroke={C.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="-38" y="-6" width="54" height="7" rx="3.5" fill="#DCE8FA" />
          <circle cx="-52" cy="16" r="7" fill={C.gold} />
          <path d="M-55 16 H-49" stroke={C.white} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="-38" y="12" width="62" height="7" rx="3.5" fill="#DCE8FA" />
        </g>
        <Sparkle x="66" y="-46" size="8" />
      </g>

      <Sparkle x="76" y="130" size="9" />
      <Sparkle x="384" y="150" size="7" />
      <circle cx="60" cy="200" r="5" fill={C.gold} opacity="0.7" />
      <circle cx="404" cy="230" r="4" fill={C.blue} opacity="0.6" />
    </svg>
  )
}

// ============================================================
// 6. PARENT — ibu mendampingi putri wisudawan
// ============================================================
export function ParentIllustration(props) {
  return (
    <svg viewBox="0 0 420 340" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="210" cy="168" r="152" fill="#DDEAFB" />
      <ellipse cx="210" cy="302" rx="140" ry="16" fill="#C7DAF4" />

      {/* ibu (kiri) — hijab ungu, memegang HP */}
      <g transform="translate(150 302)">
        <rect x="-12" y="-84" width="10" height="60" rx="5" fill="#20305F" />
        <rect x="3" y="-84" width="10" height="60" rx="5" fill="#20305F" />
        <rect x="-19" y="-28" width="21" height="8" rx="4" fill={C.gold} />
        <rect x="-3" y="-28" width="21" height="8" rx="4" fill={C.gold} />
        <rect x="-24" y="-150" width="48" height="74" rx="16" fill={C.navy} />
        <rect x="-8" y="-144" width="16" height="40" rx="6.5" fill={C.white} />
        <path d="M-24 -144 Q-38 -136 -35 -120" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M24 -144 Q38 -138 36 -122" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="-35" cy="-118" r="5" fill={C.skin} />
        <circle cx="0" cy="-178" r="24" fill={C.hijabPurple} />
        <circle cx="0" cy="-173" r="16" fill={C.skin} />
        <path d="M-21 -160 Q0 -149 21 -160 Q19 -143 0 -141 Q-19 -143 -21 -160 Z" fill={C.hijabPurple} />
        <Face x="0" y="-173" />
        {/* HP */}
        <g transform="translate(36 -120)">
          <rect x="-7" y="-12" width="14" height="24" rx="3.5" fill={C.navy} />
          <rect x="-5" y="-9" width="10" height="18" rx="2" fill={C.blue} />
        </g>
      </g>

      {/* putri (kanan) — hijab pink + topi wisuda + buku */}
      <g transform="translate(286 300)">
        <rect x="-11" y="-80" width="10" height="56" rx="5" fill="#20305F" />
        <rect x="2" y="-80" width="10" height="56" rx="5" fill="#20305F" />
        <rect x="-18" y="-26" width="20" height="8" rx="4" fill={C.gold} />
        <rect x="-2" y="-26" width="20" height="8" rx="4" fill={C.gold} />
        <rect x="-23" y="-146" width="46" height="72" rx="15" fill={C.navy} />
        <rect x="-7" y="-140" width="14" height="38" rx="6" fill={C.white} />
        <path d="M-23 -140 Q-35 -132 -32 -118" stroke={C.navy2} strokeWidth="8.5" strokeLinecap="round" fill="none" />
        <path d="M23 -140 Q35 -132 32 -118" stroke={C.navy2} strokeWidth="8.5" strokeLinecap="round" fill="none" />
        <circle cx="-32" cy="-116" r="5" fill={C.skin} />
        <circle cx="32" cy="-116" r="5" fill={C.skin} />
        <circle cx="0" cy="-174" r="22" fill={C.hijabPink} />
        <circle cx="0" cy="-169" r="15" fill={C.skin} />
        <path d="M-19 -158 Q0 -148 19 -158 Q17 -142 0 -140 Q-17 -142 -19 -158 Z" fill={C.hijabPink} />
        <Face x="0" y="-169" />
        {/* topi wisuda */}
        <g transform="translate(0 -200) rotate(6)">
          <path d="M-30 -5 L0 -16 L30 -5 L0 6 Z" fill={C.navy} />
          <rect x="-14" y="-5" width="28" height="9" rx="4" fill="#16305F" />
          <line x1="24" y1="-1" x2="30" y2="16" stroke={C.gold} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="30" cy="19" r="3.6" fill={C.gold} />
        </g>
      </g>

      {/* gelembung hati & notifikasi */}
      <g transform="translate(218 92)">
        <circle cx="-44" cy="0" r="26" fill={C.white} />
        <path d="M-44 8 C-52 0 -56 -6 -50 -12 C-46 -16 -44 -12 -44 -10 C-44 -12 -42 -16 -38 -12 C-32 -6 -36 0 -44 8 Z" fill="#EF6C8E" />
        <path d="M-30 22 L-36 34 L-24 28 Z" fill={C.white} />
        <circle cx="28" cy="-2" r="20" fill={C.gold} />
        <path d="M20 -2 H36 M28 -10 V6" stroke={C.white} strokeWidth="3" strokeLinecap="round" />
        <Sparkle x="54" y="-24" size="7" />
      </g>

      <Sparkle x="74" y="120" size="9" />
      <Sparkle x="352" y="200" size="7" />
      <circle cx="66" cy="236" r="5" fill={C.gold} opacity="0.7" />
      <circle cx="358" cy="118" r="4" fill={C.blue} opacity="0.7" />
    </svg>
  )
}

// ============================================================
// 7. DISCUSS — dua mahasiswa berdiskusi (section tambahan)
// ============================================================
export function DiscussIllustration(props) {
  return (
    <svg viewBox="0 0 420 340" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="210" cy="172" r="150" fill="#DDEAFB" />
      <ellipse cx="210" cy="298" rx="132" ry="15" fill="#C7DAF4" />

      {/* gadis hijab biru (kiri) memegang laptop */}
      <g transform="translate(140 298)">
        <rect x="-11" y="-78" width="10" height="56" rx="5" fill="#20305F" />
        <rect x="2" y="-78" width="10" height="56" rx="5" fill="#20305F" />
        <rect x="-18" y="-26" width="20" height="8" rx="4" fill={C.gold} />
        <rect x="-2" y="-26" width="20" height="8" rx="4" fill={C.gold} />
        <rect x="-22" y="-144" width="44" height="70" rx="15" fill={C.navy} />
        <rect x="-7" y="-138" width="14" height="38" rx="6" fill={C.white} />
        <path d="M-22 -138 Q-34 -130 -31 -116" stroke={C.navy2} strokeWidth="8.5" strokeLinecap="round" fill="none" />
        <path d="M22 -138 Q34 -130 31 -116" stroke={C.navy2} strokeWidth="8.5" strokeLinecap="round" fill="none" />
        <circle cx="-31" cy="-114" r="5" fill={C.skin} />
        <circle cx="31" cy="-114" r="5" fill={C.skin} />
        <circle cx="0" cy="-172" r="22" fill={C.hijabNavy} />
        <circle cx="0" cy="-167" r="15" fill={C.skin} />
        <path d="M-19 -156 Q0 -146 19 -156 Q17 -140 0 -138 Q-17 -140 -19 -156 Z" fill={C.hijabNavy} />
        <Face x="0" y="-167" />
      </g>

      {/* mahasiswa (kanan) menunjuk layar */}
      <g transform="translate(292 300)">
        <rect x="-12" y="-80" width="10" height="58" rx="5" fill="#20305F" />
        <rect x="2" y="-80" width="10" height="58" rx="5" fill="#20305F" />
        <rect x="-19" y="-26" width="21" height="8" rx="4" fill={C.gold} />
        <rect x="-2" y="-26" width="21" height="8" rx="4" fill={C.gold} />
        <rect x="-24" y="-148" width="48" height="74" rx="16" fill={C.navy} />
        <rect x="-8" y="-142" width="16" height="40" rx="6.5" fill={C.white} />
        <path d="M-24 -142 Q-36 -134 -33 -118" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="-33" cy="-116" r="5" fill={C.skin2} />
        <circle cx="0" cy="-176" r="23" fill={C.skin2} />
        <path d="M-23 -180 Q-24 -200 0 -200 Q24 -200 23 -180 Q15 -192 7 -190 Q1 -186 -3 -188 Q-12 -192 -23 -180 Z" fill={C.hair} />
        <path d="M-23 -181 Q-15 -186 -7 -184 M23 -181 Q15 -186 7 -184" stroke={C.hair} strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="0" cy="-202" rx="8" ry="4.5" fill={C.hair} />
        <Face x="0" y="-174" />
        {/* lengan menunjuk ke atas */}
        <path d="M24 -142 Q38 -150 40 -166" stroke={C.navy2} strokeWidth="9" strokeLinecap="round" fill="none" />
        <circle cx="40" cy="-170" r="5" fill={C.skin2} />
      </g>

      {/* papan grafik di antara mereka */}
      <g transform="translate(216 236)">
        <rect x="-6" y="6" width="12" height="58" rx="5" fill={C.navy} />
        <rect x="-52" y="-52" width="104" height="64" rx="9" fill={C.white} />
        <rect x="-44" y="-44" width="46" height="6" rx="3" fill="#DCE8FA" />
        <rect x="-44" y="-28" width="16" height="12" rx="3" fill={C.baby} />
        <rect x="-22" y="-34" width="16" height="18" rx="3" fill={C.blue} />
        <rect x="0" y="-38" width="16" height="22" rx="3" fill={C.gold} />
        <path d="M22 -40 L34 -26" stroke="#22A55B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M34 -26 L30 -27 M34 -26 L33 -30" stroke="#22A55B" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      <Sparkle x="80" y="110" size="9" />
      <Sparkle x="346" y="130" size="8" />
      <circle cx="356" cy="228" r="5" fill={C.gold} opacity="0.7" />
    </svg>
  )
}

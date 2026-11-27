/** Hand-drawn flat illustration: an MCQ card with a checked answer, a flask and a progress ring. No text inside. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 400" className={className} fill="none" role="img" aria-label="MCQ প্রশ্নে সঠিক উত্তর বাছাইয়ের ছবি">
      <defs>
        <linearGradient id="ha-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D1FADF" /><stop offset="1" stopColor="#ECFDF3" /></linearGradient>
        <linearGradient id="ha-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12B76A" /><stop offset="1" stopColor="#079455" /></linearGradient>
      </defs>
      <circle cx="240" cy="200" r="178" fill="url(#ha-g)" />
      <circle cx="96" cy="86" r="10" fill="#FDB022" opacity=".9" />
      <circle cx="404" cy="318" r="7" fill="#32D583" />
      <circle cx="420" cy="102" r="5" fill="#FDB022" />
      <path d="M62 300l8 8 14-16" stroke="#12B76A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".6" />

      {/* main card */}
      <g transform="rotate(-4 240 200)">
        <rect x="120" y="70" width="240" height="268" rx="22" fill="#fff" stroke="#A6F4C5" strokeWidth="3" />
        <rect x="120" y="70" width="240" height="56" rx="22" fill="url(#ha-c)" />
        <rect x="120" y="104" width="240" height="22" fill="url(#ha-c)" />
        <rect x="146" y="90" width="92" height="12" rx="6" fill="#fff" opacity=".9" />
        <circle cx="332" cy="98" r="14" fill="#FDB022" />
        <path d="M325 98l5 5 9-10" stroke="#101828" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="146" y="146" width="188" height="12" rx="6" fill="#D0D5DD" />
        <rect x="146" y="168" width="130" height="12" rx="6" fill="#D0D5DD" />
        {[0, 1, 2, 3].map((i) => {
          const y = 198 + i * 32;
          const sel = i === 1;
          return (
            <g key={i}>
              <rect x="146" y={y} width="188" height="26" rx="13" fill={sel ? "#D1FADF" : "#F2F4F7"} stroke={sel ? "#12B76A" : "none"} strokeWidth="2" />
              <circle cx="162" cy={y + 13} r="7" fill={sel ? "#079455" : "#fff"} stroke={sel ? "none" : "#D0D5DD"} strokeWidth="2" />
              {sel ? <path d="M158.5 213l3 3 5-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -3)" /> : null}
              <rect x="180" y={y + 8} width={sel ? 92 : 70 + (i % 2) * 24} height="10" rx="5" fill={sel ? "#067647" : "#D0D5DD"} opacity={sel ? 0.55 : 1} />
            </g>
          );
        })}
      </g>

      {/* flask */}
      <g transform="translate(330 232) rotate(8)">
        <path d="M22 8h28M26 8v34L8 78a8 8 0 0 0 7 12h42a8 8 0 0 0 7-12L46 42V8" fill="#fff" stroke="#067647" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 66h44l6 11a8 8 0 0 1-7 12H15a8 8 0 0 1-7-12z" fill="#32D583" opacity=".7" />
        <circle cx="26" cy="74" r="4" fill="#fff" opacity=".8" /><circle cx="42" cy="68" r="3" fill="#fff" opacity=".8" />
      </g>

      {/* progress ring */}
      <g transform="translate(62 186)">
        <circle cx="42" cy="42" r="34" stroke="#D0D5DD" strokeWidth="9" />
        <path d="M42 8a34 34 0 1 1-29 52" stroke="#FDB022" strokeWidth="9" strokeLinecap="round" />
        <path d="M30 43l9 9 16-18" stroke="#067647" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

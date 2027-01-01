// Designed fallback cover for batches without an uploaded banner.
// Pure SVG + HTML text (no raster, no client JS): crisp at any size, Bengali shaped by the browser.
import type { ReactNode } from "react";

type Theme = "science" | "business" | "humanities" | "engineering" | "medical" | "gst" | "hsc" | "ssc" | "jobs" | "default";

const PALETTE: Record<Theme, { c: [string, string, string]; accent: string; ink: string }> = {
  science: { c: ["#053B2C", "#067647", "#12B76A"], accent: "#FDB022", ink: "#067647" },
  business: { c: ["#082F49", "#075985", "#0EA5E9"], accent: "#FDE047", ink: "#075985" },
  humanities: { c: ["#1A2E05", "#3F6212", "#65A30D"], accent: "#FDBA74", ink: "#3F6212" },
  engineering: { c: ["#1E1B4B", "#3730A3", "#6366F1"], accent: "#FDB022", ink: "#3730A3" },
  medical: { c: ["#4C0519", "#9F1239", "#F43F5E"], accent: "#FECDD3", ink: "#BE123C" },
  gst: { c: ["#2E1065", "#5B21B6", "#8B5CF6"], accent: "#FDE68A", ink: "#5B21B6" },
  hsc: { c: ["#431407", "#C2410C", "#F97316"], accent: "#FEF3C7", ink: "#C2410C" },
  ssc: { c: ["#042F2E", "#0F766E", "#14B8A6"], accent: "#FDB022", ink: "#0F766E" },
  jobs: { c: ["#0B1220", "#1F2937", "#4B5563"], accent: "#FDB022", ink: "#1F2937" },
  default: { c: ["#074D31", "#079455", "#32D583"], accent: "#FDB022", ink: "#079455" },
};

function pickTheme(key: string): Theme {
  const k = key.toLowerCase();
  if (/medical|mbbs|dental|মেডিকেল|ডেন্টাল/.test(k)) return "medical";
  if (/buet|ruet|kuet|cuet|engineer|বুয়েট|ইঞ্জিনিয়ারিং|প্রকৌশল/.test(k)) return "engineering";
  if (/bcs|job|bank|ntrca|primary|চাকরি|ব্যাংক/.test(k)) return "jobs";
  if (/\bssc\b|ssc-/.test(k)) return "ssc";
  if (/\bhsc\b|hsc-/.test(k)) return "hsc";
  if (/gst|গুচ্ছ/.test(k)) return "gst";
  if (/c-unit|commerce|business|ব্যবসায়/.test(k)) return "business";
  if (/d-unit|b-unit|humanities|arts|মানবিক|কলা/.test(k)) return "humanities";
  if (/science|a-unit|বিজ্ঞান/.test(k)) return "science";
  return "default";
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const STRIP = ["ভর্তি", "প্রস্তুতি", "ব্যাচ", "মডেল", "টেস্ট", "MCQ"];
function splitTitle(title: string) {
  const words = title.split(/\s+/).filter((w) => w && !STRIP.includes(w));
  if (!words.length) return { big: title, rest: "" };
  return { big: words[0], rest: words.slice(1).join(" ") };
}
function eyebrow(title: string, theme: Theme) {
  if (/মডেল টেস্ট/.test(title)) return "MCQ মডেল টেস্ট";
  if (theme === "jobs") return "চাকরির প্রস্তুতি";
  if (/ভর্তি|প্রস্তুতি/.test(title)) return "ভর্তি প্রস্তুতি";
  return "প্রস্তুতি ব্যাচ";
}

const W = "#FFFFFF";
// Longer headline words get smaller type so they never run into the artwork.
const bigSize = (w: string) => (w.length <= 5 ? "text-[12cqw]" : w.length <= 6 ? "text-[10.5cqw]" : "text-[8.6cqw]");

function Sparkle({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-12C1.5-3 3-1.5 12 0C3 1.5 1.5 3 0 12C-1.5 3-3 1.5-12 0C-3-1.5-1.5-3 0-12Z" fill={fill} />;
}

function Pencil({ x, y, r, accent, ink }: { x: number; y: number; r: number; accent: string; ink: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-9" y="-70" width="18" height="110" rx="3" fill={accent} />
      <rect x="-9" y="-78" width="18" height="12" rx="3" fill="#F9A8D4" />
      <rect x="-9" y="-68" width="18" height="5" fill={W} opacity=".7" />
      <path d="M-9 40L9 40L0 62Z" fill="#FDE7C2" />
      <path d="M-3 53L3 53L0 62Z" fill={ink} />
    </g>
  );
}

function Art({ theme, variant, accent, ink }: { theme: Theme; variant: number; accent: string; ink: string }): ReactNode {
  switch (theme) {
    case "science":
      if (variant % 2) {
        // flask + molecule
        return (
          <g>
            <path d="M448 92h44v10h-6v48l52 92c8 15-2 30-19 30H421c-17 0-27-15-19-30l52-92v-48h-6z" fill={W} opacity=".95" />
            <path d="M424 222h92l18 32c4 8-1 14-10 14H416c-9 0-14-6-10-14z" fill={accent} />
            <circle cx="452" cy="244" r="7" fill={W} opacity=".8" /><circle cx="482" cy="236" r="4" fill={W} opacity=".8" />
            <g stroke={W} strokeWidth="5" opacity=".9"><line x1="560" y1="110" x2="600" y2="140" /><line x1="600" y1="140" x2="590" y2="190" /></g>
            <circle cx="560" cy="110" r="14" fill={accent} /><circle cx="600" cy="140" r="18" fill={W} /><circle cx="590" cy="190" r="12" fill={accent} />
          </g>
        );
      }
      return (
        <g fill="none" stroke={W} strokeWidth="6">
          <ellipse cx="480" cy="180" rx="110" ry="38" opacity=".9" />
          <ellipse cx="480" cy="180" rx="110" ry="38" transform="rotate(60 480 180)" opacity=".9" />
          <ellipse cx="480" cy="180" rx="110" ry="38" transform="rotate(-60 480 180)" opacity=".9" />
          <circle cx="480" cy="180" r="18" fill={accent} stroke="none" />
          <circle cx="590" cy="180" r="9" fill={W} stroke="none" />
          <circle cx="425" cy="85" r="9" fill={accent} stroke="none" />
          <circle cx="425" cy="275" r="9" fill={W} stroke="none" />
        </g>
      );
    case "business":
      return (
        <g>
          <line x1="385" y1="275" x2="610" y2="275" stroke={W} strokeWidth="5" strokeLinecap="round" opacity=".8" />
          {[[400, 55], [450, 95], [500, 135], [550, 180]].map(([x, h], i) => (
            <rect key={x} x={x} y={265 - h} width="36" height={h} rx="7" fill={i === 3 ? accent : W} opacity={i === 3 ? 1 : 0.9} />
          ))}
          <polyline points="392,200 450,160 500,172 585,92" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M566 86l26-2-6 25z" fill={accent} />
        </g>
      );
    case "humanities":
      return (
        <g>
          <path d="M480 128c-40-20-80-18-108-8v142c28-10 68-10 108 10z" fill={W} opacity=".95" />
          <path d="M480 128c40-20 80-18 108-8v142c-28-10-68-10-108 10z" fill={W} opacity=".85" />
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" opacity=".35">
            {[150, 172, 194, 216, 238].map((y) => <line key={y} x1="392" y1={y} x2="462" y2={y + 4} />)}
            {[150, 172, 194, 216].map((y) => <line key={y} x1="498" y1={y + 4} x2="568" y2={y} />)}
          </g>
          <path d="M600 60c-30 20-58 60-70 110l10 4c16-46 40-84 64-104z" fill={accent} />
          <path d="M600 60c-10 30-30 60-58 86" stroke={ink} strokeWidth="3" fill="none" opacity=".5" />
        </g>
      );
    case "engineering":
      return (
        <g>
          <g transform="translate(445 185)">
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x="-13" y="-82" width="26" height="30" rx="5" fill={W} opacity=".92" transform={`rotate(${i * 45})`} />
            ))}
            <circle r="62" fill={W} opacity=".92" />
            <circle r="24" fill={ink} />
          </g>
          <g stroke={W} strokeWidth="8" strokeLinecap="round">
            <line x1="570" y1="92" x2="530" y2="280" />
            <line x1="570" y1="92" x2="612" y2="280" />
            <path d="M540 232q30 18 62 0" fill="none" strokeWidth="5" opacity=".8" />
          </g>
          <circle cx="570" cy="92" r="14" fill={accent} />
        </g>
      );
    case "medical":
      return (
        <g>
          <path d="M475 265c-78-50-102-96-80-132 20-32 62-30 80 0 18-30 60-32 80 0 22 36-2 82-80 132z" fill={W} opacity=".96" />
          <polyline points="405,180 440,180 455,150 475,222 495,160 508,180 545,180" fill="none" stroke={ink} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
                    <polyline points="550,180 615,180" stroke={W} strokeWidth="5" opacity=".6" strokeLinecap="round" />
          <g transform="translate(590 95)">
            <circle r="26" fill={accent} />
            <path d="M-5-14h10v9h9v10h-9v9H-5V5h-9V-5h9z" fill={ink} />
          </g>
        </g>
      );
    case "gst": {
      const nodes: [number, number][] = [[420, 118], [570, 135], [495, 258]];
      return (
        <g>
          <g stroke={W} strokeWidth="4" strokeDasharray="8 8" opacity=".7">
            <line x1="420" y1="118" x2="570" y2="135" /><line x1="570" y1="135" x2="495" y2="258" /><line x1="495" y1="258" x2="420" y2="118" />
          </g>
          {nodes.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="42" fill={i === 1 ? accent : W} opacity=".96" />
              <path d="M-22-6L0-20L22-6Z" fill={ink} />
              {[-15, -5, 5, 15].map((cx) => <rect key={cx} x={cx - 2.5} y="-3" width="5" height="18" fill={ink} />)}
              <rect x="-22" y="16" width="44" height="5" rx="2" fill={ink} />
            </g>
          ))}
        </g>
      );
    }
    case "hsc":
      return (
        <g>
          <g transform="rotate(-6 485 185)">
            <rect x="400" y="70" width="170" height="232" rx="14" fill={W} opacity=".97" />
            <rect x="420" y="88" width="80" height="8" rx="4" fill={ink} opacity=".5" />
            {[0, 1, 2, 3, 4].map((r) => (
              <g key={r} transform={`translate(0 ${118 + r * 36})`}>
                <rect x="420" y="-4" width="14" height="8" rx="3" fill={ink} opacity=".35" />
                {[0, 1, 2, 3].map((c) => (
                  <circle key={c} cx={458 + c * 28} cy="0" r="9" fill={(r + c * 3) % 4 === 1 ? ink : "none"} stroke={ink} strokeWidth="3" opacity=".8" />
                ))}
              </g>
            ))}
          </g>
          <Pencil x={590} y={190} r={28} accent={accent} ink={ink} />
        </g>
      );
    case "ssc":
      return (
        <g>
          <rect x="405" y="78" width="160" height="214" rx="14" fill={W} opacity=".97" />
          <rect x="405" y="78" width="30" height="214" rx="14" fill={accent} />
          {[105, 140, 175, 210, 245].map((y) => <circle key={y} cx="420" cy={y} r="6" fill={W} />)}
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" opacity=".35">
            {[120, 148, 176, 204, 232, 260].map((y) => <line key={y} x1="452" y1={y} x2="545" y2={y} />)}
          </g>
          <path d="M470 180l14 14 28-32" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <Pencil x={598} y={200} r={-22} accent={accent} ink={ink} />
        </g>
      );
    case "jobs":
      return (
        <g>
          <path d="M455 140v-22a12 12 0 0 1 12-12h46a12 12 0 0 1 12 12v22" fill="none" stroke={W} strokeWidth="9" />
          <rect x="385" y="138" width="210" height="135" rx="18" fill={W} opacity=".96" />
          <rect x="385" y="190" width="210" height="10" fill={ink} opacity=".25" />
          <rect x="474" y="180" width="32" height="30" rx="6" fill={accent} />
          <g transform="translate(595 105)">
            <circle r="32" fill={accent} />
            <path d="M-13 1l9 9 18-20" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );
    default:
      return (
        <g>
          <path d="M455 88h50v12h-7v50l55 96c8 15-2 30-19 30H426c-17 0-27-15-19-30l55-96v-50h-7z" fill={W} opacity=".95" />
          <path d="M440 222l28 26 52-58" fill="none" stroke={accent} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
  }
}

export function BatchCover({ title, slug, className = "" }: { title: string; slug: string; className?: string }) {
  const theme = pickTheme(`${slug} ${title}`);
  const { c, accent, ink } = PALETTE[theme];
  const { big, rest } = splitTitle(title);
  const id = `bc-${hash(slug).toString(36)}`;
  return (
    <div className={`@container relative aspect-video w-full overflow-hidden ${className}`} style={{ backgroundColor: c[1] }}>
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden focusable="false">
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={c[0]} /><stop offset=".55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} />
          </linearGradient>
          <radialGradient id={`${id}-r`} cx=".78" cy=".45" r=".55">
            <stop offset="0" stopColor={W} stopOpacity=".22" /><stop offset="1" stopColor={W} stopOpacity="0" />
          </radialGradient>
          <pattern id={`${id}-d`} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill={W} opacity=".16" />
          </pattern>
        </defs>
        <rect width="640" height="360" fill={`url(#${id}-g)`} />
        <rect width="640" height="360" fill={`url(#${id}-r)`} />
        <rect x="330" width="310" height="360" fill={`url(#${id}-d)`} />
        <circle cx="485" cy="185" r="165" fill={W} opacity=".06" />
        <circle cx="485" cy="185" r="118" fill={W} opacity=".07" />
        <circle cx="-30" cy="380" r="120" fill={c[0]} opacity=".5" />
        <Art theme={theme} variant={hash(slug)} accent={accent} ink={ink} />
        <Sparkle x={360} y={70} s={1.1} fill={accent} />
        <Sparkle x={615} y={300} s={0.8} fill={W} />
        <Sparkle x={395} y={310} s={0.6} fill={accent} />
      </svg>
      <div className="absolute inset-y-0 left-0 flex w-[58%] flex-col justify-center gap-[1.6cqw] pl-[6.5cqw] text-white">
        <span className="w-fit rounded-full bg-white/15 px-[2.4cqw] py-[0.6cqw] text-[3.1cqw] font-semibold leading-[1.5] ring-1 ring-white/25 backdrop-blur-sm">
          {eyebrow(title, theme)}
        </span>
        <span className={`font-heading font-bold leading-[1.2] tracking-tight drop-shadow-sm ${bigSize(big)}`}>{big}</span>
        {rest ? <span className="font-heading text-[5.6cqw] font-semibold leading-[1.3] text-white/90 text-balance">{rest}</span> : null}
      </div>
      <div className="absolute bottom-[4.5cqw] left-[6.5cqw] flex items-center gap-[1.2cqw] text-[2.7cqw] font-semibold text-white/80">
        <span className="grid size-[4.2cqw] place-items-center rounded-[1cqw] bg-white/90">
          <svg viewBox="0 0 24 24" className="size-[70%]" aria-hidden><path d="M9 3h6v2h-1v4.5l5 8.5c.8 1.4-.2 3-1.8 3H6.8c-1.6 0-2.6-1.6-1.8-3l5-8.5V5H9z" fill={ink} /><path d="M8.5 15.5l2.5 2.3 4.5-5" fill="none" stroke={accent === "#FECDD3" ? "#FDB022" : accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        ProstutyLab
      </div>
    </div>
  );
}

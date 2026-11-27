// GENERATED FROM /shared. DO NOT EDIT HERE.
// Bengali number / date / price formatters. Framework free.
export const TZ = "Asia/Dhaka";
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBn(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function toEnDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

const nf = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 2 });
export function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return nf.format(n);
}

export function formatPrice(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  if (n === 0) return "ফ্রি";
  return "৳" + formatNumber(n);
}

export function formatPercent(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return toBn(Number(n.toFixed(digits))) + "%";
}

const dateFmt = new Intl.DateTimeFormat("bn-BD", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" });
const dateShortFmt = new Intl.DateTimeFormat("bn-BD", { timeZone: TZ, day: "numeric", month: "short" });
const weekdayFmt = new Intl.DateTimeFormat("bn-BD", { timeZone: TZ, weekday: "long" });
const partsFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ, hour: "numeric", minute: "numeric", hourCycle: "h23",
});

function toDate(d: string | Date | null | undefined): Date | null {
  if (!d) return null;
  const x = typeof d === "string" ? new Date(d) : d;
  return Number.isNaN(x.getTime()) ? null : x;
}

export function formatDate(d: string | Date | null | undefined): string {
  const x = toDate(d);
  return x ? dateFmt.format(x) : "—";
}
export function formatDateShort(d: string | Date | null | undefined): string {
  const x = toDate(d);
  return x ? dateShortFmt.format(x) : "—";
}
export function formatWeekday(d: string | Date | null | undefined): string {
  const x = toDate(d);
  return x ? weekdayFmt.format(x) : "—";
}

/** e.g. "রাত ৯:৩০" */
export function formatTime(d: string | Date | null | undefined): string {
  const x = toDate(d);
  if (!x) return "—";
  const p = partsFmt.formatToParts(x);
  const h = Number(p.find((v) => v.type === "hour")?.value ?? 0) % 24;
  const m = Number(p.find((v) => v.type === "minute")?.value ?? 0);
  const period = h < 4 ? "রাত" : h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকাল" : h < 20 ? "সন্ধ্যা" : "রাত";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${toBn(h12)}:${toBn(String(m).padStart(2, "0"))}`;
}

export function formatDateTime(d: string | Date | null | undefined): string {
  const x = toDate(d);
  return x ? `${formatDate(x)}, ${formatTime(x)}` : "—";
}

/** minutes -> "১ ঘণ্টা ৩০ মিনিট" */
export function formatDuration(minutes: number | null | undefined): string {
  if (!minutes) return "—";
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  const parts: string[] = [];
  if (h) parts.push(`${toBn(h)} ঘণ্টা`);
  if (m) parts.push(`${toBn(m)} মিনিট`);
  return parts.join(" ");
}

/** seconds -> "০৫:৩২" or "১:০৫:৩২" */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return toBn(h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`);
}

/** seconds taken -> "১২ মি ৩০ সে" */
export function formatTaken(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${toBn(m)} মি ${toBn(s)} সে` : `${toBn(s)} সে`;
}

export interface CountdownParts { days: number; hours: number; minutes: number; seconds: number; done: boolean }
export function countdownParts(target: string | Date, now: number = Date.now()): CountdownParts {
  const t = (typeof target === "string" ? new Date(target) : target).getTime();
  const diff = Math.max(0, Math.floor((t - now) / 1000));
  return {
    days: Math.floor(diff / 86400),
    hours: Math.floor((diff % 86400) / 3600),
    minutes: Math.floor((diff % 3600) / 60),
    seconds: diff % 60,
    done: diff === 0,
  };
}

export function formatDaysLeft(until: string | Date, now: number = Date.now()): string {
  const t = (typeof until === "string" ? new Date(until) : until).getTime();
  const days = Math.ceil((t - now) / 86400000);
  if (days <= 0) return "আজই শেষ";
  return `${toBn(days)} দিন বাকি`;
}

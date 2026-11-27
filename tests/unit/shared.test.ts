import { describe, expect, it } from "vitest";
import { computeScore, accuracy, percentage, percentile, rankAttempts } from "../../shared/scoring";
import { formatNumber, formatPrice, toBn, toEnDigits, formatTime, formatDuration, formatClock, countdownParts, formatPercent } from "../../shared/format";
import { hasActiveSubscription, hasBatchAccess, canTakePracticeSet } from "../../shared/access";
import { slugify, isValidSlug } from "../../shared/slug";
import { markupToRich, tiptapToHtml, contentHash, tiptapToText } from "../../shared/rich";
import { registerSchema, purchaseRequestSchema, questionSaveSchema, bdPhone } from "../../shared/schemas";
import { rpcErrorMessage } from "../../shared/constants";

describe("scoring", () => {
  it("applies negative marking", () => {
    expect(computeScore({ correct: 12, wrong: 4, negativePerWrong: 0.25 })).toBe(11);
    expect(computeScore({ correct: 0, wrong: 4, negativePerWrong: 0.25 })).toBe(-1);
    expect(computeScore({ correct: 3, wrong: 0, marksPerQuestion: 2 })).toBe(6);
  });
  it("computes accuracy, percentage and percentile", () => {
    expect(accuracy(3, 1)).toBe(75);
    expect(accuracy(0, 0)).toBeNull();
    expect(percentage(18, 20)).toBe(90);
    expect(percentile(10, [5, 6, 10, 12])).toBe(50);
  });
  it("ranks by score desc, time asc, submitted asc and shares equal ranks", () => {
    const m = rankAttempts([
      { id: "a", score: 10, timeTakenSeconds: 300, submittedAt: "2026-01-01T10:00:00Z" },
      { id: "b", score: 12, timeTakenSeconds: 500, submittedAt: "2026-01-01T10:00:00Z" },
      { id: "c", score: 10, timeTakenSeconds: 200, submittedAt: "2026-01-01T10:00:00Z" },
      { id: "d", score: 10, timeTakenSeconds: 200, submittedAt: "2026-01-01T10:00:00Z" },
    ]);
    expect(m.get("b")).toBe(1);
    expect(m.get("c")).toBe(2);
    expect(m.get("d")).toBe(2);
    expect(m.get("a")).toBe(4);
  });
});

describe("Bengali formatters", () => {
  it("converts digits both ways", () => {
    expect(toBn("2026")).toBe("২০২৬");
    expect(toEnDigits("০১৭১২")).toBe("01712");
  });
  it("formats numbers and prices", () => {
    expect(formatNumber(1234.5)).toBe("১,২৩৪.৫");
    expect(formatPrice(499)).toBe("৳৪৯৯");
    expect(formatPrice(0)).toBe("ফ্রি");
    expect(formatPercent(87.5)).toBe("৮৭.৫%");
  });
  it("formats Dhaka time with a Bengali period", () => {
    expect(formatTime("2026-01-01T15:30:00Z")).toBe("রাত ৯:৩০"); // 21:30 in Dhaka
    expect(formatTime("2026-01-01T03:00:00Z")).toBe("সকাল ৯:০০");
  });
  it("formats durations, clocks and countdowns", () => {
    expect(formatDuration(90)).toBe("১ ঘণ্টা ৩০ মিনিট");
    expect(formatClock(65)).toBe("০১:০৫");
    const p = countdownParts("2026-01-02T00:00:00Z", Date.parse("2026-01-01T00:00:00Z"));
    expect(p).toMatchObject({ days: 1, hours: 0, done: false });
    expect(countdownParts("2026-01-01T00:00:00Z", Date.parse("2026-01-02T00:00:00Z")).done).toBe(true);
  });
});

describe("access helpers (UI hints)", () => {
  const now = Date.parse("2026-06-01T00:00:00Z");
  const sub = { status: "active", starts_at: "2026-05-01T00:00:00Z", ends_at: "2026-07-01T00:00:00Z" };
  it("detects an active subscription", () => {
    expect(hasActiveSubscription([sub], now)).toBe(true);
    expect(hasActiveSubscription([{ ...sub, ends_at: "2026-05-15T00:00:00Z" }], now)).toBe(false);
    expect(hasActiveSubscription([{ ...sub, status: "revoked" }], now)).toBe(false);
  });
  it("grants batch access by enrollment or subscription", () => {
    const enr = { batch_id: "b1", status: "active", starts_at: "2026-05-01T00:00:00Z", expires_at: null };
    expect(hasBatchAccess("b1", [], [enr], now)).toBe(true);
    expect(hasBatchAccess("b2", [], [enr], now)).toBe(false);
    expect(hasBatchAccess("b2", [sub], [], now)).toBe(true);
    expect(hasBatchAccess("b1", [], [{ ...enr, expires_at: "2026-05-20T00:00:00Z" }], now)).toBe(false);
  });
  it("evaluates practice set access", () => {
    const base = { id: "s", status: "published", batch_id: null };
    expect(canTakePracticeSet({ ...base, access: "free" }, true, [], [], now)).toBe(true);
    expect(canTakePracticeSet({ ...base, access: "free" }, false, [], [], now)).toBe(false);
    expect(canTakePracticeSet({ ...base, access: "subscription" }, true, [], [], now)).toBe(false);
    expect(canTakePracticeSet({ ...base, access: "subscription" }, true, [sub], [], now)).toBe(true);
    expect(canTakePracticeSet({ ...base, access: "batch", batch_id: "b1" }, true, [], [{ batch_id: "b1", status: "active", starts_at: "2026-01-01T00:00:00Z", expires_at: null }], now)).toBe(true);
  });
});

describe("slugs", () => {
  it("makes ascii slugs", () => {
    expect(slugify("DU Science Unit Prep!")).toBe("du-science-unit-prep");
    expect(slugify("ঢাবি")).toBe("");
    expect(isValidSlug("du-science")).toBe(true);
    expect(isValidSlug("Du Science")).toBe(false);
  });
});

describe("rich content", () => {
  it("renders markup with KaTeX, sub/superscripts and escapes HTML", () => {
    const r = markupToRich("H_{2}O এবং $x^2$ <script>alert(1)</script>");
    expect(r.html).toContain("<sub>2</sub>");
    expect(r.html).toContain("katex");
    expect(r.html).not.toContain("<script>");
    expect(r.html).toContain("&lt;script&gt;");
    expect(r.text).toContain("x^2");
  });
  it("renders a Bengali conjunct paragraph unchanged", () => {
    expect(markupToRich("প্রস্তুতি").html).toBe("<p>প্রস্তুতি</p>");
  });
  it("drops unsafe image sources", () => {
    const html = tiptapToHtml({ type: "doc", content: [{ type: "paragraph", content: [{ type: "image", attrs: { src: "javascript:alert(1)" } }] }] });
    expect(html).not.toContain("javascript");
  });
  it("hashes normalised text for duplicate detection", () => {
    expect(contentHash("  Hello,   World! ")).toBe(contentHash("hello world"));
    expect(contentHash("a")).not.toBe(contentHash("b"));
    expect(tiptapToText(markupToRich("a\n\nb").json)).toContain("a");
  });
});

describe("validation schemas", () => {
  it("accepts a valid registration and normalises phone numbers", () => {
    const r = registerSchema.safeParse({ full_name: "রহিম উদ্দিন", email: " A@B.com ", password: "12345678", phone: "০১৭১২-৩৪৫৬৭৮", hsc_batch: "২০২৬" });
    expect(r.success).toBe(true);
    if (r.success) { expect(r.data.email).toBe("a@b.com"); expect(r.data.phone).toBe("01712345678"); expect(r.data.hsc_batch).toBe(2026); }
  });
  it("rejects weak passwords and bad phones", () => {
    expect(registerSchema.safeParse({ full_name: "Ab", email: "a@b.com", password: "123", phone: "01712345678" }).success).toBe(false);
    expect(bdPhone.safeParse("12345").success).toBe(false);
    expect(bdPhone.safeParse("+8801712345678").success).toBe(true);
  });
  it("requires the matching item id for purchase requests", () => {
    expect(purchaseRequestSchema.safeParse({ item_type: "batch" }).success).toBe(false);
    expect(purchaseRequestSchema.safeParse({ item_type: "plan", plan_id: "11111111-1111-4111-8111-111111111111" }).success).toBe(true);
    expect(purchaseRequestSchema.safeParse({ item_type: "plan", plan_id: "11111111-1111-4111-8111-111111111111", trx_id: "bad id!" }).success).toBe(false);
  });
  it("requires exactly one correct option on questions", () => {
    const base = { subject_id: "11111111-1111-4111-8111-111111111111", stem_json: {}, options: [{ is_correct: true }, { is_correct: false }] };
    expect(questionSaveSchema.safeParse(base).success).toBe(true);
    expect(questionSaveSchema.safeParse({ ...base, options: [{ is_correct: true }, { is_correct: true }] }).success).toBe(false);
    expect(questionSaveSchema.safeParse({ ...base, options: [{ is_correct: false }, { is_correct: false }] }).success).toBe(false);
    expect(questionSaveSchema.safeParse({ ...base, options: [{ is_correct: true }] }).success).toBe(false);
  });
});

describe("RPC error messages", () => {
  it("maps known codes to Bengali and falls back safely", () => {
    expect(rpcErrorMessage("ERROR: no_access")).toContain("ব্যাচ");
    expect(rpcErrorMessage("weird")).toContain("সমস্যা");
    expect(rpcErrorMessage(null)).toContain("সমস্যা");
  });
});

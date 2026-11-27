// GENERATED FROM /shared. DO NOT EDIT HERE.
export const OPTION_LABELS = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"] as const;
export const optionLabel = (i: number) => OPTION_LABELS[i] ?? String(i + 1);

export const SITE_NAME = "ProstutyLab";
export const SITE_NAME_BN = "প্রস্তুতি ল্যাব";
export const DEFAULT_TIMEZONE = "Asia/Dhaka";
export const DEFAULT_CUSTOM_COUNTS = [10, 20, 30, 50] as const;
export const SAVE_ANSWER_GRACE_SECONDS = 30;

export const BATCH_STATUS_LABEL: Record<string, string> = {
  draft: "খসড়া", coming_soon: "শীঘ্রই আসছে", published: "চলমান", archived: "আর্কাইভ",
};
export const EXAM_STATE_LABEL: Record<string, string> = {
  draft: "খসড়া", scheduled: "নির্ধারিত", live: "লাইভ", ended: "শেষ", results_published: "ফলাফল প্রকাশিত", cancelled: "বাতিল",
};
export const PURCHASE_STATUS_LABEL: Record<string, string> = {
  pending: "অপেক্ষমাণ", contacted: "যোগাযোগ হয়েছে", paid: "পেমেন্ট পাওয়া গেছে", fulfilled: "সম্পন্ন", cancelled: "বাতিল", expired: "মেয়াদোত্তীর্ণ",
};
export const DIFFICULTY_LABEL: Record<string, string> = { easy: "সহজ", medium: "মাঝারি", hard: "কঠিন" };
export const POST_CATEGORY_LABEL: Record<string, string> = { guide: "গাইড", news: "খবর", tips: "টিপস", circular: "বিজ্ঞপ্তি" };
export const SUBJECT_LEVELS = ["ssc", "hsc", "admission", "job", "general"] as const;

export const ROLES = ["student", "moderator", "admin", "super_admin"] as const;
export type Role = (typeof ROLES)[number];
export const isStaffRole = (r?: string | null) => r === "moderator" || r === "admin" || r === "super_admin";
export const isAdminRole = (r?: string | null) => r === "admin" || r === "super_admin";

/** Map known RPC error codes to Bengali messages */
export const RPC_ERRORS: Record<string, string> = {
  not_authenticated: "আগে লগইন করো।",
  rate_limited: "অনেকগুলো অনুরোধ হয়ে গেছে। কিছুক্ষণ পর আবার চেষ্টা করো।",
  too_many_open_requests: "তোমার ৫টি রিকোয়েস্ট এখনো চলমান। আগে সেগুলো সম্পন্ন হোক।",
  batch_unavailable: "এই ব্যাচে এখন ভর্তি চালু নেই।",
  plan_unavailable: "এই প্ল্যান এখন পাওয়া যাচ্ছে না।",
  already_has_access: "এই ব্যাচে তোমার ইতোমধ্যেই অ্যাক্সেস আছে।",
  no_access: "এই কনটেন্ট দেখতে ব্যাচ বা সাবস্ক্রিপশন লাগবে।",
  exam_unavailable: "এই পরীক্ষা এখন চালু নেই।",
  already_attempted: "তুমি এই পরীক্ষা ইতোমধ্যে দিয়েছ।",
  exam_not_started: "পরীক্ষা এখনো শুরু হয়নি।",
  exam_ended: "পরীক্ষার সময় শেষ হয়ে গেছে।",
  late_start_not_allowed: "দেরিতে শুরু করার সুযোগ নেই।",
  no_questions: "এই স্কোপে এখনো প্রশ্ন নেই।",
  custom_limit_reached: "ফ্রি অ্যাকাউন্টে দিনে ৩টি কাস্টম কুইজ দেওয়া যায়। সাবস্ক্রিপশনে সীমা নেই।",
  attempt_closed: "এই অ্যাটেম্পট বন্ধ হয়ে গেছে।",
  deadline_passed: "সময় শেষ।",
  subject_required: "একটি বিষয় বেছে নাও।",
  bad_count: "প্রশ্নসংখ্যা সঠিক নয়।",
  forbidden: "এই কাজের অনুমতি নেই।",
  duplicate_trx: "এই ট্রানজেকশন আইডি আগেই ব্যবহার করা হয়েছে।",
  request_closed: "রিকোয়েস্টটি আগেই বন্ধ হয়ে গেছে।",
  exactly_one_correct: "ঠিক একটি সঠিক উত্তর বেছে নিতে হবে।",
  options_count: "অপশন ২ থেকে ৬টির মধ্যে হতে হবে।",
  explanation_required: "অনুমোদনের জন্য ব্যাখ্যা (লেখা বা ছবি) লাগবে।",
  correct_change_requires_regrade: "সঠিক উত্তর বদলাতে 'Change answer and regrade' ব্যবহার করো।",
  cannot_remove_used_option: "যেসব অপশনে উত্তর জমা পড়েছে সেগুলো মুছে ফেলা যাবে না।",
  exam_not_ended: "পরীক্ষা শেষ হওয়ার আগে ফলাফল প্রকাশ করা যায় না।",
  already_published: "ফলাফল আগেই প্রকাশিত।",
  last_super_admin: "শেষ সুপার অ্যাডমিনকে বদলানো যাবে না।",
};

export function rpcErrorMessage(message?: string | null): string {
  if (!message) return "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।";
  const key = Object.keys(RPC_ERRORS).find((k) => message.includes(k));
  return key ? RPC_ERRORS[key] : "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।";
}

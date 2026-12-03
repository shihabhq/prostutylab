// Launch content. Prices are PLACEHOLDERS for the owner to change. Nothing here claims facts about specific circulars, dates or results.
// Blocks: { h: "heading" } | { p: "paragraph" } | { ul: ["item", ...] } | { ol: [...] }

export const instructor = {
  name: "ProstutyLab Academic Team", slug: "prostutylab-academic-team", designation: "একাডেমিক টিম", institution: "ProstutyLab",
  bio: [{ p: "ProstutyLab-এর একাডেমিক টিম প্রশ্ন প্রস্তুত, সমাধান লেখা ও পরীক্ষার মান যাচাইয়ের কাজ করে। এটি একটি প্লেসহোল্ডার পরিচিতি; প্রকৃত শিক্ষকদের তথ্য অ্যাডমিন প্যানেল থেকে যোগ করা হবে।" }],
};

export const plans = [
  { name_bn: "মাসিক সাবস্ক্রিপশন", duration_days: 30, price_bdt: 299, sort_order: 10 },
];

const faqCommon = [
  { q: "ব্যাচ কিনলে কী কী পাব?", a: "ব্যাচের সব নির্ধারিত পরীক্ষা, ব্যাচের অনুশীলন সেট, ফলাফল প্রকাশের পর সমাধান ও মেধাতালিকা এবং ব্যাচের WhatsApp কমিউনিটি।" },
  { q: "পেমেন্ট কীভাবে করব?", a: "“ব্যাচে ভর্তি হও” চাপলে একটি রিকোয়েস্ট কোড তৈরি হবে এবং WhatsApp-এ অ্যাডমিনের সঙ্গে কথা বলার মেসেজ খুলবে। বিকাশে পেমেন্টের পর অ্যাডমিন ব্যাচ চালু করে দেবেন।" },
  { q: "পরীক্ষা একাধিকবার দেওয়া যাবে?", a: "নির্ধারিত পরীক্ষা একবারই দেওয়া যায়। ফলাফল প্রকাশের পর প্রশ্নগুলো অনুশীলন হিসেবে আবার দিতে পারবে।" },
];

const disclaimer = "প্রকৃত ভর্তি পরীক্ষার কাঠামো (নম্বর, সময়, নেগেটিভ মার্কিং) প্রতি বছর বদলাতে পারে। সর্বশেষ নিয়মের জন্য সংশ্লিষ্ট বিশ্ববিদ্যালয়ের অফিসিয়াল বিজ্ঞপ্তি দেখো। এই ব্যাচের মডেল টেস্টের নিয়ম প্রতিটি পরীক্ষার পাতায় লেখা থাকে।";

// day offsets are relative to the time the seed runs (Asia/Dhaka 20:00 start)
export const batches = [
  {
    slug: "du-science-unit-prep", title_bn: "ঢাবি বিজ্ঞান ইউনিট প্রস্তুতি ব্যাচ", title_en: "DU Science Unit Preparation Batch", category: "university-admission",
    status: "published", price_bdt: 999, compare_at_price_bdt: 1299, total_exams: 3, is_featured: true, sort_order: 10,
    subtitle: "পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত, জীববিজ্ঞান ও ইংরেজির মডেল টেস্ট",
    highlights: ["নির্ধারিত রুটিনে ৩টি মডেল টেস্ট", "পরীক্ষার পর প্রতিটি প্রশ্নের সমাধান", "ফলাফল, র‍্যাঙ্ক ও মেধাতালিকা", "ব্যাচের অনুশীলন সেট (সীমাহীন)", "WhatsApp কমিউনিটি"],
    description: [{ p: "ঢাকা বিশ্ববিদ্যালয়ের বিজ্ঞান ইউনিটের ভর্তি প্রস্তুতির জন্য এই ব্যাচে বিষয়ভিত্তিক MCQ মডেল টেস্ট ও অনুশীলন সেট আছে।" }, { p: disclaimer }, { h: "কীভাবে প্রস্তুতি নেবে" }, { ul: ["প্রতিটি মডেল টেস্টের আগে সংশ্লিষ্ট অধ্যায়ের অনুশীলন সেট দাও।", "পরীক্ষার পর ভুল উত্তরগুলোর সমাধান পড়ে ভুলের কারণ লিখে রাখো।", "দুর্বল টপিক ড্যাশবোর্ডে দেখে সেখানে আবার অনুশীলন করো।"] }],
    faq: faqCommon,
    curriculum: [
      { title: "মডেল টেস্ট ১: পদার্থবিজ্ঞান ও রসায়ন", description: "ভেক্টর, বলবিদ্যা, তাপগতিবিদ্যা; মোল ধারণা, বন্ধন, অম্ল-ক্ষার", exam: "model-test-1" },
      { title: "মডেল টেস্ট ২: গণিত ও জীববিজ্ঞান", description: "ম্যাট্রিক্স, সরলরেখা, ত্রিকোণমিতি, ক্যালকুলাস; কোষ, কোষ বিভাজন, বংশগতি", exam: "model-test-2" },
      { title: "মডেল টেস্ট ৩: সব বিষয় মিশ্র", description: "সব বিষয় থেকে মিশ্র প্রশ্ন", exam: "model-test-3" },
    ],
    exams: [
      { slug: "model-test-1", title: "মডেল টেস্ট ১ — পদার্থবিজ্ঞান ও রসায়ন", dayOffset: 3, subjects: [["physics", 12], ["chemistry", 8]], syllabus: "পদার্থবিজ্ঞান: ভেক্টর, নিউটনীয় বলবিদ্যা, কাজ-শক্তি, মহাকর্ষ, তরঙ্গ, তাপগতিবিদ্যা, স্থির তড়িৎ, চল তড়িৎ। রসায়ন: মোল, পর্যায় সারণি, বন্ধন, অম্ল-ক্ষার, তড়িৎ রসায়ন, জৈব রসায়ন।" },
      { slug: "model-test-2", title: "মডেল টেস্ট ২ — গণিত ও জীববিজ্ঞান", dayOffset: 10, subjects: [["higher-math", 12], ["biology", 8]], syllabus: "উচ্চতর গণিত: ম্যাট্রিক্স, ভেক্টর, সরলরেখা, বৃত্ত, বিন্যাস-সমাবেশ, ত্রিকোণমিতি, অন্তরীকরণ, যোগজীকরণ। জীববিজ্ঞান: কোষ, কোষ বিভাজন, সালোকসংশ্লেষণ-শ্বসন, বংশগতি।" },
      { slug: "model-test-3", title: "মডেল টেস্ট ৩ — সব বিষয় মিশ্র", dayOffset: 17, subjects: [["physics", 6], ["chemistry", 5], ["higher-math", 6], ["biology", 4], ["english", 4]], syllabus: "পূর্বের দুই মডেল টেস্টের সব বিষয় ও ইংরেজি।" },
    ],
    practice: [["physics", 15], ["chemistry", 15]],
  },
  {
    slug: "ju-a-unit-prep", title_bn: "জাবি A ইউনিট প্রস্তুতি ব্যাচ", title_en: "JU A Unit Preparation Batch", category: "university-admission",
    status: "published", price_bdt: 799, compare_at_price_bdt: null, total_exams: 2, is_featured: false, sort_order: 20,
    subtitle: "ইংরেজি, সাধারণ জ্ঞান ও বিজ্ঞান বিষয়ের অনুশীলন ও মডেল টেস্ট",
    highlights: ["২টি মডেল টেস্ট", "সমাধানসহ অনুশীলন সেট", "মেধাতালিকা ও র‍্যাঙ্ক"],
    description: [{ p: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ের A ইউনিটের প্রস্তুতির জন্য অনুশীলন ও মডেল টেস্ট।" }, { p: disclaimer }],
    faq: faqCommon,
    curriculum: [
      { title: "মডেল টেস্ট ১", description: "ইংরেজি ও সাধারণ জ্ঞান", exam: "model-test-1" },
      { title: "মডেল টেস্ট ২", description: "বিজ্ঞান ও মিশ্র", exam: "model-test-2" },
    ],
    exams: [
      { slug: "model-test-1", title: "মডেল টেস্ট ১ — ইংরেজি ও সাধারণ জ্ঞান", dayOffset: 5, subjects: [["english", 12], ["general-knowledge-bangladesh", 12]], syllabus: "ইংরেজি গ্রামার ও ভোকাবুলারি; বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ, জাতীয় প্রতীক ও ভূগোল।" },
      { slug: "model-test-2", title: "মডেল টেস্ট ২ — বিজ্ঞান ও মিশ্র", dayOffset: 12, subjects: [["physics", 6], ["chemistry", 6], ["biology", 6], ["english", 4]], syllabus: "পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান ও ইংরেজি।" },
    ],
    practice: [["english", 15], ["general-knowledge-bangladesh", 15]],
  },
  {
    slug: "ju-c-unit-prep", title_bn: "জাবি C ইউনিট প্রস্তুতি ব্যাচ", title_en: "JU C Unit Preparation Batch", category: "university-admission",
    status: "published", price_bdt: 799, compare_at_price_bdt: null, total_exams: 4, is_featured: true, sort_order: 22,
    subtitle: "বিগত বছরের প্রশ্ন, সমাধান ও মডেল টেস্ট: বাংলা, ইংরেজি, সাধারণ জ্ঞান ও মানসিক দক্ষতা",
    highlights: ["২০১৯-২০ থেকে ২০২৩-২৪ সালের ভর্তি পরীক্ষার প্রশ্ন", "প্রতিটি প্রশ্নের বাংলা সমাধান", "৪টি নির্ধারিত মডেল টেস্ট", "ফলাফল, র‍্যাঙ্ক ও মেধাতালিকা"],
    description: [{ p: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ের C ইউনিটে বিগত বছরগুলোতে আসা প্রশ্ন দিয়ে সাজানো ব্যাচ। প্রতিটি প্রশ্নপত্র আলাদাভাবে অনুশীলন করতে পারবে এবং জমা দেওয়ার সঙ্গে সঙ্গে সমাধান দেখবে।" }, { p: "ভুল ছাপা, একাধিক সঠিক উত্তর বা এখন আর প্রাসঙ্গিক নয় এমন প্রশ্ন বাদ দেওয়া হয়েছে।" }, { p: disclaimer }],
    faq: faqCommon,
    curriculum: [1, 2, 3, 4].map((n) => ({ title: `মডেল টেস্ট ${"০১২৩৪"[n]}`, description: "বাংলা, ইংরেজি, সাধারণ জ্ঞান ও মানসিক দক্ষতা", exam: `model-test-${n}` })),
    exams: [1, 2, 3, 4].map((n) => ({ slug: `model-test-${n}`, title: `জাবি C ইউনিট মডেল টেস্ট ${"০১২৩৪"[n]}`, dayOffset: n * 7 - 1, duration: 45, past: true,
      subjects: [["bangla", 14], ["english", 14], ["general-knowledge-bangladesh", 14], ["general-knowledge-international", 14], ["mental-ability", 4]],
      syllabus: "বিগত বছরের প্রশ্ন থেকে: বাংলা, ইংরেজি, বাংলাদেশ ও আন্তর্জাতিক বিষয়, মানসিক দক্ষতা।" })),
    practice: [["bangla", 20], ["english", 20], ["general-knowledge-bangladesh", 20], ["general-knowledge-international", 20]],
  },
  {
    slug: "ju-d-unit-prep", title_bn: "জাবি D ইউনিট প্রস্তুতি ব্যাচ", title_en: "JU D Unit Preparation Batch", category: "university-admission",
    status: "published", price_bdt: 799, compare_at_price_bdt: null, total_exams: 2, is_featured: false, sort_order: 24,
    subtitle: "জীববিজ্ঞান ও রসায়নসহ বিগত বছরের প্রশ্ন, সমাধান ও মডেল টেস্ট",
    highlights: ["বিগত বছরের প্রশ্ন ও সমাধান", "২টি নির্ধারিত মডেল টেস্ট", "ফলাফল, র‍্যাঙ্ক ও মেধাতালিকা"],
    description: [{ p: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ের D ইউনিটের জন্য জীববিজ্ঞান ও রসায়নকেন্দ্রিক ব্যাচ। বিগত বছরের প্রশ্নপত্র অনুশীলন করে সঙ্গে সঙ্গে সমাধান দেখতে পারবে।" }, { p: disclaimer }],
    faq: faqCommon,
    curriculum: [1, 2].map((n) => ({ title: `মডেল টেস্ট ${"০১২"[n]}`, description: "জীববিজ্ঞান ও রসায়ন", exam: `model-test-${n}` })),
    exams: [1, 2].map((n) => ({ slug: `model-test-${n}`, title: `জাবি D ইউনিট মডেল টেস্ট ${"০১২"[n]}`, dayOffset: n * 7 + 1, duration: 40, past: true, subjects: [["biology", 34], ["chemistry", 14]],
      syllabus: "বিগত বছরের প্রশ্ন থেকে: জীববিজ্ঞান ও রসায়ন।" })),
    practice: [["biology", 20], ["chemistry", 20]],
  },
  {
    slug: "buet-prep", title_bn: "বুয়েট ভর্তি প্রস্তুতি ব্যাচ", title_en: "BUET Admission Preparation Batch", category: "engineering",
    status: "published", price_bdt: 799, compare_at_price_bdt: null, total_exams: 4, is_featured: true, sort_order: 26,
    subtitle: "পদার্থবিজ্ঞান, রসায়ন ও উচ্চতর গণিতের বিগত বছরের MCQ, সমাধান ও মডেল টেস্ট",
    highlights: ["২০০৮-০৯ থেকে ২০১৩-১৪ সালের MCQ প্রশ্ন", "প্রতিটি প্রশ্নের বাংলা সমাধান", "৪টি নির্ধারিত মডেল টেস্ট", "ফলাফল, র‍্যাঙ্ক ও মেধাতালিকা"],
    description: [{ p: "বুয়েটের ভর্তি পরীক্ষায় আসা MCQ প্রশ্ন দিয়ে সাজানো ব্যাচ। প্রতিটি প্রশ্নপত্র আলাদাভাবে অনুশীলন করতে পারবে এবং জমা দেওয়ার সঙ্গে সঙ্গে সমাধান দেখবে।" }, { p: "এটি শুধু MCQ অনুশীলনের ব্যাচ। বর্তমান পরীক্ষার ধরন ও নম্বর বণ্টন বুয়েটের সর্বশেষ বিজ্ঞপ্তিতে দেখে নাও।" }, { p: disclaimer }],
    faq: faqCommon,
    curriculum: [1, 2, 3, 4].map((n) => ({ title: `মডেল টেস্ট ${"০১২৩৪"[n]}`, description: "পদার্থবিজ্ঞান, রসায়ন ও উচ্চতর গণিত", exam: `model-test-${n}` })),
    exams: [1, 2, 3, 4].map((n) => ({ slug: `model-test-${n}`, title: `বুয়েট MCQ মডেল টেস্ট ${"০১২৩৪"[n]}`, dayOffset: n * 7 + 2, duration: 60, past: true,
      subjects: [["physics", 20], ["chemistry", 20], ["higher-math", 20]],
      syllabus: "বিগত বছরের প্রশ্ন থেকে: পদার্থবিজ্ঞান, রসায়ন ও উচ্চতর গণিত।" })),
    practice: [["physics", 20], ["chemistry", 20], ["higher-math", 20]],
  },
  {
    slug: "gst-a-unit-prep", title_bn: "গুচ্ছ A ইউনিট প্রস্তুতি ব্যাচ", title_en: "GST A Unit Preparation Batch", category: "gst-cluster",
    status: "coming_soon", price_bdt: 899, total_exams: 0, sort_order: 30, subtitle: "গুচ্ছ ভর্তি পরীক্ষার প্রস্তুতি — শীঘ্রই আসছে",
    highlights: [], description: [{ p: "গুচ্ছ ভর্তি পরীক্ষার জন্য নতুন ব্যাচ প্রস্তুত হচ্ছে। চালু হলে জানাতে “জানিয়ে দিন” চাপো।" }], faq: faqCommon, curriculum: [], exams: [], practice: [],
  },
  {
    slug: "medical-admission-prep", title_bn: "মেডিকেল ভর্তি প্রস্তুতি ব্যাচ", title_en: "Medical Admission Preparation Batch", category: "medical",
    status: "published", price_bdt: 1299, compare_at_price_bdt: null, total_exams: 4, is_featured: true, sort_order: 40,
    subtitle: "বিগত বছরের মেডিকেল ও ডেন্টাল প্রশ্ন, সমাধান ও মডেল টেস্ট",
    highlights: ["২০১৬-১৭ থেকে ২০২৫-২৬ সালের মেডিকেল ভর্তি পরীক্ষার প্রশ্ন", "প্রতিটি প্রশ্নের বাংলা সমাধান", "৪টি নির্ধারিত মডেল টেস্ট", "ফলাফল, র‍্যাঙ্ক ও মেধাতালিকা"],
    description: [{ p: "মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষায় বিগত বছরগুলোতে আসা প্রশ্ন দিয়ে সাজানো ব্যাচ। প্রতিটি প্রশ্নপত্র আলাদাভাবে অনুশীলন করতে পারবে এবং জমা দেওয়ার সঙ্গে সঙ্গে সমাধান দেখবে।" }, { p: "ভুল ছাপা, একাধিক সঠিক উত্তর বা এখন আর প্রাসঙ্গিক নয় এমন প্রশ্ন বাদ দেওয়া হয়েছে।" }, { p: disclaimer }],
    faq: faqCommon,
    curriculum: [1, 2, 3, 4].map((n) => ({ title: `মডেল টেস্ট ${"০১২৩৪"[n]}`, description: "জীববিজ্ঞান, রসায়ন, পদার্থবিজ্ঞান, ইংরেজি ও সাধারণ জ্ঞান", exam: `model-test-${n}` })),
    exams: [1, 2, 3, 4].map((n) => ({ slug: `model-test-${n}`, title: `মেডিকেল ভর্তি মডেল টেস্ট ${"০১২৩৪"[n]}`, dayOffset: n * 7 + 2, duration: 60, past: true,
      subjects: [["biology", 30], ["chemistry", 25], ["physics", 20], ["english", 15], ["general-knowledge-bangladesh", 10]],
      syllabus: "বিগত বছরের প্রশ্ন থেকে: জীববিজ্ঞান, রসায়ন, পদার্থবিজ্ঞান, ইংরেজি ও সাধারণ জ্ঞান।" })),
    practice: [["biology", 20], ["chemistry", 20], ["physics", 20], ["english", 20]],
  },
  {
    slug: "hsc-mcq-model-test", title_bn: "HSC MCQ মডেল টেস্ট ব্যাচ", title_en: "HSC MCQ Model Test Batch", category: "hsc",
    status: "published", price_bdt: 499, compare_at_price_bdt: null, total_exams: 2, is_featured: true, sort_order: 50,
    subtitle: "HSC-র MCQ অংশের জন্য নিয়মিত মডেল টেস্ট",
    highlights: ["২টি মডেল টেস্ট", "অধ্যায়ভিত্তিক অনুশীলন সেট", "ফলাফলের পর সমাধান"],
    description: [{ p: "HSC পরীক্ষার MCQ অংশের অনুশীলনের জন্য পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত ও জীববিজ্ঞানের মডেল টেস্ট।" }, { p: "প্রকৃত বোর্ড পরীক্ষার নিয়ম ও সিলেবাস শিক্ষাবোর্ড/NCTB-র সর্বশেষ বিজ্ঞপ্তি অনুযায়ী দেখে নাও।" }],
    faq: faqCommon,
    curriculum: [
      { title: "মডেল টেস্ট ১: পদার্থবিজ্ঞান ও রসায়ন", description: "", exam: "model-test-1" },
      { title: "মডেল টেস্ট ২: উচ্চতর গণিত ও জীববিজ্ঞান", description: "", exam: "model-test-2" },
    ],
    exams: [
      { slug: "model-test-1", title: "HSC মডেল টেস্ট ১ — পদার্থবিজ্ঞান ও রসায়ন", dayOffset: 4, subjects: [["physics", 10], ["chemistry", 10]], syllabus: "পদার্থবিজ্ঞান ও রসায়নের সংশ্লিষ্ট অধ্যায়গুলো।" },
      { slug: "model-test-2", title: "HSC মডেল টেস্ট ২ — উচ্চতর গণিত ও জীববিজ্ঞান", dayOffset: 11, subjects: [["higher-math", 10], ["biology", 10]], syllabus: "উচ্চতর গণিত ও জীববিজ্ঞানের সংশ্লিষ্ট অধ্যায়গুলো।" },
    ],
    practice: [["physics", 15], ["higher-math", 15]],
  },
  {
    slug: "ssc-mcq-model-test", title_bn: "SSC MCQ মডেল টেস্ট ব্যাচ", title_en: "SSC MCQ Model Test Batch", category: "ssc",
    status: "coming_soon", price_bdt: 399, total_exams: 0, sort_order: 60, subtitle: "SSC-র MCQ প্রস্তুতি — শীঘ্রই আসছে",
    highlights: [], description: [{ p: "SSC পরীক্ষার MCQ অংশের মডেল টেস্ট ব্যাচ প্রস্তুত হচ্ছে।" }], faq: faqCommon, curriculum: [], exams: [], practice: [],
  },
  {
    slug: "bcs-preliminary-prep", title_bn: "BCS প্রিলিমিনারি প্রস্তুতি ব্যাচ", title_en: "BCS Preliminary Preparation Batch", category: "bcs-jobs",
    status: "coming_soon", price_bdt: 1499, total_exams: 0, sort_order: 70, subtitle: "BCS প্রিলিমিনারির MCQ প্রস্তুতি — শীঘ্রই আসছে",
    highlights: [], description: [{ p: "বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞানসহ BCS প্রিলিমিনারির প্রস্তুতি ব্যাচ প্রস্তুত হচ্ছে।" }], faq: faqCommon, curriculum: [], exams: [], practice: [],
  },
];

export const posts = [
  {
    slug: "negative-marking-kivabe-kaj-kore", title: "নেগেটিভ মার্কিং কীভাবে কাজ করে এবং কীভাবে সামলাবে", category: "guide", read: "tips",
    excerpt: "ভুল উত্তরে নম্বর কাটা গেলে কখন উত্তর দেওয়া লাভজনক আর কখন ছেড়ে দেওয়া ভালো—হিসাব সহ সহজ ব্যাখ্যা।",
    tags: ["নেগেটিভ মার্কিং", "MCQ কৌশল"], subjects: ["physics", "chemistry"],
    blocks: [
      { p: "অনেক MCQ পরীক্ষায় ভুল উত্তরের জন্য নির্দিষ্ট পরিমাণ নম্বর কাটা যায়। একে নেগেটিভ মার্কিং বলে। কত নম্বর কাটা যাবে তা প্রতিটি পরীক্ষার নিয়মে আলাদা হতে পারে, তাই পরীক্ষার আগে সবসময় নিয়মটি দেখে নাও। ProstutyLab-এর প্রতিটি পরীক্ষার পাতায় এই তথ্য লেখা থাকে।" },
      { h: "স্কোর কীভাবে হিসাব হয়" },
      { p: "স্কোর = (সঠিক উত্তরের সংখ্যা × প্রতি প্রশ্নের নম্বর) − (ভুল উত্তরের সংখ্যা × নেগেটিভ নম্বর)। উত্তর না দিলে নম্বর কাটা যায় না।" },
      { p: "উদাহরণ: প্রতি প্রশ্ন ১ নম্বর, ভুলে ০.২৫ নম্বর কাটা যায়। ২০টি প্রশ্নে ১২টি সঠিক, ৪টি ভুল, ৪টি উত্তরহীন হলে স্কোর = ১২ − (৪ × ০.২৫) = ১২ − ১ = ১১।" },
      { h: "উত্তর দেওয়া কখন লাভজনক" },
      { p: "ধরো প্রতি ভুলে ০.২৫ নম্বর কাটা যায় এবং চারটি অপশন আছে। কোনো প্রশ্নে সম্পূর্ণ আন্দাজ করলে প্রত্যাশিত নম্বর = (১/৪ × ১) − (৩/৪ × ০.২৫) = ০.২৫ − ০.১৮৭৫ = ০.০৬২৫; অর্থাৎ সামান্য লাভ। কিন্তু একটি অপশন নিশ্চিতভাবে বাদ দিতে পারলে সম্ভাবনা বেড়ে যায় এবং উত্তর দেওয়া আরও লাভজনক হয়।" },
      { ul: ["যে প্রশ্নে অন্তত দুটি অপশন নিশ্চিতভাবে ভুল বুঝছ, সেখানে উত্তর দেওয়া সাধারণত ভালো।", "যেখানে চারটি অপশনই সমান সম্ভাব্য মনে হচ্ছে, সেখানে নেগেটিভ নম্বর বেশি হলে ছেড়ে দেওয়া নিরাপদ।", "প্রথমবারে সহজ প্রশ্নগুলো শেষ করো, কঠিনগুলো পরে ফিরে এসো।"] },
      { h: "অনুশীলনে কী করবে" },
      { p: "নেগেটিভ মার্কিংসহ মডেল টেস্ট দিয়ে নিজের আন্দাজের হার দেখো। পরীক্ষার পর ভুল উত্তরগুলোর সমাধান পড়ে বোঝার চেষ্টা করো কেন ভুল হলো—অজ্ঞতা, অসাবধানতা, নাকি সময়ের চাপে।" },
    ],
  },
  {
    slug: "hsc-mcq-4-week-study-plan", title: "HSC-র MCQ অংশের জন্য ৪ সপ্তাহের পড়ার পরিকল্পনা", category: "guide", read: "guide",
    excerpt: "কীভাবে ধাপে ধাপে অধ্যায় পুনরাবৃত্তি, টপিকভিত্তিক অনুশীলন ও মডেল টেস্ট সাজাবে—একটি সাধারণ কাঠামো।",
    tags: ["HSC", "স্টাডি প্ল্যান"], subjects: ["physics", "higher-math"],
    blocks: [
      { p: "এটি একটি সাধারণ কাঠামো, কারো জন্য নির্দিষ্ট সময়সূচি নয়। নিজের সিলেবাস ও সময় অনুযায়ী বদলে নিও।" },
      { h: "সপ্তাহ ১: ভিত্তি মজবুত করো" },
      { ul: ["প্রতিটি বিষয়ের অধ্যায়ের তালিকা বানাও এবং নিজেকে ১ থেকে ৫ নম্বর দাও কতটা পারো।", "সবচেয়ে দুর্বল অধ্যায়ের পাঠ্যবইয়ের উদাহরণ ও সূত্র আবার পড়ো।", "প্রতিদিন একটি অধ্যায়ের ১০–১৫টি MCQ অনুশীলন করো।"] },
      { h: "সপ্তাহ ২: টপিকভিত্তিক অনুশীলন" },
      { ul: ["ড্যাশবোর্ডের ‘দুর্বল টপিক’ দেখে সেগুলোর অনুশীলন সেট দাও।", "ভুল হওয়া প্রশ্নের সূত্র ও ব্যাখ্যা একটি খাতায় লিখে রাখো।"] },
      { h: "সপ্তাহ ৩: সময় ধরে অনুশীলন" },
      { ul: ["টাইমারসহ মিশ্র অনুশীলন সেট দাও।", "প্রতিটি সেটের পর কতটি প্রশ্নে সময় বেশি লাগল তা লিখে রাখো।"] },
      { h: "সপ্তাহ ৪: মডেল টেস্ট ও পুনরাবৃত্তি" },
      { ul: ["নির্ধারিত সময়ের মডেল টেস্ট দাও এবং ফলাফল প্রকাশের পর সমাধান মিলিয়ে দেখো।", "খাতার ভুলগুলো আবার পড়ো।", "পরীক্ষার আগের রাতে ঘুমকে গুরুত্ব দাও।"] },
    ],
  },
  {
    slug: "practice-test-kivabe-kaje-lagabe", title: "অনুশীলন পরীক্ষা কীভাবে সবচেয়ে বেশি কাজে লাগাবে", category: "tips", read: "tips",
    excerpt: "শুধু স্কোর দেখে থেমে না গিয়ে ভুল বিশ্লেষণ ও পুনরাবৃত্তির মাধ্যমে অনুশীলন থেকে সর্বোচ্চ শেখার উপায়।",
    tags: ["অনুশীলন", "টিপস"], subjects: ["chemistry", "biology"],
    blocks: [
      { p: "অনুশীলন পরীক্ষার আসল লাভ স্কোরে নয়, ভুল থেকে শেখায়। কয়েকটি সহজ অভ্যাস তোমার অগ্রগতি দ্রুত করতে পারে।" },
      { h: "১. ভুলের ধরন চিহ্নিত করো" },
      { p: "প্রতিটি ভুল উত্তরকে তিন ভাগে ফেলো: জানতাম না, জানতাম কিন্তু ভুল করেছি, সময়ের অভাবে আন্দাজ করেছি। প্রতিটির প্রতিকার আলাদা।" },
      { h: "২. সমাধান পড়ো, শুধু উত্তর নয়" },
      { p: "সঠিক অপশনটি জানাই যথেষ্ট নয়। ব্যাখ্যা পড়ে বোঝো কেন বাকি অপশনগুলো ভুল।" },
      { h: "৩. একই টপিকে আবার ফিরে যাও" },
      { p: "দুর্বল টপিক ধরে কয়েক দিন পর আবার অনুশীলন সেট দাও। দ্বিতীয়বারে স্কোর বাড়ছে কি না দেখো।" },
      { h: "৪. পরীক্ষার মতো পরিবেশে বসো" },
      { p: "টাইমার চালিয়ে, বই বন্ধ করে, একটানা সেটটি শেষ করো। এতে পরীক্ষার দিনের চাপ সামলানো সহজ হয়।" },
    ],
  },
  {
    slug: "mcq-time-management-tips", title: "MCQ পরীক্ষায় সময় ব্যবস্থাপনার ৫টি কৌশল", category: "tips", read: "tips",
    excerpt: "কম সময়ে বেশি প্রশ্নের উত্তর দিতে প্রশ্ন বাছাই, আন্দাজ ও পুনঃপরীক্ষার সহজ কৌশল।",
    tags: ["সময় ব্যবস্থাপনা", "MCQ কৌশল"], subjects: ["english"],
    blocks: [
      { ol: ["প্রথম রাউন্ডে সহজ প্রশ্নগুলোর উত্তর দাও, কঠিনগুলো ‘রিভিউয়ের জন্য রাখো’ চিহ্ন দিয়ে এগিয়ে যাও।", "প্রতি প্রশ্নে গড়ে কত সময় পাচ্ছ তা শুরুতেই হিসাব করে নাও।", "অপশনগুলো পড়ার আগে নিজে উত্তর ভাবার চেষ্টা করো, এতে ভুল অপশনের প্রলোভন কমে।", "নেগেটিভ মার্কিং থাকলে যে প্রশ্নে অপশন বাদ দেওয়া সম্ভব নয় সেখানে ঝুঁকি বুঝে সিদ্ধান্ত নাও।", "শেষ ৫ মিনিট চিহ্নিত প্রশ্নগুলো ও ফাঁকা থাকা উত্তরগুলো দেখার জন্য রাখো।"] },
      { p: "ProstutyLab-এর রানারে প্রশ্ন প্যালেটে উত্তর দেওয়া, ফাঁকা ও রিভিউয়ের জন্য চিহ্নিত প্রশ্ন আলাদা রঙে দেখা যায়; এটি সময় ব্যবস্থাপনায় সাহায্য করে।" },
    ],
  },
];

export const hubs = [
  {
    slug: "du-science-unit", title: "ঢাকা বিশ্ববিদ্যালয় বিজ্ঞান ইউনিট প্রস্তুতি", status: "active",
    intro: [{ p: "এই পাতায় ঢাকা বিশ্ববিদ্যালয়ের বিজ্ঞান ইউনিটের ভর্তি প্রস্তুতির জন্য প্রয়োজনীয় ব্যাচ, অনুশীলন সেট ও গাইড এক জায়গায় পাবে।" }, { p: "পরীক্ষার কাঠামো, নম্বর বণ্টন ও নেগেটিভ মার্কিং প্রতি বছর বদলাতে পারে। তাই নির্দিষ্ট তথ্য এখানে দেওয়া হয়নি; সর্বশেষ নিয়ম বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি বিজ্ঞপ্তিতে দেখে নাও।" }],
    pattern: { subjects: ["পদার্থবিজ্ঞান", "রসায়ন", "উচ্চতর গণিত / জীববিজ্ঞান", "ইংরেজি"], total_marks: "", time: "", negative_marking: "", note: "অফিসিয়াল বিজ্ঞপ্তি যাচাই করে অ্যাডমিন এই অংশ পূরণ করবেন।" },
    batches: ["du-science-unit-prep"], practiceSlugs: ["physics-vectors-dot-cross", "chemistry-mole-free"], posts: ["negative-marking-kivabe-kaj-kore", "practice-test-kivabe-kaje-lagabe"],
    faq: [{ q: "এখানে কি অফিসিয়াল সিলেবাস আছে?", a: "না। এই পাতা প্রস্তুতির সহায়ক। অফিসিয়াল সিলেবাস ও নিয়ম বিশ্ববিদ্যালয়ের বিজ্ঞপ্তি থেকে জেনে নাও।" }],
  },
  {
    slug: "hsc-mcq-preparation", title: "HSC MCQ প্রস্তুতি গাইড", status: "active",
    intro: [{ p: "HSC পরীক্ষার MCQ অংশের জন্য অনুশীলন সেট, মডেল টেস্ট ব্যাচ ও স্টাডি গাইড এখানে পাবে।" }, { p: "সিলেবাস ও পরীক্ষার নিয়ম শিক্ষাবোর্ড ও NCTB-র সর্বশেষ নির্দেশনা অনুযায়ী দেখে নাও।" }],
    pattern: null,
    batches: ["hsc-mcq-model-test"], practiceSlugs: ["physics-vectors-dot-cross", "higher-math-matrix-free"], posts: ["hsc-mcq-4-week-study-plan", "mcq-time-management-tips"],
    faq: [],
  },
];

export const freePractice = [
  { slug: "physics-vectors-dot-cross", title: "পদার্থবিজ্ঞান: ভেক্টর — ডট ও ক্রস গুণন (ফ্রি)", key: "physics/vectors/dot-cross-product", kind: "topic" },
  { slug: "chemistry-mole-free", title: "রসায়ন: মোল ধারণা (ফ্রি)", key: "chemistry/mole-concept/mole-basics", kind: "topic" },
  { slug: "higher-math-matrix-free", title: "উচ্চতর গণিত: ম্যাট্রিক্স (ফ্রি)", key: "higher-math/matrix-determinant/matrix-basics", kind: "topic" },
  { slug: "gk-bd-history-free", title: "বাংলাদেশ সাধারণ জ্ঞান: ইতিহাস ও মুক্তিযুদ্ধ (ফ্রি)", key: "general-knowledge-bangladesh/liberation-history/history-dates", kind: "topic" },
];

export const settings = {
  bkash_instructions: "পেমেন্টের নম্বর ও নিয়ম অ্যাডমিন WhatsApp-এ জানাবেন। (এই লেখা অ্যাডমিন প্যানেল → Settings থেকে বদলাও।)",
  require_approved_questions: false,
};

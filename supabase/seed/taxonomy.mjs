// Taxonomy seed. Chapter numbers are intentionally omitted: confirm order against the current NCTB books in the admin panel.
// status: only chapters/topics that have seeded questions are "active"; the rest are "coming_soon".
export const categories = [
  { slug: "university-admission", name_bn: "বিশ্ববিদ্যালয় ভর্তি", name_en: "University admission", icon: "graduation-cap", sort_order: 10, description_bn: "ঢাকা বিশ্ববিদ্যালয়, জাহাঙ্গীরনগর বিশ্ববিদ্যালয়সহ বিভিন্ন বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষার MCQ প্রস্তুতি।" },
  { slug: "medical", name_bn: "মেডিকেল", name_en: "Medical", icon: "stethoscope", sort_order: 20, description_bn: "মেডিকেল ভর্তি পরীক্ষার MCQ প্রস্তুতি।" },
  { slug: "engineering", name_bn: "ইঞ্জিনিয়ারিং", name_en: "Engineering", icon: "cog", sort_order: 30, description_bn: "প্রকৌশল বিশ্ববিদ্যালয়ে ভর্তির প্রস্তুতি।" },
  { slug: "gst-cluster", name_bn: "গুচ্ছ", name_en: "GST cluster", icon: "school", sort_order: 40, description_bn: "সাধারণ বিশ্ববিদ্যালয় গুচ্ছ ভর্তি পরীক্ষার প্রস্তুতি।" },
  { slug: "hsc", name_bn: "HSC", name_en: "HSC", icon: "book-open", sort_order: 50, description_bn: "HSC পরীক্ষার MCQ অংশের প্রস্তুতি ও মডেল টেস্ট।" },
  { slug: "ssc", name_bn: "SSC", name_en: "SSC", icon: "book-open", sort_order: 60, description_bn: "SSC পরীক্ষার MCQ অংশের প্রস্তুতি ও মডেল টেস্ট।" },
  { slug: "bcs-jobs", name_bn: "BCS ও চাকরি", name_en: "BCS and jobs", icon: "briefcase", sort_order: 70, description_bn: "BCS প্রিলিমিনারি, ব্যাংক, প্রাথমিক শিক্ষক ও অন্যান্য চাকরির MCQ প্রস্তুতি।" },
];

// level: ssc | hsc | admission | job | general
export const subjects = [
  { slug: "physics", name_bn: "পদার্থবিজ্ঞান", name_en: "Physics", icon: "atom", level: "hsc", status: "active", sort_order: 10,
    description_bn: "HSC ও ভর্তি পরীক্ষার পদার্থবিজ্ঞান: ভেক্টর, বলবিদ্যা, কাজ-শক্তি, মহাকর্ষ, তরঙ্গ, তাপগতিবিদ্যা ও তড়িৎ। এখানে অধ্যায় ধরে MCQ অনুশীলন ও সমাধান পাবে।" },
  { slug: "chemistry", name_bn: "রসায়ন", name_en: "Chemistry", icon: "flask-conical", level: "hsc", status: "active", sort_order: 20,
    description_bn: "HSC ও ভর্তি পরীক্ষার রসায়ন: মোল ও রাসায়নিক হিসাব, পর্যায় সারণি, রাসায়নিক বন্ধন, অম্ল-ক্ষার, তড়িৎ রসায়ন ও জৈব রসায়নের প্রাথমিক ধারণা।" },
  { slug: "higher-math", name_bn: "উচ্চতর গণিত", name_en: "Higher Math", icon: "sigma", level: "hsc", status: "active", sort_order: 30,
    description_bn: "HSC ও ভর্তি পরীক্ষার উচ্চতর গণিত: ম্যাট্রিক্স, ভেক্টর, সরলরেখা, বৃত্ত, বিন্যাস-সমাবেশ, ত্রিকোণমিতি, অন্তরীকরণ ও যোগজীকরণ।" },
  { slug: "biology", name_bn: "জীববিজ্ঞান", name_en: "Biology", icon: "dna", level: "hsc", status: "active", sort_order: 40,
    description_bn: "HSC ও মেডিকেল ভর্তির জীববিজ্ঞান: কোষ, কোষ বিভাজন, সালোকসংশ্লেষণ-শ্বসন ও বংশগতি।" },
  { slug: "english", name_bn: "ইংরেজি", name_en: "English", icon: "languages", level: "general", status: "active", sort_order: 50,
    description_bn: "ইংরেজি গ্রামার ও ভোকাবুলারি: Article, Preposition, Tense, Subject-Verb Agreement, Synonym-Antonym ও Idiom।" },
  { slug: "general-knowledge-bangladesh", name_bn: "সাধারণ জ্ঞান (বাংলাদেশ)", name_en: "General Knowledge (Bangladesh)", icon: "landmark", level: "general", status: "active", sort_order: 60,
    description_bn: "বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ, ভূগোল ও জাতীয় প্রতীক নিয়ে চাকরি ও ভর্তি পরীক্ষার সাধারণ জ্ঞান।" },
  { slug: "general-knowledge-international", name_bn: "সাধারণ জ্ঞান (আন্তর্জাতিক)", name_en: "General Knowledge (International)", icon: "globe-2", level: "general", status: "active", sort_order: 70, description_bn: "বিশ্বের দেশ, রাজধানী, মুদ্রা, আন্তর্জাতিক সংস্থা ও গুরুত্বপূর্ণ ঐতিহাসিক ঘটনা নিয়ে চাকরি ও ভর্তি পরীক্ষার সাধারণ জ্ঞান।" },
  { slug: "ict", name_bn: "তথ্য ও যোগাযোগ প্রযুক্তি (ICT)", name_en: "ICT", icon: "laptop", level: "hsc", status: "coming_soon", sort_order: 80, description_bn: "ICT-র অধ্যায়ভিত্তিক MCQ শীঘ্রই আসছে।" },
  { slug: "mental-ability", name_bn: "মানসিক দক্ষতা", name_en: "Mental Ability", icon: "brain", level: "job", status: "coming_soon", sort_order: 90, description_bn: "চাকরির পরীক্ষার মানসিক দক্ষতার প্রশ্ন শীঘ্রই আসছে।" },
  { slug: "job-math", name_bn: "গণিত (চাকরি)", name_en: "Math (jobs)", icon: "calculator", level: "job", status: "coming_soon", sort_order: 100, description_bn: "চাকরির পরীক্ষার গাণিতিক যুক্তি শীঘ্রই আসছে।" },
];

// [subject, slug, name_bn, name_en, status, topics: [[slug, name_bn, name_en]]]
const A = "active", C = "coming_soon";
export const chapters = [
  ["physics", "vectors", "ভেক্টর", "Vectors", A, [["scalar-vector-basics", "ভেক্টর ও স্কেলার", "Scalars and vectors"], ["dot-cross-product", "ডট ও ক্রস গুণন", "Dot and cross product"]]],
  ["physics", "newtonian-mechanics", "নিউটনীয় বলবিদ্যা", "Newtonian mechanics", A, [["laws-of-motion", "গতির সূত্র", "Laws of motion"], ["momentum-impulse", "ভরবেগ ও ঘাত", "Momentum and impulse"]]],
  ["physics", "work-energy-power", "কাজ, শক্তি ও ক্ষমতা", "Work, energy and power", A, [["work-energy", "কাজ ও শক্তি", "Work and energy"], ["power", "ক্ষমতা", "Power"]]],
  ["physics", "gravitation", "মহাকর্ষ ও অভিকর্ষ", "Gravitation", A, [["gravitation-law", "মহাকর্ষ সূত্র ও g", "Law of gravitation and g"]]],
  ["physics", "waves", "তরঙ্গ", "Waves", A, [["wave-basics", "তরঙ্গের মৌলিক ধারণা", "Wave basics"]]],
  ["physics", "thermodynamics", "তাপগতিবিদ্যা", "Thermodynamics", A, [["laws-thermo", "তাপগতিবিদ্যার সূত্র", "Laws of thermodynamics"]]],
  ["physics", "electrostatics", "স্থির তড়িৎ", "Electrostatics", A, [["coulomb-capacitor", "কুলম্ব সূত্র ও ধারক", "Coulomb's law and capacitors"]]],
  ["physics", "current-electricity", "চল তড়িৎ", "Current electricity", A, [["ohm-circuits", "ওহমের সূত্র ও বর্তনী", "Ohm's law and circuits"]]],
  ["physics", "geometrical-optics", "জ্যামিতিক আলোকবিজ্ঞান", "Geometrical optics", C, []],
  ["physics", "modern-physics", "আধুনিক পদার্থবিজ্ঞান", "Modern physics", C, []],

  ["chemistry", "mole-concept", "মোল ধারণা ও রাসায়নিক হিসাব", "Mole concept and calculations", A, [["mole-basics", "মোল ও আণবিক ভর", "Mole and molar mass"]]],
  ["chemistry", "periodic-table", "পর্যায় সারণি ও পর্যায়বৃত্ত ধর্ম", "Periodic table", A, [["periodic-trends", "পর্যায়বৃত্ত ধর্ম", "Periodic trends"]]],
  ["chemistry", "chemical-bonding", "রাসায়নিক বন্ধন", "Chemical bonding", A, [["ionic-covalent", "আয়নিক ও সমযোজী বন্ধন", "Ionic and covalent bonds"]]],
  ["chemistry", "acid-base", "অম্ল, ক্ষার ও pH", "Acids, bases and pH", A, [["ph-basics", "pH-এর ধারণা", "pH basics"]]],
  ["chemistry", "electrochemistry", "তড়িৎ রসায়ন", "Electrochemistry", A, [["cells-electrolysis", "তড়িৎ বিশ্লেষণ ও কোষ", "Electrolysis and cells"]]],
  ["chemistry", "organic-basics", "জৈব রসায়নের প্রাথমিক ধারণা", "Organic chemistry basics", A, [["hydrocarbons", "হাইড্রোকার্বন", "Hydrocarbons"]]],
  ["chemistry", "environmental-chemistry", "পরিবেশ রসায়ন", "Environmental chemistry", C, []],

  ["higher-math", "matrix-determinant", "ম্যাট্রিক্স ও নির্ণায়ক", "Matrices and determinants", A, [["matrix-basics", "ম্যাট্রিক্সের মৌলিক ধারণা", "Matrix basics"]]],
  ["higher-math", "vectors", "ভেক্টর", "Vectors", A, [["vector-operations", "ভেক্টরের প্রক্রিয়া", "Vector operations"]]],
  ["higher-math", "straight-line", "সরলরেখা", "Straight lines", A, [["slope-distance", "ঢাল ও দূরত্ব", "Slope and distance"]]],
  ["higher-math", "circle", "বৃত্ত", "Circle", A, [["circle-equation", "বৃত্তের সমীকরণ", "Equation of a circle"]]],
  ["higher-math", "permutation-combination", "বিন্যাস ও সমাবেশ", "Permutation and combination", A, [["pc-basics", "বিন্যাস-সমাবেশের মৌলিক ধারণা", "P and C basics"]]],
  ["higher-math", "trigonometry", "ত্রিকোণমিতি", "Trigonometry", A, [["trig-identities", "ত্রিকোণমিতিক অভেদ", "Trigonometric identities"]]],
  ["higher-math", "differentiation", "অন্তরীকরণ", "Differentiation", A, [["basic-derivatives", "মৌলিক অন্তরজ", "Basic derivatives"]]],
  ["higher-math", "integration", "যোগজীকরণ", "Integration", A, [["basic-integrals", "মৌলিক যোগজ", "Basic integrals"]]],
  ["higher-math", "complex-numbers", "জটিল সংখ্যা", "Complex numbers", A, [["complex-basics", "জটিল সংখ্যার ধারণা", "Complex number basics"]]],
  ["higher-math", "binomial-expansion", "দ্বিপদী বিস্তৃতি", "Binomial expansion", A, [["binomial-basics", "দ্বিপদী বিস্তৃতির ধারণা", "Binomial basics"]]],

  ["biology", "cell-structure", "কোষ ও এর গঠন", "Cell and its structure", A, [["organelles", "কোষ অঙ্গাণু", "Cell organelles"]]],
  ["biology", "cell-division", "কোষ বিভাজন", "Cell division", A, [["mitosis-meiosis", "মাইটোসিস ও মিয়োসিস", "Mitosis and meiosis"]]],
  ["biology", "plant-physiology", "সালোকসংশ্লেষণ ও শ্বসন", "Photosynthesis and respiration", A, [["photosynthesis-respiration", "সালোকসংশ্লেষণ ও শ্বসন", "Photosynthesis and respiration"]]],
  ["biology", "genetics", "বংশগতি", "Genetics", A, [["mendel-dna", "মেন্ডেল ও DNA", "Mendel and DNA"]]],
  ["biology", "human-physiology", "মানব শারীরতত্ত্ব", "Human physiology", A, [["digestion-circulation", "পরিপাক, রক্ত সঞ্চালন ও অন্যান্য তন্ত্র", "Digestion, circulation and other systems"]]],
  ["biology", "ecology", "বাস্তুবিজ্ঞান ও পরিবেশ", "Ecology and environment", A, [["ecosystem-environment", "বাস্তুতন্ত্র ও পরিবেশ", "Ecosystem and environment"]]],
  ["biology", "microbiology", "অণুজীব ও রোগ", "Microorganisms and diseases", A, [["bacteria-virus-disease", "ব্যাকটেরিয়া, ভাইরাস ও রোগ", "Bacteria, viruses and diseases"]]],

  ["english", "articles", "Articles", "Articles", A, [["a-an-the", "a, an ও the", "a, an and the"]]],
  ["english", "prepositions", "Prepositions", "Prepositions", A, [["common-prepositions", "প্রচলিত Preposition", "Common prepositions"]]],
  ["english", "tenses", "Tense ও Verb", "Tenses and verbs", A, [["tense-usage", "Tense-এর ব্যবহার", "Tense usage"]]],
  ["english", "subject-verb-agreement", "Subject-Verb Agreement", "Subject-verb agreement", A, [["agreement-rules", "Agreement-এর নিয়ম", "Agreement rules"]]],
  ["english", "vocabulary", "Vocabulary ও Idioms", "Vocabulary and idioms", A, [["synonyms-antonyms", "Synonym ও Antonym", "Synonyms and antonyms"], ["idioms-phrases", "Idioms ও Phrases", "Idioms and phrases"], ["one-word-substitution", "One Word Substitution", "One word substitution"], ["spelling", "Spelling", "Spelling"]]],
  ["english", "voice-narration", "Voice ও Narration", "Voice and narration", A, [["voice-narration-change", "Voice ও Narration পরিবর্তন", "Voice and narration change"]]],

  ["general-knowledge-bangladesh", "liberation-history", "ইতিহাস ও মুক্তিযুদ্ধ", "History and Liberation War", A, [["history-dates", "গুরুত্বপূর্ণ ঘটনা ও তারিখ", "Key events and dates"]]],
  ["general-knowledge-bangladesh", "national-symbols-geography", "জাতীয় প্রতীক, ভূগোল ও রাষ্ট্র", "Symbols, geography and state", A, [["symbols-geo", "প্রতীক ও ভূগোল", "Symbols and geography"]]],
  ["general-knowledge-bangladesh", "districts-heritage", "বিভাগ, জেলা ও ঐতিহ্য", "Divisions, districts and heritage", A, [["divisions-landmarks", "বিভাগ ও দর্শনীয় স্থান", "Divisions and landmarks"]]],
  ["general-knowledge-bangladesh", "literature-culture", "সাহিত্য ও সংস্কৃতি", "Literature and culture", A, [["authors-works", "লেখক ও রচনা", "Authors and works"]]],
  ["general-knowledge-international", "world-geography", "বিশ্বের দেশ, রাজধানী ও মুদ্রা", "Countries, capitals and currencies", A, [["capitals", "রাজধানী", "Capitals"], ["currencies", "মুদ্রা", "Currencies"]]],
  ["general-knowledge-international", "world-events", "বিশ্ব ইতিহাস ও সংস্থা", "World history and organisations", A, [["world-history-orgs", "ঘটনা ও আন্তর্জাতিক সংস্থা", "Events and organisations"]]],
];

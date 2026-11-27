import { abs } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const body = `# ProstutyLab (প্রস্তুতি ল্যাব)

> ProstutyLab is a Bengali-language online MCQ exam and quiz platform for students in Bangladesh preparing for university admission tests, HSC/SSC exams and competitive job exams.

## Main sections
- [Exam batches](${abs("/batches")}): scheduled model tests with results, solutions and merit lists. Each batch page lists the exam schedule, negative marking rules and price.
- [Subject quizzes](${abs("/quiz")}): practice by subject, chapter and topic. Each hub page has a Bengali introduction, practice sets and sample questions with explanations.
- [Question bank](${abs("/question-bank")}): public sample MCQs with correct answers and explanations, organised by subject and chapter.
- [Preparation hubs](${abs("/prep/du-science-unit")}): guides collecting batches, practice sets and articles for one target exam (where available).
- [Blog](${abs("/blog")}): preparation guides, negative marking explained, study plans.
- [Leaderboard](${abs("/leaderboard")}): weekly practice accuracy leaderboard; only display names and institutions are shown.
- [Pricing](${abs("/pricing")}): a single batch or a monthly subscription. Payment is currently manual via bKash and WhatsApp.

## Facts
- Language: Bengali (bn). Currency: BDT. Timezone: Asia/Dhaka.
- Accounts use email and password. Free quizzes are available after signup; paid batches and subscriptions are unlocked by an admin after payment is verified.
- Exam results are published by an admin after the exam window closes. Practice quizzes show results immediately.
- Question content marked as sample is public; other questions are only shown to eligible, logged-in students.

## Policies
- [About](${abs("/about")}) · [Contact](${abs("/contact")}) · [FAQ](${abs("/faq")}) · [Privacy](${abs("/privacy")}) · [Terms](${abs("/terms")}) · [Refund policy](${abs("/refund-policy")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}

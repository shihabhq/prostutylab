// GENERATED FROM /shared. DO NOT EDIT HERE.
// Cache tag names shared by both apps. Keep in sync via /shared only.
export const TAGS = {
  batches: "batches",
  batch: (slug: string) => `batch:${slug}`,
  taxonomy: "taxonomy",
  exam: (id: string) => `exam:${id}`,
  exams: "exams",
  practice: "practice",
  questionBank: "question-bank",
  leaderboard: (scope: string, id = "all") => `leaderboard:${scope}:${id}`,
  posts: "posts",
  post: (slug: string) => `post:${slug}`,
  prep: "prep",
  instructors: "instructors",
  settings: "settings",
} as const;

export type RevalidatePayload = { tags?: string[]; paths?: string[] };

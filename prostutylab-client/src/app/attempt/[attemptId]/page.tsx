import "katex/dist/katex.min.css";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Runner } from "@/components/attempt/runner";

export const metadata = { title: "পরীক্ষা", robots: { index: false, follow: false } };

export default async function AttemptPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) notFound();
  await requireUser(`/attempt/${attemptId}`);
  return <Runner attemptId={attemptId} />;
}

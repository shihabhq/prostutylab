import { bn } from "@/i18n/bn";
import { requireUser } from "@/lib/session";
import { getSubjects } from "@/lib/data";
import { Container } from "@/components/ui/primitives";
import { CustomBuilder } from "@/components/attempt/custom-builder";

export const metadata = { title: bn.custom.title, robots: { index: false, follow: false } };

export default async function CustomQuizPage() {
  await requireUser("/practice/custom");
  const subjects = (await getSubjects()).filter((s) => s.status === "active");
  return (
    <Container className="max-w-2xl py-8">
      <h1 className="text-3xl">{bn.custom.title}</h1>
      <p className="mb-6 mt-1 text-ink-600">{bn.custom.subtitle}</p>
      <CustomBuilder subjects={subjects.map((s) => ({ id: s.id, name: s.name_bn }))} />
    </Container>
  );
}

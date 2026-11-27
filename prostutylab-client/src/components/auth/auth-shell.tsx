import { Card, Container } from "@/components/ui/primitives";

export function AuthShell({ title, children, notice }: { title: string; children: React.ReactNode; notice?: React.ReactNode }) {
  return (
    <div className="brand-pattern bg-gradient-to-b from-brand-50 to-surface py-10 sm:py-16">
      <Container className="max-w-md">
        <Card className="p-6 sm:p-8">
          <h1 className="mb-5 text-2xl sm:text-3xl">{title}</h1>
          {notice}
          {children}
        </Card>
      </Container>
    </div>
  );
}

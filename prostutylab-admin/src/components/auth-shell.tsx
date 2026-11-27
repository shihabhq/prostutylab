import Image from "next/image";
import { Card } from "@/components/ui/kit";

export function AuthShell({ title, children, note }: { title: string; children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="brand-pattern grid min-h-dvh place-items-center bg-gradient-to-b from-brand-50 to-surface p-4">
      <div className="w-full max-w-sm">
        <Image src="/brand/logo-admin.svg" alt="ProstutyLab Admin" width={190} height={48} className="mx-auto mb-5 h-11 w-auto" priority />
        <Card className="p-6">
          <h1 className="mb-4 text-2xl">{title}</h1>
          {note}
          {children}
        </Card>
      </div>
    </div>
  );
}

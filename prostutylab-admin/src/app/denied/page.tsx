import { AuthShell } from "@/components/auth-shell";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/kit";

export const metadata = { title: "Access denied" };

export default function DeniedPage() {
  return (
    <AuthShell title="Access denied">
      <p className="mb-4 text-ink-600">This account is not a staff account. The admin panel is only for ProstutyLab staff. Students should use the main site.</p>
      <form action={logoutAction}><Button type="submit" className="w-full">Sign out</Button></form>
    </AuthShell>
  );
}

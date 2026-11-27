import { AuthShell } from "@/components/auth-shell";
import { ForgotForm } from "@/components/auth-forms";

export const metadata = { title: "Forgot password" };
export default function Page() { return <AuthShell title="Reset password"><ForgotForm /></AuthShell>; }

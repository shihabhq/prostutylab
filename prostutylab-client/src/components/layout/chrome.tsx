"use client";
import { usePathname } from "next/navigation";

/** Hides the site header/footer on the focused exam runner. */
export function Chrome({ header, footer, children }: { header: React.ReactNode; footer: React.ReactNode; children: React.ReactNode }) {
  const focused = usePathname().startsWith("/attempt");
  return (
    <>
      {focused ? null : header}
      <main id="main" className="flex-1">{children}</main>
      {focused ? null : footer}
    </>
  );
}

import { cn } from "@/lib/cn";

/** Renders server-sanitised HTML saved by the admin app. */
export function RichHtml({ html, className }: { html: string | null | undefined; className?: string }) {
  if (!html) return null;
  return <div className={cn("rich", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

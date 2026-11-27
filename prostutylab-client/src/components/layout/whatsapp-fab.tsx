"use client";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/site";
import { bn } from "@/i18n/bn";

/** Floating help button. Hidden on the exam runner so it never covers exam UI. */
export function WhatsAppFab({ number }: { number: string }) {
  const path = usePathname();
  if (!number || path.startsWith("/attempt")) return null;
  return (
    <a
      href={waLink(number, "আসসালামু আলাইকুম, ProstutyLab সম্পর্কে একটি প্রশ্ন ছিল।")}
      target="_blank" rel="noopener noreferrer"
      aria-label={bn.footer.whatsappHelp}
      className="fixed bottom-4 right-4 z-30 grid size-13 place-items-center rounded-full bg-[#0f7a3d] text-white shadow-lift hover:bg-[#0c6633] sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="size-6" aria-hidden />
    </a>
  );
}

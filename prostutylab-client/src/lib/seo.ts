import type { Metadata } from "next";
import { abs, SITE_URL } from "./site";
import { bn } from "@/i18n/bn";

export const clampDesc = (s: string | null | undefined, fallback = bn.seo.homeDesc) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim() || fallback;
  return t.length > 160 ? t.slice(0, 157).trimEnd() + "…" : t;
};

export function stripHtml(html: string | null | undefined) {
  return (html ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

interface MetaInput {
  title: string;
  description?: string | null;
  path: string;
  image?: string | null;
  noindex?: boolean;
  type?: "website" | "article";
}

export function buildMetadata({ title, description, path, image, noindex, type = "website" }: MetaInput): Metadata {
  const desc = clampDesc(description);
  const url = abs(path);
  const img = image ?? abs("/brand/og-default.png");
  return {
    title,
    description: desc,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title, description: desc, url, siteName: bn.brandLatin, locale: "bn_BD", type, images: [{ url: img, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: desc, images: [img] },
  };
}

// ---------- JSON-LD ----------
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function organizationLd(sameAs: string[] = [], email?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: bn.brandLatin,
    alternateName: bn.brand,
    url: SITE_URL,
    logo: abs("/brand/icon.png"),
    ...(sameAs.length ? { sameAs } : {}),
    ...(email ? { contactPoint: { "@type": "ContactPoint", email, contactType: "customer support", availableLanguage: ["bn", "en"] } } : {}),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: bn.brandLatin,
    url: SITE_URL,
    inLanguage: "bn",
    potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search?q={search_term_string}`, "query-input": "required name=search_term_string" },
  };
}

export function courseLd(b: {
  title: string; description: string; slug: string; price: number; start?: string | null; end?: string | null; image?: string | null; available: boolean;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: b.title,
    description: b.description,
    url: abs(`/batches/${b.slug}`),
    inLanguage: "bn",
    ...(b.image ? { image: b.image } : {}),
    provider: { "@type": "Organization", name: bn.brandLatin, url: SITE_URL },
    offers: {
      "@type": "Offer", price: b.price, priceCurrency: "BDT", url: abs(`/batches/${b.slug}`),
      availability: b.available ? "https://schema.org/InStock" : "https://schema.org/PreOrder", category: "Paid",
    },
    hasCourseInstance: {
      "@type": "CourseInstance", courseMode: "online",
      ...(b.start ? { startDate: b.start } : {}), ...(b.end ? { endDate: b.end } : {}),
    },
  };
}

export function articleLd(p: { title: string; description: string; slug: string; published?: string | null; modified?: string | null; author?: string | null; image?: string | null }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    mainEntityOfPage: abs(`/blog/${p.slug}`),
    inLanguage: "bn",
    ...(p.published ? { datePublished: p.published } : {}),
    ...(p.modified ? { dateModified: p.modified } : {}),
    author: { "@type": p.author ? "Person" : "Organization", name: p.author ?? bn.brandLatin },
    publisher: { "@type": "Organization", name: bn.brandLatin, logo: { "@type": "ImageObject", url: abs("/brand/icon.png") } },
    ...(p.image ? { image: p.image } : {}),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}

export function quizLd(p: {
  name: string; path: string; description?: string;
  questions: { text: string; answer?: string; options: string[] }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: p.name,
    url: abs(p.path),
    inLanguage: "bn",
    ...(p.description ? { description: p.description } : {}),
    hasPart: p.questions.map((q) => ({
      "@type": "Question",
      name: q.text,
      text: q.text,
      suggestedAnswer: q.options.map((o) => ({ "@type": "Answer", text: o })),
      ...(q.answer ? { acceptedAnswer: { "@type": "Answer", text: q.answer } } : {}),
    })),
  };
}

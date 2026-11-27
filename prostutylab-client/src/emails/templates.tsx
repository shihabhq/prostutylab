import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text, Hr, Link } from "@react-email/components";
import { render } from "@react-email/render";
import { SITE_URL } from "@/lib/site";
import { formatDate, formatDateTime, formatPrice, toBn } from "@/shared/format";

const C = { b700: "#067647", b50: "#ECFDF3", ink: "#101828", mute: "#475467", acc: "#FDB022" };
const font = "'Hind Siliguri','Noto Sans Bengali','Segoe UI',Arial,sans-serif";

function Layout({ preview, title, children, cta }: { preview: string; title: string; children: React.ReactNode; cta?: { label: string; href: string } }) {
  return (
    <Html lang="bn">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ background: "#F6FBF8", fontFamily: font, margin: 0, padding: "24px 0" }}>
        <Container style={{ background: "#fff", maxWidth: 560, borderRadius: 16, overflow: "hidden", border: "1px solid #E4E7EC" }}>
          <Section style={{ background: C.b700, padding: "18px 24px" }}>
            <Text style={{ color: "#fff", fontSize: 20, fontWeight: 700, margin: 0 }}>ProstutyLab <span style={{ color: "#A6F4C5" }}>· প্রস্তুতি ল্যাব</span></Text>
          </Section>
          <Section style={{ padding: "24px" }}>
            <Heading as="h1" style={{ color: C.ink, fontSize: 22, margin: "0 0 12px" }}>{title}</Heading>
            <div style={{ color: C.ink, fontSize: 16, lineHeight: 1.7 }}>{children}</div>
            {cta ? <Button href={cta.href} style={{ background: C.b700, color: "#fff", borderRadius: 12, padding: "12px 22px", fontWeight: 600, marginTop: 18, display: "inline-block" }}>{cta.label}</Button> : null}
          </Section>
          <Hr style={{ borderColor: "#E4E7EC", margin: 0 }} />
          <Section style={{ padding: "14px 24px" }}>
            <Text style={{ color: C.mute, fontSize: 13, margin: 0 }}>এই ইমেইলটি ProstutyLab থেকে পাঠানো হয়েছে। প্রশ্ন থাকলে <Link href={`${SITE_URL}/contact`} style={{ color: C.b700 }}>যোগাযোগ</Link> করো।</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

type P = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const hi = (p: P) => (s(p.name) ? `${s(p.name)}, ` : "");

interface Built { subject: string; html: Promise<string>; text: string }

export function buildEmail(template: string, p: P): Built | null {
  const mk = (subject: string, el: React.ReactElement, text: string): Built => ({ subject, html: render(el), text });
  switch (template) {
    case "welcome":
      return mk("ProstutyLab-এ স্বাগতম!", <Layout preview="তোমার অ্যাকাউন্ট চালু হয়েছে" title="স্বাগতম!" cta={{ label: "ফ্রি কুইজ দাও", href: `${SITE_URL}/quiz` }}>
        <Text>{hi(p)}তোমার অ্যাকাউন্ট চালু হয়েছে। ফ্রি কুইজ দিয়ে শুরু করতে পারো, আর পছন্দের ব্যাচও দেখে নিতে পারো।</Text></Layout>,
        `${hi(p)}তোমার অ্যাকাউন্ট চালু হয়েছে। ${SITE_URL}/quiz`);
    case "purchase_request_received":
      return mk(`রিকোয়েস্ট পেয়েছি — ${s(p.code)}`, <Layout preview={`রিকোয়েস্ট কোড ${s(p.code)}`} title="তোমার রিকোয়েস্ট জমা হয়েছে" cta={{ label: "আমার রিকোয়েস্ট", href: `${SITE_URL}/dashboard/requests` }}>
        <Text>আইটেম: <strong>{s(p.item)}</strong> ({formatPrice(Number(p.price))})</Text>
        <Text>রিকোয়েস্ট কোড: <strong style={{ fontSize: 20, letterSpacing: 2 }}>{s(p.code)}</strong></Text>
        <Text>WhatsApp-এ অ্যাডমিনকে কোডসহ মেসেজ পাঠাও এবং বিকাশে পেমেন্ট সম্পন্ন করো। অ্যাডমিন যাচাই করলে ব্যাচ বা সাবস্ক্রিপশন চালু হবে।</Text></Layout>,
        `রিকোয়েস্ট কোড ${s(p.code)} — ${s(p.item)} (${formatPrice(Number(p.price))})`);
    case "enrollment_confirmed":
      return mk(`ব্যাচ চালু হয়েছে — ${s(p.batch)}`, <Layout preview={s(p.batch)} title="তোমার ব্যাচ চালু হয়েছে" cta={{ label: "ব্যাচে যাও", href: `${SITE_URL}/batches/${s(p.batch_slug)}` }}>
        <Text>{hi(p)}<strong>{s(p.batch)}</strong> এখন তোমার জন্য আনলক। পরবর্তী পরীক্ষার সময় ব্যাচের পাতায় দেখতে পাবে।</Text>
        {s(p.community_url) ? <Text>ব্যাচের WhatsApp কমিউনিটিতে যোগ দাও: <Link href={s(p.community_url)} style={{ color: C.b700 }}>{s(p.community_url)}</Link></Text> : null}</Layout>,
        `${s(p.batch)} চালু হয়েছে। ${SITE_URL}/batches/${s(p.batch_slug)}${s(p.community_url) ? ` — কমিউনিটি: ${s(p.community_url)}` : ""}`);
    case "subscription_activated":
      return mk("সাবস্ক্রিপশন চালু হয়েছে", <Layout preview="সব ব্যাচ ও কুইজ আনলক" title="সাবস্ক্রিপশন চালু হয়েছে" cta={{ label: "ড্যাশবোর্ড", href: `${SITE_URL}/dashboard` }}>
        <Text>{hi(p)}সব ব্যাচ ও সব কুইজ এখন আনলক। মেয়াদ শেষ: <strong>{formatDate(s(p.ends_at))}</strong>।</Text></Layout>,
        `সাবস্ক্রিপশন চালু। মেয়াদ শেষ: ${formatDate(s(p.ends_at))}`);
    case "subscription_ending":
      return mk("সাবস্ক্রিপশনের মেয়াদ শেষ হয়ে আসছে", <Layout preview="৩ দিনের মধ্যে মেয়াদ শেষ" title="মেয়াদ শেষ হতে চলেছে" cta={{ label: "মূল্য ও পেমেন্ট", href: `${SITE_URL}/pricing` }}>
        <Text>{hi(p)}তোমার সাবস্ক্রিপশনের মেয়াদ শেষ হবে <strong>{formatDate(s(p.ends_at))}</strong>। চালু রাখতে চাইলে আবার রিকোয়েস্ট করো; নতুন মেয়াদ আগের মেয়াদের পর থেকে যোগ হবে।</Text></Layout>,
        `সাবস্ক্রিপশনের মেয়াদ শেষ হবে ${formatDate(s(p.ends_at))}। ${SITE_URL}/pricing`);
    case "exam_reminder": {
      const when = s(p.when) === "1h" ? "১ ঘণ্টা পর" : "আগামীকাল";
      return mk(`পরীক্ষা ${when}: ${s(p.exam)}`, <Layout preview={`${s(p.exam)} — ${formatDateTime(s(p.starts_at))}`} title={`পরীক্ষা ${when}`} cta={{ label: "পরীক্ষার পাতা", href: `${SITE_URL}/batches/${s(p.batch_slug)}/exams/${s(p.exam_slug)}` }}>
        <Text>{hi(p)}<strong>{s(p.exam)}</strong> শুরু হবে {formatDateTime(s(p.starts_at))}। আগে থেকে ইন্টারনেট ও চার্জ ঠিক রাখো।</Text></Layout>,
        `${s(p.exam)} — ${formatDateTime(s(p.starts_at))}`);
    }
    case "results_published":
      return mk(`ফলাফল প্রকাশিত: ${s(p.exam)}`, <Layout preview={`তোমার স্কোর ${toBn(Number(p.score))}/${toBn(Number(p.total))}`} title="ফলাফল প্রকাশিত হয়েছে" cta={{ label: "ফলাফল ও সমাধান দেখো", href: `${SITE_URL}/dashboard/results/${s(p.attempt_id)}` }}>
        <Text>{hi(p)}<strong>{s(p.exam)}</strong>-এর ফলাফল প্রকাশিত হয়েছে।</Text>
        <Text>স্কোর: <strong>{toBn(Number(p.score))}/{toBn(Number(p.total))}</strong>{p.rank ? <> · র‍্যাঙ্ক: <strong>{toBn(Number(p.rank))}</strong></> : null}</Text></Layout>,
        `${s(p.exam)}: স্কোর ${toBn(Number(p.score))}/${toBn(Number(p.total))}। ${SITE_URL}/dashboard/results/${s(p.attempt_id)}`);
    case "waitlist_launch":
      return mk(`চালু হয়েছে: ${s(p.title)}`, <Layout preview={s(p.title)} title="তুমি যার অপেক্ষায় ছিলে, সেটা চালু হয়েছে" cta={{ label: "দেখো", href: `${SITE_URL}${s(p.link)}` }}>
        <Text>{hi(p)}<strong>{s(p.title)}</strong> এখন চালু। চলো শুরু করি!</Text></Layout>,
        `${s(p.title)} চালু হয়েছে। ${SITE_URL}${s(p.link)}`);
    default:
      return null;
  }
}

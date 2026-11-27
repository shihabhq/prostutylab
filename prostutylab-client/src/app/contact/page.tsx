import { buildMetadata } from "@/lib/seo";
import { StaticPage } from "@/components/static-page";
import { getSettings } from "@/lib/data";
import { waLink } from "@/lib/site";

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: "যোগাযোগ",
  description: "ProstutyLab-এর সঙ্গে WhatsApp বা ইমেইলে যোগাযোগ করো। পেমেন্ট, অ্যাক্সেস বা প্রশ্নে ভুল নিয়ে সাহায্য নাও।",
  path: "/contact",
});

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <StaticPage title="যোগাযোগ" path="/contact">
      <p>পেমেন্ট, ব্যাচ আনলক, পরীক্ষা বা প্রশ্নে কোনো ভুল নিয়ে সাহায্য লাগলে নিচের মাধ্যমে জানাও।</p>
      <ul>
        {s.admin_whatsapp ? <li>WhatsApp: <a href={waLink(s.admin_whatsapp, "আসসালামু আলাইকুম, ProstutyLab সম্পর্কে একটি প্রশ্ন ছিল।")} target="_blank" rel="noopener noreferrer">মেসেজ পাঠাও</a></li> : null}
        {s.support_email ? <li>ইমেইল: <a href={`mailto:${s.support_email}`}>{s.support_email}</a></li> : null}
        {s.support_phone ? <li>ফোন: {s.support_phone}</li> : null}
      </ul>
      {!s.admin_whatsapp && !s.support_email ? <p>যোগাযোগের তথ্য শীঘ্রই যোগ করা হবে।</p> : null}
      <p>পেমেন্ট নিয়ে জানাতে হলে অবশ্যই রিকোয়েস্ট কোড (যেমন PL-7K2Q) উল্লেখ করো।</p>
    </StaticPage>
  );
}

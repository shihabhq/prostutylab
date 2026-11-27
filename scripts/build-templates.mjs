// Generates the Bengali Supabase Auth email templates into supabase/templates/.
// Links use token_hash + /auth/confirm (server-side verifyOtp). Recovery/invite honour RedirectTo so
// admin emails land on the admin domain while student emails land on the public site.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./_env.mjs";

const SUBJECTS = {
  confirmation: "ProstutyLab: ইমেইল কনফার্ম করো",
  recovery: "ProstutyLab: পাসওয়ার্ড রিসেট করো",
  email_change: "ProstutyLab: নতুন ইমেইল কনফার্ম করো",
  magic_link: "ProstutyLab: লগইন লিংক",
  invite: "ProstutyLab: তোমাকে আমন্ত্রণ জানানো হয়েছে",
};

const link = (type) =>
  `{{ if .RedirectTo }}{{ .RedirectTo }}{{ else }}{{ .SiteURL }}/auth/confirm{{ end }}?token_hash={{ .TokenHash }}&type=${type}`;
const siteLink = (type) => `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=${type}`;

const BODY = {
  confirmation: { h: "ইমেইল কনফার্ম করো", p: "ProstutyLab-এ অ্যাকাউন্ট খোলার জন্য ধন্যবাদ। নিচের বোতামে ক্লিক করে তোমার ইমেইল কনফার্ম করো।", cta: "ইমেইল কনফার্ম করো", href: siteLink("signup"), note: "তুমি অ্যাকাউন্ট না খুলে থাকলে এই ইমেইল উপেক্ষা করো।" },
  recovery: { h: "পাসওয়ার্ড রিসেট", p: "পাসওয়ার্ড রিসেটের অনুরোধ পাওয়া গেছে। নিচের বোতামে ক্লিক করে নতুন পাসওয়ার্ড দাও। লিংকটি অল্প সময়ের জন্য কার্যকর।", cta: "নতুন পাসওয়ার্ড দাও", href: link("recovery"), note: "তুমি অনুরোধ না করে থাকলে এই ইমেইল উপেক্ষা করো; তোমার পাসওয়ার্ড বদলাবে না।" },
  email_change: { h: "নতুন ইমেইল কনফার্ম করো", p: "তোমার অ্যাকাউন্টের ইমেইল বদলানোর অনুরোধ পাওয়া গেছে। নতুন ঠিকানা কনফার্ম করতে বোতামে ক্লিক করো।", cta: "ইমেইল কনফার্ম করো", href: siteLink("email_change"), note: "তুমি অনুরোধ না করে থাকলে এই ইমেইল উপেক্ষা করো।" },
  magic_link: { h: "লগইন করো", p: "নিচের বোতামে ক্লিক করে পাসওয়ার্ড ছাড়াই লগইন করতে পারবে।", cta: "লগইন করো", href: siteLink("magiclink"), note: "তুমি অনুরোধ না করে থাকলে এই ইমেইল উপেক্ষা করো।" },
  invite: { h: "তোমাকে আমন্ত্রণ জানানো হয়েছে", p: "ProstutyLab-এ যোগ দেওয়ার আমন্ত্রণ পেয়েছ। নিচের বোতামে ক্লিক করে পাসওয়ার্ড ঠিক করে নাও।", cta: "আমন্ত্রণ গ্রহণ করো", href: link("invite"), note: "আমন্ত্রণটি প্রত্যাশিত না হলে এই ইমেইল উপেক্ষা করো।" },
};

const html = ({ h, p, cta, href, note }) => `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h}</title>
</head>
<body style="margin:0;padding:24px 0;background:#F6FBF8;font-family:'Hind Siliguri','Noto Sans Bengali','Segoe UI',Arial,sans-serif;color:#101828;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6FBF8;">
<tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #E4E7EC;border-radius:16px;overflow:hidden;">
<tr><td style="background:#067647;padding:18px 24px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:10px;"><img src="{{ .SiteURL }}/brand/icon-192.png" width="36" height="36" alt="" style="display:block;border-radius:8px;"></td>
<td style="color:#ffffff;font-size:20px;font-weight:700;">ProstutyLab <span style="color:#A6F4C5;">· প্রস্তুতি ল্যাব</span></td>
</tr></table>
</td></tr>
<tr><td style="padding:28px 24px 8px 24px;">
<h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.4;color:#101828;">${h}</h1>
<p style="margin:0 0 20px 0;font-size:16px;line-height:1.7;color:#101828;">${p}</p>
<a href="${href}" style="display:inline-block;background:#067647;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;padding:12px 24px;border-radius:12px;">${cta}</a>
<p style="margin:20px 0 6px 0;font-size:13px;line-height:1.6;color:#475467;">বোতাম কাজ না করলে এই লিংকটি ব্রাউজারে কপি করে খোলো:</p>
<p style="margin:0 0 16px 0;font-size:12px;line-height:1.5;color:#475467;word-break:break-all;">${href}</p>
</td></tr>
<tr><td style="padding:12px 24px 24px 24px;border-top:1px solid #E4E7EC;">
<p style="margin:0;font-size:13px;line-height:1.6;color:#475467;">${note}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
`;

const dir = path.join(ROOT, "supabase", "templates");
fs.mkdirSync(dir, { recursive: true });
for (const [name, b] of Object.entries(BODY)) fs.writeFileSync(path.join(dir, `${name}.html`), html(b));
fs.writeFileSync(path.join(dir, "subjects.json"), JSON.stringify(SUBJECTS, null, 2) + "\n");
console.log("templates written:", Object.keys(BODY).join(", "));

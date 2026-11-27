/** Google snippet and social card previews for a batch. */
export function SeoPreview({ title, description, url, image }: { title: string; description: string; url: string; image: string | null }) {
  const t = title.length > 60 ? title.slice(0, 57) + "…" : title;
  const d = description.length > 160 ? description.slice(0, 157) + "…" : description;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-xl border border-ink-100 bg-white p-4">
        <p className="mb-2 text-sm font-semibold text-ink-600">Google result</p>
        <p className="truncate text-sm text-ink-600">{url}</p>
        <p className="text-xl text-[#1a0dab]">{t || "Title not set"}</p>
        <p className="text-sm text-ink-900">{d || "No description set."}</p>
        <p className={`mt-2 text-xs ${title.length > 60 ? "text-danger-600" : "text-ink-600"}`}>Title {title.length}/60 · Description {description.length}/160{description.length && description.length < 120 ? " (aim for 120+)" : ""}</p>
      </div>
      <div className="overflow-hidden rounded-xl border border-ink-100 bg-white">
        <p className="px-4 pt-3 text-sm font-semibold text-ink-600">Social card</p>
        <div className="m-3 overflow-hidden rounded-lg border border-ink-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image ? <img src={image} alt="" className="aspect-[1200/630] w-full object-cover" /> : <div className="grid aspect-[1200/630] place-items-center bg-brand-50 text-ink-600">Default image will be used</div>}
          <div className="bg-surface p-3"><p className="truncate text-xs text-ink-600">{url.replace(/^https?:\/\//, "")}</p><p className="truncate font-semibold">{t}</p><p className="line-clamp-2 text-sm text-ink-600">{d}</p></div>
        </div>
      </div>
    </div>
  );
}

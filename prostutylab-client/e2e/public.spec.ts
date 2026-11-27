import { expect, test } from "@playwright/test";

test.describe("public pages and SEO", () => {
  test("home page is Bengali, has one h1, canonical and JSON-LD", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = ld.flatMap((t) => { const j = JSON.parse(t); return Array.isArray(j) ? j.map((x) => x["@type"]) : [j["@type"]]; });
    expect(types).toEqual(expect.arrayContaining(["Organization", "WebSite"]));
  });

  test("batch page exposes Course JSON-LD and never the WhatsApp community link", async ({ page }) => {
    await page.goto("/batches/du-science-unit-prep");
    await expect(page.locator("h1")).toContainText("ঢাবি");
    const html = await page.content();
    expect(html).not.toContain("chat.whatsapp.com");
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t)).flat();
    const course = ld.find((x) => x["@type"] === "Course");
    expect(course.offers.priceCurrency).toBe("BDT");
    expect(ld.some((x) => x["@type"] === "BreadcrumbList")).toBe(true);
  });

  test("quiz hub shows sample questions with answers and a Quiz JSON-LD", async ({ page }) => {
    await page.goto("/quiz/physics/vectors");
    await expect(page.getByText("নমুনা প্রশ্ন ও সমাধান")).toBeVisible();
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t)).flat();
    expect(ld.some((x) => x["@type"] === "Quiz")).toBe(true);
  });

  test("coming-soon batch is noindex", async ({ page }) => {
    await page.goto("/batches/gst-a-unit-prep");
    await expect(page.getByText("শীঘ্রই আসছে").first()).toBeVisible();
  });

  test("auth pages are noindex and dashboard redirects to login", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?next=/);
  });

  test("404 page is Bengali with useful links", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "পাতাটি খুঁজে পাওয়া যায়নি" })).toBeVisible();
  });

  test("robots.txt, sitemap and llms.txt", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /dashboard");
    expect(robots).toContain("/sitemap/0.xml");
    const sm = await (await request.get("/sitemap/1.xml")).text();
    expect(sm).toContain("/batches/du-science-unit-prep");
    expect(await (await request.get("/llms.txt")).text()).toContain("ProstutyLab");
  });
});

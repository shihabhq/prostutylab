import { expect, test } from "@playwright/test";
import { createStudent, login, removeUser } from "./helpers";

let student: { id: string; email: string; password: string };
test.beforeAll(async () => { student = await createStudent(); });
test.afterAll(async () => { await removeUser(student.id); });

test("login, free practice attempt with instant result and solutions", async ({ page }) => {
  await login(page, student.email, student.password);
  await expect(page.getByRole("heading", { name: /স্বাগতম/ })).toBeVisible();

  await page.goto("/quiz/physics/vectors/dot-cross-product");
  await page.getByRole("button", { name: "অনুশীলন শুরু করো" }).first().click();
  await page.waitForURL("**/attempt/**");

  // answer the first question and move on
  await page.getByRole("radio").first().click();
  await expect(page.getByText(/সংরক্ষিত|সংরক্ষণ হচ্ছে/)).toBeVisible();
  const submit = page.getByRole("button", { name: "জমা দাও" }).last();
  await submit.click();
  await page.getByRole("button", { name: "হ্যাঁ, জমা দাও" }).click();

  await page.waitForURL("**/dashboard/results/**");
  await expect(page.getByText("স্কোর")).toBeVisible();
  await expect(page.getByText("প্রশ্ন পর্যালোচনা")).toBeVisible();
  await expect(page.getByText("ব্যাখ্যা").first()).toBeVisible();
});

test("exam-runner payload never contains correct answers", async ({ page }) => {
  await login(page, student.email, student.password);
  const bodies: string[] = [];
  page.on("response", async (r) => { if (r.url().includes("/rest/v1/rpc/get_attempt_questions")) bodies.push(await r.text()); });
  await page.goto("/quiz/physics/vectors/dot-cross-product");
  await page.getByRole("button", { name: "অনুশীলন শুরু করো" }).first().click();
  await page.waitForURL("**/attempt/**");
  await expect(page.getByRole("radio").first()).toBeVisible();
  expect(bodies.length).toBeGreaterThan(0);
  expect(bodies.join("")).not.toMatch(/is_correct|explanation/);
});

test("pricing modal creates a purchase request and opens WhatsApp with only the code", async ({ page, context }) => {
  await login(page, student.email, student.password);
  await page.goto("/batches/hsc-mcq-model-test");
  await page.getByRole("button", { name: "ব্যাচে ভর্তি হও" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const popup = context.waitForEvent("page").catch(() => null);
  await page.getByRole("button", { name: /রিকোয়েস্ট পাঠাও/ }).click();
  await expect(page.getByText(/PL-[A-Z2-9]{4,6}/)).toBeVisible();
  const link = await page.getByRole("link", { name: "WhatsApp আবার খোলো" }).getAttribute("href");
  expect(link).toContain("wa.me");
  expect(decodeURIComponent(link ?? "")).toContain("রিকোয়েস্ট কোড: PL-");
  expect(link).not.toContain(student.email);
  void popup;
  await page.goto("/dashboard/requests");
  await expect(page.getByText(/PL-[A-Z2-9]{4,6}/)).toBeVisible();
  await expect(page.getByText("অপেক্ষমাণ")).toBeVisible();
});

const fs = require("fs");
const path = require("path");
const { test, expect } = require("@playwright/test");

const screenshots = path.resolve(__dirname, "../../output/playwright");
const routes = [
  "/",
  "/publications/",
  "/cv/",
  "/repositories/",
  "/projects/",
  "/blog/",
  "/projects/1_project/",
  "/blog/2021/distill/",
  "/blog/2024/vega-lite/",
];

for (const route of routes) {
  test(`renders ${route} with working local assets`, async ({ page }, testInfo) => {
    const missing = [];
    const errors = [];
    page.on("response", (response) => {
      if (response.url().startsWith("http://127.0.0.1:4000/") && response.status() >= 400) missing.push(`${response.status()} ${response.url()}`);
    });
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    if (route === "/blog/2021/distill/" || route === "/blog/2024/vega-lite/") {
      await expect(page.locator(".vega-lite canvas")).toHaveCount(1, { timeout: 20000 });
    }
    await expect(page.locator("body")).toContainText("Geeling Chau");
    await expect(page.locator('link[rel="stylesheet"][href*="tailwind"]')).toHaveCount(1);
    await expect(page.locator('link[rel="stylesheet"][href*="bootstrap-compat"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    expect(missing).toEqual([]);
    expect(errors).toEqual([]);
    fs.mkdirSync(screenshots, { recursive: true });
    const name = route.replaceAll("/", "-").replace(/^-|-$/g, "") || "home";
    await page.screenshot({
      path: path.join(screenshots, `${name}-${testInfo.project.name}.png`),
      fullPage: route !== "/blog/2021/distill/",
      animations: "disabled",
    });
    if (route === "/blog/2021/distill/") {
      await page.locator(".vega-lite").screenshot({ path: path.join(screenshots, `distill-chart-${testInfo.project.name}.png`) });
    }
  });
}

test("preserves selected papers, social accounts, portrait, and primary navigation", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".bibliography > li")).toHaveCount(3);
  const selected = page.locator(".bibliography");
  await expect(selected).toContainText("iMINDBench: iEEG Multi-Institution Neural Decoding Benchmark");
  await expect(selected).toContainText("Population Transformer: Learning Population-level Representations of Neural Activity");
  await expect(selected).toContainText("Generalizability Under Sensor Failure:");
  await expect(selected).not.toContainText("Learning Time-Scale Invariant Population-Level Neural Representations");
  await expect(selected.locator('a[href="https://imindbench.github.io/"]')).toHaveCount(1);
  await expect(page.locator('img[src*="prof_pic"]')).toBeVisible();
  expect(await page.locator('img[src*="prof_pic"]').evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  for (const href of ["https://github.com/glchau", "https://www.linkedin.com/in/geeling", "https://bsky.app/profile/geelingc.bsky.social"]) {
    await expect(page.locator(`a[href="${href}"]`)).toHaveCount(1);
  }
  const nav = page.locator("nav");
  const menu = page.getByRole("button", { name: "Toggle navigation" });
  if (await menu.isVisible()) await menu.click();
  await expect(nav.locator('a[href="/publications/"]')).toBeVisible();
  await expect(nav.locator('a[href="/cv/"]')).toBeVisible();
  await expect(nav.locator('a[href="/publications/"]')).toHaveCount(1);
  await expect(nav.locator('a[href="/cv/"]')).toHaveCount(1);
  await expect(nav.locator('a[href="/projects/"]')).toHaveCount(0);
});

test("preserves all publication entries and research links", async ({ page }) => {
  await page.goto("/publications/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".bibliography > li")).toHaveCount(11);
  await expect(page.getByText("iMINDBench: iEEG Multi-Institution Neural Decoding Benchmark", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Device Passport: Enabling Spatio-Temporal Pretrained Models to Generalize Across Input Layouts", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("Learning Time-Scale Invariant Population-Level Neural Representations", { exact: true })).toBeVisible();
  await expect(page.locator('a[href$="arxiv.org/abs/2609.18104"]')).toHaveCount(1);
  await expect(page.locator('a[href$="arxiv.org/abs/2607.00249"]')).toHaveCount(1);
  await expect(page.locator('a[href="https://doi.org/10.1523/JNEUROSCI.2340-24.2025"]')).toHaveCount(2);
  const neuroprobe = page
    .locator(".bibliography > li")
    .filter({ hasText: "Neuroprobe: Evaluating Intracranial Brain Responses to Naturalistic Stimuli" });
  await expect(neuroprobe.locator(".author")).toContainText("Geeling Chau");
  await expect(page.getByText("Population Transformer: Learning Population-level Representations of Neural Activity", { exact: true })).toBeVisible();
  await expect(page.locator('a[href$="arxiv.org/abs/2406.03044"]')).toHaveCount(1);
  await expect(page.locator('a[href="https://github.com/czlwang/PopulationTransformer"]')).toHaveCount(1);
});

test("serves the original PDF and provides a fallback download", async ({ page, request }) => {
  await page.goto("/cv/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("link", { name: "Download my CV (PDF)" })).toBeVisible();
  await expect(page.locator('object[type="application/pdf"]')).toHaveAttribute("data", "/assets/pdf/cv.pdf#toolbar=1&navpanes=0");
  const response = await request.get("/assets/pdf/cv.pdf");
  expect(response.status()).toBe(200);
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("navigation and persisted dark mode work", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("theme")) localStorage.setItem("theme", "light");
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const mobile = testInfo.project.name === "mobile";
  const menu = page.getByRole("button", { name: "Toggle navigation" });
  if (mobile) {
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
  }
  await page.getByRole("button", { name: "Change color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  if (mobile) await menu.click();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(screenshots, `home-dark-${testInfo.project.name}.png`), fullPage: true, animations: "disabled" });
  if (mobile) await menu.click();
  await page.locator('nav a[href="/publications/"]').click({ noWaitAfter: true });
  await expect(page).toHaveURL(/\/publications\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(screenshots, `publications-dark-${testInfo.project.name}.png`), fullPage: true, animations: "disabled" });
});

test("publication details expand", async ({ page }) => {
  await page.goto("/publications/", { waitUntil: "domcontentloaded" });
  const paper = page.locator(".bibliography > li").filter({ hasText: "Population Transformer:" });
  await paper.locator(".more-authors").click();
  await expect(paper.locator(".more-authors")).toContainText("Vighnesh", { timeout: 10000 });
  await paper.locator("a.award").click();
  await expect(paper.locator(".award.hidden")).toBeVisible();
  await expect(paper.locator(".award.hidden")).toContainText("Oral Presentation at ICLR 2025");
});

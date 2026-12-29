import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const problems = async (page: Page) => {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return result.violations.map((item) => `${item.id}: ${item.nodes.map((node) => node.target).join(" | ")}`);
};

test.describe("without motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("says who, what and where", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    await page.goto("/");
    await expect(page).toHaveTitle(/Vijay Veer Roadmaster/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/From anywhere\s*to anywhere\s*in the UK/);
    for (const name of ["Road haulage", "Freight transport", "Courier and deliveries", "Logistics support"]) {
      await expect(page.getByRole("heading", { name })).toBeVisible();
    }
    await expect(page.getByText("company number 17458638")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("every van can be chosen", async ({ page }) => {
    await page.goto("/");
    const words = { Small: "parcels, tools", Large: "high roof", "Extra large": "Sprinter XLWB", Luton: "furniture" };
    for (const [name, text] of Object.entries(words)) {
      const button = page.getByRole("button", { name, exact: true });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#vans p").filter({ hasText: text })).toBeVisible();
    }
  });

  test("the film stays still", async ({ page }) => {
    await page.goto("/");
    await page.locator("video").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(await page.locator("video").evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
  });

  test("nothing scrolls sideways", async ({ page }) => {
    for (const path of ["/", "/privacy", "/nowhere"]) {
      await page.goto(path);
      for (const width of [320, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 800 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
          `${path} ${width}`,
        ).toBeLessThanOrEqual(0);
      }
    }
  });

  test("passes the accessibility checks", async ({ page }) => {
    for (const path of ["/", "/privacy", "/nowhere"]) {
      await page.goto(path);
      expect(await problems(page), path).toEqual([]);
    }
    await page.goto("/");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    expect(await problems(page), "form with messages").toEqual([]);
  });

  test("a wrong address gives a helpful page", async ({ page }) => {
    const response = await page.goto("/nowhere");
    expect(response?.status()).toBe(404);
    await page.getByRole("link", { name: "Go to the home page" }).click();
    await expect(page).toHaveURL("/");
  });

  test("the phone menu works by keyboard", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Phones only");
    await page.goto("/");
    const button = page.getByRole("button", { name: "Menu" });
    await button.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("navigation", { name: "Menu" });
    await expect(menu).toBeVisible();
    expect(await problems(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  });

  test("the call buttons step aside for the form", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Phones only");
    await page.goto("/");
    const call = page.getByRole("link", { name: "Call now" });
    await expect(call).toBeInViewport();
    await page.getByLabel("What needs moving?").scrollIntoViewIfNeeded();
    await expect(call).not.toBeInViewport();
  });
});

test("the 3D starts, and its motion can be paused", async ({ page }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/?3d");
  await expect(page.locator("html")).toHaveClass(/live/);
  await page.mouse.move(200, 300);
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-phase="ready"]')).toBeAttached({ timeout: 120_000 });
  await page.getByRole("button", { name: "Pause background motion" }).first().click();
  await expect(page.getByRole("button", { name: "Play background motion" }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("the words still work if the 3D cannot load", async ({ page }) => {
  await page.route("**/3d/scene.dat", (route) => route.abort());
  await page.goto("/?3d");
  await page.keyboard.press("ArrowDown");
  await page.evaluate(() => document.querySelector("#services")?.scrollIntoView());
  await expect(page.getByRole("heading", { name: "Road haulage" })).toBeVisible();
  await expect(page.locator('[data-phase="still"]')).toBeAttached();
});

test("test sites stay out of Google", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  expect(await (await request.get("/")).text()).toContain('content="noindex');
});

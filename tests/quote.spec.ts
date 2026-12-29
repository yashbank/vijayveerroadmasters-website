import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const outbox = () =>
  existsSync("test-results/outbox.jsonl")
    ? readFileSync("test-results/outbox.jsonl", "utf8")
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line))
    : [];

let visitor = 0;
test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }, info) => {
  // Each test is a new visitor, so the brake on repeat sending does not join them up.
  await page.setExtraHTTPHeaders({ "x-real-ip": `${info.project.name}-${process.pid}-${visitor++}` });
  await page.goto("/");
});

async function fill(page: Page, email: string) {
  await page.getByLabel("Collection postcode").fill("m11ae");
  await page.getByLabel("Delivery postcode").fill("EH1 1BB");
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Company (optional)").fill("Test Company");
  await page.getByLabel("Phone", { exact: true }).fill("01782 000000");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Service", { exact: true }).selectOption("Freight transport");
  await page.getByLabel("What needs moving?").fill("Two pallets\nFriday morning");
}

test("an empty form explains what is missing and sends nothing", async ({ page }) => {
  const before = outbox().length;
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Enter the collection postcode")).toBeVisible();
  await expect(page.getByText("Enter your name")).toBeVisible();
  await expect(page.getByText("Enter a full email address")).toBeVisible();
  await expect(page.getByText("Tell us what needs moving", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Collection postcode")).toBeFocused();
  expect(outbox().length).toBe(before);
});

test("a full enquiry arrives once, with every field, even when pressed twice", async ({ page }, info) => {
  const email = `full-${info.project.name}-${Date.now()}@example.com`;
  await fill(page, email);
  await page.waitForTimeout(2100);
  await page.getByRole("button", { name: "Send enquiry" }).dblclick();
  await expect(page.getByRole("heading", { name: "Enquiry sent" })).toBeVisible();
  const sent = outbox().filter((mail) => mail.reply_to === email);
  expect(sent).toHaveLength(1);
  expect(sent[0].to).toEqual(["inbox@example.com"]);
  expect(sent[0].key).toMatch(/^enquiry-[\w-]{36}$/);
  expect(sent[0].subject).toBe("Quote request: M1 1AE to EH1 1BB, Test Person");
  for (const part of ["Test Company", "01782 000000", email, "Freight transport", "Two pallets\nFriday morning"]) {
    expect(sent[0].text).toContain(part);
  }
  await page.getByRole("button", { name: "Send another enquiry" }).click();
  await expect(page.getByLabel("What needs moving?")).toHaveValue("");
});

test("a failed email keeps the words and offers the phone number", async ({ page }) => {
  await fill(page, "broken@example.com");
  await page.waitForTimeout(2100);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  const alert = page.getByRole("alert").filter({ hasText: "We could not send your enquiry" });
  await expect(alert).toBeVisible();
  await expect(alert.getByRole("link")).toHaveAttribute("href", /^tel:/);
  await expect(page.getByLabel("What needs moving?")).toHaveValue("Two pallets\nFriday morning");
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Test Person");
});

test("a robot that fills the hidden field reaches nobody", async ({ page }, info) => {
  const email = `robot-${info.project.name}@example.com`;
  await fill(page, email);
  await page.locator("#website").fill("https://spam.example", { force: true });
  await page.waitForTimeout(2100);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "We could not send" })).toBeVisible();
  expect(outbox().filter((mail) => mail.reply_to === email)).toHaveLength(0);
});

test("postcodes and the chosen service carry through to the form", async ({ page }) => {
  await page.getByLabel("Collect from").fill("TR1 1AA");
  await page.getByLabel("Deliver to").fill("ZE1 0AA");
  await expect(page.getByLabel("Collection postcode")).toHaveValue("TR1 1AA");
  await expect(page.getByLabel("Delivery postcode")).toHaveValue("ZE1 0AA");
  await expect(page.getByText("Truro to Shetland")).toBeVisible();
  await page.getByRole("link", { name: "Price a delivery" }).click();
  await expect(page.getByLabel("Service", { exact: true })).toHaveValue("Courier and deliveries");
});

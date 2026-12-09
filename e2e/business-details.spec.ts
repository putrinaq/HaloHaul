// The business details (Settings → Store) are in the HTML of the footer, the
// contact page, the refund policy and the terms, for tools that don't run
// JavaScript too: a payment-gateway review must never see "Loading…".
import { expect, test } from "@playwright/test";
import path from "node:path";
import { AUTH_DIR } from "./helpers";

test.describe.configure({ mode: "serial" });

const DETAILS = {
  name: "Halo Haul",
  registered: "HALO HAUL SOLUTIONS",
  ssm: "202603316299 (TR0354258-K)",
  address: "No. 1, Jalan Ujian\n43000 Kajang, Selangor",
  email: "hello@halohaul.example",
  phone: "012-345 6789",
  contact: "Putri",
};

test.describe("as an admin", () => {
  test.use({ storageState: path.join(AUTH_DIR, "admin.json") });

  test("the business details are set in Settings → Store", async ({ page }) => {
    await page.goto("/admin/settings/store");
    await page.getByLabel("Business name").fill(DETAILS.name);
    await page.getByLabel("Registered name (SSM)").fill(DETAILS.registered);
    await page.getByLabel("SSM registration no.").fill(DETAILS.ssm);
    await page.getByLabel("Business address").fill(DETAILS.address);
    await page.getByLabel("Contact email").fill("not an email");
    await page.getByLabel("WhatsApp / phone").fill(DETAILS.phone);
    await page.getByLabel("Contact person").fill(DETAILS.contact);
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Enter a valid email address")).toBeVisible();
    await page.getByLabel("Contact email").fill(DETAILS.email);
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Saved")).toBeVisible();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const p of ["/", "/terms", "/privacy", "/contact", "/refund-policy", "/faq", "/ms/contact"]) {
    test(`${p} has the business details in its HTML`, async ({ page }) => {
      await page.goto(p);
      await expect(page.getByText(/Loading…|Memuatkan…/)).toHaveCount(0);
      const footer = page.locator("footer");
      for (const text of [DETAILS.registered, DETAILS.ssm, "43000 Kajang, Selangor", DETAILS.email, DETAILS.phone, DETAILS.contact]) {
        await expect(footer.getByText(text, { exact: false }).first()).toBeVisible();
      }
      await expect(footer.getByRole("link", { name: /Refund policy|Polisi bayaran balik/ })).toHaveAttribute("href", /refund-policy$/);
      await expect(footer.getByRole("link", { name: /Contact us|Hubungi kami/ })).toHaveAttribute("href", /contact$/);
      await expect(footer.getByRole("link", { name: DETAILS.phone })).toHaveAttribute("href", "https://wa.me/60123456789");
    });
  }

  test("the terms show the operator in section 1, and point to the refund policy", async ({ page }) => {
    await page.goto("/terms");
    const about = page.locator("#about");
    await expect(about.getByText(DETAILS.registered)).toBeVisible();
    await expect(about.getByText(DETAILS.ssm, { exact: false })).toBeVisible();
    await expect(page.locator("#cancellation").getByRole("link", { name: "Refund Policy" })).toHaveAttribute("href", /refund-policy$/);
    // Old links into the merged sections still land there.
    await expect(page.locator("#refunds")).toHaveCount(1);
    await expect(page.locator("#secondhand")).toHaveCount(1);
  });

  test("the refund policy covers cancelling, refunds and returns", async ({ page }) => {
    await page.goto("/refund-policy");
    await expect(page.getByRole("heading", { level: 1, name: "Refund Policy" })).toBeVisible();
    for (const id of ["cancellation", "refunds", "returns", "secondhand", "custom-made", "not-refunded", "contact"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(page.locator("#contact").getByText(DETAILS.ssm, { exact: false })).toBeVisible();
  });

  test("the contact page has WhatsApp and email buttons", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByRole("link", { name: "Message us on WhatsApp" })).toHaveAttribute("href", "https://wa.me/60123456789");
    await expect(page.getByRole("link", { name: "Email us" })).toHaveAttribute("href", `mailto:${DETAILS.email}`);
  });
});

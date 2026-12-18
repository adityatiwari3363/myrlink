import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "myrlink_locale", value: "en", url: "http://localhost:3000" },
    { name: "myrlink_theme", value: "light", url: "http://localhost:3000" },
  ]);
});
for (const slug of ["ip-pbx", "ip-cctv", "custom-software", "invoicing-system"])
  test(`English dark page fits narrow screens and stays accessible: ${slug}`, async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: "myrlink_theme", value: "dark", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto("/" + slug);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
test("IP-PBX sandbox routes and resets a simulated call", async ({ page }) => {
  await page.goto("/ip-pbx");
  const sandbox = page.getByRole("region", { name: "Call routing sandbox" });
  await sandbox.getByRole("button", { name: "Start simulated call" }).click();
  await sandbox.getByRole("button", { name: "2 Support team" }).click();
  await expect(
    sandbox.getByRole("heading", { name: "Routed to support team" }),
  ).toBeVisible();
  await sandbox.getByRole("button", { name: "2 Support team" }).press("1");
  await expect(
    sandbox.getByRole("heading", { name: "Routed to sales team" }),
  ).toBeVisible();
  await sandbox.getByRole("button", { name: "Reset call flow" }).click();
  await expect(
    sandbox.getByRole("button", { name: "Start simulated call" }),
  ).toBeVisible();
});
test("CCTV planner updates estimates and passes a validated setup to the enquiry", async ({
  page,
}) => {
  await page.goto("/ip-cctv");
  const planner = page.locator(".storage-planner");
  await planner.getByRole("button", { name: "Multiple areas" }).click();
  await expect(planner.locator(".storage-total strong")).toHaveText("20.74");
  await planner.getByLabel("Recording each day").press("Home");
  await expect(planner.locator(".storage-total strong")).toHaveText("0.86");
  await planner.getByRole("link", { name: "Discuss this setup" }).click();
  await expect(page.locator("select[name=product]")).toHaveValue("ip-cctv");
  await expect(page.locator("textarea[name=message]")).toHaveValue(
    /16 cameras.*recording 1 hours\/day/,
  );
});
test("software choices become an editable project enquiry", async ({
  page,
}) => {
  await page.goto("/custom-software");
  const builder = page.locator(".project-builder");
  await builder.getByLabel("Mobile application", { exact: true }).check();
  await builder.getByRole("button", { name: "Next step" }).click();
  await builder.getByLabel("Reporting & dashboards", { exact: true }).check();
  await builder.getByRole("button", { name: "Next step" }).click();
  await builder
    .getByLabel("Discuss ongoing development", { exact: true })
    .check();
  await builder
    .getByRole("link", { name: "Use this brief in my enquiry" })
    .click();
  await expect(page.locator("textarea[name=message]")).toHaveValue(
    /Mobile application/,
  );
  await expect(page.locator("textarea[name=message]")).toHaveValue(
    /Reporting & dashboards/,
  );
  await expect(page.locator("select[name=product]")).toHaveValue(
    "custom-software",
  );
});
test("unknown plan tokens do not prefill the contact form", async ({
  page,
}) => {
  await page.goto(
    "/contact?product=custom-software&plan=__proto__.constructor.admin",
  );
  await expect(page.locator("textarea[name=message]")).toHaveValue("");
});
test("invoicing roadmap changes the planned stage without implying released features", async ({
  page,
}) => {
  await page.goto("/invoicing-system");
  const roadmap = page.locator(".invoice-roadmap");
  await roadmap.getByRole("button", { name: "03 Validate" }).click();
  await expect(
    roadmap.getByRole("heading", {
      name: "Check calculations, permissions and documents.",
    }),
  ).toBeVisible();
  await expect(roadmap.locator(".pill")).toContainText("UNDER DEVELOPMENT");
  await expect(page.locator("#process")).toHaveCount(1);
});
test("feature cards can be selected with the keyboard", async ({ page }) => {
  await page.goto("/ip-pbx");
  const button = page.getByRole("button", {
    name: "Connected workflows",
    exact: true,
  });
  await button.focus();
  await button.press("Enter");
  await expect(page.locator(".feature-selected-copy h3")).toHaveText(
    "Connected workflows",
  );
  await expect(button).toHaveAttribute("aria-pressed", "true");
});
for (const slug of ["ip-pbx", "ip-cctv", "custom-software", "invoicing-system"])
  test(`Arabic media has Arabic source, poster and recorded typography: ${slug}`, async ({
    page,
    request,
  }) => {
    const media = slug === "ip-pbx" ? "ip-pbx-workflow" : slug;
    await page.goto("/ar/" + slug);
    await expect(page.locator("video source")).toHaveAttribute(
      "src",
      `/media/${media}-ar-demo.webm`,
    );
    await expect(page.locator("video")).toHaveAttribute(
      "poster",
      `/media/${media}-ar-poster.png`,
    );
    const response = await request.get(`/media/${media}-ar-metadata.json`);
    expect(response.ok()).toBe(true);
    const metadata = await response.json();
    expect(metadata.language).toBe("ar-SA");
    expect(metadata.direction).toBe("rtl");
    expect(metadata.fontFamily).toMatch(/arabic|plex|tahoma/i);
    expect(metadata.visibleText).toMatch(/[\u0600-\u06ff]/);
    await page.getByRole("link", { name: "شاهد العرض", exact: true }).click();
    await expect
      .poll(() =>
        page
          .locator("video")
          .evaluate((el) => (el as HTMLVideoElement).currentTime),
      )
      .toBeGreaterThan(0.2);
  });
for (const slug of ["ip-pbx", "ip-cctv", "custom-software", "invoicing-system"])
  test(`unique page stays accessible on Arabic mobile: ${slug}`, async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: "myrlink_theme", value: "dark", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ar/" + slug);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });

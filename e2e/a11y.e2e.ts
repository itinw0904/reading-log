import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { mockNetwork, mockPublicLibrary, publicBook, seedLibrary } from "./helpers";

/** 用 axe 掃目前畫面，列出違反 WCAG 2 A／AA 的項目；沒有違規才算過。 */
async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const summary = violations.map(
    (v) => `${v.id}（${v.nodes.length} 處）：${v.help}\n  例：${v.nodes[0]?.html.slice(0, 140)}`,
  );
  expect(summary, summary.join("\n")).toEqual([]);
}

const BOOKS = [
  { id: "a", title: "已讀的書", authors: ["作者甲"], status: "done" as const, finishedAt: "2026-03-05T04:00:00.000Z", note: "很好看" },
  { id: "b", title: "想讀的書", authors: ["作者乙"], status: "want" as const },
  { id: "c", title: "在讀的書", authors: ["作者丙"], status: "reading" as const },
];

test.describe("無障礙（axe）", () => {
  test("搜尋頁：空白與有搜尋結果", async ({ page }) => {
    await mockNetwork(page);
    await page.goto("/");
    await expectNoViolations(page);

    await page.getByLabel("搜尋書籍").fill("劉慈欣");
    await expect(page.getByRole("listitem").first()).toBeVisible();
    await expectNoViolations(page);
  });

  test("搜尋頁：手動新增表單", async ({ page }) => {
    await mockNetwork(page);
    await page.goto("/");
    await page.getByRole("button", { name: "找不到書？手動新增" }).click();
    await expectNoViolations(page);
  });

  test("書櫃頁：有書、有篩選條件", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, BOOKS);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await expectNoViolations(page);

    await page.getByLabel("搜尋我的書櫃").fill("作者");
    await expectNoViolations(page);
  });

  test("書櫃頁：空的書櫃", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, []);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await expectNoViolations(page);
  });

  test("書櫃頁：心得視窗", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, BOOKS);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "編輯心得" }).last().click();
    await expectNoViolations(page);
  });

  test("書櫃頁：看心得視窗（分頁籤）", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done", note: "很好看", highlights: "重點段落" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.locator(".book-list").getByRole("button", { name: "看心得" }).last().click();
    await expectNoViolations(page);
    await page.getByRole("tab", { name: "重點摘錄" }).click();
    await expectNoViolations(page);
  });

  test("瀏覽模式：書櫃與看心得視窗", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, [publicBook("a", "公開的書", { note: "心得", highlights: "摘錄" })]);
    await page.goto("/?view=yiting");
    await expect(page.locator(".book-list > li")).toHaveCount(2); // 「看心得」置頂群組＋原本的類別
    await expectNoViolations(page);
    await page.locator(".book-list").getByRole("button", { name: "看心得" }).last().click();
    await expectNoViolations(page);
  });

  test("統計頁：有資料與空白", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, BOOKS);
    await page.getByRole("button", { name: "統計" }).click();
    await expect(page.getByRole("heading", { name: "分類占比" })).toBeVisible();
    await expectNoViolations(page);

    await seedLibrary(page, []);
    await page.getByRole("button", { name: "統計" }).click();
    await expectNoViolations(page);
  });

  test("掃條碼視窗（沒有相機時的說明畫面）", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 700 }); // 電腦版寬度才會隱藏掃條碼
    await mockNetwork(page);
    await page.goto("/");
    await page.getByRole("button", { name: "掃條碼" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectNoViolations(page);
  });
});

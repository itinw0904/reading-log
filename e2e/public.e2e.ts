import { expect, test } from "@playwright/test";
import { mockNetwork, mockPublicLibrary, publicBook } from "./helpers";

const BOOKS = [
  publicBook("a", "紅樓夢", {
    authors: ["曹雪芹"],
    finishedAt: "2026-03-05T04:00:00.000Z",
    note: "很好看的心得",
    highlights: "第 1 頁：重點段落",
  }),
  publicBook("b", "三國演義", { authors: ["羅貫中"], status: "want" }),
  publicBook("c", "水滸傳", { authors: ["施耐庵"], status: "reading" }),
];

test.describe("瀏覽模式", () => {
  test("讀者畫面的分頁小圖示是禮物書，我的書櫃維持原本的圖示", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, BOOKS);
    await page.goto("/");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", /favicon-48\.png/);
    await page.goto("/?view=yiting");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", /favicon-gift-48\.png/);
  });

  test("網址帶代號時只顯示公開的書，沒有任何編輯功能", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, BOOKS);
    await page.goto("/?view=yiting");

    await expect(page.getByRole("heading", { name: /yiting 的書櫃/ })).toBeVisible();
    await expect(page).toHaveTitle("yiting的書櫃");
    // 預設只看「已讀」（有心得的書另外出現在最上面的「看心得」群組，所以是 2 張卡片）
    await expect(page.locator(".book-list > li")).toHaveCount(2);
    await expect(page.getByRole("button", { name: "已讀", exact: true })).toHaveClass(/active/);
    await page.getByRole("button", { name: "全部", exact: true }).click();
    await expect(page.locator(".book-list > li")).toHaveCount(4);

    // 沒有編輯、搜尋加書、登入等功能
    await expect(page.getByRole("button", { name: "移除" })).toHaveCount(0);
    await expect(page.getByRole("combobox", { name: "閱讀狀態" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /寫心得|編輯心得/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "搜尋" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Google 登入/ })).toHaveCount(0);
    await expect(page.getByText("更換封面")).toHaveCount(0);
    await expect(page.getByText("上傳封面")).toHaveCount(0);
  });

  test("可以看心得與重點摘錄的分頁籤", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, BOOKS);
    await page.goto("/?view=yiting");

    const card = page.getByRole("listitem").filter({ hasText: "紅樓夢" }).last();
    await expect(card.getByText("完讀日期：2026/03/05")).toBeVisible();
    await card.getByRole("button", { name: "看心得" }).click();
    const dialog = card.getByRole("dialog");
    await expect(dialog.locator(".review-dialog__full")).toHaveText("很好看的心得");
    await dialog.getByRole("tab", { name: "重點摘錄" }).click();
    await expect(dialog.locator(".review-dialog__full")).toHaveText("第 1 頁：重點段落");
    await dialog.getByRole("button", { name: "關閉" }).click();
    await expect(dialog).toBeHidden();

    // 沒有心得的書不會出現「看心得」
    await page.getByRole("button", { name: "全部", exact: true }).click();
    const other = page.getByRole("listitem").filter({ hasText: "三國演義" });
    await expect(other).toBeVisible();
    await expect(other.getByRole("button", { name: "看心得" })).toHaveCount(0);
  });

  test("可以搜尋與用狀態篩選", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, BOOKS);
    await page.goto("/?view=yiting");

    await page.getByRole("button", { name: "全部", exact: true }).click();
    await page.getByLabel("搜尋書櫃").fill("羅貫中");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("listitem")).toContainText("三國演義");

    await page.getByLabel("搜尋書櫃").fill("");
    await page.getByRole("button", { name: "在讀", exact: true }).click();
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(page.getByRole("listitem")).toContainText("水滸傳");
  });

  test("可以切到統計頁", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, BOOKS);
    await page.goto("/?view=yiting");

    await page.getByRole("button", { name: "統計" }).click();
    await expect(page.getByRole("heading", { name: "閱讀統計" })).toBeVisible();
  });

  test("一本已讀的都沒有時，預設顯示全部", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, [publicBook("w", "想讀的書", { status: "want" })]);
    await page.goto("/?view=yiting");
    await expect(page.getByRole("listitem").filter({ hasText: "想讀的書" })).toBeVisible();
    await expect(page.getByRole("button", { name: "全部", exact: true })).toHaveClass(/active/);
  });

  test("手動新增的書不顯示「手動新增」標籤", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, [publicBook("manual-1", "自己加的書")]);
    await page.goto("/?view=yiting");
    await expect(page.getByRole("listitem").filter({ hasText: "自己加的書" })).toBeVisible();
    await expect(page.getByText("手動新增")).toHaveCount(0);
  });

  test("手機版讀者畫面也有「類別」浮動按鈕，點了可以跳到該類別", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, [
      publicBook("a", "歷史書", { categories: ["History"], status: "done", finishedAt: "2026-03-05T04:00:00.000Z" }),
      publicBook("b", "小說書", { categories: ["Fiction"], status: "done", finishedAt: "2026-03-04T04:00:00.000Z" }),
    ]);
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto("/?view=yiting");
    await page.getByRole("button", { name: "類別選單" }).click();
    await page.getByRole("list", { name: "跳到類別" }).getByRole("button", { name: /^小說/ }).click();
    await expect(page.getByRole("heading", { name: "小說", level: 2 })).toBeInViewport();
  });

  test("電腦版標題、分類與搜尋框置中，搜尋框提示不含「心得」", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await mockNetwork(page);
    await mockPublicLibrary(page, BOOKS);
    await page.goto("/?view=yiting");

    const search = page.getByLabel("搜尋書櫃");
    await expect(search).toHaveAttribute("placeholder", "搜尋書名、作者");
    const box = await search.boundingBox();
    expect(Math.abs(box!.x + box!.width / 2 - 640)).toBeLessThan(4);

    const all = await page.getByRole("button", { name: "全部" }).boundingBox();
    const done = await page.getByRole("button", { name: "已讀" }).boundingBox();
    const mid = (all!.x + done!.x + done!.width) / 2;
    expect(Math.abs(mid - 640)).toBeLessThan(4);
  });

  test("沒有公開的書時顯示說明", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, []);
    await page.goto("/?view=yiting");
    await expect(page.getByText("這裡還沒有公開的書。")).toBeVisible();
  });

  test("預設依完讀日期排序，最近讀完的在最前面", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, [
      publicBook("o", "舊的書", { finishedAt: "2025-01-10T04:00:00.000Z" }),
      publicBook("n", "新的書", { finishedAt: "2026-06-20T04:00:00.000Z" }),
      publicBook("m", "中間的書", { finishedAt: "2025-09-01T04:00:00.000Z" }),
    ]);
    await page.goto("/?view=yiting");
    await expect(page.getByRole("listitem").locator("h3")).toHaveText(["新的書", "中間的書", "舊的書"]);
  });

  test("讀取失敗時顯示錯誤訊息", async ({ page }) => {
    await mockNetwork(page);
    await mockPublicLibrary(page, { status: 500 });
    await page.goto("/?view=yiting");
    await expect(page.getByRole("alert")).toHaveText("讀取失敗，請稍後再試");
  });

  test("代號格式不對時，當作一般開啟自己的書櫃", async ({ page }) => {
    await mockNetwork(page);
    await page.goto("/?view=ab");
    await expect(page.getByRole("button", { name: "搜尋" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /我的書櫃/ })).toBeVisible();
  });
});

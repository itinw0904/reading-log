import { expect, test } from "@playwright/test";
import { mockNetwork, seedLibrary } from "./helpers";

test.describe("搜尋與加入書櫃", () => {
  test("搜尋、加入書櫃，重新整理後書還在", async ({ page }) => {
    await mockNetwork(page);
    await page.goto("/");

    await page.getByLabel("搜尋書籍").fill("劉慈欣");
    const card = page.getByRole("listitem").filter({ hasText: "三體" });
    await expect(card).toBeVisible();

    await card.getByLabel("閱讀狀態").selectOption("想讀");
    await expect(page.getByRole("button", { name: "我的書櫃（1）" })).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "三體" })).toBeVisible();
  });

  test("搜尋結果加入書櫃前可以自己輸入分類，加入後依該類別分組", async ({ page }) => {
    await mockNetwork(page);
    await page.goto("/");

    await page.getByLabel("搜尋書籍").fill("劉慈欣");
    const card = page.getByRole("listitem").filter({ hasText: "三體" });
    await card.getByLabel(/^分類/).fill("我的科幻");
    await card.getByLabel("閱讀狀態").selectOption("想讀");
    // 加入後就不再顯示分類輸入框
    await expect(card.getByLabel(/^分類/)).toHaveCount(0);

    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "全部", exact: true }).click();
    await expect(page.getByRole("heading", { name: "我的科幻", level: 2 })).toBeVisible();
  });

  test("輸入 ISBN 會改用 isbn: 精準查詢", async ({ page }) => {
    const queries = await mockNetwork(page);
    await page.goto("/");

    await page.getByLabel("搜尋書籍").fill("978-0-306-40615-7");
    await expect(page.getByRole("listitem").first()).toBeVisible();
    expect(queries).toContain("isbn:9780306406157");
  });

  test("手動新增一本書，會出現在書櫃", async ({ page }) => {
    await mockNetwork(page);
    await page.goto("/");

    await page.getByRole("button", { name: "找不到書？手動新增" }).click();
    await page.getByLabel("書名（必填）").fill("我自己的書");
    await page.getByLabel("閱讀狀態").last().selectOption("在讀");
    await page.getByRole("button", { name: "加入書櫃" }).click();
    await expect(page.getByRole("status").filter({ hasText: "已將「我自己的書」加入「在讀」" })).toBeVisible();

    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "我自己的書" })).toBeVisible();
  });

  test("手動新增沒填書名會顯示錯誤", async ({ page }) => {
    await mockNetwork(page);
    await page.goto("/");

    await page.getByRole("button", { name: "找不到書？手動新增" }).click();
    await page.getByRole("button", { name: "加入書櫃" }).click();
    await expect(page.getByRole("alert")).toHaveText("請輸入書名");
  });

  test("電腦版不顯示掃條碼且搜尋框置中；窄螢幕仍可掃條碼", async ({ page }) => {
    await mockNetwork(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "掃條碼" })).toBeHidden();

    const box = await page.getByLabel("搜尋書籍").boundingBox();
    expect(box).not.toBeNull();
    const center = box!.x + box!.width / 2;
    expect(Math.abs(center - 640)).toBeLessThan(4);

    await page.setViewportSize({ width: 390, height: 800 });
    await expect(page.getByRole("button", { name: "掃條碼" })).toBeVisible();
  });

  test("電腦版：三個導覽按鈕置中", async ({ page }) => {
    await mockNetwork(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const btns = page.locator(".nav > button");
    const first = await btns.first().boundingBox();
    const last = await btns.last().boundingBox();
    expect(first && last).toBeTruthy();
    const center = (first!.x + last!.x + last!.width) / 2;
    expect(Math.abs(center - 640)).toBeLessThan(4);
  });

  test("電腦版：統計頁標題和圖表區塊置中對齊", async ({ page }) => {
    await mockNetwork(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await seedLibrary(page, [{ id: "d", title: "讀完的書", status: "done", finishedAt: "2026-03-05T04:00:00.000Z" }]);
    await page.getByRole("button", { name: "統計" }).click();
    const title = await page.locator(".page-title").boundingBox();
    const block = await page.locator(".chart-block").first().boundingBox();
    expect(title && block).toBeTruthy();
    const c1 = title!.x + title!.width / 2;
    const c2 = block!.x + block!.width / 2;
    expect(Math.abs(c1 - 640)).toBeLessThan(4);
    expect(Math.abs(c2 - 640)).toBeLessThan(4);
  });

  test("手機版：標題與搜尋框置中，「掃條碼」和「手動新增」文字並排在搜尋框下方", async ({ page }) => {
    await mockNetwork(page);
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/");

    const search = await page.getByLabel("搜尋書籍").boundingBox();
    const scan = await page.getByRole("button", { name: "掃條碼" }).boundingBox();
    const manual = await page.getByRole("button", { name: "找不到書？手動新增" }).boundingBox();
    const title = await page.getByRole("heading", { level: 1 }).boundingBox();
    expect(search && scan && manual && title).toBeTruthy();
    expect(Math.abs(search!.x + search!.width / 2 - 195)).toBeLessThan(4);
    expect(search!.width).toBeLessThan(358); // 比整個版面窄
    expect(Math.abs(title!.x + title!.width / 2 - 195)).toBeLessThan(40);
    // 標題「文字」本身也要對準正中央（插圖在文字右邊，不影響置中）
    const titleText = await page.locator(".page-title > span").boundingBox();
    expect(Math.abs(titleText!.x + titleText!.width / 2 - 195)).toBeLessThan(4);
    expect(scan!.y).toBeGreaterThanOrEqual(search!.y + search!.height);
    expect(Math.abs(scan!.y - manual!.y)).toBeLessThan(6); // 同一排
    expect(scan!.x + scan!.width).toBeLessThanOrEqual(manual!.x);
  });
});

test.describe("我的書櫃", () => {
  test("已讀的書可以寫心得，重新整理後仍保留", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done", finishedAt: "2026-03-05T04:00:00.000Z" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await card.getByRole("button", { name: "寫心得" }).click();
    const dialog = card.getByRole("dialog");
    await dialog.getByLabel("心得").fill("很好看");
    await dialog.getByRole("button", { name: "儲存" }).click();
    await expect(dialog).toBeHidden();
    await expect(card.locator(".review-dialog__full")).toHaveText("很好看");

    await page.reload();
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    const again = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await expect(again.locator(".review-dialog__full")).toHaveText("很好看");
  });

  test("心得視窗按捨棄不會儲存", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done", note: "原本的心得" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await card.getByRole("button", { name: "編輯心得" }).click();
    const dialog = card.getByRole("dialog");
    await expect(dialog.getByLabel("心得")).toHaveValue("原本的心得");
    await dialog.getByLabel("心得").fill("亂寫的");
    await dialog.getByRole("button", { name: "捨棄" }).click();
    await expect(card.locator(".review-dialog__full")).toHaveText("原本的心得");

    // 再打開一次，輸入框會回到已儲存的內容，不是上次捨棄的草稿
    await card.getByRole("button", { name: "編輯心得" }).click();
    await expect(dialog.getByLabel("心得")).toHaveValue("原本的心得");
  });

  test("按「存成草稿」收起視窗，心得還沒儲存、草稿保留", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await card.getByRole("button", { name: "寫心得" }).click();
    const dialog = card.getByRole("dialog");
    await dialog.getByLabel("心得").fill("先存著");
    await dialog.getByRole("button", { name: "存成草稿" }).click();
    await expect(dialog).toBeHidden();
    await expect(card.locator(".review-dialog__full")).toHaveCount(0);

    await card.getByRole("button", { name: "繼續寫心得（有草稿）" }).click();
    await expect(dialog.getByLabel("心得")).toHaveValue("先存著");
    await dialog.getByRole("button", { name: "儲存" }).click();
    await expect(card.locator(".review-dialog__full")).toHaveText("先存著");
  });

  test("有心得的書按「看心得」，在視窗裡讀完整內容", async ({ page }) => {
    await mockNetwork(page);
    const longNote = "這是一段很長的心得。".repeat(20);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done", note: longNote }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await expect(card.locator(".review-dialog__full")).toBeHidden();
    await card.getByRole("button", { name: "看心得" }).click();
    const full = card.getByRole("dialog", { name: "已讀的書 的完整心得" });
    await expect(full.locator(".review-dialog__full")).toHaveText(longNote);
    await full.getByRole("button", { name: "關閉" }).click();
    await expect(full).toBeHidden();
  });

  test("心得與重點摘錄用分頁籤切換，存好後在閱讀視窗看得到", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await card.getByRole("button", { name: "寫心得" }).click();
    const dialog = card.getByRole("dialog", { name: "已讀的書 的心得" });
    await dialog.getByLabel("心得").fill("整體很喜歡");
    await dialog.getByRole("tab", { name: "重點摘錄" }).click();
    await dialog.getByLabel("重點摘錄").fill("第 42 頁：重要的是過程。");
    await dialog.getByRole("button", { name: "儲存" }).click();
    await expect(dialog).toBeHidden();

    await card.getByRole("button", { name: "看心得" }).click();
    const read = card.getByRole("dialog", { name: "已讀的書 的完整心得" });
    await expect(read.locator(".review-dialog__full")).toHaveText("整體很喜歡");
    await read.getByRole("tab", { name: "重點摘錄" }).click();
    await expect(read.locator(".review-dialog__full")).toHaveText("第 42 頁：重要的是過程。");

    // 重新整理後仍在
    await page.reload();
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.locator(".book-list").getByRole("button", { name: "看心得" }).last().click();
    await page.getByRole("tab", { name: "重點摘錄" }).click();
    await expect(page.locator(".review-dialog__full").last()).toHaveText("第 42 頁：重要的是過程。");
  });

  test("只有重點摘錄、沒有心得時，閱讀視窗預設開在重點摘錄", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done", highlights: "只有摘錄" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await card.getByRole("button", { name: "看心得" }).click();
    await expect(card.locator(".review-dialog__full")).toHaveText("只有摘錄");
    await card.getByRole("tab", { name: "心得" }).click();
    await expect(card.getByText("還沒有寫心得。")).toBeVisible();
  });

  test("寫到一半關掉或重新整理，草稿還在；按捨棄才會丟掉", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "已讀的書", status: "done" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "已讀的書" }).last();
    await card.getByRole("button", { name: "寫心得" }).click();
    const dialog = card.getByRole("dialog");
    await dialog.getByLabel("心得").fill("寫到一半");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(card.getByRole("button", { name: "繼續寫心得（有草稿）" })).toBeVisible();
    await expect(card.locator(".review-dialog__full")).toHaveCount(0);

    // 重新整理後草稿還在
    await page.reload();
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "繼續寫心得（有草稿）" }).click();
    await expect(page.getByText("已還原上次沒存的草稿")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "心得" })).toHaveValue("寫到一半");

    // 按捨棄才真的丟掉
    await page.getByRole("button", { name: "捨棄" }).click();
    await expect(page.getByRole("button", { name: "寫心得" })).toBeVisible();
    await page.getByRole("button", { name: "寫心得" }).click();
    await expect(page.getByRole("textbox", { name: "心得" })).toHaveValue("");
  });

  test("搜尋與狀態篩選", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [
      { id: "a", title: "紅樓夢", authors: ["曹雪芹"], status: "done" },
      { id: "b", title: "三國演義", authors: ["羅貫中"], status: "want" },
      { id: "c", title: "水滸傳", authors: ["施耐庵"], status: "want" },
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    const cards = page.getByRole("listitem");
    await expect(cards).toHaveCount(1); // 預設只看已讀
    await page.getByRole("button", { name: "全部", exact: true }).click();
    await expect(cards).toHaveCount(3);

    await page.getByLabel("搜尋我的書櫃").fill("羅貫中");
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("三國演義");
    await expect(page.getByText("顯示 1 / 3 本")).toBeVisible();

    await page.getByRole("button", { name: "清除條件" }).click();
    await expect(cards).toHaveCount(3);

    await page.getByRole("button", { name: "已讀", exact: true }).click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("紅樓夢");
  });

  test("排序：依書名", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [
      { id: "c", title: "cherry" },
      { id: "a", title: "Apple" },
      { id: "b", title: "banana" },
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    await page.getByLabel("排序方式").selectOption("title");
    await expect(page.getByRole("heading", { level: 3 })).toHaveText(["Apple", "banana", "cherry"]);
  });

  test("移除後可以復原，放回原本的位置", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [
      { id: "a", title: "第一本" },
      { id: "b", title: "第二本" },
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    const titles = page.getByRole("heading", { level: 3 });
    await expect(titles).toHaveText(["第二本", "第一本"]);

    await page.getByRole("listitem").filter({ hasText: "第二本" }).getByRole("button", { name: "移除" }).click();
    await expect(page.getByText("已移除《第二本》")).toBeVisible();
    await expect(titles).toHaveText(["第一本"]);

    await page.getByRole("button", { name: "復原" }).click();
    await expect(titles).toHaveText(["第二本", "第一本"]);
  });

  test("封面可以上傳 HEIC 照片（會轉成 JPEG 存起來）", async ({ page }) => {
    await seedLibrary(page, [{ id: "b1", title: "測試書" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "測試書" });
    await card.locator(".cover-upload input").setInputFiles("e2e/fixtures/cover.heic");

    await expect(card.locator("img").first()).toHaveAttribute("src", /^data:image\/jpeg/, {
      timeout: 20_000,
    });
    await expect(card.getByText("更換封面")).toBeVisible();
    await expect(card.getByRole("alert")).toHaveCount(0);
  });

  test("可以編輯書名和作者，重新整理後仍保留", async ({ page }) => {
    await seedLibrary(page, [{ id: "e1", title: "舊書名" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const card = page.getByRole("listitem").filter({ hasText: "舊書名" });
    await card.getByRole("button", { name: "編輯書名／作者／分類" }).click();
    const dialog = page.getByRole("dialog", { name: /編輯.*書名與作者/ });
    await dialog.getByLabel("書名", { exact: true }).fill("新書名");
    await dialog.getByLabel(/^作者/).fill("王小明、李大華");
    await dialog.getByLabel("分類").fill("我的歷史書");
    await dialog.getByRole("button", { name: "儲存" }).click();

    const edited = page.getByRole("listitem").filter({ hasText: "新書名" });
    await expect(edited).toContainText("王小明、李大華");

    await page.reload();
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    const again = page.getByRole("listitem").filter({ hasText: "新書名" });
    await expect(again).toContainText("王小明、李大華");
    await again.getByRole("button", { name: "編輯書名／作者／分類" }).click();
    await expect(page.getByRole("dialog", { name: /編輯.*書名與作者/ }).getByLabel("分類")).toHaveValue("我的歷史書");
  });

  test("我的書櫃預設只看已讀，按「全部」看到所有書；沒有已讀的書時預設看全部", async ({ page }) => {
    await seedLibrary(page, [
      { id: "d", title: "讀完的書", status: "done", finishedAt: "2026-03-05T04:00:00.000Z" },
      { id: "w", title: "想讀的書", status: "want" },
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await expect(page.getByRole("button", { name: "已讀", exact: true })).toHaveClass(/active/);
    await expect(page.locator(".book-card__body > h3")).toHaveText(["讀完的書"]);

    await page.getByRole("button", { name: "全部", exact: true }).click();
    await expect(page.getByRole("listitem")).toHaveCount(2);

    await seedLibrary(page, [{ id: "w", title: "想讀的書", status: "want" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await expect(page.getByRole("button", { name: "全部", exact: true })).toHaveClass(/active/);
    await expect(page.getByRole("listitem")).toHaveCount(1);
  });

  test("書櫃依類別分組，左邊是類別 h2，電腦版右側選單點了會跳到該類別；自訂類別會出現在建議清單", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await seedLibrary(page, [
      { id: "n", title: "無分類書" },
      { id: "h", title: "歷史書", categories: ["History"] },
      { id: "c", title: "自訂書", categories: ["我的最愛"] },
      ...Array.from({ length: 12 }, (_, i) => ({ id: `f${i}`, title: `小說${i}`, categories: ["Fiction"] })),
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "全部", exact: true }).click();

    await expect(page.getByRole("heading", { level: 2 }).filter({ hasText: /^(小說|歷史|我的最愛|未分類)$/ })).toHaveCount(4);
    const menu = page.getByRole("navigation", { name: "類別選單" });
    await expect(menu).toBeVisible();
    await menu.getByRole("button", { name: /^未分類/ }).click();
    await expect(page.getByRole("heading", { name: "未分類", level: 2 })).toBeInViewport();

    // 自己輸入新類別，建議清單裡會有已用過的類別
    const card = page.getByRole("listitem").filter({ hasText: "歷史書" });
    await card.getByRole("button", { name: "編輯書名／作者／分類" }).click();
    const dialog = page.getByRole("dialog", { name: /編輯.*書名與作者/ });
    await expect(dialog.locator("datalist option[value='小說']")).toHaveCount(1);
    await dialog.getByLabel("分類").fill("科幻／奇幻");
    await dialog.getByRole("button", { name: "儲存" }).click();
    await expect(page.getByRole("heading", { name: "科幻／奇幻", level: 2 })).toBeVisible();
  });

  test("主人可以調整類別順序（方向鍵與拖曳），重新整理後仍保留", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await seedLibrary(page, [
      { id: "h", title: "歷史書", categories: ["History"] },
      { id: "f", title: "小說書", categories: ["Fiction"] },
      { id: "c", title: "自訂書", categories: ["我的最愛"] },
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "全部", exact: true }).click();
    const headings = () => page.locator("h2.cat-group__title").allTextContents();
    expect(await headings()).toEqual(["小說", "歷史", "我的最愛"].sort((a, b) => a.localeCompare(b, "zh-Hant")));

    await page.getByRole("button", { name: "調整類別順序" }).click();
    const dialog = page.getByRole("dialog", { name: "調整類別順序" });
    const labels = () => dialog.locator(".cat-order__label").allTextContents();
    const before = await labels();
    // 用方向鍵把最後一個移到最前面
    const last = before[before.length - 1];
    const grip = dialog.getByRole("button", { name: new RegExp(`調整「${last}」的順序`) });
    await grip.focus();
    for (let k = 0; k < before.length - 1; k++) await page.keyboard.press("ArrowUp");
    expect((await labels())[0]).toBe(last);

    // 拖曳：把第一個的把手拖到第三列
    const handle = dialog.getByRole("button", { name: new RegExp(`調整「${last}」的順序`) });
    const rows = dialog.locator(".cat-order__item");
    const hb = (await handle.boundingBox())!;
    const target = (await rows.nth(2).boundingBox())!;
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
    await page.mouse.down();
    await page.mouse.move(hb.x + hb.width / 2, target.y + target.height / 2, { steps: 5 });
    await page.mouse.up();
    expect((await labels())[2]).toBe(last);

    const chosen = await labels();
    await dialog.getByRole("button", { name: "儲存" }).click();
    expect(await headings()).toEqual(chosen);

    await page.reload();
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "全部", exact: true }).click();
    expect(await headings()).toEqual(chosen);
  });

  test("有心得的書會另外出現在最上面的「看心得」群組，原本的類別裡仍保留", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await seedLibrary(page, [
      { id: "h", title: "歷史書", categories: ["History"], note: "很有收穫" },
      { id: "f", title: "小說書", categories: ["Fiction"] },
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "全部", exact: true }).click();
    const headings = await page.locator("h2.cat-group__title").allTextContents();
    expect(headings[0]).toBe("看心得");
    expect(headings).toContain("歷史");
    const pinned = page.locator(".cat-group--reviews");
    await expect(pinned.getByRole("listitem")).toHaveCount(1);
    await expect(pinned.getByRole("heading", { name: "歷史書", level: 3 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "歷史書", level: 3 })).toHaveCount(2);
    await expect(page.getByRole("heading", { name: "小說書", level: 3 })).toHaveCount(1);
  });

  test("手機版：類別 h2 顯示在每組上方，不顯示右側選單", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await seedLibrary(page, [
      { id: "h", title: "歷史書", categories: ["History"] },
      { id: "f", title: "小說書", categories: ["Fiction"] },
    ]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page.getByRole("button", { name: "全部", exact: true }).click();
    await expect(page.getByRole("heading", { name: "歷史", level: 2 })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "類別選單" })).toBeHidden();

    // 改用右下角浮動按鈕：點開列出類別，點類別會跳過去並收起
    await page.getByRole("button", { name: "類別選單" }).click();
    await page.getByRole("list", { name: "跳到類別" }).getByRole("button", { name: /^小說/ }).click();
    await expect(page.getByRole("list", { name: "跳到類別" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "小說", level: 2 })).toBeInViewport();
  });

  test("點封面會跳出大圖視窗，可以關閉", async ({ page }) => {
    await seedLibrary(page, [{ id: "z1", title: "放大書", thumbnail: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    await page.getByRole("button", { name: "放大「放大書」封面" }).click();
    const dialog = page.getByRole("dialog", { name: "放大書 封面大圖" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "關閉" }).click();
    await expect(dialog).toBeHidden();
  });

  test("往下捲之後出現「回到頂端」，按下會回到最上面", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await seedLibrary(
      page,
      Array.from({ length: 24 }, (_, i) => ({
        id: `b${i}`,
        title: `書${i}`,
        addedAt: `2026-01-01T00:${String(i).padStart(2, "0")}:00.000Z`,
      })),
    );
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await expect(page.getByRole("button", { name: "回到頂端" })).toHaveCount(0);

    await page.evaluate(() => window.scrollTo(0, 1500));
    const top = page.getByRole("button", { name: "回到頂端" });
    await expect(top).toBeVisible();

    await top.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(top).toHaveCount(0);
  });
});

test.describe("備份", () => {
  test("匯出備份檔，再匯入到空的書櫃", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "備份的書", status: "done" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "匯出備份" }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^reading-log-\d{4}-\d{2}-\d{2}\.json$/);
    const { createReadStream } = await import("node:fs");
    const chunks: Buffer[] = [];
    for await (const chunk of createReadStream((await download.path())!)) chunks.push(chunk as Buffer);
    const backup = Buffer.concat(chunks);
    expect(JSON.parse(backup.toString()).books).toHaveLength(1);

    // 換成空的書櫃，再匯入剛剛的備份
    await seedLibrary(page, []);
    await page.getByRole("button", { name: /我的書櫃/ }).click();
    await page
      .locator('input[type="file"][accept*="json"]')
      .setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: backup });
    await expect(page.getByText("匯入完成：新增 1 本")).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: "備份的書" })).toBeVisible();
  });

  test("匯入格式不對的檔案會顯示錯誤，不影響原本的書櫃", async ({ page }) => {
    await mockNetwork(page);
    await seedLibrary(page, [{ id: "a", title: "原本的書" }]);
    await page.getByRole("button", { name: /我的書櫃/ }).click();

    await page
      .locator('input[type="file"][accept*="json"]')
      .setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("這不是 JSON") });
    await expect(page.getByText("這不是有效的 JSON 檔案")).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: "原本的書" })).toBeVisible();
  });
});

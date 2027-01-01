import type { Page } from "@playwright/test";

export const STORAGE_KEY = "reading-log:library";

/** 假的 Google Books 回應：不真的打外部網路，測試才穩定。 */
const VOLUMES = {
  items: [
    {
      id: "v1",
      volumeInfo: {
        title: "三體",
        authors: ["劉慈欣"],
        publisher: "遠流",
        industryIdentifiers: [{ type: "ISBN_13", identifier: "9789573317241" }],
      },
    },
    { id: "v2", volumeInfo: { title: "流浪地球", authors: ["劉慈欣"] } },
  ],
};

/** 擋掉所有外部網路，只放行本機；並用假資料回應 Google Books 搜尋。回傳每次搜尋送出的 q 參數。 */
export async function mockNetwork(page: Page): Promise<string[]> {
  const queries: string[] = [];
  await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
  await page.route("https://www.googleapis.com/books/v1/volumes*", (route) => {
    queries.push(new URL(route.request().url()).searchParams.get("q") ?? "");
    return route.fulfill({ json: VOLUMES });
  });
  return queries;
}

interface SeedBook {
  id: string;
  title: string;
  status?: "want" | "reading" | "done";
  authors?: string[];
  finishedAt?: string;
  note?: string;
  highlights?: string;
  addedAt?: string;
}

/** 直接寫進 LocalStorage 當作已有的書單，再重新整理讓畫面讀進來。 */
export async function seedLibrary(page: Page, books: SeedBook[]): Promise<void> {
  const full = books.map((b, i) => ({
    status: "want",
    authors: [],
    addedAt: `2026-01-0${i + 1}T00:00:00.000Z`,
    tags: [],
    ...b,
  }));
  await page.goto("/");
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    STORAGE_KEY,
    JSON.stringify(full),
  ]);
  await page.reload();
}

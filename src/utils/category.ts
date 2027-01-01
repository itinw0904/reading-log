// Google Books 的分類是英文（BISAC 主題），這裡對照成中文。
const CATEGORY_ZH: Record<string, string> = {
  "Antiques & Collectibles": "古董與收藏",
  Architecture: "建築",
  Art: "藝術",
  Bibles: "聖經",
  "Biography & Autobiography": "傳記與自傳",
  "Body, Mind & Spirit": "身心靈",
  "Business & Economics": "商業與經濟",
  "Comics & Graphic Novels": "漫畫與圖像小說",
  Computers: "電腦",
  Cooking: "烹飪",
  "Crafts & Hobbies": "手作與嗜好",
  Design: "設計",
  Drama: "戲劇",
  Education: "教育",
  "Family & Relationships": "家庭與人際關係",
  Fiction: "小說",
  "Foreign Language Study": "外語學習",
  "Games & Activities": "遊戲與活動",
  Gardening: "園藝",
  "Health & Fitness": "健康與健身",
  History: "歷史",
  "House & Home": "居家",
  Humor: "幽默",
  "Juvenile Fiction": "兒童小說",
  "Juvenile Nonfiction": "兒童非小說",
  "Language Arts & Disciplines": "語言與文學",
  Law: "法律",
  "Literary Collections": "文學選集",
  "Literary Criticism": "文學評論",
  Mathematics: "數學",
  Medical: "醫學",
  Music: "音樂",
  Nature: "自然",
  "Performing Arts": "表演藝術",
  Pets: "寵物",
  Philosophy: "哲學",
  Photography: "攝影",
  Poetry: "詩",
  "Political Science": "政治學",
  Psychology: "心理學",
  Reference: "參考書",
  Religion: "宗教",
  Science: "科學",
  "Self-Help": "自我成長",
  "Social Science": "社會科學",
  "Sports & Recreation": "運動與休閒",
  "Study Aids": "學習輔助",
  "Technology & Engineering": "科技與工程",
  Transportation: "交通運輸",
  Travel: "旅遊",
  "True Crime": "真實犯罪",
  "Young Adult Fiction": "青少年小說",
  "Young Adult Nonfiction": "青少年非小說",
};

/** "Fiction / Literary" 取第一層 "Fiction"，再轉成中文；對不到就維持原文。 */
export function categoryLabel(raw: string): string {
  const top = raw.split("/")[0].trim();
  return CATEGORY_ZH[top] ?? top;
}

export const UNCATEGORIZED = "未分類";

/** 自己輸入的類別：去掉前後空白、合併空白，「/」換成全形（避免被當成 Google 的層級分隔），最多 20 字。 */
export function normalizeCategory(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").replace(/\//g, "／").slice(0, 20);
}

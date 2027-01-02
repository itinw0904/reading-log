# 讀書紀錄 Reading Log

[![CI](https://github.com/itinw0904/reading-log/actions/workflows/ci.yml/badge.svg)](https://github.com/itinw0904/reading-log/actions/workflows/ci.yml)

搜尋書籍、整理自己的書櫃、寫下心得，並用圖表看看自己讀了什麼。介面參考我自己的 Podcast 網站「書邊小調」，插圖也是自己的手繪素材。

**線上版：** https://reading-log-navy.vercel.app/

## 畫面

**書櫃**（格狀排列，可依狀態篩選）

![書櫃頁](docs/library.jpg)

**閱讀統計**（每月讀完幾本、分類占比）

![統計頁](docs/stats.jpg)

**書籍資訊視窗**（固定高度，內容在視窗內捲動）

![書籍資訊視窗](docs/book-info.jpg)

**搜尋**

![搜尋頁](docs/search.jpg)

**手機版**（響應式版面）

<img src="docs/mobile.jpg" alt="手機版書櫃" width="300">

**手機掃 ISBN 條碼**

<img src="docs/scan.jpg" alt="手機掃描書背條碼" width="300">

**書櫃卡片：換封面、看心得、編輯心得**（手機版）

<img src="docs/mobile-library.jpg" alt="手機版書櫃：書籍卡片與心得按鈕" width="300">

## 功能

- **搜尋書籍**：串接 Google Books API，輸入書名或作者即可搜尋（含防抖，避免每打一個字就送一次請求）。
- **ISBN 搜尋與掃條碼**：搜尋框直接輸入 ISBN（容許連字號、10 碼或 13 碼）會改用精準查詢；手機上按「掃條碼」，用相機掃書背的條碼就會自動搜尋。
- **封面備援**：Google Books 沒有封面時，會依 ISBN 改找 Open Library 的封面；還是沒有的話，可以自己拍照或選圖上傳（會縮小後存在書櫃裡）；拍得不滿意，隨時可以「更換封面」。
- **手動新增**：搜不到的書可以自己填寫書名、作者、介紹、類型和狀態。
- **書櫃管理**：每本書可標為「想讀／在讀／已讀」，並依狀態篩選；誤按「移除」時，畫面底部會出現幾秒鐘的「復原」提示。
- **瀏覽模式**：書預設公開，登入後可以替每本書決定要不要「公開」，並設定專屬代號。讀者打開 `/?view=代號` 就能看到公開的書、心得與重點摘錄，可搜尋、篩選、看統計，但不能修改任何內容；沒公開的書不會從資料庫回傳（用 Postgres 函式與 RLS 控制）。
- **書櫃搜尋與排序**：書櫃可用關鍵字搜尋（書名、作者、心得），並依最近加入、書名或完讀日期排序。
- **心得、重點摘錄與完讀日期**：已讀的書可以在視窗裡寫心得、摘錄書中的重點段落（用分頁籤切換）、修改完讀日期。寫到一半會自動存成草稿（只存在這個瀏覽器），切走、重新整理都不會丟，按「儲存」才成為正式心得。
- **書籍資訊視窗**：書籍介紹、出版者、出版日期、頁數、語言、ISBN、類型，放在固定高度、可捲動的視窗裡，不會把書卡撐長。
- **閱讀統計**：
  - 月份長條圖：選擇年份後顯示 1 到 12 月各讀完幾本。
  - 類型圓餅圖：以書櫃中所有書籍計算，類型已轉為中文。
- **雲端同步**：用 Google 帳號登入後，書櫃會自動同步到雲端，換手機或電腦登入同一個帳號就能看到。不登入也能完整使用，資料存在瀏覽器裡。
- **備份與還原**：書櫃頁可匯出成 JSON 檔，也能匯入備份檔（合併進現有書櫃，已存在的書不覆蓋，格式不對會顯示錯誤訊息），換裝置時不會丟資料。
- **可安裝、可離線**：支援 PWA，可以加到手機主畫面像 App 一樣開啟；沒有網路時仍能看書櫃、寫心得，連上網路後再同步。
- **響應式版面**：書櫃是格狀排列，會依螢幕寬度調整欄數（手機 2 欄、平板 3 欄、桌機自動填滿）。

## 技術

| 項目 | 選擇 |
| --- | --- |
| 框架 | React 19、TypeScript |
| 建置 | Vite |
| 圖表 | Recharts |
| 資料來源 | Google Books API |
| 條碼掃描 | ZXing（按下「掃條碼」才載入） |
| 資料儲存 | 瀏覽器 LocalStorage（本機優先）＋ Supabase（Postgres） |
| 登入 | Supabase Auth ＋ Google OAuth |
| 部署 | Vercel（推到 main 後自動部署） |
| 程式碼檢查 | ESLint、`tsc` 型別檢查 |
| 測試與 CI | Vitest（88 個單元測試）、Playwright（43 個端對端測試＋9 個 axe 無障礙檢查）、GitHub Actions |

## 設計上的幾個選擇

- **狀態集中管理**：書櫃資料由 `useLibrary` hook 統一管理（加入、改狀態、移除、更新心得與完讀日期），各頁面只接收資料和操作函式，資料同時寫入 LocalStorage。
- **處理 API 的資料落差**：Google Books 對中文書的介紹是壓平成一行的純文字，所以寫了 `restoreBreaks` 用規則把段落還原成較易讀的樣子（屬於近似處理）；類型是英文分類，另外做了中文對照表，沒對到的保留原文。
- **本機優先的雲端同步**：畫面永遠讀寫 LocalStorage，同步由 `useCloudSync` 在背後處理。書櫃變動時，和上次同步的內容比對，只上傳有差異的書、刪除被移除的書；回到分頁時重新拉取，讓另一台裝置的修改出現。帳號第一次在某台裝置登入時，本機與雲端合併，之後以雲端為準。刪掉的書會在雲端記一筆（`deleted_books`），所以某台裝置本機殘留的舊資料，不會把已刪除的書又傳回來。
- **資料權限**：每一列資料都帶 `user_id`，用 Postgres 的 Row Level Security 限制每個人只能讀寫自己的書櫃，規則寫在 `supabase/schema.sql`。前端只放可公開的 publishable key。
- **匯入時驗證資料**：備份檔和雲端資料都是外部輸入，所以載入前會檢查必要欄位與狀態值、只保留已知欄位，格式不對的書會被丟掉，不會污染現有書櫃（見 `utils/backup.ts`）。
- **資料來源標示**：API 取得的書籍資訊會標示「Google Books」並附連結，符合 Google 的使用規範。
- **金鑰不進版控**：金鑰與網址放在環境變數（見 `.env.example`），不會寫進程式碼，也不會被 commit。
- **元件拆分**：`BookCard`、`ReviewEditor`、`FinishedDate`、`ManualBookForm`、`PageTitle`、`EmptyState` 各管一件事；統計用的計算（`utils/stats.ts`）與畫面分開，方便單獨測試。

## 在本機執行

需要 Node.js 與一組 [Google Books API 金鑰](https://developers.google.com/books/docs/v1/using#APIKey)。雲端同步是選用功能，沒有設定 Supabase 時，App 仍可只用本機儲存運作。

```bash
git clone https://github.com/itinw0904/reading-log.git
cd reading-log
npm install
```

複製 `.env.example` 成 `.env.local`，填入自己的值：

```
VITE_GOOGLE_BOOKS_API_KEY=你的金鑰
# 以下兩項是雲端同步用，可不填
VITE_SUPABASE_URL=https://你的專案.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

啟動開發伺服器：

```bash
npm run dev
```

其他指令：

```bash
npm run build   # 型別檢查並打包
npm run lint    # ESLint
npm test        # 單元測試（Vitest）
npm run test:e2e  # 端對端測試（Playwright，會自動打包並啟動預覽伺服器）
```

### 設定雲端同步（選用）

1. 在 [Supabase](https://supabase.com/) 建立專案，到 SQL Editor 執行 `supabase/schema.sql` 建立資料表與權限規則，再執行 `supabase/migrations/` 裡的檔案（目前有 `deleted_books`，記錄被刪掉的書）。
2. 到 Project Settings → API Keys，複製 Project URL 與 publishable key，填進 `.env.local`。
3. 在 Google Cloud 建立 OAuth 用戶端（網頁應用程式），重新導向 URI 填 `https://你的專案.supabase.co/auth/v1/callback`。
4. 在 Supabase 的 Authentication → Providers 開啟 Google，貼上用戶端 ID 與密鑰。
5. 在 Authentication → URL Configuration 設定 Site URL，並在 Redirect URLs 加入 `http://localhost:5173/**` 與上線網址。

## 測試與 CI

純函式的商業邏輯（月份與分類統計、備份檔的解析與驗證、封面網址清理、日期轉換、簡介文字處理）都有單元測試，包含格式錯誤與邊界情況。另外用 Playwright 在真的瀏覽器裡跑完整流程：搜尋並加入書櫃、手動新增、寫心得、重新整理後資料仍在、書櫃搜尋與排序、移除與復原、備份匯出入。另外用 axe-core 掃過各頁面與對話框（符合 WCAG 2 A／AA），有違規 CI 就會失敗；Lighthouse（手機模擬）為效能 99、無障礙 100、最佳做法 100、SEO 100。測試跑的是正式打包出來的版本，並攔截所有外部網路（Google Books 用假資料回應），所以不依賴網路、結果穩定。每次 push 到 main 或開 PR，GitHub Actions 會跑 ESLint、型別檢查、單元測試、打包和端對端測試，任何一步失敗都會亮紅燈，失敗時會留下測試報告。

## 專案結構

```
src/
├── api/          Google Books API 呼叫與欄位整理
├── lib/          Supabase 連線
├── components/   書卡、心得編輯、完讀日期、手動新增表單等元件
├── hooks/        useLibrary（書櫃狀態）、useCloudSync（雲端同步）、useAuth（登入）、useDebounce
├── pages/        搜尋、書櫃、統計三個頁面
├── types/        書籍與閱讀狀態的型別
├── utils/        ISBN 驗證、書櫃篩選排序、統計計算、類型中文對照、文字處理、日期轉換、備份匯出入（旁邊的 *.test.ts 是對應的單元測試）
└── assets/       書邊小調的手繪插圖
e2e/                       端對端測試（Playwright）
public/
├── manifest.webmanifest   PWA 設定（名稱、圖示、顏色）
├── sw.js                  離線快取（Service Worker）
└── icons/                 App 圖示
supabase/
├── schema.sql    雲端資料表與權限規則
└── migrations/   之後新增的資料表（例如 deleted_books）
```

## 已知限制與之後想做的

- 離線時書櫃與心得都能用，但書封（來自 Google Books）不在快取裡，會暫時顯示「無封面」；搜尋與同步需要網路。
- Google 登入目前是測試模式，只有名單內的帳號能登入（刻意不公開，避免收集陌生人的資料）。要體驗同步功能，需要先把 Gmail 加進測試使用者。
- 同步的衝突處理很簡單：以書為單位，同一本書以雲端為準，沒有逐欄位合併。如果在離線時修改、之後又在另一台裝置改同一本書，後同步的會蓋掉先同步的。
- 不登入時資料只存在瀏覽器，換裝置要靠 JSON 匯出入備份。
- 書籍介紹的換行是推測還原的，不一定和原書一致。
- 掃條碼需要相機權限，且網址必須是 HTTPS（上線版沒問題，本機開發用 `localhost` 也可以，但用手機連區域網路 IP 會被瀏覽器擋下）。
- 掃到的 ISBN 還是向 Google Books 查，沒有收錄的書（中文書較常見）會找不到，這時可以手動新增。想加入台灣出版資料來源補足這個缺口。

## 資料來源與版權

書籍資料來自 [Google Books](https://books.google.com/)。介面插圖為作者原創，版權屬作者所有。

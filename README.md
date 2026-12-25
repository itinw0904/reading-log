# 讀書紀錄 Reading Log

搜尋書籍、整理自己的書單、寫下心得，並用圖表看看自己讀了什麼。介面參考我自己的 Podcast 網站「書邊小調」，插圖也是自己的手繪素材。

**線上版：** https://reading-log-navy.vercel.app/

## 畫面

**書單**（格狀排列，可依狀態篩選）

![書單頁](docs/library.jpg)

**閱讀統計**（每月讀完幾本、分類占比）

![統計頁](docs/stats.jpg)

**書籍資訊視窗**（固定高度，內容在視窗內捲動）

![書籍資訊視窗](docs/book-info.jpg)

**搜尋**

![搜尋頁](docs/search.jpg)

**手機版**（響應式版面）

<img src="docs/mobile.jpg" alt="手機版書單" width="300">

## 功能

- **搜尋書籍**：串接 Google Books API，輸入書名或作者即可搜尋（含防抖，避免每打一個字就送一次請求）。
- **手動新增**：搜不到的書可以自己填寫書名、作者、介紹、類型和狀態。
- **書單管理**：每本書可標為「想讀／在讀／已讀」，並依狀態篩選。
- **心得與完讀日期**：已讀的書可以寫心得、修改完讀日期。
- **書籍資訊視窗**：書籍介紹、出版者、出版日期、頁數、語言、ISBN、類型，放在固定高度、可捲動的視窗裡，不會把書卡撐長。
- **閱讀統計**：
  - 月份長條圖：選擇年份後顯示 1 到 12 月各讀完幾本。
  - 類型圓餅圖：以書單中所有書籍計算，類型已轉為中文。
- **備份與還原**：書單頁可匯出成 JSON 檔，也能匯入備份檔（合併進現有書單，已存在的書不覆蓋，格式不對會顯示錯誤訊息），換裝置時不會丟資料。
- **響應式版面**：書單是格狀排列，會依螢幕寬度調整欄數（手機 2 欄、平板 3 欄、桌機自動填滿）。

## 技術

| 項目 | 選擇 |
| --- | --- |
| 框架 | React 19、TypeScript |
| 建置 | Vite |
| 圖表 | Recharts |
| 資料來源 | Google Books API |
| 資料儲存 | 瀏覽器 LocalStorage |
| 部署 | Vercel（推到 main 後自動部署） |
| 程式碼檢查 | ESLint、`tsc` 型別檢查 |

## 設計上的幾個選擇

- **狀態集中管理**：書單資料由 `useLibrary` hook 統一管理（加入、改狀態、移除、更新心得與完讀日期），各頁面只接收資料和操作函式，資料同時寫入 LocalStorage。
- **處理 API 的資料落差**：Google Books 對中文書的介紹是壓平成一行的純文字，所以寫了 `restoreBreaks` 用規則把段落還原成較易讀的樣子（屬於近似處理）；類型是英文分類，另外做了中文對照表，沒對到的保留原文。
- **匯入時驗證資料**：備份檔是使用者提供的外部輸入，所以匯入前會檢查必要欄位與狀態值、只保留已知欄位，格式不對就整份拒絕，不會污染現有書單（見 `utils/backup.ts`）。
- **資料來源標示**：API 取得的書籍資訊會標示「Google Books」並附連結，符合 Google 的使用規範。
- **API 金鑰不進版控**：金鑰放在環境變數，不會寫進程式碼，也不會被 commit。
- **元件拆分**：`BookCard`、`ReviewEditor`、`FinishedDate`、`ManualBookForm`、`PageTitle`、`EmptyState` 各管一件事；統計用的計算（`utils/stats.ts`）與畫面分開，方便單獨測試。

## 在本機執行

需要 Node.js 與一組 [Google Books API 金鑰](https://developers.google.com/books/docs/v1/using#APIKey)。

```bash
git clone https://github.com/itinw0904/reading-log.git
cd reading-log
npm install
```

在專案根目錄建立 `.env.local`，填入自己的金鑰：

```
VITE_GOOGLE_BOOKS_API_KEY=你的金鑰
```

啟動開發伺服器：

```bash
npm run dev
```

其他指令：

```bash
npm run build   # 型別檢查並打包
npm run lint    # ESLint
```

## 專案結構

```
src/
├── api/          Google Books API 呼叫與欄位整理
├── components/   書卡、心得編輯、完讀日期、手動新增表單等元件
├── hooks/        useLibrary（書單狀態）、useDebounce
├── pages/        搜尋、書單、統計三個頁面
├── types/        書籍與閱讀狀態的型別
├── utils/        統計計算、類型中文對照、文字處理、日期轉換、備份匯出入
└── assets/       書邊小調的手繪插圖
```

## 已知限制與之後想做的

- 資料只存在使用者自己的瀏覽器，換裝置要靠手動匯出入備份，不會自動同步。之後想做帳號登入與雲端同步。
- 書籍介紹的換行是推測還原的，不一定和原書一致。
- 想加入 ISBN 搜尋，以及台灣出版資料來源，補足 Google Books 對中文書資料不完整的部分。

## 資料來源與版權

書籍資料來自 [Google Books](https://books.google.com/)。介面插圖為作者原創，版權屬作者所有。

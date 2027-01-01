import { lazy, Suspense, useEffect, useState } from "react";
import SearchPage from "./pages/SearchPage";
import LibraryPage from "./pages/LibraryPage";
import AccountBar from "./components/AccountBar";
import BackToTop from "./components/BackToTop";
import PublicView from "./pages/PublicView";
import { slugFromSearch } from "./utils/slug";
import { useAuth } from "./hooks/useAuth";
import { useCloudSync } from "./hooks/useCloudSync";
import { useLibrary } from "./hooks/useLibrary";
import "./App.css";

// 統計頁用到圖表函式庫，比較大：第一次畫面出來後才在背景載入，不拖慢首頁
const loadStatsPage = () => import("./pages/StatsPage");
const StatsPage = lazy(loadStatsPage);

type Page = "search" | "library" | "stats";

/** 網址帶 ?view=代號 就是給一般讀者看的瀏覽模式；否則是自己的書櫃。 */
export default function App() {
  const slug = slugFromSearch(window.location.search);
  return slug ? <PublicView slug={slug} /> : <OwnerApp />;
}

function OwnerApp() {
  const [page, setPage] = useState<Page>("search");

  useEffect(() => {
    // 閒置時預先載入統計頁，也讓離線快取收進去
    const id = window.setTimeout(() => void loadStatsPage(), 2000);
    return () => window.clearTimeout(id);
  }, []);
  const {
    library,
    setStatus,
    removeBook,
    restoreBook,
    updateReview,
    setPublic,
    setAllPublic,
    setFinishedAt,
    setCover,
    setInfo,
    setCategoryOrder,
    importBooks,
    replaceLibrary,
  } = useLibrary();
  const { user, signIn, signOut, available } = useAuth();
  const { status } = useCloudSync({
    userId: user?.id,
    library,
    replaceLibrary,
  });

  return (
    <>
      <nav className="nav">
        <button
          type="button"
          aria-current={page === "search"}
          onClick={() => setPage("search")}
        >
          搜尋
        </button>
        <button
          type="button"
          aria-current={page === "library"}
          onClick={() => setPage("library")}
        >
          我的書櫃（{library.length}）
        </button>
        <button
          type="button"
          aria-current={page === "stats"}
          onClick={() => setPage("stats")}
        >
          統計
        </button>
        {available && (
          <AccountBar
            user={user}
            status={status}
            onSignIn={signIn}
            onSignOut={signOut}
          />
        )}
      </nav>

      {page === "search" && (
        <SearchPage library={library} onChangeStatus={setStatus} />
      )}
      {page === "library" && (
        <LibraryPage
          library={library}
          onChangeStatus={setStatus}
          onRemove={removeBook}
          onRestore={restoreBook}
          onUpdateReview={updateReview}
          onUpdateFinishedAt={setFinishedAt}
          onChangeCover={setCover}
          onEditInfo={setInfo}
          onSetCategoryOrder={setCategoryOrder}
          onImport={importBooks}
          userId={user?.id}
          onSetPublic={setPublic}
          onSetAllPublic={setAllPublic}
        />
      )}
      {page === "stats" && (
        <Suspense
          fallback={
            <main className="page">
              <p>載入中…</p>
            </main>
          }
        >
          <StatsPage library={library} />
        </Suspense>
      )}

      <footer className="footer">
        書籍資料來源：
        <a href="https://books.google.com/" target="_blank" rel="noreferrer">
          Google Books
        </a>
      </footer>
      <BackToTop />
    </>
  );
}

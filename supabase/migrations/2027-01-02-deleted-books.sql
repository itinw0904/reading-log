-- 記錄「被刪掉的書」，避免裝置本機殘留的舊資料把已刪除的書又傳回雲端。
-- 在 Supabase 的 SQL Editor 執行一次即可（重複執行也安全）。

create table if not exists public.deleted_books (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null,
  deleted_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.deleted_books enable row level security;

drop policy if exists "deleted_books_select_own" on public.deleted_books;
drop policy if exists "deleted_books_insert_own" on public.deleted_books;
drop policy if exists "deleted_books_update_own" on public.deleted_books;
drop policy if exists "deleted_books_delete_own" on public.deleted_books;

create policy "deleted_books_select_own" on public.deleted_books
  for select using (auth.uid() = user_id);
create policy "deleted_books_insert_own" on public.deleted_books
  for insert with check (auth.uid() = user_id);
create policy "deleted_books_update_own" on public.deleted_books
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "deleted_books_delete_own" on public.deleted_books
  for delete using (auth.uid() = user_id);

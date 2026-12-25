-- 讀書紀錄的雲端資料表。在 Supabase 的 SQL Editor 貼上執行即可。
-- 一本書一列，整本書的資料放在 data (jsonb)；每個人只能讀寫自己的資料（RLS）。

create table public.books (
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.books enable row level security;

grant select, insert, update, delete on public.books to authenticated;

create policy "own books select" on public.books
  for select to authenticated using (user_id = auth.uid());
create policy "own books insert" on public.books
  for insert to authenticated with check (user_id = auth.uid());
create policy "own books update" on public.books
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own books delete" on public.books
  for delete to authenticated using (user_id = auth.uid());

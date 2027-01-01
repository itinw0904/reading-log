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

-- ---------- 瀏覽模式（公開給一般讀者看）----------
-- 讀者用專屬代號（slug）開啟書單。預設所有書都公開，只有你明確標成「不公開」的書不會從 get_public_library 回傳；
-- 其他書、登入資訊都不會外流。執行這段前，請先執行上面的 books 資料表。

create table public.profiles (
  user_id uuid primary key default auth.uid()
    references auth.users (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,30}$')
);

alter table public.profiles enable row level security;

grant select, insert, update on public.profiles to authenticated;

create policy "own profile select" on public.profiles
  for select to authenticated using (user_id = auth.uid());
create policy "own profile insert" on public.profiles
  for insert to authenticated with check (user_id = auth.uid());
create policy "own profile update" on public.profiles
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.get_public_library(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(b.data order by b.updated_at desc), '[]'::jsonb)
  from public.books b
  join public.profiles p on p.user_id = b.user_id
  where p.slug = p_slug and (b.data ->> 'public') is distinct from 'false';
$$;

revoke all on function public.get_public_library(text) from public;
grant execute on function public.get_public_library(text) to anon, authenticated;

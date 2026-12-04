-- НомСолио — өгөгдлийн сангийн суурь бүтэц (Sprint 0)
-- Supabase → SQL Editor дээр ажиллуулна.
-- Хүсэлт (requests), мэдэгдэл (reports) хүснэгтүүд Sprint 2-т (US-09, US-13) нэмэгдэнэ.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  course_code text not null,
  condition text not null check (condition in ('Шинэвтэр', 'Сайн', 'Дунд', 'Муу')),
  price integer check (price is null or price >= 0), -- null = солилцоо
  description text,
  status text not null default 'active' check (status in ('active', 'sold', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists listings_course_code_idx on public.listings (upper(course_code));

alter table public.profiles enable row level security;
alter table public.listings enable row level security;

-- Профайлыг нэвтэрсэн хэн ч харна, зөвхөн өөрийнхөө профайлыг үүсгэж засна.
create policy "profiles read" on public.profiles for select to authenticated using (true);
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid());

-- Идэвхтэй зарыг бүгд харна; зарагч өөрийн зарыг удирдана.
create policy "listings read active" on public.listings for select using (status = 'active' or seller_id = auth.uid());
create policy "listings insert own" on public.listings for insert to authenticated with check (seller_id = auth.uid());
create policy "listings update own" on public.listings for update to authenticated using (seller_id = auth.uid());
create policy "listings delete own" on public.listings for delete to authenticated using (seller_id = auth.uid());

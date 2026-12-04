-- НомСолио — өгөгдлийн сангийн бүтэц
-- Supabase → SQL Editor дээр бүтнээр нь нэг удаа ажиллуулна.

-- Профайл: нэвтэрсэн хэн ч нэрийг нь харна.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  created_at timestamptz not null default now()
);

-- Холбоо барих мэдээлэл: хувийн мэдээлэл тул тусад нь хадгалж, хүсэлт зөвшөөрөгдсөн үед л харуулна.
create table if not exists public.contacts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  phone text,
  email text
);

-- Бүртгүүлэхэд профайл, холбоо барих мэдээллийг автоматаар үүсгэнэ.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  insert into public.contacts (user_id, phone, email) values (new.id, new.raw_user_meta_data->>'phone', new.email);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  course_code text not null,
  condition text not null check (condition in ('Шинэвтэр', 'Сайн', 'Дунд', 'Муу')),
  price integer check (price is null or price > 0), -- null = солилцоно
  description text,
  photo_url text,
  status text not null default 'active' check (status in ('active', 'sold', 'hidden')),
  created_at timestamptz not null default now()
);
create index if not exists listings_course_code_idx on public.listings (upper(course_code));

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('buy', 'exchange')),
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id),
  check (buyer_id <> seller_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (listing_id, reporter_id)
);

-- US-13: 3 өөр хэрэглэгч мэдэгдсэн зарыг автоматаар нууна.
create or replace function public.hide_reported_listing() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(distinct reporter_id) from public.reports where listing_id = new.listing_id) >= 3 then
    update public.listings set status = 'hidden' where id = new.listing_id;
  end if;
  return new;
end $$;
drop trigger if exists on_report_created on public.reports;
create trigger on_report_created after insert on public.reports for each row execute function public.hide_reported_listing();

alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.listings enable row level security;
alter table public.requests enable row level security;
alter table public.reports enable row level security;

create policy "profiles read" on public.profiles for select using (true);

-- Өөрийнхөө, эсвэл өөрийн хүсэлтийг нь зөвшөөрсөн зарагчийн холбоо барих мэдээллийг л харна.
create policy "contacts read" on public.contacts for select to authenticated using (
  user_id = auth.uid() or exists (
    select 1 from public.requests r
    where r.seller_id = contacts.user_id and r.buyer_id = auth.uid() and r.status = 'accepted'
  )
);

create policy "listings read" on public.listings for select using (status <> 'hidden' or seller_id = auth.uid());
create policy "listings insert own" on public.listings for insert to authenticated with check (
  seller_id = auth.uid()
  and exists (select 1 from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null)
);
create policy "listings update own" on public.listings for update to authenticated using (seller_id = auth.uid());
create policy "listings delete own" on public.listings for delete to authenticated using (seller_id = auth.uid());

create policy "requests read own" on public.requests for select to authenticated using (buyer_id = auth.uid() or seller_id = auth.uid());
create policy "requests insert as buyer" on public.requests for insert to authenticated with check (
  buyer_id = auth.uid()
  and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = requests.seller_id and l.status = 'active')
);
create policy "requests seller responds" on public.requests for update to authenticated using (seller_id = auth.uid());

create policy "reports insert own" on public.reports for insert to authenticated with check (reporter_id = auth.uid());

-- Зургийн сан (US-04)
insert into storage.buckets (id, name, public) values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;
create policy "photos read" on storage.objects for select using (bucket_id = 'listing-photos');
create policy "photos upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);

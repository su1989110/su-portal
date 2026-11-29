-- SU. 本真美學 入口網站：資料庫設定
-- 在 Supabase 專案的 SQL Editor 貼上整份並按 Run（只需做一次）

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null default '',
  phone text,
  clinic text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  role text not null default 'consultant' check (role in ('consultant','admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 判斷目前使用者是不是管理者（security definer 避免 RLS 遞迴）
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

drop policy if exists "read own or admin" on public.profiles;
create policy "read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "admin updates" on public.profiles;
create policy "admin updates" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- 有人註冊時，自動建立一筆「待審核」資料
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, phone, clinic)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'clinic'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ▼ 你自己註冊完帳號後，把下面的 Email 換成你的，再單獨執行這一行，就會成為管理者
-- update public.profiles set role = 'admin', status = 'approved' where email = '你的Email';

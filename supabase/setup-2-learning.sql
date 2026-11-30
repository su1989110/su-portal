-- 第二階段：學習進度與課後測驗成績（在 SQL Editor 貼上整份按 Run，只需做一次）

create table if not exists public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  item text not null,               -- 例如 skin/1/3（皮膚篇 單元1 第3節）
  completed_at timestamptz not null default now(),
  primary key (user_id, item)
);
alter table public.progress enable row level security;
drop policy if exists "progress own read" on public.progress;
create policy "progress own read" on public.progress for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "progress own write" on public.progress;
create policy "progress own write" on public.progress for insert with check (user_id = auth.uid());

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz text not null,               -- 例如 skin/1
  correct int not null,
  total int not null,
  percent int not null,
  seconds int not null default 0,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists quiz_attempts_quiz on public.quiz_attempts(quiz);
alter table public.quiz_attempts enable row level security;
drop policy if exists "attempts own read" on public.quiz_attempts;
create policy "attempts own read" on public.quiz_attempts for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "attempts own write" on public.quiz_attempts;
create policy "attempts own write" on public.quiz_attempts for insert with check (user_id = auth.uid());

-- 全體平均分數（每人取最高分再平均），任何登入者都可查，但看不到別人的個別成績
create or replace function public.quiz_average(q text)
returns numeric language sql stable security definer set search_path = public as $$
  select round(avg(best), 1) from (
    select max(percent) as best from public.quiz_attempts where quiz = q group by user_id
  ) t;
$$;

-- ── 配合院所價格（所有已開通的諮詢師可看成本與售價；只有管理者能上傳更新）──
create or replace function public.is_approved()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and (status = 'approved' or role = 'admin'));
$$;

create table if not exists public.partner_prices (
  id bigint generated always as identity primary key,
  clinic text not null,
  region text,
  category text,
  item text not null,
  spec text,
  unit text,
  cost numeric,
  price numeric,
  note text,
  updated_on date,
  uploaded_at timestamptz not null default now()
);
alter table public.partner_prices enable row level security;
drop policy if exists "prices read approved" on public.partner_prices;
create policy "prices read approved" on public.partner_prices for select using (public.is_approved());

-- 上傳 Excel 時整份替換（同一個交易內完成，不會出現半份資料）
create or replace function public.replace_partner_prices(rows jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  delete from public.partner_prices where true;
  insert into public.partner_prices (clinic, region, category, item, spec, unit, cost, price, note, updated_on)
  select r->>'clinic', r->>'region', r->>'category', r->>'item', r->>'spec', r->>'unit',
         nullif(r->>'cost','')::numeric, nullif(r->>'price','')::numeric, r->>'note', nullif(r->>'updated_on','')::date
  from jsonb_array_elements(rows) r;
  get diagnostics n = row_count;
  return n;
end;
$$;

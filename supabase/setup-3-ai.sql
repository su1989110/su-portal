-- SU. 本真美學｜AI 助教：每人每日使用次數
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default ((now() at time zone 'Asia/Taipei')::date),
  count int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;

drop policy if exists "ai_usage read own or admin" on public.ai_usage;
create policy "ai_usage read own or admin" on public.ai_usage
  for select using (user_id = auth.uid() or public.is_admin());

-- 用一次就 +1；超過上限回傳 false
create or replace function public.ai_use(daily_limit int)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  d date := (now() at time zone 'Asia/Taipei')::date;
  n int;
begin
  if auth.uid() is null then return false; end if;
  if not exists (select 1 from profiles where id = auth.uid() and (status = 'approved' or role = 'admin')) then
    return false;
  end if;
  insert into ai_usage (user_id, day, count) values (auth.uid(), d, 1)
    on conflict (user_id, day) do update set count = ai_usage.count + 1
    where ai_usage.count < daily_limit
  returning count into n;
  return n is not null;
end $$;
revoke all on function public.ai_use(int) from public, anon;
grant execute on function public.ai_use(int) to authenticated;

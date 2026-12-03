-- SU. 本真美學｜線上同意書簽署
create or replace function public.is_approved()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and (status = 'approved' or role = 'admin'));
$$;

-- 同意書範本（管理者維護）
create table if not exists public.consent_templates (
  id bigint generated always as identity primary key,
  title text not null,
  body text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.consent_templates enable row level security;
drop policy if exists "templates read approved" on public.consent_templates;
create policy "templates read approved" on public.consent_templates for select using (public.is_approved());
drop policy if exists "templates admin write" on public.consent_templates;
create policy "templates admin write" on public.consent_templates for all using (public.is_admin()) with check (public.is_admin());

-- 已簽署的同意書（簽完不能修改；內容會保存簽署當下的範本全文）
create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  template_id bigint references public.consent_templates(id) on delete set null,
  template_title text not null,
  template_body text not null,
  client_name text not null,
  client_phone text,
  client_birth date,
  treatment text,
  signature text not null,          -- 手寫簽名圖（PNG）
  consultant_id uuid not null references auth.users(id),
  consultant_name text,
  user_agent text,
  signed_at timestamptz not null default now()
);
create index if not exists consents_consultant on public.consents (consultant_id, signed_at desc);
alter table public.consents enable row level security;
drop policy if exists "consents read own or admin" on public.consents;
create policy "consents read own or admin" on public.consents for select
  using (consultant_id = auth.uid() or public.is_admin());
drop policy if exists "consents insert own" on public.consents;
create policy "consents insert own" on public.consents for insert
  with check (consultant_id = auth.uid() and public.is_approved());
drop policy if exists "consents admin delete" on public.consents;
create policy "consents admin delete" on public.consents for delete using (public.is_admin());
-- 沒有 update 規則：任何人都不能修改已簽署的同意書

-- 範例範本（請依院所正式版本修改後再使用）
insert into public.consent_templates (title, body)
select '醫學美容療程同意書（範例）', $t$本人經醫師及諮詢人員說明，已了解下列事項，並自願接受療程：

一、療程名稱與內容：由醫師依本人狀況評估後決定，療程內容、劑量與次數以醫師紀錄為準。
二、預期效果：療程效果因人而異，院所無法保證特定效果，亦可能需要多次療程。
三、可能的副作用與風險：包括但不限於紅腫、瘀青、疼痛、色素沉澱、過敏反應、感染；注射類療程另有血管栓塞等罕見但嚴重之風險。如有異常，應立即回診或就醫。
四、術前告知：本人已如實告知病史、過敏史、用藥、懷孕或哺乳狀況。若有隱瞞，相關風險由本人自行承擔。
五、術後照護：本人將遵守醫師與衛教單之術後照護指示，並按時回診。
六、照片使用：療程前後照片僅供病歷紀錄；若用於教學或宣傳，須另行取得本人書面同意。
七、個人資料：本人同意院所依個人資料保護法，於醫療目的範圍內蒐集、處理及利用本人資料。

本人已詳細閱讀並充分了解上述內容，所有疑問均已獲得說明。$t$
where not exists (select 1 from public.consent_templates);

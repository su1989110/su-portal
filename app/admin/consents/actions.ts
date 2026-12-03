"use server";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/supabase-server";

export type TplState = { ok?: string; error?: string };

async function admin() {
  const me = await currentUser();
  return me && me.profile?.role === "admin" ? me : null;
}

export async function saveTemplate(_: TplState, form: FormData): Promise<TplState> {
  const me = await admin();
  if (!me) return { error: "只有管理者可以修改。" };
  const id = Number(form.get("id")) || null;
  const title = String(form.get("title") || "").trim().slice(0, 80);
  const body = String(form.get("body") || "").replace(/\r\n/g, "\n").trim().slice(0, 20000);
  if (!title || body.length < 20) return { error: "請填寫標題與內容。" };
  const row = { title, body, updated_at: new Date().toISOString() };
  const { error } = id
    ? await me.supabase.from("consent_templates").update(row).eq("id", id)
    : await me.supabase.from("consent_templates").insert(row);
  if (error) return { error: "儲存失敗。（請確認已執行 setup-4-consent.sql）" };
  revalidatePath("/admin/consents");
  return { ok: id ? "已更新。之後的簽署會使用新內容，已簽署的不受影響。" : "已新增範本。" };
}

export async function toggleTemplate(form: FormData) {
  const me = await admin();
  if (!me) return;
  await me.supabase.from("consent_templates").update({ active: form.get("active") === "1" }).eq("id", Number(form.get("id")));
  revalidatePath("/admin/consents");
}

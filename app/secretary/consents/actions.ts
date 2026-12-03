"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { currentUser } from "@/lib/supabase-server";

export type SignState = { error?: string };

export async function createConsent(_: SignState, form: FormData): Promise<SignState> {
  const me = await currentUser();
  const p = me?.profile;
  if (!me || !p || (p.status !== "approved" && p.role !== "admin")) return { error: "請先登入。" };

  const s = (k: string, max = 100) => String(form.get(k) || "").trim().slice(0, max);
  const templateId = Number(form.get("template_id"));
  const client_name = s("client_name", 40);
  const client_phone = s("client_phone", 20).replace(/[^\d+]/g, "") || null;
  const birth = s("client_birth", 10);
  const treatment = s("treatment", 100) || null;
  const signature = String(form.get("signature") || "");
  if (!client_name) return { error: "請填寫顧客姓名。" };
  if (form.get("agree") !== "on") return { error: "顧客需勾選「已閱讀並同意」。" };
  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(signature) || signature.length < 2000) return { error: "請顧客在簽名框內簽名。" };
  if (signature.length > 600_000) return { error: "簽名圖檔太大，請清除後重簽。" };

  const { data: t } = await me.supabase.from("consent_templates").select("id,title,body,active").eq("id", templateId).maybeSingle();
  if (!t || !t.active) return { error: "找不到這份同意書範本，請重新選擇。" };

  const { data, error } = await me.supabase.from("consents").insert({
    template_id: t.id, template_title: t.title, template_body: t.body,
    client_name, client_phone, client_birth: /^\d{4}-\d{2}-\d{2}$/.test(birth) ? birth : null, treatment,
    signature, consultant_id: me.user.id, consultant_name: p.name,
    user_agent: (await headers()).get("user-agent")?.slice(0, 300) || null,
  }).select("id").single();
  if (error || !data) return { error: "儲存失敗，請再試一次。（若持續失敗，請管理者確認已執行 setup-4-consent.sql）" };
  redirect(`/secretary/consents/${data.id}?done=1`);
}

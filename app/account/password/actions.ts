"use server";
import { currentUser } from "@/lib/supabase-server";

export type PwState = { ok?: string; error?: string };

export async function changePassword(_: PwState, form: FormData): Promise<PwState> {
  const me = await currentUser();
  if (!me) return { error: "請重新登入。" };
  const current = String(form.get("current") || "");
  const next = String(form.get("next") || "");
  if (next.length < 8) return { error: "新密碼至少 8 碼。" };
  if (next !== String(form.get("confirm") || "")) return { error: "兩次輸入的新密碼不一樣。" };
  if (next === current) return { error: "新密碼不能和舊密碼相同。" };
  const email = me.user.email;
  if (!email) return { error: "找不到帳號 Email。" };
  const { error: e1 } = await me.supabase.auth.signInWithPassword({ email, password: current });
  if (e1) return { error: "目前的密碼不正確。" };
  const { error } = await me.supabase.auth.updateUser({ password: next });
  if (error) return { error: "更新失敗，請稍後再試。" };
  return { ok: "密碼已更新，下次請用新密碼登入。" };
}

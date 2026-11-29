"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { supabaseServer, currentUser } from "@/lib/supabase-server";

function safeCallback(raw: FormDataEntryValue | null) {
  const v = typeof raw === "string" ? raw : "/";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export type FormState = { error?: string; ok?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") || "").trim(),
    password: String(form.get("password") || ""),
  });
  if (error) {
    if (error.message.toLowerCase().includes("not confirmed"))
      return { error: "請先到信箱點擊驗證信中的連結，再回來登入。" };
    return { error: "Email 或密碼不正確。" };
  }
  redirect(safeCallback(form.get("callbackUrl")));
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const confirm = String(form.get("confirm") || "");
  if (!name) return { error: "請填寫姓名。" };
  if (password.length < 8) return { error: "密碼至少 8 個字元。" };
  if (password !== confirm) return { error: "兩次輸入的密碼不一致。" };

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback?next=/pending`,
      data: {
        name,
        phone: String(form.get("phone") || "").trim(),
        clinic: String(form.get("clinic") || "").trim(),
      },
    },
  });
  if (error) {
    if (error.message.toLowerCase().includes("registered")) return { error: "這個 Email 已經註冊過，請直接登入。" };
    return { error: "註冊失敗：" + error.message };
  }
  if (data.session) redirect("/pending");
  return { ok: "註冊成功！請到信箱點擊驗證連結，之後等待管理者審核開通。" };
}

export async function logout() {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function setStatus(form: FormData) {
  const me = await currentUser();
  if (!me || me.profile?.role !== "admin") redirect("/");
  const id = String(form.get("id"));
  const status = String(form.get("status"));
  if (!["approved", "rejected", "pending"].includes(status)) return;
  await me.supabase.from("profiles").update({ status }).eq("id", id);
  revalidatePath("/admin");
}

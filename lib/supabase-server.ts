import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function supabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // 在 Server Component 內無法寫 cookie，交給 proxy 處理
          }
        },
      },
    }
  );
}

export type Profile = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  clinic: string | null;
  status: "pending" | "approved" | "rejected";
  role: "consultant" | "admin";
  created_at: string;
};

/** 取得目前登入者與其個人資料（未登入回傳 null） */
export async function currentUser() {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();
  return { user, profile, supabase };
}

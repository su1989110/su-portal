import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase-server";
import { logout } from "../actions";
import AuthLayout from "../AuthLayout";

export default async function PendingPage() {
  const me = await currentUser();
  if (!me) redirect("/login");
  const status = me.profile?.status;
  if (status === "approved" || me.profile?.role === "admin") redirect("/");
  const rejected = status === "rejected";
  return (
    <AuthLayout
      tag="ACCOUNT"
      title={rejected ? "申請未通過" : "帳號審核中"}
      lead={rejected ? "很抱歉，你的註冊申請未通過。如有疑問請聯繫訓練主管。" : "已收到你的註冊申請。訓練主管審核通過後，重新整理此頁即可進入教材。"}
    >
      <form action={logout}><button className="btn ghost">登出</button></form>
    </AuthLayout>
  );
}

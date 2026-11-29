import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase-server";
import { logout } from "../actions";

export default async function PendingPage() {
  const me = await currentUser();
  if (!me) redirect("/login");
  const status = me.profile?.status;
  if (status === "approved" || me.profile?.role === "admin") redirect("/");
  return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <p className="brand">SU<b>.</b> 本真美學</p>
        <p className="tag">帳號審核中</p>
        <div className="divider" />
        {status === "rejected" ? (
          <p>很抱歉，你的註冊申請未通過。如有疑問請聯繫訓練主管。</p>
        ) : (
          <p>已收到你的註冊申請。<br />訓練主管審核通過後，重新整理此頁即可進入教材。</p>
        )}
        <form action={logout}><button className="btn ghost">登出</button></form>
      </div>
    </div>
  );
}

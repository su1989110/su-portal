import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "../../Shell";
import UploadForm from "./UploadForm";
import { currentUser } from "@/lib/supabase-server";

export default async function AdminPricesPage() {
  const me = await currentUser();
  if (!me || me.profile?.role !== "admin") redirect("/");
  const { data } = await me.supabase.from("partner_prices").select("clinic, uploaded_at");
  const rows = (data || []) as { clinic: string; uploaded_at: string }[];
  const clinics = new Set(rows.map((r) => r.clinic)).size;
  const last = rows.reduce((m, r) => (r.uploaded_at > m ? r.uploaded_at : m), "");
  return (
    <Shell isAdmin name={me.profile.name}>
      <div className="k">ADMIN</div>
      <h1 style={{ fontSize: 30, marginTop: 4 }}>價格表更新</h1>
      <p className="note">目前共 {rows.length} 筆、{clinics} 家院所{last && `，最後更新 ${new Date(last).toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}`}。<Link href="/prices" style={{ textDecoration: "underline", textDecorationColor: "var(--gold)" }}>看諮詢師畫面</Link></p>
      <ol className="steps">
        <li><b>下載 Excel</b>：已有資料時，下載的檔案就是目前的完整價格表，直接修改即可。<div style={{ marginTop: 10 }}><a className="btn small ghost" href="/admin/prices/template">下載 Excel</a></div></li>
        <li><b>在 Excel 裡新增、修改或刪除列</b>。院所名稱和療程項目必填，成本價和售價請填數字。</li>
        <li><b>上傳</b>：上傳後會<b>整份取代</b>網站上的價格表。<UploadForm /></li>
      </ol>
    </Shell>
  );
}

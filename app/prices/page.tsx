import Link from "next/link";
import Shell from "../Shell";
import PriceTable from "./PriceTable";
import { requireApproved } from "@/lib/guard";
import type { PriceRow } from "@/lib/prices";

export default async function PricesPage() {
  const { profile, supabase } = await requireApproved();
  const { data } = await supabase.from("partner_prices").select("*").order("clinic").order("category").order("item");
  const rows = (data || []) as PriceRow[];
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <div className="k">02　PARTNER PRICES</div>
      <div className="reader-head" style={{ marginBottom: 6 }}>
        <h1 style={{ fontSize: 30, marginTop: 4 }}>配合院所價格</h1>
        {profile.role === "admin" && <Link className="btn small ghost" href="/admin/prices">更新價格表</Link>}
      </div>
      <p className="note">價格為內部參考資料，請勿外流或截圖對外提供；實際報價以院所當下公告為準。</p>
      {rows.length === 0 ? <div className="soon-box"><p>目前還沒有價格資料。</p><span className="soon">管理者上傳後就會顯示</span></div> : <PriceTable rows={rows} />}
    </Shell>
  );
}

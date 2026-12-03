import Link from "next/link";
import Shell from "../../Shell";
import PageHead from "../../PageHead";
import { requireApproved } from "@/lib/guard";
import { SECRETARY_NAME } from "@/lib/sitemap";
import { fmtDateTime, maskPhone, type Consent } from "@/lib/consent";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { profile, supabase } = await requireApproved();
  const q = ((await searchParams).q || "").trim().slice(0, 40);
  let query = supabase.from("consents").select("id,template_title,client_name,client_phone,treatment,consultant_name,signed_at").order("signed_at", { ascending: false }).limit(200);
  if (q) query = query.or(`client_name.ilike.%${q.replace(/[%,()]/g, "")}%,client_phone.ilike.%${q.replace(/[^\d]/g, "") || "__none__"}%`);
  const { data, error } = await query;
  const rows = (data || []) as Pick<Consent, "id" | "template_title" | "client_name" | "client_phone" | "treatment" | "consultant_name" | "signed_at">[];
  const isAdmin = profile.role === "admin";
  return (
    <Shell isAdmin={isAdmin} name={profile.name}>
      <PageHead k="CONSENT" title="線上同意書" parent={{ href: "/secretary", label: SECRETARY_NAME }}>
        顧客在平板或手機上閱讀並手寫簽名，簽完自動保存，不能修改，可列印或存成 PDF。{isAdmin ? "管理者可看到所有諮詢師經手的同意書。" : "這裡只會顯示你經手的同意書。"}
      </PageHead>
      <div className="reader-head" style={{ margin: "18px 0 4px" }}>
        <form className="search-row" role="search">
          <input name="q" defaultValue={q} placeholder="搜尋顧客姓名或手機" aria-label="搜尋" />
          <button className="btn small ghost">搜尋</button>
        </form>
        <Link className="btn small" href="/secretary/consents/new">＋ 新增簽署</Link>
      </div>
      {error ? <div className="soon-box"><p>同意書功能還沒啟用。</p><span className="soon">請管理者先在 Supabase 執行 setup-4-consent.sql</span></div>
        : rows.length === 0 ? <div className="soon-box"><p>{q ? "找不到符合的同意書。" : "還沒有簽署紀錄。"}</p><span className="soon">按「新增簽署」開始</span></div>
        : (
          <table className="plan-table">
            <thead><tr><th>簽署時間</th><th>顧客</th><th>同意書</th>{isAdmin && <th>諮詢師</th>}<th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDateTime(r.signed_at)}</td>
                  <td>{r.client_name}<br /><small className="note">{maskPhone(r.client_phone)}</small></td>
                  <td>{r.template_title}{r.treatment && <><br /><small className="note">{r.treatment}</small></>}</td>
                  {isAdmin && <td>{r.consultant_name}</td>}
                  <td><Link href={`/secretary/consents/${r.id}`}>查看</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </Shell>
  );
}

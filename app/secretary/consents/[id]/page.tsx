/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "../../../Shell";
import PrintButton from "./PrintButton";
import { requireApproved } from "@/lib/guard";
import { fmtDateTime, type Consent } from "@/lib/consent";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ done?: string }> }) {
  const { profile, supabase } = await requireApproved();
  const { id } = await params;
  const { done } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data } = await supabase.from("consents").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const c = data as Consent;
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <div className="noprint">
        <nav className="crumbs" aria-label="路徑"><Link href="/">首頁</Link> ／ <Link href="/secretary/consents">線上同意書</Link></nav>
        {done && <p className="ok-msg" role="status">✓ 簽署完成，已保存。請將裝置交回諮詢師。</p>}
        <div className="reader-head" style={{ marginBottom: 18 }}>
          <span className="note">簽署紀錄編號 {c.id.slice(0, 8).toUpperCase()}</span>
          <span style={{ display: "flex", gap: 10 }}><PrintButton /><Link className="btn small ghost" href="/secretary/consents/new">再簽一份</Link></span>
        </div>
      </div>
      <article className="consent-doc printable">
        <div className="logo-line">SU. 本真美學</div>
        <h2>{c.template_title}</h2>
        <div className="consent-body">{c.template_body}</div>
        <table className="consent-meta">
          <tbody>
            <tr><th>立同意書人</th><td>{c.client_name}</td><th>出生日期</th><td>{c.client_birth || "—"}</td></tr>
            <tr><th>聯絡電話</th><td>{c.client_phone || "—"}</td><th>預計療程</th><td>{c.treatment || "依醫師評估"}</td></tr>
            <tr><th>簽署時間</th><td>{fmtDateTime(c.signed_at)}</td><th>說明人員</th><td>{c.consultant_name || "—"}</td></tr>
          </tbody>
        </table>
        <div className="sig-box">
          <span>顧客簽名</span>
          <img src={c.signature} alt={`${c.client_name} 的簽名`} />
        </div>
        <p className="note">本文件以電子方式簽署，紀錄編號 {c.id}。簽署後內容不可修改。</p>
      </article>
    </Shell>
  );
}

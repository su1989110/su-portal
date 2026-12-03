import { redirect } from "next/navigation";
import Shell from "../../Shell";
import PageHead from "../../PageHead";
import TemplateForm from "./TemplateForm";
import { toggleTemplate } from "./actions";
import { requireApproved } from "@/lib/guard";
import type { ConsentTemplate } from "@/lib/consent";

export default async function Page() {
  const { profile, supabase } = await requireApproved();
  if (profile.role !== "admin") redirect("/");
  const { data, error } = await supabase.from("consent_templates").select("*").order("active", { ascending: false }).order("title");
  const list = (data || []) as ConsentTemplate[];
  return (
    <Shell isAdmin name={profile.name}>
      <PageHead k="ADMIN" title="同意書範本" parent={{ href: "/secretary/consents", label: "線上同意書" }}>
        正式使用前，請以院所的正式同意書內容取代範例，並請醫師或法務確認。修改範本不會影響已簽署的同意書（每份都保存簽署當下的全文）。
      </PageHead>
      {error && <div className="soon-box"><p>請先在 Supabase 執行 setup-4-consent.sql。</p><span className="soon">尚未啟用</span></div>}
      {list.map((t) => (
        <details key={t.id} className="tpl">
          <summary><b>{t.title}</b> <span className={`tag${t.active ? " ok" : ""}`}>{t.active ? "使用中" : "已停用"}</span></summary>
          <TemplateForm t={t} />
          <form action={toggleTemplate} style={{ marginTop: 10 }}>
            <input type="hidden" name="id" value={t.id} />
            <input type="hidden" name="active" value={t.active ? "0" : "1"} />
            <button className="linkbtn">{t.active ? "停用這份範本" : "重新啟用"}</button>
          </form>
        </details>
      ))}
      <h2 className="sec-h" style={{ marginTop: 34, fontSize: 22 }}>新增範本</h2>
      <TemplateForm />
    </Shell>
  );
}

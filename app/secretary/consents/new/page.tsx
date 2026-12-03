import Shell from "../../../Shell";
import PageHead from "../../../PageHead";
import SignFlow from "./SignFlow";
import { requireApproved } from "@/lib/guard";
import type { ConsentTemplate } from "@/lib/consent";

export default async function Page() {
  const { profile, supabase } = await requireApproved();
  const { data } = await supabase.from("consent_templates").select("*").eq("active", true).order("title");
  const templates = (data || []) as ConsentTemplate[];
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="NEW CONSENT" title="新增同意書簽署" parent={{ href: "/secretary/consents", label: "線上同意書" }} />
      {templates.length === 0
        ? <div className="soon-box"><p>目前沒有可用的同意書範本。</p><span className="soon">請管理者先到「同意書範本」新增</span></div>
        : <SignFlow templates={templates} />}
    </Shell>
  );
}

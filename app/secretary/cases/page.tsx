import Shell from "../../Shell";
import PageHead from "../../PageHead";
import { Building } from "../../Tiles";
import { requireApproved } from "@/lib/guard";
import { SECRETARY_NAME } from "@/lib/sitemap";

const cats = ["皮膚｜雷射與光療", "皮膚｜痘疤與毛孔", "微整｜肉毒", "微整｜玻尿酸", "微整｜膠原增生", "整形外科"];

export default async function Page() {
  const { profile } = await requireApproved();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="CASE PHOTOS" title="相關案例照片下載" parent={{ href: "/secretary", label: SECRETARY_NAME }}>
        依療程分類的案例照片，供諮詢時說明使用。只會放取得顧客書面同意、且經醫師確認的照片。
      </PageHead>
      <div className="tiles">
        {cats.map((c) => <div key={c} className="tile off"><b>{c}</b><small>0 組案例</small><span className="tag">建置中</span></div>)}
      </div>
      <Building>上架前需要確認：照片來源與顧客同意書、是否遮臉、能否下載或只能在站內觀看（避免外流）。</Building>
    </Shell>
  );
}

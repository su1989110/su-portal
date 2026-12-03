import Shell from "../../Shell";
import PageHead from "../../PageHead";
import { Building } from "../../Tiles";
import { requireApproved } from "@/lib/guard";

const planned = [
  ["皮膚", "雷射術前術後照護（皮秒、淨膚、除斑）", "居家保養與防曬須知"],
  ["微整", "肉毒桿菌素注射前後注意事項", "玻尿酸注射前後注意事項與緊急警訊"],
  ["整形外科", "術前準備清單", "術後回診與傷口照護"],
];

export default async function Page() {
  const { profile } = await requireApproved();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="HANDOUTS" title="衛教單下載" parent={{ href: "/training", label: "教育訓練" }}>
        療程前後衛教單，可下載 PDF 列印給顧客。內容須經醫師審閱後才會上架。
      </PageHead>
      <table className="plan-table">
        <thead><tr><th>分類</th><th>預計上架的衛教單</th><th>狀態</th></tr></thead>
        <tbody>
          {planned.flatMap(([cat, ...items]) => items.map((it, i) => (
            <tr key={it}><td>{i === 0 ? cat : ""}</td><td>{it}</td><td><span className="tag">建置中</span></td></tr>
          )))}
        </tbody>
      </table>
      <Building>SUSU 如果已有院所的衛教單，上傳給我就能整理成統一格式上架。</Building>
    </Shell>
  );
}

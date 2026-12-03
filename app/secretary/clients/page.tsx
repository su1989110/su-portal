import Shell from "../../Shell";
import PageHead from "../../PageHead";
import { requireApproved } from "@/lib/guard";
import { SECRETARY_NAME } from "@/lib/sitemap";

const tabs = [
  { t: "基本資料", d: "姓名、生日、聯絡方式、膚質與過敏史、負責諮詢師" },
  { t: "線上同意書", d: "選擇療程同意書範本，顧客在手機或平板上閱讀並手寫簽名，自動存成 PDF 並記錄簽署時間" },
  { t: "照片", d: "術前、術後照片，依日期與療程分組；可並排比較" },
  { t: "醫師診斷紀錄", d: "醫師評估、建議療程與劑量（由醫師或授權人員填寫，諮詢師只能檢視）" },
  { t: "購買紀錄", d: "購買療程、堂數、金額、已使用與剩餘堂數" },
];

export default async function Page() {
  const { profile } = await requireApproved();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="CLIENTS" title="顧客資料" parent={{ href: "/secretary", label: SECRETARY_NAME }}>
        畫面示意：目前尚未開放、也不會儲存任何顧客資料。涉及個資與醫療紀錄，儲存與權限方式確認後才會啟用。
      </PageHead>
      <div className="cl">
        <aside className="cl-list">
          <input placeholder="搜尋顧客姓名或電話" disabled aria-label="搜尋顧客" />
          <button className="btn small" disabled style={{ width: "100%", marginTop: 12 }}>＋ 新增顧客</button>
          <p className="note">尚無顧客</p>
        </aside>
        <div className="cl-main">
          {tabs.map((x, i) => (
            <div key={x.t} className="cl-sec">
              <div className="k">{String(i + 1).padStart(2, "0")}</div>
              <b>{x.t}</b>
              <p>{x.d}</p>
              <span className="tag">待確認後建置</span>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

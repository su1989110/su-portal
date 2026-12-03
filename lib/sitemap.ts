// 網站架構：首頁三大區與底下的頁面（名稱改這裡即可）
export const SECRETARY_NAME = "Sumi大管家";

export type Tile = { href: string; title: string; desc: string; status: "live" | "building" };
export type Zone = { key: string; no: string; en: string; title: string; href: string; lead: string; tiles: Tile[] };

export const zones: Zone[] = [
  {
    key: "secretary", no: "01", en: "CONSULT ASSISTANT", title: SECRETARY_NAME, href: "/secretary",
    lead: "諮詢現場用得到的工具：線上同意書、價格查詢與試算、案例照片。",
    tiles: [
      { href: "/secretary/consents", title: "線上同意書", desc: "顧客在平板或手機上閱讀、手寫簽名，可列印或存 PDF", status: "live" },
      { href: "/prices", title: "價格查詢", desc: "配合院所療程項目、成本價與售價", status: "live" },
      { href: "/secretary/quote", title: "報價試算表", desc: "台灣、上海、韓國療程組合試算", status: "building" },
      { href: "/secretary/cases", title: "案例照片下載", desc: "依療程分類的案例照片", status: "building" },
    ],
  },
  {
    key: "training", no: "02", en: "TRAINING", title: "教育訓練", href: "/training",
    lead: "照皮膚、微整、整形外科的順序學習，每單元有影音、教材與課後測驗。",
    tiles: [
      { href: "/assistant", title: "Sumi助教", desc: "AI 問答與諮詢對答演練，依站內教材回答", status: "live" },
      { href: "/training/knowledge", title: "知識庫", desc: "皮膚篇、微整篇、整形外科篇", status: "live" },
      { href: "/training/handouts", title: "衛教單下載", desc: "療程前後衛教單，可列印給顧客", status: "building" },
    ],
  },
  {
    key: "news", no: "03", en: "LATEST NEWS", title: "最新消息", href: "/news",
    lead: "每週中日韓醫美市場新資訊，也是諮詢師的進修教材。",
    tiles: [],
  },
];
export const zone = (k: string) => zones.find((z) => z.key === k)!;

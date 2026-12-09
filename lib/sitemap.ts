// 網站架構：登入後首頁的所有項目（名稱、說明改這裡即可）
export const SECRETARY_NAME = "Sumi大管家";

export type Tone = "gold" | "ink" | "rose" | "violet" | "mocha";
export type Tile = { href: string; title: string; desc: string; status: "live" | "building"; icon: string; tone: Tone };
export type Zone = { key: string; no: string; en: string; title: string; href: string; lead: string; tiles: Tile[] };

export const zones: Zone[] = [
  {
    key: "secretary", no: "01", en: "CONSULT ASSISTANT", title: SECRETARY_NAME, href: "/secretary",
    lead: "諮詢現場用得到的工具：線上同意書、價格查詢與試算、客人用連結、案例照片。",
    tiles: [
      { href: "/secretary/consents", title: "線上同意書", desc: "顧客閱讀、手寫簽名 · 列印存 PDF", status: "live", icon: "簽", tone: "gold" },
      { href: "/prices", title: "價格查詢", desc: "配合院所療程 · 成本價與售價", status: "live", icon: "價", tone: "mocha" },
      { href: "/secretary/quote", title: "報價試算表", desc: "台灣 · 上海 · 韓國療程試算", status: "live", icon: "算", tone: "ink" },
      { href: "/secretary/soso", title: "SO.SO纖 格數計算", desc: "客人用 · 複製連結傳給客人", status: "live", icon: "纖", tone: "violet" },
      { href: "/secretary/cases", title: "案例照片下載", desc: "依療程分類的案例照片", status: "building", icon: "案", tone: "rose" },
    ],
  },
  {
    key: "training", no: "02", en: "TRAINING", title: "教育訓練", href: "/training",
    lead: "照皮膚、微整、整形外科的順序學習，每單元有影音、教材與課後測驗。",
    tiles: [
      { href: "/assistant", title: "Sumi助教", desc: "AI 問答 · 諮詢對答演練", status: "live", icon: "問", tone: "violet" },
      { href: "/training/knowledge", title: "知識庫", desc: "皮膚 · 微整 · 整形外科", status: "live", icon: "學", tone: "gold" },
      { href: "/training/handouts", title: "衛教單下載", desc: "療程前後衛教單 · 可列印", status: "building", icon: "衛", tone: "rose" },
    ],
  },
  {
    key: "news", no: "03", en: "LATEST NEWS", title: "最新消息", href: "/news",
    lead: "每週中日韓醫美市場新資訊，也是諮詢師的進修教材。",
    tiles: [
      { href: "/news", title: "中日韓醫美週報", desc: "每週更新 · IG 圖卡與訓練版", status: "live", icon: "新", tone: "ink" },
    ],
  },
];

export const adminTiles: Tile[] = [
  { href: "/admin", title: "諮詢師審核", desc: "註冊申請 · 開通與停用", status: "live", icon: "審", tone: "ink" },
  { href: "/admin/scores", title: "成績總表", desc: "測驗成績 · 閱讀進度 · 匯出", status: "live", icon: "績", tone: "mocha" },
  { href: "/admin/prices", title: "價格表更新", desc: "上傳 Excel 更新院所價格", status: "live", icon: "表", tone: "gold" },
  { href: "/admin/consents", title: "同意書範本", desc: "新增、修改同意書條文", status: "live", icon: "範", tone: "violet" },
];

export const adminZone: Zone = {
  key: "manage", no: "", en: "ADMIN", title: "管理者", href: "/manage",
  lead: "諮詢師審核、成績、價格表與同意書範本。", tiles: adminTiles,
};

// 首頁大區塊的圖示
export const zoneIcon: Record<string, string> = { secretary: "家", training: "學", news: "新", manage: "管" };

export const zone = (k: string) => zones.find((z) => z.key === k)!;

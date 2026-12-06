// 入口網站的教材目錄。新增教材：把 HTML 檔放進 content/，再在對應區塊的 items 加一筆。
export type Item = { slug: string; title: string; note?: string };
export type Section = {
  key: string;
  title: string;
  chapter: string; // 封面小標
  subtitle: string;
  img: string;
  pos: string; // 照片對焦位置
  dark?: boolean;
  course?: string; // 對應 lib/courses.ts 的課程
  items: Item[];
};

export const books: Section[] = [
  {
    key: "skin",
    title: "皮膚學理",
    chapter: "SKIN　皮膚篇",
    subtitle: "構造、屏障與保養基礎",
    img: "/img/skin-glow.jpg",
    pos: "50% 25%",
    course: "skin",
    items: [],
  },
  {
    key: "micro",
    title: "微整注射",
    chapter: "INJECTABLES　微整篇",
    subtitle: "表情肌解剖與注射學理",
    img: "/img/contour.jpg",
    pos: "55% 25%",
    course: "micro",
    items: [],
  },
  {
    key: "surgery",
    title: "整形外科",
    chapter: "SURGERY　整形外科篇",
    subtitle: "籌備中",
    img: "/img/marble-bust.jpg",
    pos: "50% 30%",
    dark: true,
    items: [],
  },
];

export type Issue = { slug: string; no: string; title: string; note: string; img: string };
// 週報：新的一期加在最上面
export const issues: Issue[] = [
  { slug: "weekly-02", no: "VOL.02", title: "中日韓醫美市場週報", note: "第二期：誰能決定療程？", img: "/img/weekly-02/skin-glow.jpg" },
  { slug: "weekly-01", no: "VOL.01", title: "中日韓醫美市場週報", note: "第一期圖卡", img: "/img/texture.jpg" },
];

export function findItem(slug: string): { title: string } | null {
  for (const b of books) {
    const item = b.items.find((i) => i.slug === slug);
    if (item) return { title: `${b.title}｜${item.title}` };
  }
  const issue = issues.find((i) => i.slug === slug);
  if (issue) return { title: `${issue.title} ${issue.no}` };
  return null;
}

// 入口網站的教材目錄。新增教材：把 HTML 檔放進 content/，再在這裡加一筆。
export type Item = { slug: string; title: string; note?: string; date?: string };
export type Section = { key: string; title: string; subtitle: string; items: Item[] };

export const sections: Section[] = [
  {
    key: "skin",
    title: "皮膚學理",
    subtitle: "Skin Science",
    items: [{ slug: "skin-01", title: "課程大綱與第一單元：皮膚結構與功能" }],
  },
  {
    key: "micro",
    title: "微整學理",
    subtitle: "Aesthetic Injectables",
    items: [{ slug: "micro-01", title: "課程大綱與第一單元：臉部表情肌解剖與注射學理" }],
  },
  {
    key: "weekly",
    title: "中日韓醫美週報",
    subtitle: "Asia Weekly",
    items: [{ slug: "weekly-01", title: "第 1 期週報圖卡" }],
  },
];

export function findItem(slug: string) {
  for (const s of sections) {
    const item = s.items.find((i) => i.slug === slug);
    if (item) return { section: s, item };
  }
  return null;
}

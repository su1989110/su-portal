import skin from "./content/skin.json";
import micro from "./content/micro.json";

export type SectionData = { title: string; html: string };
type CourseContent = { intro: SectionData | null; units: Record<string, { title: string; sections: SectionData[] }> };

export type UnitMeta = { no: number; title: string; ready: boolean };
export type Course = {
  key: string;
  title: string;
  short: string;
  content: CourseContent;
  plan: string[]; // 課程大綱中所有單元名稱（未上架的會顯示「即將上架」）
};

export const courses: Course[] = [
  {
    key: "skin",
    title: "皮膚學理",
    short: "皮膚篇",
    content: skin as CourseContent,
    plan: ["皮膚結構與功能", "膚質分類與皮膚評估", "痘痘（尋常性痤瘡）", "斑與色素", "敏感肌與屏障受損", "肌膚老化", "保養成分學理", "諮詢話術要點"],
  },
  {
    key: "micro",
    title: "微整注射",
    short: "微整篇",
    content: micro as CourseContent,
    plan: ["臉部表情肌解剖與注射學理", "肉毒桿菌素（上臉）", "肉毒桿菌素（下臉與輪廓）", "玻尿酸填充（中臉）", "玻尿酸填充（鼻、唇、下巴）", "膠原蛋白增生與其他注射", "線雕與拉提", "微整諮詢話術與併發症應對"],
  },
];

export const getCourse = (key: string) => courses.find((c) => c.key === key) || null;

export function units(c: Course): UnitMeta[] {
  return c.plan.map((title, i) => ({ no: i + 1, title, ready: !!c.content.units[String(i + 1)] }));
}

export const sectionKey = (course: string, unit: number, n: number) => `${course}/${unit}/${n}`;
export const quizKey = (course: string, unit: number) => `${course}/${unit}`;

/** 依序排列的所有頁面（課程介紹、各小節、各測驗），用來做上一頁／下一頁 */
export type Stop = { href: string; label: string; kind: "intro" | "section" | "quiz" };
export function stops(c: Course): Stop[] {
  const list: Stop[] = [];
  if (c.content.intro) list.push({ href: `/course/${c.key}/intro`, label: "課程介紹", kind: "intro" });
  for (const u of units(c)) {
    if (!u.ready) continue;
    const secs = c.content.units[String(u.no)].sections;
    secs.forEach((s, i) => list.push({ href: `/course/${c.key}/${u.no}/${i + 1}`, label: s.title, kind: "section" }));
    list.push({ href: `/course/${c.key}/${u.no}/quiz`, label: `單元 ${u.no}｜課後測驗`, kind: "quiz" });
  }
  return list;
}

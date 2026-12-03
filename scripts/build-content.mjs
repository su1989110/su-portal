// 把 content-src/*.md 教材拆成「課程介紹」與各單元小節，輸出到 lib/content/*.json
// 用法：node scripts/build-content.mjs
import { marked } from "marked";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = path.join(root, "content-src");
const out = path.join(root, "lib", "content");
fs.mkdirSync(out, { recursive: true });

// course key -> { unit number -> md file }
const map = { skin: { 1: "skin-01.md" }, micro: { 1: "micro-01.md" } };

function render(md) {
  let html = marked.parse(md);
  html = html.replace(/<p>\{\{fig:(\w+)\|([^}]+)\}\}<\/p>/g, (_, id, cap) =>
    `<figure>${fs.readFileSync(path.join(src, "figs", `${id}.svg`), "utf8")}<figcaption>${cap}</figcaption></figure>`);
  html = html.replace(/<a href="(https?:[^"]+)"/g, '<a target="_blank" rel="noopener" href="$1"');
  return html;
}

function splitBy(lines, prefix) {
  const parts = [];
  let cur = null;
  for (const l of lines) {
    if (l.startsWith(prefix)) { cur = { title: l.slice(prefix.length).trim(), lines: [] }; parts.push(cur); }
    else if (cur) cur.lines.push(l);
    else { if (!parts.pre) parts.pre = []; parts.pre.push(l); }
  }
  return parts;
}

for (const [course, units] of Object.entries(map)) {
  const result = { intro: null, units: {} };
  for (const [unit, file] of Object.entries(units)) {
    const md = fs.readFileSync(path.join(src, file), "utf8")
      .replace(/\(\/learn\/skin-01\)/g, "(/course/skin/intro)");
    const h2 = splitBy(md.split("\n"), "## ");
    const intro = h2.filter((p) => ["使用說明", "課程大綱"].includes(p.title));
    if (unit === "1") {
      result.intro = {
        title: "課程介紹",
        html: render(intro.map((p) => `## ${p.title}\n${p.lines.join("\n")}`).join("\n\n")),
      };
    }
    const body = h2.find((p) => /^第.單元/.test(p.title));
    const refs = h2.find((p) => p.title === "參考來源");
    const h3 = splitBy(body.lines, "### ");
    const sections = [];
    // 導讀 = 單元開頭段落 + 學習目標
    const goals = h3.find((p) => p.title === "學習目標");
    sections.push({
      title: "單元導讀",
      html: render([...(h3.pre || []), "", "### 學習目標", ...(goals ? goals.lines : [])].join("\n")),
    });
    for (const p of h3) {
      if (p.title === "學習目標" || /課後測驗/.test(p.title)) continue;
      sections.push({ title: p.title.replace(/^[一二三四五六七八九十]+、/, ""), html: render(p.lines.join("\n")) });
    }
    if (refs) sections.push({ title: "參考來源", html: render(refs.lines.join("\n")) });
    result.units[unit] = { title: body.title.replace(/^第.單元：/, ""), sections };
  }
  fs.writeFileSync(path.join(out, `${course}.json`), JSON.stringify(result));
  console.log(course, Object.values(result.units).map((u) => `${u.title}: ${u.sections.map((s) => s.title).join(" / ")}`));
}

// ── AI 助教用的知識庫：教材小節 + 週報 ──
const strip = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<figcaption>([\s\S]*?)<\/figcaption>/g, "（圖：$1）")
  .replace(/<\/(p|li|tr|h\d)>/g, "\n").replace(/<\/t[dh]>/g, "｜").replace(/<[^>]+>/g, "")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/\n{2,}/g, "\n").trim();
const names = { skin: "皮膚篇", micro: "微整篇" };
const chunks = [];
for (const course of Object.keys(map)) {
  const data = JSON.parse(fs.readFileSync(path.join(out, `${course}.json`), "utf8"));
  if (data.intro) chunks.push({ id: `${course}/intro`, label: `${names[course]}｜課程介紹`, href: `/course/${course}/intro`, text: strip(data.intro.html) });
  for (const [u, unit] of Object.entries(data.units)) {
    unit.sections.forEach((s, i) => {
      if (s.title === "參考來源") return;
      chunks.push({ id: `${course}/${u}/${i + 1}`, label: `${names[course]}｜單元 ${u}｜${s.title}`, href: `/course/${course}/${u}/${i + 1}`, text: strip(s.html) });
    });
  }
}
// 週報：content-src/weekly-XX.md，每個 ## 一則
for (const f of fs.readdirSync(src).filter((f) => /^weekly-\d+\.md$/.test(f)).sort()) {
  const slug = f.replace(/\.md$/, "");
  const vol = Number(slug.split("-")[1]);
  const parts = splitBy(fs.readFileSync(path.join(src, f), "utf8").split("\n"), "## ");
  parts.forEach((p, i) => chunks.push({ id: `${slug}/${i + 1}`, label: `週報 Vol.${vol}｜${p.title}`, href: `/learn/${slug}`, text: `${p.title}\n${p.lines.join("\n").replace(/^- /gm, "")}`.trim() }));
}
fs.writeFileSync(path.join(out, "knowledge.json"), JSON.stringify(chunks));
console.log("knowledge chunks:", chunks.length, "chars:", chunks.reduce((n, c) => n + c.text.length, 0));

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

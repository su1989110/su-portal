import "server-only";
import data from "./content/knowledge.json";

export type Chunk = { id: string; label: string; href: string; text: string };
const chunks = data as Chunk[];

// 中文用「兩字詞」比對，英數用整個單字（例如 PDRN、HA、2940nm）
function grams(s: string): Map<string, number> {
  const m = new Map<string, number>();
  const add = (g: string) => m.set(g, (m.get(g) || 0) + 1);
  const t = s.toLowerCase();
  for (const w of t.match(/[a-z0-9.]{2,}/g) || []) add(w);
  for (const run of t.match(/[㐀-鿿]+/g) || []) {
    if (run.length === 1) add(run);
    for (let i = 0; i < run.length - 1; i++) add(run.slice(i, i + 2));
  }
  return m;
}
const index = chunks.map((c) => {
  const g = grams(`${c.label} ${c.label} ${c.text}`);
  return { c, g, len: [...g.values()].reduce((a, b) => a + b, 0) };
});
// 出現在越多段落的詞越不重要
const df = new Map<string, number>();
for (const { g } of index) for (const k of g.keys()) df.set(k, (df.get(k) || 0) + 1);

export function search(query: string, k = 5): Chunk[] {
  const q = grams(query);
  const N = index.length;
  const scored = index.map(({ c, g, len }) => {
    let s = 0;
    for (const [w] of q) {
      const tf = g.get(w);
      if (tf) s += (Math.log(1 + N / (df.get(w) || 1))) * (tf / (tf + 1.2 * (0.25 + 0.75 * len / 400)));
    }
    return { c, s };
  });
  return scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k).map((x) => x.c);
}

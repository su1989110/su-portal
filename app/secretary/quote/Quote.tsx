"use client";
import { useMemo, useState } from "react";

type Item = { clinic: string; region: string | null; item: string; spec: string | null; unit: string | null; price: number | null };
type Row = { name: string; price: string; qty: string };

const REGIONS = [
  { key: "tw", label: "台灣", cur: "TWD", rate: 1, match: ["台灣", "台北", "新北", "台中", "台南", "高雄", "桃園", "新竹"] },
  { key: "sh", label: "上海", cur: "CNY", rate: 4.5, match: ["上海", "中國"] },
  { key: "kr", label: "韓國", cur: "KRW", rate: 0.023, match: ["韓國", "首爾"] },
] as const;

const num = (s: string) => { const n = Number(s.replace(/,/g, "")); return Number.isFinite(n) ? n : 0; };
const fmt = (n: number, d = 0) => n.toLocaleString("zh-TW", { maximumFractionDigits: d });

export default function Quote({ items }: { items: Item[] }) {
  const [rk, setRk] = useState<(typeof REGIONS)[number]["key"]>("tw");
  const r = REGIONS.find((x) => x.key === rk)!;
  const [rates, setRates] = useState<Record<string, string>>({ tw: "1", sh: "4.5", kr: "0.023" });
  const [rows, setRows] = useState<Row[]>([{ name: "", price: "", qty: "1" }]);
  const [disc, setDisc] = useState("0");

  const options = useMemo(() => items.filter((i) => r.match.some((m) => (i.region || "").includes(m)) || (rk === "tw" && !i.region)), [items, r, rk]);
  const label = (i: Item) => `${i.item}${i.spec ? `｜${i.spec}` : ""}（${i.clinic}）`;

  const set = (k: number, patch: Partial<Row>) => setRows((rs) => rs.map((x, j) => (j === k ? { ...x, ...patch } : x)));
  function pick(k: number, name: string) {
    const hit = options.find((i) => label(i) === name);
    set(k, hit && hit.price != null ? { name, price: String(hit.price) } : { name });
  }
  const sub = rows.reduce((s, x) => s + num(x.price) * num(x.qty), 0);
  const total = sub * (1 - Math.min(100, Math.max(0, num(disc))) / 100);
  const twd = total * num(rates[rk]);

  return (
    <div className="quote">
      <div className="ai-tabs" role="tablist">
        {REGIONS.map((x) => <button key={x.key} role="tab" aria-selected={rk === x.key} className={rk === x.key ? "on" : ""} onClick={() => { setRk(x.key); setRows([{ name: "", price: "", qty: "1" }]); }}>{x.label}（{x.cur}）</button>)}
      </div>
      <datalist id="q-items">{options.map((i, n) => <option key={n} value={label(i)} />)}</datalist>
      <table className="plan-table q-table">
        <thead><tr><th>療程項目</th><th>單價（{r.cur}）</th><th>數量</th><th>小計</th><th /></tr></thead>
        <tbody>
          {rows.map((x, k) => (
            <tr key={k}>
              <td><input list="q-items" value={x.name} placeholder={options.length ? "輸入或從價格表選" : "輸入療程名稱"} onChange={(e) => pick(k, e.target.value)} aria-label="療程項目" /></td>
              <td><input inputMode="decimal" value={x.price} onChange={(e) => set(k, { price: e.target.value })} aria-label="單價" /></td>
              <td><input inputMode="numeric" value={x.qty} onChange={(e) => set(k, { qty: e.target.value })} aria-label="數量" style={{ width: 60 }} /></td>
              <td>{fmt(num(x.price) * num(x.qty))}</td>
              <td><button className="linkbtn" onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, j) => j !== k) : rs))} aria-label="刪除這列">✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="btn small ghost" onClick={() => setRows((rs) => [...rs, { name: "", price: "", qty: "1" }])}>＋ 新增項目</button>
      <div className="q-sum">
        <label>折扣（%）<input inputMode="decimal" value={disc} onChange={(e) => setDisc(e.target.value)} /></label>
        {rk !== "tw" && <label>匯率（1 {r.cur} = ? 台幣）<input inputMode="decimal" value={rates[rk]} onChange={(e) => setRates({ ...rates, [rk]: e.target.value })} /></label>}
        <div><small>小計</small><b>{fmt(sub)} {r.cur}</b></div>
        <div><small>折扣後總計</small><b>{fmt(total)} {r.cur}</b></div>
        {rk !== "tw" && <div><small>約合台幣</small><b>NT$ {fmt(twd)}</b></div>}
      </div>
      <p className="note">匯率預設值只是參考，請改成當天匯率。上海、韓國的院所價格，要在價格表「地區」欄填「上海」或「韓國」才會出現在選單裡。</p>
    </div>
  );
}

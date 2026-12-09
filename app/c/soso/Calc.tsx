"use client";
import { useEffect, useMemo, useState } from "react";

const PENS = [2.5, 5, 7.5, 10, 12.5, 15];
const KEY = "soso-records-v1";
const NAME_KEY = "soso-name";

type Rec = { id: string; date: string; pen: number; units: string; weight: string; fat: string; visceral: string };

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

export default function Calc() {
  // 1 格數計算
  const [pen, setPen] = useState<number>(5);
  const [mg, setMg] = useState("");
  const [unitsIn, setUnitsIn] = useState("");
  const [mode, setMode] = useState<"mg" | "units">("mg");

  const result = useMemo(() => {
    if (mode === "mg") {
      const v = parseFloat(mg);
      if (!(v > 0)) return null;
      return { units: (v / pen) * 60, mg: v };
    }
    const u = parseFloat(unitsIn);
    if (!(u > 0)) return null;
    return { units: u, mg: (u / 60) * pen };
  }, [mode, mg, unitsIn, pen]);

  // 2 紀錄
  const [name, setName] = useState("");
  const [recs, setRecs] = useState<Rec[]>([]);
  const [f, setF] = useState({ date: today(), pen: "5", weight: "", fat: "", visceral: "", units: "" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      setRecs(JSON.parse(localStorage.getItem(KEY) || "[]"));
      setName(localStorage.getItem(NAME_KEY) || "");
    } catch {}
  }, []);
  const save = (r: Rec[]) => { setRecs(r); localStorage.setItem(KEY, JSON.stringify(r)); };

  // 計算結果自動帶入紀錄
  useEffect(() => {
    setF((x) => ({ ...x, pen: String(pen), units: result ? fmt(result.units) : x.units }));
  }, [pen, result]);

  function add() {
    if (!f.date) return;
    const r: Rec = { id: Date.now().toString(36), date: f.date, pen: parseFloat(f.pen), units: f.units, weight: f.weight, fat: f.fat, visceral: f.visceral };
    save([...recs, r].sort((a, b) => a.date.localeCompare(b.date)));
    setF((x) => ({ ...x, weight: "", fat: "", visceral: "" }));
  }

  const text = useMemo(() => {
    const lines = recs.map((r) =>
      [r.date, `筆 ${r.pen}mg`, r.units && `${r.units} 格`, r.weight && `體重 ${r.weight}kg`, r.fat && `體脂 ${r.fat}%`, r.visceral && `內臟脂肪 ${r.visceral}`].filter(Boolean).join("｜")
    );
    return `SO.SO纖 紀錄｜${name || "（未填姓名）"}\n${lines.join("\n")}`;
  }, [recs, name]);

  async function copy() {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  }

  const over = result && result.units > 60;

  return (
    <>
      <section className="cl-card">
        <div className="cl-step"><span>1</span>格數計算</div>
        <label className="cl-l">你的筆是幾 mg？（筆身標示）</label>
        <div className="cl-pens">
          {PENS.map((p) => (
            <button key={p} type="button" className={p === pen ? "on" : ""} onClick={() => setPen(p)}>{p} mg</button>
          ))}
        </div>
        <div className="cl-two">
          <div>
            <label className="cl-l">這次要打幾 mg</label>
            <input inputMode="decimal" placeholder="例：2.5" value={mg} onChange={(e) => { setMg(e.target.value); setMode("mg"); setUnitsIn(""); }} />
          </div>
          <div>
            <label className="cl-l">或輸入格數</label>
            <input inputMode="decimal" placeholder="例：30" value={unitsIn} onChange={(e) => { setUnitsIn(e.target.value); setMode("units"); setMg(""); }} />
          </div>
        </div>
        <div className={"cl-result" + (over ? " warn" : "")}>
          {result ? (
            <>
              <div className="cl-big">{fmt(result.units)}<small> 格</small></div>
              <div className="cl-sub">{pen} mg 筆　打 {fmt(result.mg)} mg</div>
              {over && <div className="cl-alert">超過 60 格，一次最多只能轉到 60 格，請與醫師確認</div>}
            </>
          ) : (
            <><div className="cl-big">—<small> 格</small></div><div className="cl-sub">選擇筆劑量並輸入要打的 mg</div></>
          )}
        </div>
      </section>

      <section className="cl-card">
        <div className="cl-step"><span>2</span>填寫本次紀錄</div>
        <div className="cl-grid">
          <div className="full"><label className="cl-l">姓名／暱稱</label>
            <input value={name} onChange={(e) => { setName(e.target.value); localStorage.setItem(NAME_KEY, e.target.value); }} /></div>
          <div><label className="cl-l">筆劑量（mg）</label>
            <select value={f.pen} onChange={(e) => setF({ ...f, pen: e.target.value })}>{PENS.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
          <div><label className="cl-l">日期</label><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
          <div><label className="cl-l">體重（kg）</label><input inputMode="decimal" value={f.weight} onChange={(e) => setF({ ...f, weight: e.target.value })} /></div>
          <div><label className="cl-l">體脂（%）</label><input inputMode="decimal" value={f.fat} onChange={(e) => setF({ ...f, fat: e.target.value })} /></div>
          <div><label className="cl-l">內臟脂肪</label><input inputMode="decimal" value={f.visceral} onChange={(e) => setF({ ...f, visceral: e.target.value })} /></div>
          <div><label className="cl-l">格數</label><input inputMode="decimal" value={f.units} onChange={(e) => setF({ ...f, units: e.target.value })} /></div>
        </div>
        <button type="button" className="cl-btn" onClick={add}>＋ 加入紀錄</button>
      </section>

      <section className="cl-card">
        <div className="cl-step"><span>3</span>我的紀錄＆回傳</div>
        {recs.length === 0 ? <p className="cl-empty">還沒有紀錄。</p> : (
          <div className="cl-table">
            <table>
              <thead><tr><th>日期</th><th>筆</th><th>格數</th><th>體重</th><th>體脂</th><th>內臟脂肪</th><th></th></tr></thead>
              <tbody>
                {recs.map((r) => (
                  <tr key={r.id}>
                    <td>{r.date.slice(5).replace("-", "/")}</td><td>{r.pen}mg</td><td>{r.units || "—"}</td>
                    <td>{r.weight || "—"}</td><td>{r.fat ? r.fat + "%" : "—"}</td><td>{r.visceral || "—"}</td>
                    <td><button type="button" className="cl-del" aria-label="刪除" onClick={() => save(recs.filter((x) => x.id !== r.id))}>×</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="cl-actions">
          <a className="cl-btn line" href={`https://line.me/R/share?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">用 LINE 傳給我們</a>
          <button type="button" className="cl-btn ghost" onClick={copy}>{copied ? "已複製 ✓" : "複製紀錄文字"}</button>
        </div>
      </section>

      <section className="cl-notes">
        <div className="cl-k">NOTES</div>
        <ul>
          <li>換算方式：要打的 mg ÷ 筆標示 mg × 60 格。例：5mg 筆打 2.5mg ＝ 30 格。</li>
          <li>一支筆原廠設計為 4 劑（共 240 格），筆內多出的藥液是排氣用的，不列入計算。</li>
          <li>每次注射前仍需依說明書排氣；一次最多只能轉到 60 格。</li>
          <li>分劑量（不足 60 格）屬仿單外用法，劑量與調整請務必依醫師指示，本工具僅協助換算。</li>
          <li>紀錄只存在你這支手機的瀏覽器裡，請記得按「用 LINE 傳給我們」回傳。</li>
        </ul>
      </section>
    </>
  );
}

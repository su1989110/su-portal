"use client";
import { useMemo, useState } from "react";
import type { PriceRow } from "@/lib/prices";

const money = (n: number | null) => (n === null || n === undefined ? "—" : `$${Number(n).toLocaleString("zh-TW")}`);

export default function PriceTable({ rows }: { rows: PriceRow[] }) {
  const [q, setQ] = useState("");
  const [clinic, setClinic] = useState("");
  const [cat, setCat] = useState("");
  const clinics = useMemo(() => [...new Set(rows.map((r) => r.clinic))].sort(), [rows]);
  const cats = useMemo(() => [...new Set(rows.map((r) => r.category).filter(Boolean) as string[])].sort(), [rows]);
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return rows.filter((r) =>
      (!clinic || r.clinic === clinic) && (!cat || r.category === cat) &&
      (!k || [r.clinic, r.region, r.item, r.spec, r.note, r.category].some((v) => v?.toLowerCase().includes(k))));
  }, [rows, q, clinic, cat]);

  return (
    <>
      <div className="filters">
        <input type="search" placeholder="搜尋療程、品牌、院所…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="搜尋" />
        <select value={clinic} onChange={(e) => setClinic(e.target.value)} aria-label="院所"><option value="">全部院所</option>{clinics.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="分類"><option value="">全部分類</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <span className="count">{list.length} 筆</span>
      </div>
      <div className="tbl">
        <table className="prices">
          <thead><tr><th>院所</th><th>分類</th><th>療程項目</th><th>品牌／規格</th><th>單位</th><th className="r">成本價</th><th className="r">售價</th><th>備註</th><th>更新</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={9} className="empty">找不到符合的項目</td></tr>}
            {list.map((r) => (
              <tr key={r.id}>
                <td>{r.clinic}{r.region && <div className="cellnote">{r.region}</div>}</td>
                <td>{r.category || "—"}</td>
                <td>{r.item}</td>
                <td>{r.spec || "—"}</td>
                <td>{r.unit || "—"}</td>
                <td className="r">{money(r.cost)}</td>
                <td className="r"><b>{money(r.price)}</b></td>
                <td className="cellnote" style={{ whiteSpace: "normal" }}>{r.note}</td>
                <td className="cellnote">{r.updated_on || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

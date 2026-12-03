"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createConsent, type SignState } from "../actions";
import type { ConsentTemplate } from "@/lib/consent";

function Submit({ ok }: { ok: boolean }) {
  const { pending } = useFormStatus();
  return <button className="btn" disabled={pending || !ok}>{pending ? "儲存中…" : "確認簽署"}</button>;
}

export default function SignFlow({ templates }: { templates: ConsentTemplate[] }) {
  const [state, action] = useActionState<SignState, FormData>(createConsent, {});
  const [step, setStep] = useState<1 | 2>(1);
  const [tid, setTid] = useState(templates[0].id);
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [sig, setSig] = useState("");
  const t = templates.find((x) => x.id === tid)!;
  const today = new Date().toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" });

  return (
    <form action={action} className="sign">
      <input type="hidden" name="template_id" value={tid} />
      <input type="hidden" name="signature" value={sig} />
      <div style={{ display: step === 1 ? "block" : "none" }}>
        <p className="note">步驟 1／2：諮詢師填寫。只填必要資料，顧客的病歷與照片請記錄在院所系統。</p>
        <label htmlFor="tpl">同意書</label>
        <select id="tpl" className="sel" value={tid} onChange={(e) => setTid(Number(e.target.value))}>
          {templates.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
        </select>
        <label htmlFor="cn">顧客姓名 *</label>
        <input id="cn" name="client_name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        <div className="two-col">
          <div><label htmlFor="cp">手機</label><input id="cp" name="client_phone" inputMode="tel" maxLength={20} /></div>
          <div><label htmlFor="cb">生日</label><input id="cb" name="client_birth" type="date" /></div>
        </div>
        <label htmlFor="tr">預計療程（選填）</label>
        <input id="tr" name="treatment" maxLength={100} placeholder="例如：皮秒雷射（依醫師評估為準）" />
        <button type="button" className="btn" disabled={!name.trim()} onClick={() => { setStep(2); window.scrollTo(0, 0); }}>下一步：交給顧客閱讀簽名</button>
      </div>

      <div style={{ display: step === 2 ? "block" : "none" }}>
        <p className="note">步驟 2／2：請將裝置交給顧客，閱讀後勾選並簽名。</p>
        <article className="consent-doc">
          <h2>{t.title}</h2>
          <div className="consent-body">{t.body}</div>
          <p className="meta">立同意書人：{name}　日期：{today}</p>
        </article>
        <label className="chk"><input type="checkbox" name="agree" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> 我已詳細閱讀並了解以上內容，同意接受說明之事項。</label>
        {step === 2 && <SignaturePad onChange={setSig} />}
        {state.error && <p className="err" role="alert">{state.error}</p>}
        <Submit ok={agree && !!sig} />
        <button type="button" className="linkbtn" style={{ marginTop: 14 }} onClick={() => setStep(1)}>← 回上一步修改資料</button>
      </div>
    </form>
  );
}

function SignaturePad({ onChange }: { onChange: (v: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const strokes = useRef(0);
  useEffect(() => {
    const c = ref.current!;
    let w = 0;
    const fit = () => {
      const r = c.getBoundingClientRect();
      if (Math.round(r.width) === w) return; // 手機捲動造成的高度變化不清除簽名
      w = Math.round(r.width);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = r.width * dpr; c.height = r.height * dpr;
      const g = c.getContext("2d")!;
      g.scale(dpr, dpr); g.lineWidth = 2.4; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#24392f";
      strokes.current = 0; onChange("");
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [onChange]);
  const pos = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e: React.PointerEvent) => {
    e.preventDefault(); ref.current!.setPointerCapture(e.pointerId); drawing.current = true;
    const g = ref.current!.getContext("2d")!; const [x, y] = pos(e); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.1, y + 0.1); g.stroke();
  };
  const move = (e: React.PointerEvent) => { if (!drawing.current) return; const g = ref.current!.getContext("2d")!; const [x, y] = pos(e); g.lineTo(x, y); g.stroke(); };
  const up = () => { if (!drawing.current) return; drawing.current = false; strokes.current++; onChange(ref.current!.toDataURL("image/png")); };
  const clear = () => { const c = ref.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); strokes.current = 0; onChange(""); };
  return (
    <div className="sigpad">
      <div className="sig-head"><span>顧客簽名</span><button type="button" className="linkbtn" onClick={clear}>清除重簽</button></div>
      <canvas ref={ref} aria-label="簽名框，請用手指或滑鼠簽名" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
    </div>
  );
}

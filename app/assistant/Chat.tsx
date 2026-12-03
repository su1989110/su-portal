"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Msg = { role: "user" | "assistant"; content: string; sources?: { label: string; href: string }[]; error?: boolean; feedback?: boolean };
type Scenario = { id: string; label: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function md(text: string) {
  const out: string[] = [];
  let list = false;
  for (const raw of esc(text).split("\n")) {
    const line = raw.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[(\d{1,2})\]/g, '<sup class="cite">$1</sup>');
    const li = line.match(/^\s*(?:[-*•]|\d+[.)、])\s+(.*)/);
    if (li) { if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${li[1]}</li>`); continue; }
    if (list) { out.push("</ul>"); list = false; }
    const h = line.match(/^#{1,4}\s+(.*)/);
    if (h) out.push(`<p><b>${h[1]}</b></p>`);
    else if (line.trim()) out.push(`<p>${line}</p>`);
  }
  if (list) out.push("</ul>");
  return out.join("");
}

const EXAMPLES = ["角質屏障受損的客人，諮詢時要注意什麼？", "玻尿酸誤入血管有什麼徵兆？諮詢時要怎麼提醒？", "這週韓國有什麼新的 skin booster 消息？", "客人要我直接決定療程，我該怎麼回？"];

export default function Chat({ scenarios }: { scenarios: Scenario[] }) {
  const [mode, setMode] = useState<"ask" | "practice">("ask");
  const [scenario, setScenario] = useState(scenarios[0].id);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs]);

  function reset(m = mode) { setMsgs([]); setInput(""); setMode(m); }

  async function call(history: Msg[], opts: { feedback?: boolean } = {}) {
    setBusy(true);
    const shown: Msg[] = [...history, { role: "assistant", content: "", feedback: opts.feedback }];
    setMsgs(shown);
    const update = (patch: Partial<Msg>) => setMsgs((cur) => { const c = [...cur]; c[c.length - 1] = { ...c[c.length - 1], ...patch }; return c; });
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          mode, scenario, feedback: opts.feedback,
          messages: history.filter((m) => !m.error && !m.feedback).map(({ role, content }) => ({ role, content })),
        }),
      });
      if (!res.ok || !res.body) { update({ content: (await res.text()) || "發生錯誤，請稍後再試。", error: true }); return; }
      let sources = [];
      try { sources = JSON.parse(decodeURIComponent(res.headers.get("x-sources") || "%5B%5D")); } catch {}
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        update({ content: text });
      }
      update({ content: text || "（沒有回應，請再試一次）", sources, error: !text });
    } catch {
      update({ content: "連線中斷，請再試一次。", error: true });
    } finally { setBusy(false); }
  }

  function send(text = input) {
    const t = text.trim();
    if (!t || busy) return;
    setInput("");
    call([...msgs, { role: "user", content: t }]);
  }

  const started = msgs.length > 0;
  return (
    <div className="ai">
      <div className="ai-tabs" role="tablist">
        <button role="tab" aria-selected={mode === "ask"} className={mode === "ask" ? "on" : ""} onClick={() => !busy && reset("ask")}>問答模式</button>
        <button role="tab" aria-selected={mode === "practice"} className={mode === "practice" ? "on" : ""} onClick={() => !busy && reset("practice")}>諮詢演練</button>
      </div>

      {mode === "practice" && (
        <div className="ai-setup">
          <label htmlFor="sc">選一位客人</label>
          <select id="sc" value={scenario} disabled={busy || started} onChange={(e) => setScenario(e.target.value)}>
            {scenarios.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          {!started
            ? <button className="btn small" onClick={() => call([])} disabled={busy}>開始演練</button>
            : <button className="btn small ghost" onClick={() => reset()} disabled={busy}>換一位客人</button>}
          <p className="note" style={{ margin: "8px 0 0" }}>AI 扮演客人，你扮演諮詢師。練習幾輪後，按「結束並給我回饋」，講師會評分並給建議。</p>
        </div>
      )}

      <div className="ai-log" aria-live="polite">
        {!started && mode === "ask" && (
          <div className="ai-empty">
            <p>可以問教材裡的觀念、話術，或這週的醫美新聞。試試看：</p>
            <div className="ai-ex">{EXAMPLES.map((e) => <button key={e} onClick={() => send(e)} disabled={busy}>{e}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`ai-msg ${m.role}${m.error ? " err" : ""}${m.feedback ? " fb" : ""}`}>
            <div className="who">{m.role === "user" ? (mode === "practice" ? "你（諮詢師）" : "你") : m.feedback ? "講師回饋" : mode === "practice" ? "客人" : "Sumi助教"}</div>
            {m.content ? <div className="body" dangerouslySetInnerHTML={{ __html: md(m.content) }} /> : <div className="body typing">思考中…</div>}
            {!!m.sources?.length && (
              <ol className="ai-src">{m.sources.map((s, j) => <li key={j}><Link href={s.href}>{s.label}</Link></li>)}</ol>
            )}
          </div>
        ))}
        <div ref={end} />
      </div>

      {(mode === "ask" || started) && (
        <form className="ai-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <textarea value={input} rows={2} maxLength={1000} placeholder={mode === "ask" ? "輸入問題…（Enter 送出，Shift+Enter 換行）" : "以諮詢師身分回覆客人…"}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
          <div className="ai-actions">
            <button className="btn small" disabled={busy || !input.trim()}>送出</button>
            {mode === "practice" && <button type="button" className="btn small ghost" disabled={busy || !msgs.some((m) => m.role === "user")} onClick={() => call(msgs, { feedback: true })}>結束並給我回饋</button>}
            {mode === "ask" && started && <button type="button" className="linkbtn" disabled={busy} onClick={() => reset()}>清除對話</button>}
          </div>
        </form>
      )}
    </div>
  );
}

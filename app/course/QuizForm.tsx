"use client";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { submitQuiz } from "./quiz-actions";

type Q = { id: string; type: "mc" | "tf"; q: string; options: string[] };

function Submit({ ready }: { ready: boolean }) {
  const { pending } = useFormStatus();
  return <button className="btn" disabled={pending || !ready}>{pending ? "交卷中…" : "交卷"}</button>;
}

export default function QuizForm({ quizKey, questions, pass }: { quizKey: string; questions: Q[]; pass: number }) {
  const [started, setStarted] = useState(0);
  const [sec, setSec] = useState(0);
  const [answered, setAnswered] = useState<Record<string, boolean>>({});
  const t = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    const s = Date.now();
    setStarted(s);
    t.current = setInterval(() => setSec(Math.round((Date.now() - s) / 1000)), 1000);
    return () => { if (t.current) clearInterval(t.current); };
  }, []);
  const n = Object.keys(answered).length;
  const mm = String(Math.floor(sec / 60)).padStart(2, "0"), ss = String(sec % 60).padStart(2, "0");
  return (
    <form action={submitQuiz} className="quiz-form">
      <input type="hidden" name="quiz" value={quizKey} />
      <input type="hidden" name="started" value={started} />
      <div className="quiz-bar">
        <span>共 {questions.length} 題　|　{pass} 分及格　|　可重考，記錄最高分</span>
        <span>已作答 {n}／{questions.length}　|　⏱ {mm}:{ss}</span>
      </div>
      {questions.map((q, i) => (
        <fieldset key={q.id} className="qcard">
          <legend><span className="qn">{String(i + 1).padStart(2, "0")}</span><span className="qt">{q.type === "tf" ? "是非題" : "選擇題"}</span></legend>
          <p className="qq">{q.q}</p>
          <div className={`opts${q.type === "tf" ? " tf" : ""}`}>
            {q.options.map((o, j) => (
              <label key={j} className="opt">
                <input type="radio" name={q.id} value={j} required onChange={() => setAnswered((a) => ({ ...a, [q.id]: true }))} />
                <span>{q.type === "mc" ? `${"ABCD"[j]}　` : ""}{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="quiz-submit">
        {n < questions.length && <p className="note">還有 {questions.length - n} 題未作答</p>}
        <Submit ready={started > 0} />
      </div>
    </form>
  );
}

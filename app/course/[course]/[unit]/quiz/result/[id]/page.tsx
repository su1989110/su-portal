import Link from "next/link";
import { notFound } from "next/navigation";
import CourseFrame from "../../../../../CourseFrame";
import { getCourse, quizKey } from "@/lib/courses";
import { quizzes } from "@/lib/quizzes";
import { requireApproved } from "@/lib/guard";
import { fmtTime } from "@/lib/learning";

type Attempt = { id: string; user_id: string; quiz: string; correct: number; total: number; percent: number; seconds: number; answers: Record<string, number>; created_at: string };

export default async function ResultPage({ params }: { params: Promise<{ course: string; unit: string; id: string }> }) {
  const { course: key, unit, id } = await params;
  const course = getCourse(key);
  const u = course?.content.units[unit];
  const quiz = quizzes[quizKey(key, Number(unit))];
  if (!course || !u || !quiz || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const me = await requireApproved();
  const { data } = await me.supabase.from("quiz_attempts").select("*").eq("id", id).single();
  const a = data as Attempt | null;
  if (!a || a.quiz !== quiz.key) notFound();
  const { data: avgRaw } = await me.supabase.rpc("quiz_average", { q: quiz.key });
  const avg = avgRaw === null || avgRaw === undefined ? null : Number(avgRaw);
  const passed = a.percent >= quiz.pass;
  const mine = a.user_id === me.user.id;

  return (
    <CourseFrame course={course} href={`/course/${key}/${unit}/quiz/result/${id}`} crumbs={[`單元 ${unit}｜${u.title}`, "課後測驗", "結果"]} title={`單元 ${unit}｜課後測驗`} navHref={`/course/${key}/${unit}/quiz`}>
      <section className="result">
        <h2 className="rh">結果</h2>
        <p className="rl">{a.total} 題中答對 <b>{a.correct}</b> 題</p>
        <p className="rt">作答時間　{fmtTime(a.seconds)}</p>
        <div className={`rscore${passed ? " pass" : ""}`}>
          你獲得 {a.correct} 分，共 {a.total} 分（{a.percent}%）
          <span className="rbadge">{passed ? "通過" : `未通過（${quiz.pass} 分及格）`}</span>
        </div>
        <div className="rbars">
          <div className="rrow"><span>全體平均</span><div className="track"><i className="avg" style={{ width: `${avg ?? 0}%` }} /></div><b>{avg === null ? "—" : `${avg}%`}</b></div>
          <div className="rrow"><span>{mine ? "你的分數" : "此次分數"}</span><div className="track"><i className="me" style={{ width: `${a.percent}%` }} /></div><b>{a.percent}%</b></div>
          <p className="note" style={{ margin: "8px 0 0" }}>全體平均以每位諮詢師的最高分計算。</p>
        </div>

        <details className="review">
          <summary className="btn ghost small">查看問題</summary>
          <ol className="rv">
            {quiz.questions.map((q) => {
              const pick = a.answers?.[q.id];
              const ok = pick === q.answer;
              return (
                <li key={q.id} className={ok ? "ok" : "ng"}>
                  <div className="rvq"><span className="mark">{ok ? "○ 答對" : "× 答錯"}</span>{q.q}</div>
                  <div className="rva">你的答案：{pick >= 0 ? q.options[pick] : "未作答"}</div>
                  {!ok && <div className="rva">正確答案：{q.options[q.answer]}</div>}
                  <div className="rvw">解析：{q.why}</div>
                </li>
              );
            })}
          </ol>
        </details>
        <div className="ractions">
          {mine && <Link className="btn small" href={`/course/${key}/${unit}/quiz`}>重啟測驗</Link>}
        </div>
      </section>
    </CourseFrame>
  );
}

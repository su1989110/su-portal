import Link from "next/link";
import { notFound } from "next/navigation";
import CourseFrame from "../../../CourseFrame";
import QuizForm from "../../../QuizForm";
import { getCourse, quizKey } from "@/lib/courses";
import { publicQuiz } from "@/lib/quizzes";
import { requireApproved } from "@/lib/guard";
import { loadProgress } from "@/lib/learning";

export default async function QuizPage({ params }: { params: Promise<{ course: string; unit: string }> }) {
  const { course: key, unit } = await params;
  const course = getCourse(key);
  const u = course?.content.units[unit];
  const quiz = publicQuiz(quizKey(key, Number(unit)));
  if (!course || !u || !quiz) notFound();
  const me = await requireApproved();
  const { best } = await loadProgress(me.supabase, me.user.id);
  const b = best[quiz.key];
  const { data: last } = await me.supabase.from("quiz_attempts").select("id").eq("user_id", me.user.id).eq("quiz", quiz.key).order("created_at", { ascending: false }).limit(1);
  return (
    <CourseFrame course={course} href={`/course/${key}/${unit}/quiz`} crumbs={[`單元 ${unit}｜${u.title}`, "課後測驗"]} title={`單元 ${unit}｜課後測驗`}>
      {b && (
        <div className="msg" style={{ marginTop: 0, marginBottom: 24 }}>
          你已作答 {b.attempts} 次，最高 {b.best} 分（{b.passed ? "已通過" : "未通過"}）。
          {last?.[0] && <> <Link href={`/course/${key}/${unit}/quiz/result/${last[0].id}`} style={{ textDecoration: "underline", textDecorationColor: "var(--gold)" }}>看上次結果</Link></>}
          　下面可以再考一次。
        </div>
      )}
      <QuizForm quizKey={quiz.key} questions={quiz.questions} pass={quiz.pass} />
    </CourseFrame>
  );
}

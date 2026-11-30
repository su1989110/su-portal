"use server";

import { redirect } from "next/navigation";
import { requireApproved } from "@/lib/guard";
import { quizzes } from "@/lib/quizzes";

export async function submitQuiz(form: FormData) {
  const me = await requireApproved();
  const key = String(form.get("quiz"));
  const quiz = quizzes[key];
  if (!quiz) redirect("/");
  const started = Number(form.get("started")) || Date.now();
  const seconds = Math.max(0, Math.min(6 * 3600, Math.round((Date.now() - started) / 1000)));
  const answers: Record<string, number> = {};
  let correct = 0;
  for (const q of quiz.questions) {
    const v = form.get(q.id);
    const a = v === null ? -1 : Number(v);
    answers[q.id] = a;
    if (a === q.answer) correct++;
  }
  const total = quiz.questions.length;
  const percent = Math.round((correct / total) * 100);
  const { data, error } = await me.supabase
    .from("quiz_attempts")
    .insert({ user_id: me.user.id, quiz: key, correct, total, percent, seconds, answers })
    .select("id")
    .single();
  if (error || !data) throw new Error("成績儲存失敗，請稍後再試。");
  const [course, unit] = key.split("/");
  redirect(`/course/${course}/${unit}/quiz/result/${data.id}`);
}

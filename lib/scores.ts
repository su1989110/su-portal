import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { quizzes } from "./quizzes";
import type { Profile } from "./supabase-server";

export type Attempt = { user_id: string; quiz: string; correct: number; total: number; percent: number; seconds: number; answers: Record<string, number>; created_at: string };

export async function loadScores(supabase: SupabaseClient) {
  const [{ data: ps }, { data: at }, { data: pr }] = await Promise.all([
    supabase.from("profiles").select("*").eq("status", "approved").order("created_at"),
    supabase.from("quiz_attempts").select("user_id, quiz, correct, total, percent, seconds, answers, created_at").order("created_at"),
    supabase.from("progress").select("user_id, item"),
  ]);
  const people = (ps || []) as Profile[];
  const attempts = (at || []) as Attempt[];
  const quizList = Object.values(quizzes);

  // 每人每份測驗：最高分、次數、最後作答
  const cell: Record<string, { best: number; n: number; last: string; secs: number }> = {};
  for (const a of attempts) {
    const k = `${a.user_id}|${a.quiz}`;
    const c = (cell[k] ||= { best: 0, n: 0, last: a.created_at, secs: a.seconds });
    c.n++;
    if (a.percent >= c.best) { c.best = a.percent; c.secs = a.seconds; }
    if (a.created_at > c.last) c.last = a.created_at;
  }
  const readCount: Record<string, number> = {};
  for (const r of (pr || []) as { user_id: string; item: string }[]) readCount[r.user_id] = (readCount[r.user_id] || 0) + 1;

  // 各題答錯率（以每人「第一次」作答計，最能反映理解程度）
  const first: Record<string, Attempt> = {};
  for (const a of attempts) { const k = `${a.user_id}|${a.quiz}`; if (!first[k]) first[k] = a; }
  const wrong = quizList.map((q) => {
    const firsts = Object.values(first).filter((a) => a.quiz === q.key);
    return {
      quiz: q,
      n: firsts.length,
      items: q.questions
        .map((qq) => {
          const w = firsts.filter((a) => a.answers?.[qq.id] !== qq.answer).length;
          return { q: qq, wrong: w, rate: firsts.length ? Math.round((w / firsts.length) * 100) : 0 };
        })
        .sort((x, y) => y.rate - x.rate),
    };
  });
  return { people, quizList, cell, readCount, wrong };
}

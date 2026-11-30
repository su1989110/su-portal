import type { SupabaseClient } from "@supabase/supabase-js";
import { quizzes } from "./quizzes";

export type Best = { best: number; attempts: number; passed: boolean; last: string };

export async function loadProgress(supabase: SupabaseClient, userId: string) {
  const [{ data: prog }, { data: att }] = await Promise.all([
    supabase.from("progress").select("item").eq("user_id", userId),
    supabase.from("quiz_attempts").select("quiz, percent, created_at").eq("user_id", userId),
  ]);
  const done = new Set((prog || []).map((r: { item: string }) => r.item));
  const best: Record<string, Best> = {};
  for (const a of (att || []) as { quiz: string; percent: number; created_at: string }[]) {
    const b = (best[a.quiz] ||= { best: 0, attempts: 0, passed: false, last: a.created_at });
    b.attempts++;
    b.best = Math.max(b.best, a.percent);
    if (a.created_at > b.last) b.last = a.created_at;
    b.passed = b.best >= (quizzes[a.quiz]?.pass ?? 80);
  }
  return { done, best };
}

export function fmtTime(sec: number) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

import { NextResponse } from "next/server";
import { currentUser } from "@/lib/supabase-server";
import { loadScores } from "@/lib/scores";

// 匯出成績 CSV（含 BOM，Excel 直接開啟中文不會亂碼）
export async function GET() {
  const me = await currentUser();
  if (!me || me.profile?.role !== "admin") return new NextResponse("Forbidden", { status: 403 });
  const { people, quizList, cell, readCount } = await loadScores(me.supabase);
  const esc = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s; // 防止 Excel 公式注入
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = ["姓名", "Email", "手機", "單位", "已讀小節", ...quizList.flatMap((q) => [`${q.title} 最高分`, `${q.title} 次數`, `${q.title} 通過`])];
  const rows = people.map((p) => [
    p.name, p.email, p.phone, p.clinic, readCount[p.id] || 0,
    ...quizList.flatMap((q) => {
      const c = cell[`${p.id}|${q.key}`];
      return c ? [c.best, c.n, c.best >= q.pass ? "是" : "否"] : ["", 0, "否"];
    }),
  ]);
  const csv = "﻿" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
  const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" });
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="scores-${date}.csv"`,
      "cache-control": "no-store",
    },
  });
}

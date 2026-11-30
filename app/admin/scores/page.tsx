import { redirect } from "next/navigation";
import Shell from "../../Shell";
import { currentUser } from "@/lib/supabase-server";
import { loadScores } from "@/lib/scores";
import { fmtTime } from "@/lib/learning";

export default async function ScoresPage() {
  const me = await currentUser();
  if (!me || me.profile?.role !== "admin") redirect("/");
  const { people, quizList, cell, readCount, wrong } = await loadScores(me.supabase);
  const day = (s: string) => new Date(s).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric" });
  return (
    <Shell isAdmin name={me.profile.name}>
      <div className="k">ADMIN</div>
      <div className="reader-head" style={{ marginBottom: 6 }}>
        <h1 style={{ fontSize: 30, marginTop: 4 }}>成績總表</h1>
        <a className="btn small ghost" href="/admin/scores/export">匯出 Excel（CSV）</a>
      </div>
      <p className="note">每格顯示最高分、作答次數；{quizList[0]?.pass ?? 80} 分及格。只列出已開通的諮詢師。</p>

      <div className="tbl">
        <table>
          <thead><tr><th>姓名</th><th>單位</th><th>已讀小節</th>{quizList.map((q) => <th key={q.key}>{q.title.replace("｜課後測驗", "")}</th>)}</tr></thead>
          <tbody>
            {people.length === 0 && <tr><td colSpan={3 + quizList.length} className="empty">目前沒有已開通的諮詢師</td></tr>}
            {people.map((p) => (
              <tr key={p.id}>
                <td>{p.name}{p.role === "admin" && "（管理者）"}</td>
                <td>{p.clinic || "—"}</td>
                <td>{readCount[p.id] || 0}</td>
                {quizList.map((q) => {
                  const c = cell[`${p.id}|${q.key}`];
                  return (
                    <td key={q.key}>
                      {c ? (
                        <>
                          <span className={`pill ${c.best >= q.pass ? "approved" : "pending"}`}>{c.best} 分</span>
                          <div className="cellnote">{c.n} 次｜{fmtTime(c.secs)}｜{day(c.last)}</div>
                        </>
                      ) : <span className="empty">未作答</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="sec">哪些題目最多人答錯</h3>
      <p className="note" style={{ marginTop: 0 }}>以每位諮詢師「第一次」作答計算，最能看出哪個觀念需要加強。</p>
      {wrong.map((w) => (
        <div key={w.quiz.key} style={{ marginTop: 18 }}>
          <div className="k" style={{ marginBottom: 6 }}>{w.quiz.title}　|　{w.n} 人作答</div>
          {w.n === 0 ? <p className="empty">尚無作答資料</p> : (
            <div className="tbl"><table>
              <thead><tr><th style={{ width: "60%" }}>題目</th><th>答錯人數</th><th>答錯率</th></tr></thead>
              <tbody>
                {w.items.map((it) => (
                  <tr key={it.q.id}>
                    <td>{it.q.q}</td>
                    <td>{it.wrong}</td>
                    <td><div className="minibar"><i style={{ width: `${it.rate}%` }} /></div>{it.rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </div>
      ))}
    </Shell>
  );
}

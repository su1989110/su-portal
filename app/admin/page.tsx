import { redirect } from "next/navigation";
import Shell from "../Shell";
import { currentUser, type Profile } from "@/lib/supabase-server";
import { setStatus } from "../actions";

const LABEL = { pending: "待審核", approved: "已開通", rejected: "未通過" } as const;

export default async function AdminPage() {
  const me = await currentUser();
  if (!me || me.profile?.role !== "admin") redirect("/");
  const { data } = await me.supabase.from("profiles").select("*").order("created_at", { ascending: false });
  const rows = (data || []) as Profile[];
  const groups = [
    { title: "待審核", list: rows.filter((r) => r.status === "pending") },
    { title: "已開通", list: rows.filter((r) => r.status === "approved") },
    { title: "未通過", list: rows.filter((r) => r.status === "rejected") },
  ];
  return (
    <Shell isAdmin name={me.profile.name}>
      <div className="k">ADMIN</div>
      <h1 style={{ fontSize: 30, marginTop: 4 }}>諮詢師審核</h1>
      <p className="note">新註冊的諮詢師會出現在「待審核」，按「開通」後對方即可登入觀看教材。</p>
      {groups.map((g) => (
        <div key={g.title}>
          <h3 className="sec">{g.title}（{g.list.length}）</h3>
          {g.list.length === 0 ? <p className="empty">目前沒有</p> : (
            <div className="tbl"><table>
              <thead><tr><th>姓名</th><th>Email</th><th>手機</th><th>單位</th><th>註冊日期</th><th>狀態</th><th></th></tr></thead>
              <tbody>
                {g.list.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}{r.role === "admin" && "（管理者）"}</td>
                    <td>{r.email}</td>
                    <td>{r.phone || "—"}</td>
                    <td>{r.clinic || "—"}</td>
                    <td>{new Date(r.created_at).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" })}</td>
                    <td><span className={`pill ${r.status}`}>{LABEL[r.status]}</span></td>
                    <td>
                      {r.role !== "admin" && (
                        <div className="actions">
                          {r.status !== "approved" && (
                            <form action={setStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="approved" /><button className="btn small">開通</button></form>
                          )}
                          {r.status !== "rejected" && (
                            <form action={setStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="rejected" /><button className="btn small ghost">{r.status === "approved" ? "停權" : "不通過"}</button></form>
                          )}
                        </div>
                      )}
                    </td>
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

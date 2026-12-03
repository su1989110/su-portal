import Link from "next/link";
import Shell from "./Shell";
import Tiles from "./Tiles";
import { requireApproved } from "@/lib/guard";
import { zones, adminTiles } from "@/lib/sitemap";
import { courses, units, sectionKey, quizKey } from "@/lib/courses";
import { loadProgress } from "@/lib/learning";

export default async function Home() {
  const { profile, supabase, user } = await requireApproved();
  const isAdmin = profile.role === "admin";

  // 提示橫幅：管理者看待審核人數；諮詢師看下一個該學的單元
  let banner: { icon: string; title: string; sub: string; href: string; cta: string } | null = null;
  if (isAdmin) {
    const { count } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending");
    if (count) banner = { icon: "審", title: `有 ${count} 位諮詢師等你審核`, sub: "諮詢師審核 · 點進去直接開通", href: "/admin", cta: "去審核 →" };
  }
  if (!banner) {
    const { done, best } = await loadProgress(supabase, user.id);
    outer: for (const c of courses) {
      for (const u of units(c).filter((x) => x.ready)) {
        const secs = c.content.units[String(u.no)].sections;
        const firstUnread = secs.findIndex((_, n) => !done.has(sectionKey(c.key, u.no, n + 1)));
        if (firstUnread >= 0) { banner = { icon: "學", title: `繼續學習：${c.short} 單元 ${u.no}｜${u.title}`, sub: `已讀 ${secs.length - secs.filter((_, n) => !done.has(sectionKey(c.key, u.no, n + 1))).length}／${secs.length} 節 · 讀完記得做課後測驗`, href: `/course/${c.key}/${u.no}/${firstUnread + 1}`, cta: "繼續 →" }; break outer; }
        if (!best[quizKey(c.key, u.no)]?.passed) { banner = { icon: "測", title: `${c.short} 單元 ${u.no} 還沒通過課後測驗`, sub: "80 分及格 · 可以重複作答", href: `/course/${c.key}/${u.no}/quiz`, cta: "去測驗 →" }; break outer; }
      }
    }
  }

  return (
    <Shell isAdmin={isAdmin} name={profile.name}>
      <div className="spec"><span><b>SU.</b> / consultant portal</span><span>{new Date().toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" })}　·　{isAdmin ? "admin" : "consultant"}</span></div>
      <h1 className="hello">您好，{profile.name}</h1>
      <p className="note" style={{ marginTop: 4 }}>請選擇要進入的項目</p>

      {banner && (
        <Link href={banner.href} className="notice">
          <span className="ico gold" aria-hidden="true">{banner.icon}</span>
          <span className="txt"><b>{banner.title}</b><small>{banner.sub}</small></span>
          <span className="btn small">{banner.cta}</span>
        </Link>
      )}

      {zones.map((z) => (
        <section key={z.key} className="zone">
          <div className="zone-h"><span className="k">{z.no}　{z.en}</span><h2>{z.title}</h2></div>
          <Tiles tiles={z.tiles} />
        </section>
      ))}
      {isAdmin && (
        <section className="zone">
          <div className="zone-h"><span className="k">ADMIN</span><h2>管理者</h2></div>
          <Tiles tiles={adminTiles} />
        </section>
      )}
      <p className="note" style={{ marginTop: 34 }}>諮詢三原則：只說明學理，不保證效果；不診斷、不開處方，劑量與療程由醫師決定；出現疾病警訊，一律轉介醫師。</p>
    </Shell>
  );
}

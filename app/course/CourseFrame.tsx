import Link from "next/link";
import Shell from "../Shell";
import { requireApproved } from "@/lib/guard";
import { type Course, units, stops, sectionKey, quizKey } from "@/lib/courses";
import { loadProgress } from "@/lib/learning";

type Props = {
  course: Course;
  href: string; // 目前頁面
  crumbs: string[];
  title: string;
  children: React.ReactNode;
  markItem?: string; // 進入此頁就記為完成
  navHref?: string; // 上一頁／下一頁以哪一頁為準（預設 href）
};

export default async function CourseFrame({ course, href, crumbs, title, children, markItem, navHref }: Props) {
  const me = await requireApproved();
  if (markItem) {
    await me.supabase.from("progress").upsert({ user_id: me.user.id, item: markItem }, { onConflict: "user_id,item", ignoreDuplicates: true });
  }
  const { done, best } = await loadProgress(me.supabase, me.user.id);
  const list = stops(course);
  const i = list.findIndex((s) => s.href === (navHref || href));
  const prev = i > 0 ? list[i - 1] : null;
  const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
  const currentUnit = href.split("/")[3];

  const sidebar = (
    <nav className="cs-nav" aria-label="課程目錄">
      <Link href={`/course/${course.key}/intro`} className={`cs-intro${href.endsWith("/intro") ? " on" : ""}`}>
        <span className={`dot${done.has(`${course.key}/intro`) ? " ok" : ""}`} aria-hidden />課程介紹
      </Link>
      {units(course).map((u) => {
        if (!u.ready)
          return (
            <div className="cs-unit off" key={u.no}>
              <span className="dot" aria-hidden />
              <div><div className="ut">單元 {u.no}｜{u.title}</div><div className="um">即將上架</div></div>
            </div>
          );
        const secs = course.content.units[String(u.no)].sections;
        const qk = quizKey(course.key, u.no);
        const allRead = secs.every((_, n) => done.has(sectionKey(course.key, u.no, n + 1)));
        const complete = allRead && best[qk]?.passed;
        return (
          <details className="cs-unit" key={u.no} open={currentUnit === String(u.no) || (href.endsWith("/intro") && u.no === 1)}>
            <summary>
              <span className={`dot${complete ? " ok" : ""}`} aria-label={complete ? "已完成" : "未完成"} />
              <div>
                <div className="ut">單元 {u.no}｜{u.title}</div>
                <div className="um">{secs.length} 小節　|　1 測驗{best[qk] ? `　|　最高 ${best[qk].best} 分` : ""}</div>
              </div>
            </summary>
            <ol>
              {secs.map((s, n) => {
                const h = `/course/${course.key}/${u.no}/${n + 1}`;
                const ok = done.has(sectionKey(course.key, u.no, n + 1));
                return (
                  <li key={h}>
                    <Link href={h} className={h === href ? "on" : ""}>
                      <span className={`dot sm${ok ? " ok" : ""}`} aria-label={ok ? "已讀" : "未讀"} />{s.title}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href={`/course/${course.key}/${u.no}/quiz`} className={`quiz${href.startsWith(`/course/${course.key}/${u.no}/quiz`) ? " on" : ""}`}>
                  <span className={`qi${best[qk]?.passed ? " ok" : ""}`} aria-hidden>✎</span>單元 {u.no}｜課後測驗
                </Link>
              </li>
            </ol>
          </details>
        );
      })}
    </nav>
  );

  return (
    <Shell isAdmin={me.profile.role === "admin"} name={me.profile.name} bare>
      <div className="cs">
        <aside className="cs-side">
          <div className="cs-head"><div className="k">COURSE</div><div className="ct">{course.short}｜{course.title}</div></div>
          <details className="cs-mobile"><summary>課程目錄</summary>{sidebar}</details>
          <div className="cs-desk">{sidebar}</div>
        </aside>
        <main className="cs-main">
          <div className="cs-top">
            {prev ? <Link href={prev.href}>‹　上一頁</Link> : <span />}
            {next ? <Link href={next.href}>下一頁　›</Link> : <span />}
          </div>
          <article className="cs-body">
            <h1 className="cs-title">{title}</h1>
            <div className="crumb">{[course.short, ...crumbs].join("　›　")}</div>
            {children}
          </article>
          <div className="cs-bottom">
            {prev ? <Link className="btn ghost small" href={prev.href}>‹ {prev.label}</Link> : <span />}
            <Link href="/training/knowledge" className="back">返回知識庫</Link>
            {next ? <Link className="btn small" href={next.href}>{next.label} ›</Link> : <span />}
          </div>
        </main>
      </div>
    </Shell>
  );
}

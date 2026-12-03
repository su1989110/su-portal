/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Shell from "./Shell";
import { requireApproved } from "@/lib/guard";
import { books, issues } from "@/lib/catalog";
import { getCourse, units, sectionKey, quizKey } from "@/lib/courses";
import { loadProgress } from "@/lib/learning";

export default async function Home() {
  const { profile, supabase, user } = await requireApproved();
  const { done, best } = await loadProgress(supabase, user.id);
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name} bare>
      <header className="band hero">
        <div>
          <div className="k">CONSULTANT ACADEMY</div>
          <h1 style={{ marginTop: 8 }}>歡迎回來，{profile.name}</h1>
          <div className="hr" />
          <p>這裡分成三個區域：教育訓練、配合院所價格、中日韓醫美最新資訊。教材請照皮膚、微整、整形外科的順序讀，每讀完一單元就做課後測驗。</p>
          <nav className="zones">
            <a href="#training"><span>01</span>教育訓練</a>
            <a href="#prices"><span>02</span>配合院所價格</a>
            <a href="#news"><span>03</span>中日韓醫美最新資訊</a>
            <a href="/assistant"><span>AI</span>AI 助教：問教材、練諮詢對答</a>
          </nav>
        </div>
        <div className="ph"><img src="/img/profile.jpg" alt="素顏側臉形象照" /></div>
      </header>

      <section className="band" id="training"><div className="wrap">
        <div className="k">01　TRAINING</div>
        <h2 className="sec-h">教育訓練</h2>
        <div className="shelf">
          {books.map((b) => {
            const course = b.course ? getCourse(b.course) : null;
            const ready = course ? units(course).filter((u) => u.ready) : [];
            const cover = (
              <>
                <img src={b.img} alt="" style={{ objectPosition: b.pos }} />
                <div className="veil" />
                <div className="in">
                  <div className="bk">{b.chapter}</div>
                  <div className="bt">{b.title}</div>
                  <div className="st">{b.subtitle}</div>
                </div>
              </>
            );
            return (
              <div key={b.key}>
                {course
                  ? <Link className={`book${b.dark ? " dk" : ""}`} href={`/course/${course.key}/intro`}>{cover}</Link>
                  : <div className={`book${b.dark ? " dk" : ""}`}>{cover}</div>}
                <div className="units">
                  <ul aria-label={`${b.title}單元`}>
                    {!course || ready.length === 0
                      ? <li><span>尚無單元</span><span className="soon">皮膚、微整完成後開始</span></li>
                      : ready.map((u) => {
                          const secs = course.content.units[String(u.no)].sections;
                          const read = secs.filter((_, n) => done.has(sectionKey(course.key, u.no, n + 1))).length;
                          const q = best[quizKey(course.key, u.no)];
                          const status = q?.passed && read === secs.length ? "已完成 ✓" : q ? `測驗 ${q.best} 分` : `已讀 ${read}／${secs.length}`;
                          return (
                            <li key={u.no}>
                              <Link href={`/course/${course.key}/${u.no}/1`}>單元 {u.no}｜{u.title}</Link>
                              <span className={`soon${q?.passed ? " ok" : ""}`}>{status}</span>
                            </li>
                          );
                        })}
                    {course && <li><span className="soon">共 {course.plan.length} 單元，陸續上架</span><span /></li>}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div></section>

      <section className="band" id="prices" style={{ background: "var(--alt)" }}><div className="wrap">
        <div className="k">02　PARTNER PRICES</div>
        <h2 className="sec-h">配合院所價格</h2>
        <Link href="/prices" className="soon-box price-link">
          <p>各配合院所的療程項目、成本價與售價，可依院所、分類搜尋。</p>
          <span className="btn small">查看價格表 ›</span>
        </Link>
      </div></section>

      <section className="band" id="news"><div className="wrap two">
        <div>
          <div className="k">03　ASIA WEEKLY</div>
          <h2 className="sec-h">中日韓醫美最新資訊</h2>
          <div style={{ marginTop: 16 }}>
            {issues.map((x) => (
              <Link className="issue" key={x.slug} href={`/learn/${x.slug}`}>
                <div className="th"><img src={x.img} alt="" /></div>
                <div><div className="k">{x.no}</div><b>{x.title}</b><small>{x.note}</small></div>
              </Link>
            ))}
          </div>
          <p className="note">每週更新，新的一期會加在最上面。</p>
        </div>
        <div>
          <h2 className="sec-h" style={{ marginTop: 26 }}>諮詢三原則</h2>
          <ul className="rules">
            <li>只說明學理，不保證效果</li>
            <li>不診斷、不開處方，劑量與療程由醫師決定</li>
            <li>出現疾病警訊，一律轉介醫師</li>
          </ul>
        </div>
      </div></section>
    </Shell>
  );
}

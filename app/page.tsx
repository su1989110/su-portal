/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Shell from "./Shell";
import { requireApproved } from "@/lib/guard";
import { books, issues } from "@/lib/catalog";

export default async function Home() {
  const { profile } = await requireApproved();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name} bare>
      <header className="band hero">
        <div>
          <div className="k">CONSULTANT ACADEMY</div>
          <h1 style={{ marginTop: 8 }}>歡迎回來，{profile.name}</h1>
          <div className="hr" />
          <p>所有訓練教材與每週中日韓醫美週報都在這裡。照皮膚、微整、整形外科的順序讀，每週一看最新一期週報。</p>
        </div>
        <div className="ph"><img src="/img/profile.jpg" alt="素顏側臉形象照" /></div>
      </header>

      <section className="band"><div className="wrap">
        <h2 className="sec-h">訓練教材</h2>
        <div className="shelf">
          {books.map((b) => {
            const first = b.items[0];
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
                {first
                  ? <Link className={`book${b.dark ? " dk" : ""}`} href={`/learn/${first.slug}`}>{cover}</Link>
                  : <div className={`book${b.dark ? " dk" : ""}`}>{cover}</div>}
                <div className="units">
                  <ul aria-label={`${b.title}單元`}>
                    {b.items.length === 0
                      ? <li><span>尚無單元</span><span className="soon">皮膚、微整完成後開始</span></li>
                      : b.items.map((u, i) => (
                          <li key={u.slug}><Link href={`/learn/${u.slug}`}>單元 {i + 1}｜{u.title}</Link></li>
                        ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div></section>

      <section className="band" style={{ background: "var(--alt)" }}><div className="wrap two">
        <div>
          <h2 className="sec-h">中日韓醫美週報</h2>
          <div style={{ marginTop: 16 }}>
            {issues.map((x) => (
              <Link className="issue" key={x.slug} href={`/learn/${x.slug}`}>
                <div className="th"><img src={x.img} alt="" /></div>
                <div><div className="k">{x.no}</div><b>{x.title}</b><small>{x.note}</small></div>
              </Link>
            ))}
          </div>
          <p className="note">新的一期出刊後會加在最上面。</p>
        </div>
        <div>
          <h2 className="sec-h">諮詢三原則</h2>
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

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Shell from "./Shell";
import Tiles from "./Tiles";
import Issues from "./Issues";
import { requireApproved } from "@/lib/guard";
import { zones } from "@/lib/sitemap";

export default async function Home() {
  const { profile } = await requireApproved();
  const [sec, train, news] = zones;
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name} bare>
      <header className="band hero">
        <div>
          <div className="k">SU. CONSULTANT PORTAL</div>
          <h1 style={{ marginTop: 8 }}>歡迎回來，{profile.name}</h1>
          <div className="hr" />
          <p>諮詢工具、教育訓練、最新消息，都從這裡進入。</p>
          <nav className="zones">
            {zones.map((z) => <a key={z.key} href={`#${z.key}`}><span>{z.no}</span>{z.title}</a>)}
          </nav>
        </div>
        <div className="ph"><img src="/img/profile.jpg" alt="素顏側臉形象照" /></div>
      </header>

      {[sec, train].map((z, i) => (
        <section key={z.key} className="band" id={z.key} style={i === 0 ? { background: "var(--alt)" } : undefined}><div className="wrap">
          <div className="k">{z.no}　{z.en}</div>
          <h2 className="sec-h"><Link href={z.href} className="plain">{z.title}</Link></h2>
          <p className="note" style={{ marginTop: 6 }}>{z.lead}</p>
          <Tiles tiles={z.tiles} />
        </div></section>
      ))}

      <section className="band" id={news.key} style={{ background: "var(--alt)" }}><div className="wrap two">
        <div>
          <div className="k">{news.no}　{news.en}</div>
          <h2 className="sec-h">{news.title}</h2>
          <Issues limit={3} />
          <Link href="/news" className="btn small ghost" style={{ marginTop: 14 }}>看全部消息 ›</Link>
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

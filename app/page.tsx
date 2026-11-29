import Link from "next/link";
import Shell from "./Shell";
import { requireApproved } from "@/lib/guard";
import { sections } from "@/lib/catalog";

export default async function Home() {
  const { profile } = await requireApproved();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <section className="hero">
        <h1>歡迎回來，{profile.name}</h1>
        <p>回到本來的美，氣質溫柔。依「皮膚 → 微整 → 整形外科」循序學習，並每週掌握中日韓市場新動態。</p>
      </section>
      <div className="grid">
        {sections.map((s) => (
          <div className="card" key={s.key}>
            <div className="en">{s.subtitle}</div>
            <h2>{s.title}</h2>
            <ul>
              {s.items.length === 0 && <li className="empty">即將上架</li>}
              {s.items.map((i) => (
                <li key={i.slug}><Link href={`/learn/${i.slug}`}>{i.title}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Shell>
  );
}

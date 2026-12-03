import Link from "next/link";
import type { Tile } from "@/lib/sitemap";

export default function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="cards">
      {tiles.map((t) => {
        const off = t.status !== "live";
        return (
          <Link key={t.href + t.title} href={t.href} className={`card${off ? " off" : ""}`}>
            {off && <span className="pill">建置中</span>}
            <span className={`ico ${off ? "grey" : t.tone}`} aria-hidden="true">{t.icon}</span>
            <b>{t.title}</b>
            <small>{t.desc}</small>
            <span className="go">{off ? "尚未開放" : "進入 →"}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function Building({ children }: { children?: React.ReactNode }) {
  return <div className="soon-box"><p>{children || "這個功能正在建置中。"}</p><span className="soon">建置中</span></div>;
}

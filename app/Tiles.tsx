import Link from "next/link";
import type { Tile } from "@/lib/sitemap";

export default function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="tiles">
      {tiles.map((t) => (
        <Link key={t.href} href={t.href} className="tile">
          <b>{t.title}</b>
          <small>{t.desc}</small>
          <span className={`tag${t.status === "live" ? " ok" : ""}`}>{t.status === "live" ? "已上線" : "建置中"}</span>
        </Link>
      ))}
    </div>
  );
}

export function Building({ children }: { children?: React.ReactNode }) {
  return <div className="soon-box"><p>{children || "這個功能正在建置中。"}</p><span className="soon">建置中</span></div>;
}

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { issues } from "@/lib/catalog";

export default function Issues({ limit }: { limit?: number }) {
  return (
    <div style={{ marginTop: 16 }}>
      {issues.slice(0, limit).map((x) => (
        <Link className="issue" key={x.slug} href={`/learn/${x.slug}`}>
          <div className="th"><img src={x.img} alt="" /></div>
          <div><div className="k">{x.no}</div><b>{x.title}</b><small>{x.note}</small></div>
        </Link>
      ))}
    </div>
  );
}

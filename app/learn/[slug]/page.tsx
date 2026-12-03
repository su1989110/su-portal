import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Shell from "../../Shell";
import { requireApproved } from "@/lib/guard";
import { findItem } from "@/lib/catalog";

export default async function LearnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // 舊網址轉到新的課程頁
  if (slug === "skin-01") redirect("/course/skin/intro");
  if (slug === "micro-01") redirect("/course/micro/intro");
  const { profile } = await requireApproved();
  const found = findItem(slug);
  if (!found) notFound();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <div className="reader-head">
        <h1>{found.title}</h1>
        <Link href="/news">← 回最新消息</Link>
      </div>
      <iframe className="reader" src={`/view/${slug}`} title={found.title} />
    </Shell>
  );
}

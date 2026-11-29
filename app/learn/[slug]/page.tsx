import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "../../Shell";
import { requireApproved } from "@/lib/guard";
import { findItem } from "@/lib/catalog";

export default async function LearnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { profile } = await requireApproved();
  const found = findItem(slug);
  if (!found) notFound();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <div className="reader-head">
        <h1>{found.item.title}</h1>
        <Link href="/">← 回學習首頁</Link>
      </div>
      <iframe className="reader" src={`/view/${slug}`} title={found.item.title} />
    </Shell>
  );
}

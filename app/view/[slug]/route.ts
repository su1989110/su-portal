import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { currentUser } from "@/lib/supabase-server";
import { findItem } from "@/lib/catalog";

// 教材原始 HTML：只有審核通過的人拿得到
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const me = await currentUser();
  const p = me?.profile;
  if (!p || (p.status !== "approved" && p.role !== "admin")) return new NextResponse("Forbidden", { status: 403 });
  if (!findItem(slug) || !/^[a-z0-9-]+$/.test(slug)) return new NextResponse("Not found", { status: 404 });
  try {
    const html = await readFile(path.join(process.cwd(), "content", `${slug}.html`), "utf8");
    return new NextResponse(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "private, no-store",
        "x-frame-options": "SAMEORIGIN",
      },
    });
  } catch {
    return new NextResponse("教材檔案尚未上傳", { status: 404 });
  }
}

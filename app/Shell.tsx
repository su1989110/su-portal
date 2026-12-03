import Link from "next/link";
import Logo from "./Logo";
import { logout } from "./actions";
import { SECRETARY_NAME } from "@/lib/sitemap";

export default function Shell({ isAdmin, name, children, bare }: { isAdmin: boolean; name: string; children: React.ReactNode; bare?: boolean }) {
  return (
    <>
      <header className="top">
        <Link href="/" aria-label="回學習首頁" style={{ textDecoration: "none" }}><Logo /></Link>
        <nav>
          <Link href="/">首頁</Link>
          <Link href="/secretary">{SECRETARY_NAME}</Link>
          <Link href="/training">教育訓練</Link>
          <Link href="/news">最新消息</Link>
          {isAdmin && <Link href="/admin">諮詢師審核</Link>}
          {isAdmin && <Link href="/admin/scores">成績總表</Link>}
          {isAdmin && <Link href="/admin/prices">價格表更新</Link>}
          {isAdmin && <Link href="/admin/consents">同意書範本</Link>}
          <span>{name}</span>
          <form action={logout}><button className="linkbtn">登出</button></form>
        </nav>
      </header>
      {bare ? children : <main className="band"><div className="wrap">{children}</div></main>}
      <footer className="band"><div className="wrap">SU. 本真美學　內部教育訓練使用　照片為 AI 生成形象照，不代表療效</div></footer>
    </>
  );
}

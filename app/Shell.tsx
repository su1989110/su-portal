import Link from "next/link";
import { logout } from "./actions";

export default function Shell({ isAdmin, name, children }: { isAdmin: boolean; name: string; children: React.ReactNode }) {
  return (
    <>
      <header className="top">
        <Link href="/" className="brand">SU<b>.</b> 本真美學</Link>
        <nav>
          <Link href="/">學習首頁</Link>
          {isAdmin && <Link href="/admin">諮詢師審核</Link>}
          <span>{name}</span>
          <form action={logout}><button className="linkbtn">登出</button></form>
        </nav>
      </header>
      <main className="main">{children}</main>
    </>
  );
}

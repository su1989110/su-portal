import Link from "next/link";
import { logout } from "./actions";
import { Badge } from "./AuthLayout";

export default function Shell({ isAdmin, name, children, bare }: { isAdmin: boolean; name: string; children: React.ReactNode; bare?: boolean }) {
  return (
    <>
      <header className="top">
        <Link href="/" className="brand" aria-label="回首頁">
          <Badge size={40} />
          <span><b>SU. 本真美學</b><small>Portal</small></span>
        </Link>
        <nav>
          {isAdmin && <Link href="/manage" className="tb">管理者專區</Link>}
          <Link href="/" className="tb">所有項目</Link>
          <Link href="/account/password" className="tb">變更密碼</Link>
          <span className="who"><b>{name}</b><small>{isAdmin ? "ADMIN" : "CONSULTANT"}</small></span>
          <form action={logout}><button className="tb">登出</button></form>
        </nav>
      </header>
      {bare ? children : <main className="band"><div className="wrap">{children}</div></main>}
      <footer className="band"><div className="wrap">SU. 本真美學　照片為 AI 生成形象照，不代表療效</div></footer>
    </>
  );
}

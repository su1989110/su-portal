import Link from "next/link";

export default function PageHead({ k, title, parent, children }: { k: string; title: string; parent?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <>
      {parent && <nav className="crumbs" aria-label="路徑"><Link href="/">首頁</Link> ／ <Link href={parent.href}>{parent.label}</Link></nav>}
      <div className="k">{k}</div>
      <h1 style={{ fontSize: 30, marginTop: 4 }}>{title}</h1>
      {children && <p className="note">{children}</p>}
    </>
  );
}

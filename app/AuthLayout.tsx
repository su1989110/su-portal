export function Badge({ size = 64 }: { size?: number }) {
  return <span className="badge" style={{ width: size, height: size, fontSize: size * 0.4 }}>SU.</span>;
}

export default function AuthLayout({ tag, title, lead, children }: { tag?: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <div className="gate">
      <div className="gate-in">
        <div className="gate-head">
          <Badge />
          <h1>{title}</h1>
          {lead && <p>{lead}</p>}
          {tag && <span className="k">{tag}</span>}
        </div>
        <div className="gate-card">{children}</div>
        <p className="foot">SU. 本真美學　內部教育訓練使用</p>
      </div>
    </div>
  );
}

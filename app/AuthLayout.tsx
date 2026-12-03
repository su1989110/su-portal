export function Badge({ size = 64 }: { size?: number }) {
  return <span className="badge" style={{ width: size, height: size, fontSize: size * 0.32 }}>SU.</span>;
}

// 背景的大圓環與環形文字（參考鼠尾草綠圓環風格）
function Rings() {
  return (
    <svg className="gate-rings" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><path id="ring-path" d="M600,450 m-330,0 a330,330 0 1,1 660,0 a330,330 0 1,1 -660,0" /></defs>
      <g fill="none" stroke="#fff">
        <circle cx="600" cy="450" r="400" strokeOpacity=".55" />
        <circle cx="600" cy="450" r="290" strokeOpacity=".35" />
        <circle cx="600" cy="450" r="180" strokeOpacity=".25" fill="#fff" fillOpacity=".06" />
        <line x1="120" y1="820" x2="1080" y2="80" strokeOpacity=".4" />
      </g>
      <text fill="#fff" fillOpacity=".55" fontSize="34" letterSpacing="22" style={{ fontFamily: "Jost, sans-serif", fontWeight: 300 }}>
        <textPath href="#ring-path">SU. AUTHENTIC AESTHETICS · 本真美學 · SU. AUTHENTIC AESTHETICS · 本真美學 ·</textPath>
      </text>
    </svg>
  );
}

export default function AuthLayout({ tag, title, lead, children }: { tag?: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <div className="gate">
      <Rings />
      <div className="gate-in">
        <div className="gate-head">
          <Badge size={76} />
          <h1>{title}</h1>
          {lead && <p>{lead}</p>}
          {tag && <span className="k">{tag}</span>}
        </div>
        <div className="gate-card">{children}</div>
      </div>
    </div>
  );
}

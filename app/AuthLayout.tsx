import Logo from "./Logo";

export default function AuthLayout({ tag, title, lead, children }: { tag: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <div className="auth">
      <div className="ph">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/profile.jpg" alt="素顏側臉形象照" />
      </div>
      <div className="side">
        <div className="box">
          <Logo size="lg" />
          <div className="hr" />
          <div className="k">{tag}</div>
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
          <p className="foot">SU. 本真美學　內部教育訓練使用　照片為 AI 生成形象照</p>
        </div>
      </div>
    </div>
  );
}

import LoginForm from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="brand">SU<b>.</b> 本真美學</p>
        <p className="tag">CONSULTANT ACADEMY</p>
        <div className="divider" />
        <LoginForm callbackUrl={callbackUrl || "/"} />
      </div>
    </div>
  );
}

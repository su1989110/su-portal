import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="brand">SU<b>.</b> 本真美學</p>
        <p className="tag">諮詢師註冊</p>
        <div className="divider" />
        <RegisterForm />
      </div>
    </div>
  );
}

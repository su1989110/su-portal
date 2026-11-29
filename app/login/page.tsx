import LoginForm from "./LoginForm";
import AuthLayout from "../AuthLayout";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  return (
    <AuthLayout tag="CONSULTANT ACADEMY" title="諮詢師登入" lead="懂你的肌膚，也懂你的在意。">
      <LoginForm callbackUrl={callbackUrl || "/"} />
    </AuthLayout>
  );
}

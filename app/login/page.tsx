import LoginForm from "./LoginForm";
import AuthLayout from "../AuthLayout";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  return (
    <AuthLayout title="SU. 本真美學 諮詢師入口" lead="一次登入，工具、教材、最新消息都在這裡">
      <LoginForm callbackUrl={callbackUrl || "/"} />
    </AuthLayout>
  );
}

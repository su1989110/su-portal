import RegisterForm from "./RegisterForm";
import AuthLayout from "../AuthLayout";

export default function RegisterPage() {
  return (
    <AuthLayout tag="CONSULTANT ACADEMY" title="諮詢師註冊" lead="送出後由訓練主管審核，開通後即可閱讀教材。">
      <RegisterForm />
    </AuthLayout>
  );
}

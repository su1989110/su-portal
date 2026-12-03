"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login, type FormState } from "../actions";
import PasswordInput from "../PasswordInput";

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required autoComplete="email" />
      <div className="lbl-row"><label htmlFor="password">密碼</label><span>忘記密碼請洽 SUSU</span></div>
      <PasswordInput id="password" name="password" required autoComplete="current-password" />
      {state.error && <div className="msg err">{state.error}</div>}
      <button className="btn" disabled={pending}>{pending ? "登入中…" : "登入"}</button>
      <p className="alt">還沒有帳號？<Link href="/register">諮詢師註冊</Link></p>
    </form>
  );
}

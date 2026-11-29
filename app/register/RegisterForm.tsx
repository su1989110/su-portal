"use client";
import { useActionState } from "react";
import Link from "next/link";
import { register, type FormState } from "../actions";

export default function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(register, {});
  if (state.ok)
    return (
      <>
        <div className="msg ok">{state.ok}</div>
        <p className="alt"><Link href="/login">回到登入</Link></p>
      </>
    );
  return (
    <form action={action}>
      <label htmlFor="name">姓名 *</label>
      <input id="name" name="name" required autoComplete="name" />
      <label htmlFor="email">Email *</label>
      <input id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="phone">手機</label>
      <input id="phone" name="phone" type="tel" autoComplete="tel" />
      <label htmlFor="clinic">任職診所／單位</label>
      <input id="clinic" name="clinic" />
      <label htmlFor="password">密碼 *（至少 8 碼）</label>
      <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
      <label htmlFor="confirm">再次輸入密碼 *</label>
      <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
      {state.error && <div className="msg err">{state.error}</div>}
      <button className="btn" disabled={pending}>{pending ? "送出中…" : "送出註冊"}</button>
      <p className="alt">註冊後需經管理者審核才能進入。已有帳號？<Link href="/login">登入</Link></p>
    </form>
  );
}

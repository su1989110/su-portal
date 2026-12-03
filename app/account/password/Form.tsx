"use client";
import { useActionState } from "react";
import { changePassword, type PwState } from "./actions";
import PasswordInput from "../../PasswordInput";

export default function Form() {
  const [state, action, pending] = useActionState<PwState, FormData>(changePassword, {});
  return (
    <form action={action} className="gate-card" style={{ maxWidth: 440, marginTop: 22 }}>
      <label htmlFor="cur">目前的密碼</label>
      <PasswordInput id="cur" name="current" required autoComplete="current-password" />
      <label htmlFor="nx">新密碼（至少 8 碼）</label>
      <PasswordInput id="nx" name="next" required minLength={8} autoComplete="new-password" />
      <label htmlFor="cf">再次輸入新密碼</label>
      <PasswordInput id="cf" name="confirm" required minLength={8} autoComplete="new-password" />
      {state.error && <div className="msg err">{state.error}</div>}
      {state.ok && <div className="msg ok">{state.ok}</div>}
      <button className="btn" disabled={pending}>{pending ? "更新中…" : "更新密碼"}</button>
    </form>
  );
}

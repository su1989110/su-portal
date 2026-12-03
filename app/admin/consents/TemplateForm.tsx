"use client";
import { useActionState } from "react";
import { saveTemplate, type TplState } from "./actions";

export default function TemplateForm({ t }: { t?: { id: number; title: string; body: string } }) {
  const [state, action, pending] = useActionState<TplState, FormData>(saveTemplate, {});
  return (
    <form action={action} className="tpl-form">
      {t && <input type="hidden" name="id" value={t.id} />}
      <label>標題</label>
      <input name="title" defaultValue={t?.title} required maxLength={80} placeholder="例如：皮秒雷射治療同意書" />
      <label>內容（顧客會完整閱讀這段文字）</label>
      <textarea name="body" defaultValue={t?.body} required rows={t ? 12 : 8} />
      {state.error && <p className="err">{state.error}</p>}
      {state.ok && <p className="ok-msg">{state.ok}</p>}
      <button className="btn small" disabled={pending} style={{ marginTop: 10 }}>{pending ? "儲存中…" : t ? "儲存修改" : "新增範本"}</button>
    </form>
  );
}

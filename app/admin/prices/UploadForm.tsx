"use client";
import { useActionState } from "react";
import { uploadPrices, type UploadState } from "./actions";

export default function UploadForm() {
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadPrices, {});
  return (
    <form action={action} className="upload">
      <input type="file" name="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required />
      <button className="btn small" disabled={pending}>{pending ? "上傳中…" : "上傳並更新"}</button>
      {state.ok && <div className="msg">{state.ok}</div>}
      {state.error && <div className="msg err">{state.error}</div>}
      {state.warnings && state.warnings.length > 0 && (
        <ul className="warn">{state.warnings.slice(0, 20).map((w) => <li key={w}>{w}</li>)}{state.warnings.length > 20 && <li>…另有 {state.warnings.length - 20} 筆</li>}</ul>
      )}
    </form>
  );
}

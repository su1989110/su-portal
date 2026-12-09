"use client";
import { useEffect, useState } from "react";

export default function CopyLink({ path }: { path: string }) {
  const [url, setUrl] = useState(path);
  const [ok, setOk] = useState(false);
  useEffect(() => setUrl(window.location.origin + path), [path]);

  async function copy() {
    try { await navigator.clipboard.writeText(url); } catch {
      const t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setOk(true); setTimeout(() => setOk(false), 1800);
  }

  return (
    <div className="linkbox">
      <div className="linkbox-url">{url}</div>
      <div className="linkbox-act">
        <button type="button" className="btn" onClick={copy}>{ok ? "已複製 ✓" : "複製連結"}</button>
        <a className="btn ghost" href={path} target="_blank" rel="noreferrer">開啟預覽</a>
      </div>
    </div>
  );
}

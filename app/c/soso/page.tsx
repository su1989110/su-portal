import type { Metadata } from "next";
import Calc from "./Calc";

export const metadata: Metadata = {
  title: "SO.SO纖｜格數計算・紀錄｜SU. 本真美學",
  description: "筆劑量格數換算與每次施打紀錄",
  robots: { index: false, follow: false },
};

// 給客人用的公開頁面（不用登入）
export default function Page() {
  return (
    <div className="cl">
      <header className="cl-top">
        <span className="cl-logo">SU.</span>
        <span className="cl-brand"><b>SU. 本真美學</b><small>Authentic Aesthetics</small></span>
      </header>
      <section className="cl-hero">
        <div className="cl-hero-in">
          <div className="cl-k">CLIENT TOOL</div>
          <h1>SO.SO纖</h1>
          <p>格數計算・紀錄</p>
        </div>
      </section>
      <main className="cl-main">
        <Calc />
      </main>
      <footer className="cl-foot">SU. 本真美學　本工具僅協助換算與紀錄，劑量請依醫師指示</footer>
    </div>
  );
}

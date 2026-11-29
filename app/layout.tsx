import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SU. 本真美學｜諮詢師學習入口",
  description: "SU. 本真美學諮詢師專屬教材與週報",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}

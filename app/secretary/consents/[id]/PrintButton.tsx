"use client";
export default function PrintButton() {
  return <button className="btn small" onClick={() => window.print()}>列印／存成 PDF</button>;
}

export type ConsentTemplate = { id: number; title: string; body: string; active: boolean; updated_at: string };
export type Consent = {
  id: string; template_id: number | null; template_title: string; template_body: string;
  client_name: string; client_phone: string | null; client_birth: string | null; treatment: string | null;
  signature: string; consultant_id: string; consultant_name: string | null; user_agent: string | null; signed_at: string;
};
export const fmtDateTime = (s: string) =>
  new Date(s).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
export const maskPhone = (p: string | null) => (p ? p.replace(/^(\d{4})\d+(\d{3})$/, "$1***$2") : "");

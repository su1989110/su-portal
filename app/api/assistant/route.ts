import { currentUser } from "@/lib/supabase-server";
import { search } from "@/lib/knowledge";
import { askPrompt, practicePrompt, feedbackPrompt, SCENARIOS } from "@/lib/assistant-prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 40);
type Msg = { role: "user" | "assistant"; content: string };

const fail = (msg: string, status = 400) => new Response(msg, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function POST(req: Request) {
  const me = await currentUser();
  const p = me?.profile;
  if (!me || !p || (p.status !== "approved" && p.role !== "admin")) return fail("請先登入並通過審核。", 401);

  const key = process.env.OPENAI_API_KEY;
  if (!key) return fail("Sumi助教還沒啟用：管理者需要先在 Vercel 設定 OPENAI_API_KEY。", 503);

  let body: { mode?: string; scenario?: string; feedback?: boolean; messages?: Msg[] };
  try { body = await req.json(); } catch { return fail("資料格式錯誤"); }
  const mode = body.mode === "practice" ? "practice" : "ask";
  const history = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-16).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  const scenario = SCENARIOS.find((s) => s.id === body.scenario);
  if (mode === "ask" && (!history.length || history[history.length - 1].role !== "user")) return fail("請輸入問題");
  if (mode === "practice" && !scenario) return fail("請選擇演練情境");

  // 每人每日上限（Supabase 函式 ai_use，會順便 +1）
  const { data: allowed, error } = await me.supabase.rpc("ai_use", { daily_limit: DAILY_LIMIT });
  if (error) return fail("Sumi助教還沒啟用：管理者需要先在 Supabase 執行 setup-3-ai.sql。", 503);
  if (!allowed) return fail(`今天的提問次數（${DAILY_LIMIT} 次）已用完，明天再來練習吧。`, 429);

  const userText = history.filter((m) => m.role === "user").slice(-3).map((m) => m.content).join("\n");
  let system: string;
  let messages: Msg[] = history;
  let sources;
  if (mode === "ask") {
    sources = search(userText, 5);
    system = askPrompt(sources);
  } else if (body.feedback) {
    sources = search(`${scenario!.text}\n${userText}`, 5);
    system = feedbackPrompt(scenario!.text, sources);
    const transcript = history.map((m) => `${m.role === "user" ? "諮詢師" : "客人"}：${m.content}`).join("\n");
    messages = [{ role: "user", content: `演練對話如下：\n${transcript || "（諮詢師還沒有回答）"}` }];
  } else {
    sources = search(`${scenario!.text}\n${userText}`, 4);
    system = practicePrompt(scenario!.text, sources);
    if (!messages.length) messages = [{ role: "user", content: "（演練開始，請以客人身分開場）" }];
  }

  const r = await fetch(`${process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"}/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      stream: true,
      max_completion_tokens: 1500,
      messages: [{ role: "system", content: system }, ...messages],
      user: me.user.id,
    }),
  }).catch(() => null);
  if (!r || !r.ok || !r.body) {
    const st = r?.status;
    console.error("openai error", st, await r?.text().catch(() => ""));
    if (st === 401) return fail("OpenAI 金鑰無效，請管理者檢查 Vercel 的 OPENAI_API_KEY。", 502);
    if (st === 429) return fail("OpenAI 額度不足或請求太頻繁，請稍後再試（管理者可到 OpenAI 後台確認儲值）。", 502);
    if (st === 404) return fail("找不到設定的模型，請管理者檢查 OPENAI_MODEL。", 502);
    return fail("AI 暫時無法回應，請稍後再試。", 502);
  }

  // 把 OpenAI 的 SSE 轉成純文字串流
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let buf = "";
  const stream = r.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      buf += dec.decode(chunk, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        const s = line.trim();
        if (!s.startsWith("data:")) continue;
        const d = s.slice(5).trim();
        if (d === "[DONE]") continue;
        try {
          const t = JSON.parse(d).choices?.[0]?.delta?.content;
          if (t) ctl.enqueue(enc.encode(t));
        } catch { /* 不完整的行略過 */ }
      }
    },
  }));
  const src = (mode === "practice" && !body.feedback ? [] : sources).map(({ label, href }) => ({ label, href }));
  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-sources": encodeURIComponent(JSON.stringify(src)),
    },
  });
}

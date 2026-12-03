import Shell from "../Shell";
import PageHead from "../PageHead";
import Chat from "./Chat";
import { requireApproved } from "@/lib/guard";
import { SCENARIOS } from "@/lib/assistant-prompts";

export const metadata = { title: "Sumi助教｜SU. 本真美學" };

export default async function AssistantPage() {
  const { profile } = await requireApproved();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="SUMI ASSISTANT" title="Sumi助教" parent={{ href: "/training", label: "教育訓練" }}>
        AI 助教，回答以站內教材（皮膚篇、微整篇、中日韓週報）為依據，並附上來源。AI 可能出錯，重要內容請回到教材或向 SUSU、醫師確認；請勿輸入客人的姓名、電話等個資。
      </PageHead>
      <Chat scenarios={SCENARIOS.map(({ id, label }) => ({ id, label }))} />
    </Shell>
  );
}

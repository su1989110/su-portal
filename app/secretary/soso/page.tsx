import Shell from "../../Shell";
import PageHead from "../../PageHead";
import { requireApproved } from "@/lib/guard";
import { SECRETARY_NAME } from "@/lib/sitemap";
import CopyLink from "./CopyLink";

export default async function Page() {
  const { profile } = await requireApproved();
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="CLIENT LINK" title="SO.SO纖 格數計算" parent={{ href: "/secretary", label: SECRETARY_NAME }}>
        給客人用的格數換算與施打紀錄頁，客人不用登入。複製連結傳給客人，客人填完可以用 LINE 或複製文字回傳給你。
      </PageHead>
      <CopyLink path="/c/soso" />
    </Shell>
  );
}

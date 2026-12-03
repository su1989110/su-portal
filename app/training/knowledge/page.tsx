import Shell from "../../Shell";
import Shelf from "../../Shelf";
import PageHead from "../../PageHead";
import { requireApproved } from "@/lib/guard";
import { loadProgress } from "@/lib/learning";

export default async function Page() {
  const { profile, supabase, user } = await requireApproved();
  const progress = await loadProgress(supabase, user.id);
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="KNOWLEDGE BASE" title="知識庫" parent={{ href: "/training", label: "教育訓練" }}>
        請照皮膚、微整、整形外科的順序讀，每讀完一單元就做課後測驗。
      </PageHead>
      <Shelf {...progress} />
    </Shell>
  );
}

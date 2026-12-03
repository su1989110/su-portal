import Shell from "../Shell";
import Issues from "../Issues";
import PageHead from "../PageHead";
import { requireApproved } from "@/lib/guard";
import { zone } from "@/lib/sitemap";

export default async function Page() {
  const { profile } = await requireApproved();
  const z = zone("news");
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k={`${z.no}　${z.en}`} title={z.title}>{z.lead}新的一期會加在最上面。</PageHead>
      <Issues />
    </Shell>
  );
}

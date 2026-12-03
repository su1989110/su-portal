import Shell from "../Shell";
import Tiles from "../Tiles";
import PageHead from "../PageHead";
import { requireApproved } from "@/lib/guard";
import { zone } from "@/lib/sitemap";

export default async function Page() {
  const { profile } = await requireApproved();
  const z = zone("secretary");
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k={`${z.no}　${z.en}`} title={z.title}>{z.lead}</PageHead>
      <Tiles tiles={z.tiles} />
    </Shell>
  );
}

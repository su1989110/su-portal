import { redirect } from "next/navigation";
import Shell from "../Shell";
import Tiles from "../Tiles";
import PageHead from "../PageHead";
import { requireApproved } from "@/lib/guard";
import { adminZone } from "@/lib/sitemap";

export default async function Page() {
  const { profile } = await requireApproved();
  if (profile.role !== "admin") redirect("/");
  return (
    <Shell isAdmin name={profile.name}>
      <PageHead k="ADMIN" title={adminZone.title}>{adminZone.lead}</PageHead>
      <Tiles tiles={adminZone.tiles} />
    </Shell>
  );
}

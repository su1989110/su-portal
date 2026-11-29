import { redirect } from "next/navigation";
import { currentUser } from "./supabase-server";

/** 只讓「已審核通過」的諮詢師（或管理者）進入 */
export async function requireApproved() {
  const me = await currentUser();
  if (!me) redirect("/login");
  const p = me.profile;
  if (!p || (p.status !== "approved" && p.role !== "admin")) redirect("/pending");
  return { ...me, profile: p };
}

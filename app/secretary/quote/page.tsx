import Shell from "../../Shell";
import PageHead from "../../PageHead";
import Quote from "./Quote";
import { requireApproved } from "@/lib/guard";
import { SECRETARY_NAME } from "@/lib/sitemap";

export default async function Page() {
  const { profile, supabase } = await requireApproved();
  const { data } = await supabase.from("partner_prices").select("clinic,region,item,spec,unit,price");
  return (
    <Shell isAdmin={profile.role === "admin"} name={profile.name}>
      <PageHead k="QUOTE" title="報價試算表" parent={{ href: "/secretary", label: SECRETARY_NAME }}>
        選地區、加入療程項目，自動算出總價與台幣金額。項目可從價格表帶入，也可以手動輸入。試算結果僅供內部參考，正式報價以院所為準。
      </PageHead>
      <Quote items={(data || []) as Item[]} />
    </Shell>
  );
}
type Item = { clinic: string; region: string | null; item: string; spec: string | null; unit: string | null; price: number | null };

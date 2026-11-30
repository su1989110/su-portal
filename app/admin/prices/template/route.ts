import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { currentUser } from "@/lib/supabase-server";
import { PRICE_COLUMNS, type PriceRow } from "@/lib/prices";

// 下載價格範本；若已有資料，就把現有資料放進去，方便直接修改後再上傳
export async function GET() {
  const me = await currentUser();
  if (!me || me.profile?.role !== "admin") return new NextResponse("Forbidden", { status: 403 });
  const { data } = await me.supabase.from("partner_prices").select("*").order("clinic").order("category").order("item");
  const rows = (data || []) as PriceRow[];

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("價格表");
  ws.columns = PRICE_COLUMNS.map((c) => ({ header: c.label, key: c.key, width: c.width }));
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF6F4F0" } };
  ws.views = [{ state: "frozen", ySplit: 1 }];
  if (rows.length) rows.forEach((r) => ws.addRow({ ...r, updated_on: r.updated_on ? new Date(r.updated_on) : null }));
  else ws.addRow({ clinic: "（範例）○○診所", region: "台北", category: "微整", item: "肉毒桿菌素 抬頭紋", spec: "某品牌", unit: "50 U", cost: 3000, price: 6800, note: "範例列，上傳前請刪除", updated_on: new Date() });
  ws.getColumn("updated_on").numFmt = "yyyy-mm-dd";

  const help = wb.addWorksheet("填寫說明");
  help.columns = [{ width: 16 }, { width: 60 }];
  help.addRow(["欄位", "說明"]).font = { bold: true };
  for (const c of PRICE_COLUMNS) help.addRow([c.label, [("required" in c && c.required) ? "必填" : "選填", "hint" in c ? c.hint : "", ("num" in c && c.num) ? "請填數字（不要加 $ 或逗號以外的文字）" : "", ("date" in c && c.date) ? "日期格式 2026-12-01" : ""].filter(Boolean).join("；")]);
  help.addRow([]);
  help.addRow(["注意", "只會讀取第一個工作表「價格表」；上傳後會整份取代網站上現有的價格資料。"]);

  const buf = await wb.xlsx.writeBuffer();
  return new NextResponse(buf as ArrayBuffer, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent("配合院所價格表.xlsx")}`,
      "cache-control": "no-store",
    },
  });
}

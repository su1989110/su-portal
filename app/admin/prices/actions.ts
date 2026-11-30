"use server";

import ExcelJS from "exceljs";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/supabase-server";
import { PRICE_COLUMNS } from "@/lib/prices";

export type UploadState = { ok?: string; error?: string; warnings?: string[] };

function cellText(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
    if ("result" in v) return cellText(v.result as ExcelJS.CellValue);
    if ("text" in v) return String(v.text);
  }
  return String(v).trim();
}

export async function uploadPrices(_: UploadState, form: FormData): Promise<UploadState> {
  const me = await currentUser();
  if (!me || me.profile?.role !== "admin") return { error: "只有管理者可以上傳。" };
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "請選擇 Excel 檔（.xlsx）。" };
  if (file.size > 5 * 1024 * 1024) return { error: "檔案太大（上限 5 MB）。" };

  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(await file.arrayBuffer());
  } catch {
    return { error: "讀不到這個檔案，請確認是 .xlsx 格式（Excel 另存新檔時選「Excel 活頁簿」）。" };
  }
  const ws = wb.worksheets[0];
  if (!ws) return { error: "檔案裡沒有工作表。" };

  // 依標題列找欄位位置，欄位順序可以不同
  const header: Record<string, number> = {};
  ws.getRow(1).eachCell((c, col) => { header[cellText(c.value)] = col; });
  const missing = PRICE_COLUMNS.filter((c) => "required" in c && c.required && !header[c.label]).map((c) => c.label);
  if (missing.length) return { error: `第一列缺少必要欄位：${missing.join("、")}。請用「下載範本」的格式。` };

  const rows: Record<string, string>[] = [];
  const warnings: string[] = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const r: Record<string, string> = {};
    for (const c of PRICE_COLUMNS) r[c.key] = header[c.label] ? cellText(row.getCell(header[c.label]).value) : "";
    if (!r.clinic && !r.item) return; // 空白列
    if (r.clinic.startsWith("（範例）")) return;
    if (!r.clinic || !r.item) { warnings.push(`第 ${n} 列缺少院所名稱或療程項目，已略過`); return; }
    for (const k of ["cost", "price"] as const) {
      const v = r[k].replace(/[,$＄元\s]/g, "");
      if (v && isNaN(Number(v))) { warnings.push(`第 ${n} 列「${k === "cost" ? "成本價" : "售價"}」不是數字（${r[k]}），已留空`); r[k] = ""; }
      else r[k] = v;
    }
    if (r.updated_on && !/^\d{4}-\d{2}-\d{2}$/.test(r.updated_on)) {
      const d = new Date(r.updated_on.replace(/\//g, "-"));
      r.updated_on = isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
    }
    rows.push(r);
  });
  if (rows.length === 0) return { error: "沒有讀到任何價格資料。", warnings };
  if (rows.length > 5000) return { error: "資料超過 5000 列，請分開整理。" };

  const { data, error } = await me.supabase.rpc("replace_partner_prices", { rows });
  if (error) return { error: "上傳失敗：" + error.message };
  revalidatePath("/prices");
  revalidatePath("/admin/prices");
  return { ok: `已更新 ${data ?? rows.length} 筆價格資料。`, warnings };
}

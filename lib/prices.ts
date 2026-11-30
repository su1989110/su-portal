// Excel 範本欄位（順序即範本欄位順序）
export const PRICE_COLUMNS = [
  { key: "clinic", label: "院所名稱", required: true, width: 18 },
  { key: "region", label: "地區", width: 10 },
  { key: "category", label: "分類", width: 10, hint: "皮膚／微整／整形" },
  { key: "item", label: "療程項目", required: true, width: 22 },
  { key: "spec", label: "品牌或規格", width: 18 },
  { key: "unit", label: "單位", width: 10, hint: "例：1 cc、100 U、1 次" },
  { key: "cost", label: "成本價", width: 10, num: true },
  { key: "price", label: "售價", width: 10, num: true },
  { key: "note", label: "備註", width: 24 },
  { key: "updated_on", label: "更新日期", width: 12, date: true },
] as const;

export type PriceRow = {
  id?: number;
  clinic: string;
  region: string | null;
  category: string | null;
  item: string;
  spec: string | null;
  unit: string | null;
  cost: number | null;
  price: number | null;
  note: string | null;
  updated_on: string | null;
};

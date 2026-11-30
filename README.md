# SU. 本真美學｜諮詢師入口網站

首頁分三區：① 教育訓練（課程、小節、課後測驗）② 配合院所價格 ③ 中日韓醫美最新資訊（週報）。
諮詢師註冊 → 管理者審核開通 → 登入使用。

## 資料庫設定（Supabase SQL Editor，各執行一次）
1. `supabase/setup.sql`：帳號與審核
2. `supabase/setup-2-learning.sql`：學習進度、測驗成績、院所價格

## 管理者頁面
- `/admin` 諮詢師審核
- `/admin/scores` 成績總表、各題答錯率、匯出 CSV
- `/admin/prices` 下載／上傳價格 Excel（上傳會整份取代）

## 新增或修改教材
1. 編輯 `content-src/*.md`（示意圖放 `content-src/figs/*.svg`，用 `{{fig:檔名|圖說}}` 插入）
2. 新單元：在 `scripts/build-content.mjs` 的 `map` 加上檔案
3. 執行 `node scripts/build-content.mjs` 產生 `lib/content/*.json`
4. 測驗題目在 `lib/quizzes.ts`

## 新增週報
把圖卡 HTML 放進 `content/`（例如 `weekly-02.html`），再在 `lib/catalog.ts` 的 `issues` 最上面加一筆。

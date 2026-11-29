# SU. 本真美學｜諮詢師學習入口

諮詢師註冊 → 訓練主管審核開通 → 登入後觀看皮膚教材、微整教材與中日韓週報。

## 網站有哪些頁面
- `/login` 登入（未登入的人一律被導到這裡）
- `/register` 諮詢師註冊（姓名、Email、手機、單位、密碼）
- `/pending` 註冊後等待審核的提示頁
- `/` 學習首頁（皮膚、微整、週報三區）
- `/learn/…` 教材閱讀頁（只有審核通過的人看得到）
- `/admin` 諮詢師審核（只有管理者看得到）：開通、不通過、停權

## 上線步驟（一次性，約 15 分鐘）
1. **Supabase**（存帳號）：到 supabase.com 免費註冊 → New project → 進入 SQL Editor，貼上 `supabase/setup.sql` 全部內容按 Run。
2. 在 Supabase 的 Settings > API 複製 `Project URL` 與 `anon public key`。
3. **GitHub**：建立一個私人 repo，把本資料夾內容上傳。
4. **Vercel**：用 GitHub 登入 vercel.com → Import 這個 repo → 在 Environment Variables 填入
   `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY` → Deploy。
5. 回到 Supabase 的 Authentication > URL Configuration，把 Site URL 設成 Vercel 給的網址，Redirect URLs 加上 `https://你的網址/auth/callback`。
6. 用你自己的 Email 在網站上註冊，再到 SQL Editor 執行 setup.sql 最後一行（換成你的 Email），你就成為管理者。

## 新增教材
把 HTML 檔放進 `content/`（檔名如 `skin-02.html`），再到 `lib/catalog.ts` 對應區塊加一行。

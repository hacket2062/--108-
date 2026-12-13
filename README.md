# 智光學園：108知識遠征

免費兒童學習遊戲的四上工程原型，康軒優先。現有數學示例需要成人陪同試玩，尚未完成正式教材簽核。開發順序為四上、四下、五上、五下、六上、六下。

先讀 [第一輪審核報告](docs/first-round-review.md)。目前版本 0.1.1，修正判分、解析、提示紀錄及存檔流程；維持灰盒美術。

## 本機使用

需要 Node >=22.12（本次以 24.22.1 驗證）。

~~~sh
npm install
npm run lint
npm test
npm run build
npm run dev
~~~

本機瀏覽 http://127.0.0.1:3000 。正式託管需 HTTPS。沒有 API key、帳號、付費、廣告或兒童答案上傳。存檔僅保留在同一瀏覽器與同一網站來源；不同網址的存檔不共用。

本次環境使用快取的依賴版本完成檢查，尚未做乾淨環境 npm install／npm ci 或線上漏洞掃描；目前沒有 transitive lockfile。正式發布前補齊乾淨安裝、lockfile 及 CI 驗證。

## 瀏覽器測試

~~~sh
npx playwright install chromium
npm run preview -- --host 127.0.0.1 --port 4174 --strictPort
~~~

另開終端執行 npm run test:browser。可用 BASE_URL、CHROME_PATH 指定測試網址與已安裝 Chrome。測試只在獨立瀏覽器 context 使用模擬本機存檔；結果寫入 .audit/browser-results.json，畫面寫入 .audit/screenshots。這些產物預設不進版本控制。

## 教材與存檔

curriculum-manifest.json 管理待核對紀錄；題庫與正式單元狀態分開。新增學年度或冊別要另開內容版本，完成學科審題後才開放。

新版存檔 v2：解析階段會保存。只有按「看完解析，執行行動」才結算。舊版／損毀／較新版本先保留原檔，從錯誤面板匯出或明確備份後再開始；詳見報告，不直接把舊版最佳紀錄轉成新版成績。

請把修正版程式碼作為 AI Studio 第二輪起點，再加入教材索引 JSON 與匯入指令。本輪不導入完整四年級題庫。

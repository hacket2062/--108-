# 智光學園：108知識遠征

免費兒童學習遊戲，優先完成康軒四年級上學期的國語、數學、英語、自然。之後依序開發四下、五上、五下、六上與六下。目前正式教材單元開放數為 0。[四上開發進度](docs/g4-s1-progress.md)

## 本機使用

需要 Node.js 22.12 以上。首次使用先安裝依賴。

~~~sh
npm install
npm run dev
~~~

預設入口在 http://127.0.0.1:3000 。如需查看四科原創練習，啟動專用本機預覽。

~~~sh
npm run dev:unit
~~~

開啟 [學園試玩室](http://127.0.0.1:4176/unit-lab)。本機預覽首頁 http://127.0.0.1:4176/ 也可點「進入四上學園試玩室」。試玩室標題下顯示這版的練習組數。數學各關分別保存在同一瀏覽器的同一網站來源。[大數比較玩法](docs/math-comparison-preview.md) [讀數玩法](docs/math-reading-preview.md)國語、英語和自然保留本機完成狀態，首答和逐字稿使用情況在當次結算顯示。英語播放取決於裝置的本機英語語音，也可使用逐字稿。孩子使用前請由成人先閱覽內容。

遊戲以手機為主要介面，支援直式與橫式。整數四則練習可放大直式算式。[手機與直式規格](docs/mobile-math.md)

學園首頁、四科選關和答題畫面有浮島及角色美術。[圖片來源與生成提示](docs/academy-art.md)

遊戲免付費、免登入，程式不會上傳孩子的答案。

## 驗證

~~~sh
npm run lint
npm test
npm run build
npm run build:unit
npx playwright install chromium
~~~

要測兩種建置，分別開兩個終端提供預覽，再開一個終端執行瀏覽器測試。

~~~sh
npm run preview -- --host 127.0.0.1 --port 4174 --strictPort
npm run preview:unit
~~~

~~~sh
npm run test:browser
npm run test:browser:unit
npm run test:browser:lab
npm run test:browser:mobile
npm run test:browser:art
~~~

可用 `BASE_URL`、`UNIT_PREVIEW_ORIGIN` 指定測試網址，`CHROME_PATH` 指定已安裝 Chrome。測試使用獨立瀏覽器環境及模擬存檔；結果與畫面寫入 `.audit`。現階段以本機現有依賴驗證，正式發布還需鎖定依賴與乾淨建置。[發布準備](docs/release-readiness.md)

## 教材與存檔

115 學年度與康軒選書為暫定。教材來源、索引與開放門檻在教材核對頁呈現，單元需完成各項審核才會開放。

原分數工程試玩用 v2 存檔。解析階段保存，按「看完解析，執行行動」後結算。舊版、損毀或較新版本會保留，可從錯誤面板匯出，或明確備份後再開始。[第一輪審核](docs/first-round-review.md)

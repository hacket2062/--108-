# 第五輪星庫造型與音效

第一關採明亮手繪學園風。見習探索者與星庫插圖出現在入口、休息返回入口及完成畫面。生活情境題保留文字、數字欄和操作回饋。

| 檔案 | 來源 | 尺寸與大小 | 用途 |
| --- | --- | --- | --- |
| src/unit/art/star-archive-hero.webp | 本專案用 ImageGen 生成的原創見習探索者 | 384×384，27,968 bytes，透明 | 入口與完成畫面的角色 |
| src/unit/art/star-archive-room.webp | 本專案用 ImageGen 生成的星庫 | 1120×520，149,392 bytes | 裁切適配桌機與手機的場景 |
| src/utils/sound.ts | 專案既有 Web Audio 程式音效 | 執行時合成 | 提示、正解、完成，預設靜音，可隨時切換 |

插圖有固定容器、載入失敗時以色面替代。題幹、位值盤與解釋維持可縮放的文字。外部連線與外部字型皆無需加入。插圖總計 177,360 bytes，只進入本機受控預覽建置。素材待人工來源審核；此輪交付靜態角色與場景。

## 生成提示

角色

> Create one original full-body chibi explorer for a Taiwanese elementary school 2D fantasy academy learning game called Star Archive. Single childlike androgynous character, roughly 2.5 heads tall, chestnut short hair, dark navy academic cape, cream tunic, ochre details, sturdy brown boots, one closed small notebook at their side. Warm curious expression, clear dark contour, bright hand-painted storybook sprite with crisp shape designed for readable display at 110 pixels high. Neutral standing pose, entire figure fully inside square with breathing room. True transparent background, no shadow plane, no environment, no green screen, no text, no logos, no weapons, one character.

場景

> Original fantasy game location illustration, a welcoming star archive in a bright magical academy for children. Wide landscape framing. Tall arched windows, shelves with books, subtle brass astronomical rings and a quiet warmly lit desk, deep blue library corners and muted cream and gold highlights. Hand-painted 2D storybook aesthetic with clear readable silhouettes. Strong visual focal point near center with comfortable crop on wide mobile banner. Low contrast details and no busy noise, calm and inviting. No characters, no words, no glyphs, no UI, no border, no logos. Opaque finished scenic painting.

## 實測

TypeScript、26 項單元測試、預設與內部預覽建置均通過。兩種建置在 Chrome 執行 23 組操作檢查，含畫面寬度 320 至 1280px、200% 字級、鍵盤、預設靜音及啟用音效。模擬兩張插圖載入失敗時仍完成四題。實際手機和平板仍待試玩。
# 智光學園美術與原圖參考

學園首頁及四上試玩室放入浮島和星羽。四科入口呈現各自的精靈，進入題目後，精靈頭像會留在練習標題旁。分數試煉的玩家及守衛卡直接顯示星羽與發條測驗偶，手機同樣看得到。

| 遊戲素材 | 工作區檔案 | 尺寸 | 來源 |
| --- | --- | --- | --- |
| 星羽 | [star-archive-hero.webp](../src/unit/art/star-archive-hero.webp) | 384 × 384 | 第五輪生成，延續資料夾主角圖的藍金披風與學園探險造型 |
| 墨葉（國語） | [glyph-fairy.webp](../src/art/glyph-fairy.webp) | 320 × 320 | 精靈概念圖左上，ImageGen 透明素材 |
| 數光（數學） | [tally-spirit.webp](../src/art/tally-spirit.webp) | 320 × 320 | 精靈概念圖右上，ImageGen 透明素材 |
| 聆鈴（英語） | [echo-firefly.webp](../src/art/echo-firefly.webp) | 320 × 320 | 精靈概念圖左下，ImageGen 加入紫色翅膀及鈴 |
| 水芽（自然） | [droplet-spirit.webp](../src/art/droplet-spirit.webp) | 320 × 320 | 精靈概念圖右下，ImageGen 透明素材 |
| 發條測驗偶 | [clockwork-guardian.webp](../src/art/clockwork-guardian.webp) | 320 × 320 | 怪物概念圖右上，ImageGen 透明素材 |
| 浮島學園 | [手機版](../src/art/academy-islands-mobile.webp)／[寬版](../src/art/academy-islands-wide.webp) | 640 × 360／1280 × 720 | 專案資料夾內的「11. 秘境（Secret Realms - 背景場景）.jpeg」，轉 WebP |

使用內建 ImageGen 和專案內參考圖。五張新角色合計 99,700 bytes。兩個場景尺寸各為 40,342 及 137,014 bytes，瀏覽器依顯示大小選取。五張角色的透明邊角與不透明主體均已透過編碼檢驗。圖片失敗時，保留背景色與圖示替代；導覽、題目、答案、血量及存檔以程式文字與元件呈現。

此批交付靜態立繪，圖片與既有介面搭配。選關入口支援鍵盤跳至各科，題目保留手機直橫式和可放大的直式算式。素材來源及正式課程開放仍依專案審核流程記錄。

## 工程驗證

TypeScript、35 項單元測試、預設建置與本機預覽建置通過。59 組 Chrome 檢查通過。新測試確認首頁場景、分數試煉立繪、四科導覽與課內精靈、全數圖片失敗時能完成練習，以及 320 像素寬和 200% 字級。手機橫式原有的直式作答檢查也已重跑。瀏覽器使用手機模擬尺寸，實體裝置仍待驗收。

## 本次生成提示

### 墨葉

參考 8. 精靈（Spirits Fairies）.jpeg

> Create exactly one clean alpha-transparent 2D game sprite for a Taiwanese elementary-school fantasy academy. Use the attached concept sheet as character direction. Bright hand-painted anime storybook style, simple strong silhouette, gentle warm shading and legible dark outlines, readable at a 44px portrait and a 100px game card. Square transparent canvas with whole centered figure and at least six percent clear margin on all sides. No background pixels, checkerboard, green screen, text, icon border, UI, environmental effects, or other characters. No weapon. Use only the TOP LEFT mint-green clover fairy as the reference character. Keep the clover hair clip, four pale leaf wings, botanical layered dress and a tan blank parchment scroll held with both hands, warm confident smile. Palette mint, emerald and ochre; clear dark contrast. Do not include the other three characters.

### 數光

參考 8. 精靈（Spirits Fairies）.jpeg

> Create exactly one clean alpha-transparent 2D game sprite for a Taiwanese elementary-school fantasy academy. Use the attached concept sheet as character direction. Bright hand-painted anime storybook style, simple strong silhouette, gentle warm shading and legible dark outlines, readable at a 44px portrait and a 100px game card. Square transparent canvas with whole centered figure and at least six percent clear margin on all sides. No background pixels, checkerboard, green screen, text, icon border, UI, environmental effects, or other characters. No weapon. Use only the TOP RIGHT amber golden cube as the reference character. Keep the chubby softly beveled cube, enthusiastic dark eyes, tiny arms, tiny rounded feet and its mortarboard cap. Use rich amber, cream and dark navy. One or two tiny self-contained star highlights on its body. No numbers or letters, no floating symbols, no surrounding glow. Do not include the other three characters.

### 聆鈴

參考 8. 精靈（Spirits Fairies）.jpeg

> Create exactly one clean alpha-transparent 2D game sprite for a Taiwanese elementary-school fantasy academy. Use the attached concept sheet as character direction. Bright hand-painted anime storybook style, simple strong silhouette, gentle warm shading and legible dark outlines, readable at a 44px portrait and a 100px game card. Square transparent canvas with whole centered figure and at least six percent clear margin on all sides. No background pixels, checkerboard, green screen, text, icon border, UI, environmental effects, or other characters. No weapon. Begin from the BOTTOM LEFT friendly winged book firefly. Create our English listening companion with a cream face, softly violet wings, violet antenna tips and a small old gold bell held gently in both hands, friendly round silhouette. Compact full body, sky lavender and warm ivory with a dark plum outline. No book, no words, no motion lines. Do not include the other three characters.

### 水芽

參考 8. 精靈（Spirits Fairies）.jpeg

> Create exactly one clean alpha-transparent 2D game sprite for a Taiwanese elementary-school fantasy academy. Use the attached concept sheet as character direction. Bright hand-painted anime storybook style, simple strong silhouette, gentle warm shading and legible dark outlines, readable at a 44px portrait and a 100px game card. Square transparent canvas with whole centered figure and at least six percent clear margin on all sides. No background pixels, checkerboard, green screen, text, icon border, UI, environmental effects, or other characters. No weapon. Use only the BOTTOM RIGHT blue water-drop companion as concept reference. Keep its rich blue teardrop body, green leaf cap, rosy cheeks and a small safe observation flask held in one hand. Distinct cobalt, mint and luminous aqua shaded edge, bright but no background bubbles. Do not include the other three characters.

### 發條測驗偶

參考 9. 怪物（Monsters）.jpeg

> Create exactly one clean alpha-transparent 2D game sprite for a Taiwanese elementary-school fantasy academy. Use the attached concept sheet as character direction. Bright hand-painted anime storybook style, simple strong silhouette, gentle warm shading and legible dark outlines, readable at a 44px portrait and a 100px game card. Square transparent canvas with whole centered figure and at least six percent clear margin on all sides. No background pixels, checkerboard, green screen, text, icon border, UI, environmental effects, or other characters. No weapon. Use only the TOP RIGHT bronze wind-up clockwork guardian as the concept. One squat brass golem with broad round head, warm amber lens eyes, one large chest gear and a brass winding key silhouette, dark navy joint insets. Rounded sturdy fists lowered in a neutral posture. Keep a confident friendly arcade rival expression and no combat pose. Do not include the other three characters.

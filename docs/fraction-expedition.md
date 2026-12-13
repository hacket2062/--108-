# 浮島分數遠征

玩家在浮橋點亮等份、在工坊拼成整輪、在觀測台移走多出的星力，再挑戰隱藏星門。點到的星片會立即改變機關狀態。判定錯誤時，可直接調整原來的星片，先確認差在哪裡。解開後，解析會說明這次操作和算式的對應，確認後才前進。

## 學習目標和過關判準

| 關卡 | 孩子實際操作 | 對應觀念 |
| --- | --- | --- |
| 星火浮橋 | 依需求點亮四等份及六等份的星片 | 分母表示每個整體切成幾等份，分子表示取幾份 |
| 整輪工坊 | 先湊齊一整框，再把剩下的星片補到另一框 | 帶分數與假分數的關係。份數正確但分散時，可繼續重新分組 |
| 潮汐觀測台 | 移走原本已亮的星片，觀察剩餘星力和移走數 | 同分母分數相減時改變的是份數 |
| 星門密徑 | 先組成一個整輪與部分，再處理跨框的取走任務 | 在新情境中重用組合及取走策略 |

四關各兩座機關。每關首次完成獲得 30 探索經驗並升一級。獎勵、裝備和隱藏入口可存檔；重玩可練習同一觀念。沒有付費入口。道具與夥伴只提供觀念輔助，所有玩家按相同的操作標準過關。

| 系統 | 取得方式和效果 |
| --- | --- |
| 武器、精靈 | 浮橋完成後，在收藏啟用星晶法杖或數光。法杖指向可操作的星片，數光出現在畫面並提供觀念提示 |
| 裝備、道具 | 工坊完成後可啟用星紋披風，標出整體框線。三枚時砂透鏡可疊上目標份量 |
| 守護神、隱藏關卡 | 觀測台完成後可啟用月冠鴞。祈願時提示每框為一個整體，地圖會出現星門密徑 |
| 召喚獸 | 密徑完成後可在收藏啟用藍晶龍。在其他關卡召喚，牠會出場並標示下一個操作 |

## 場景與造型

沿用星羽、數光、發條守衛、浮島及星庫房間。新增的遊戲資產使用內建 ImageGen。道具及夥伴沿用原圖的藍金色調，加入獨立的上色造型。

- [遠征裝備及夥伴圖集](../src/art/quest/expedition-inventory.webp) 參考專案的武器、裝備與守護神圖。生成提示要求透明 3×2 圖集，由左至右置入青金水晶法杖、星紋披風、琥珀沙漏、月冠鴞、藍晶幼龍和紫晶寶箱。採細緻手繪光影、清楚輪廓和一致藍金色調，保留每格邊界與透明留白。
- [潮汐觀測台](../src/art/quest/tide-observatory.webp) 參考第 11 張浮島圖。生成提示要求藍調暮色中的浮空觀測台、金色星環、三座青綠水池與雲間瀑布，右側放主體、左側留暗色介面空間，以手繪奇幻遊戲場景呈現。
- [隱藏星門場景](../src/art/quest/astral-vault.webp) 由專案第 12 張隱藏關卡原圖縮尺寸並轉為 WebP。

## 驗證範圍

進入本機試玩室的「開啟浮島分數遠征」或造訪 `/fraction-expedition`。遠征以獨立本機鍵保存場景、星片、解析、裝備和道具。既有試煉、數學練習與各科完成紀錄可繼續使用。預設建置維持正式開放單元 0。

TypeScript、50 項單元測試、預設與內部兩種建置通過。Chrome 通過 87 組既有回歸及 4 組遠征情境，另重新走完原本 57 組練習的 181 個作答步驟。遠征通過四關與召喚回放、直橫式觸控、解析與半途續存、320px 放大字級及圖片全數失敗、跨分頁保存等檢查。

正式教材審核仍待實際選書與獨立審題。學習效果及持續遊玩的興趣需要孩子在受控試玩中提供實際證據，例如能否說出「一個整體切成幾份」，並在另一個情境自行完成。

## 分岔救援・潮環救援

在遠征地圖選「前往潮環救援」，或開啟本機 `/fraction-expedition?mission=rescue`。開始可走兩條路，完成兩條路後出現迷霧回航線。玩法參考《數晶傳說》的分岔救援與工具部署。場景與任務、能源和獎勵配置依《智光學園》重新設計。 [數晶傳說](https://github.com/hacket2062/shujing-legend)

| 路線 | 能源操作 | 接應安排 |
| --- | --- | --- |
| 潮閘水道 | 把同一槽八等份的能源移到兩座閘門。兩側的總份數維持八份 | 星潮同時威脅中央平台和其中一岸，選擇隊伍站位與工具位置 |
| 浮輪升降台 | 兩個同樣大的浮輪採四格和八格刻度。調整右側，讓亮起的份量和左側相同 | 星潮覆蓋兩岸。可在中央等候，或運用工具接近額外信標 |
| 迷霧回航線 | 使用三格與六格的刻度校準航標 | 平台與信標分居兩端，依風浪預告規劃接應 |

首救後數光加入救援隊，能維持平台，同時支援部署點。已擁有並啟用的披風可保護隊伍，月冠鴞保護相鄰區，藍晶龍可接應隊伍。每條路可收集一次徽記及一次信標。回航會更換能源配額並鏡射風浪與平台位置。基本折光板能完成三條主救援路線。

雙刻度等量觀察在此是原創延伸預覽，正式教材對照另依實體課本與獨立審核。救援沿用遠征保存，已存在的遠征存檔可直接讀取。新加入的 [星潮救援場景](../src/art/quest/rescue-storm.webp) 以內建 ImageGen 依潮汐觀測台延伸，提示採 3:2 構圖、風暴中的浮空救援站、青綠水門與金色升降台、右方救援平台及左方標題留白。

本批通過 TypeScript、51 項單元測試、預設及內部預覽建置、92 組 Chrome 回歸。新情境從兩條路線走到迷霧回航線，驗證錯誤配置可修正、數光接力能保護兩地、信標與徽記保存，以及回航換題。另驗證手機直橫式、320px 的 200% 文字部署畫面，以及既有 57 組練習的全量作答。

## 雲港接駁・整數除法

從「學園試玩室」點「接下雲港接駁任務」，也可由遠征地圖進入。增加或減少飛艇、確認出航，船隊按實際容量裝載。任務成功後，玩家可查看並放大除法直式。[本機雲港接駁](http://127.0.0.1:4176/fraction-expedition?mission=dispatch)

| 階段 | 任務與難度 |
| --- | --- |
| 雲港見習 | 用座位圖練習整除，理解每艘容量與船數。 |
| 雲港調度 | 取消預先顯示的分組圖。辨別旅客須全部接走時要加派一艘，巡航艇須裝滿時剩下的星晶留在碼頭。 |
| 雲航領隊 | 先合併兩站的人數、保留備用能源，或依逆風條件調整載客容量，再決定派幾艘。 |

每階有三個原創任務。兩個不同任務以首個方案且未使用額外提示通關，發一枚可收藏徽章與 30 探索經驗，並升一級。下一階同時查驗角色等級和前一階徽章。提示或失誤後仍可通關，回碼頭優先選尚未完成的任務。第二次提交錯誤方案後會顯示分組圖。重複過關不增加已獲徽章的經驗。

九個任務列入工程試玩盤點，正式題數維持 0，選書與學科審核待完成。雲港進度寫在既有遠征 v1 存檔的選用欄位，原有遠征和救援存檔可照常讀取。此難度機制目前只套用於雲港接駁。

TypeScript、54 項單元測試及兩種建置通過。Chrome 通過遠征與雲港 8 組、原有遊戲 11 組和手機算式 3 組情境。四上原有 57 組、181 個作答步驟也重新走完。新增檢查涵蓋手機直橫式、最窄 320px 的觸控、提示後的獨立計分、三階任務及徽章、重新載入、除法直式放大及兩張新圖載入失敗時的操作。孩子的回玩意願和學習遷移成效仍待真實試玩觀察。

### 新增遊戲美術

兩張圖皆用內建 ImageGen 生成後以 WebP 整合。下列為生成時的完整提示。

- Use case: stylized-concept. Game environment background for an original Taiwanese children's fantasy RPG, Zhiguang Academy. Commercial quality painterly 3D fantasy game key art. An inviting floating airship dock at blue hour among creamy luminous cloudbanks, with a brass and dark wood child-friendly fantasy ferry, curved gold-trimmed hull, sail the color of jade, glowing turquoise crystal engine, and lanterns marking a distant harbor gate. Detailed carved stone and astronomical dock architecture, warm amber lantern light balanced with teal and deep indigo, atmosphere of an exciting safe rescue story. Composition: panorama 3:2 with main ship on the right-middle; maintain a low-contrast darker left quarter for the game's live title, keep ship visible in a mobile center crop. No characters necessary, no text, no logos, no lettering, no UI, no watermarks. Highly polished production environment with depth and clean silhouette. [雲港場景](../src/art/quest/cloud-harbor.webp)
- Use case: stylized-concept. Single transparent 2.5D gameplay inventory sprite, full silhouette of the Zhiguang Academy cloud-harbor fantasy passenger airship, a compact floating wooden ferry with curled brass bow, one boldly recognizable curved jade-green sail, golden trim and a bright turquoise crystal propulsion orb. Facing right, shallow three-quarter view, reads clearly at a tiny 56 by 48 pixel gameplay size. Child-friendly polished commercial fantasy RPG style, warmly lit with clean antialiased edges and visible jewel colors, no heavy shadow behind it. Center the complete object in the square with minimal breathing room. Empty transparent surroundings, no background, no ground, no scenery, no labels, no frame, no letters, no logo, no watermark. [透明飛艇造型](../src/art/quest/cloud-ferry.webp)

## 追光夜車・自然光的反射

[本機追光夜車](http://127.0.0.1:4176/fraction-expedition?mission=rail) 從光源出發，玩家直接轉動鏡面，沿著光束觀察哪一段改向、哪一段被岩柱擋住。點亮信號後才能發車。遊戲先讓孩子用操作看見改變，抵達後再把剛才的操作連回反射概念。

學園試玩室首頁可選追光夜車、雲港接駁、潮環救援及浮島分數遠征。各入口使用自己的場景圖，保存中的任務會標示可接續。頁首可直接跳到原有科目練習。[本機冒險首頁](http://127.0.0.1:4176/unit-lab)

| 路線 | 操作與獎勵 |
| --- | --- |
| 月台試車 | 從一面鏡子開始。先發車也行，或者先把現成路徑上的星弦碎片收下。 |
| 雲崖夜橋、月輪天文台 | 兩條支線可自選先後。用連續的鏡面繞過岩柱，並選擇是否把光引向額外碎片。 |
| 碎星祕站 | 兩條支線通車且收集兩枚星弦後解鎖。五面鏡子的光路完成後取得夜車長徽章。可在收藏佩戴，換成金色光束和出航尾光。 |
| 各站回航 | 盤面上下翻轉。信號與岩柱位置會改變，鏡面朝向也跟著翻面。回航可補收未取得的碎片，首次回航另有收藏記錄。 |

盤面使用兩個固定角度的理想反光鏡。光源到鏡面、鏡面到燈之間以直線呈現。鏡面方向是唯一造成轉向的元件，岩柱遮光，燈與碎片接收光。兩個方向彼此相差 90 度，以可操作的實例建立反射方向概念。數光提供觀察步驟，使用提示仍可通車；通車與獨立完成各自記錄。四條路線及翻面回航保留原型身分，正式自然題庫等待學科內容審查。

進度沿用原有遠征存檔和多分頁防護。首次通車給 30 經驗，經驗與星弦均按路線計算一次。手機可觸控每個鏡面，鍵盤可移至鏡面按 Enter 或空白鍵。關閉動態效果時保留靜態光路與到站回饋。出航獎勵全由遊戲內操作取得。

驗證涵蓋 57 項單元測試、TypeScript、預設與本機試玩建置，以及 99 組 Chrome 情境。四上原有 57 組、181 個練習步驟再次全量操作。新玩法驗證四站、兩種方向能到達信號和碎片、分岔順序可自主選擇、祕站條件、回航、徽章影響與進度恢復。瀏覽器另驗證 320px 直式與橫式、鍵盤、減少動態效果及美術載入失敗。孩子是否持續回玩待實際觀察。

### 夜車美術

以下資產使用內建 ImageGen，並轉成適合遊戲載入的 WebP。下列為完整生成提示。

- Stylized-concept production background for a polished original fantasy adventure game for Taiwanese primary school children, Zhiguang Academy. A magical night railway station built into floating islands: a compact gilded sapphire-blue steam-and-crystal locomotive with glowing turquoise headlamp waits at the lantern-lit right-hand platform; ahead a rail viaduct curves over a moonlit turquoise cloud sea towards an observatory and East Asian fantasy towers. Copper and amber lanterns, lavender nebula, weathered stone, gentle mystery, inviting and safe. Rich painterly 3D environment art with real material detail, powerful silhouette, jewel-tone saturated light. 3:2 landscape, ample darker left 35% for live UI heading; all main storytelling and train on middle-right and visible in a shorter center crop. No people required, no UI, no letters, no logos, no watermark. [月夜車站場景](../src/art/quest/night-station.webp)
- Stylized-concept transparent 2.5D RPG sprite, isolated single small fairy railway locomotive for Zhiguang Academy. Full clean right-facing broad side profile, one compact fantasy train engine and no coach, sapphire midnight blue enamel, crafted gold edgework, turquoise glowing headlight crystal, three wheels, little amber windows, subtle steam wisps only if close to silhouette. Friendly, adventurous commercial-quality painterly 3D, high readability at 90 pixels wide, strong silhouette, centered with a little breathing room. Transparent empty surroundings, no scene no rails no ground plane no label no text no logo no watermarks. Output alpha transparency. [追光機車造型](../src/art/quest/night-locomotive.webp)
- Stylized-concept game reward asset, transparent background. One rare Night Conductor medal for a friendly Japanese/Taiwanese-inspired original fantasy railway RPG. A dimensional round midnight-blue enamel medallion set in sculpted gold wings, narrow hanging purple ribbon, center motif glowing pale gold star aligned above a tiny stylized locomotive, cyan crystals at the corners. Premium physically painted 3D game inventory art, clear silhouette and strong value contrast at 64px, straight on, centered, isolated, no ground, no separate objects, no text, no letters, no logo, no UI border. Preserve alpha transparency. [夜車長徽章](../src/art/quest/night-conductor.webp)

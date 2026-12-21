---
version: 1.0
name: Toybox Ink
subtitle: Retro Robot & 2000s Indie Illustration Studio
owner: MeWeAl Studio (千本)
site: https://chingjen-taipei.github.io/
description: "A playful 2000s Taiwanese indie illustration and tin-toy robot aesthetic: crisp comic ink outlines (#13100F / #201512), hard offset print shadows, warm cream and studio-striped surfaces paired with cerulean comic sky (#3C82B3), tin-toy vermilion (#C84B2F), sunset apricot (#FDE3CC), lemon contrail yellow (#F5EC9C), and meadow green (#479362), framed inside matte-black robot bezels, striped parachute canopies, and hand-inked storybook cards."
colors:
  # Core Ink & Frames
  ink: "#13100F"
  ink-espresso: "#201512"
  ink-charcoal: "#282525"
  ink-muted: "#5C534A"
  ink-faint: "#8E8478"

  # Paper & Studio Canvas Grounds
  canvas-cream: "#F7F3E8"
  canvas-ivory: "#F1EFE8"
  canvas-peach: "#FDE3CC"
  canvas-apricot: "#EFD3B7"
  canvas-studio: "#E9E9E9"
  canvas-stripe: "#D6D6D6"
  canvas-taupe: "#CCB69C"
  card-white: "#FFFDF7"

  # Signature Illustration Palette (Sampled from Reference Artworks)
  sky-cerulean: "#3C82B3"
  sky-bright: "#499BCD"
  sky-azure: "#51AADA"
  wave-navy: "#274765"
  robot-red: "#C84B2F"
  vermilion: "#D14A26"
  rust-crimson: "#9F3D2A"
  robot-gold: "#F7C67E"
  ochre-amber: "#ECB363"
  contrail-yellow: "#F5EC9C"
  laser-lemon: "#FDFD9D"
  meadow-green: "#479362"
  sprout-green: "#7CB361"
---

# Design System: Toybox Ink — MeWeAl Studio 個人網站設計風格規範

> 適用範圍：`https://chingjen-taipei.github.io/`（MeWeAl Studio / 千本 個人工作室主站與延伸作品入口頁）
> 視覺靈感：三張 2000s 復古玩具機器人與獨立插畫工作室作品——結合 **Robot 99 降落傘海報**、**黑框機器人螢幕畫框**、以及 **暖橘夕陽巨人機器人繪本** 的手繪線條、玩具塗裝色票與獨立創作者幽默感。

---

## 1. 視覺主題與氛圍（Visual Theme & Atmosphere）

**Toybox Ink** 把個人網站當成一座「會呼吸的復古玩具機器人繪本工作室」。它刻意拒絕冰冷的現代 SaaS 漸層與毛玻璃套版，改以 2000 年代台灣獨立插畫／Flash 創意網站的純粹手感，讓每個 App 作品像架上精心塗裝的復古鐵皮玩具或漫畫收藏卡。

三個一眼就能認出的風格基因：

1. **粗黑手繪漫畫描邊 + 硬偏移印刷陰影（Bold Comic Ink & Hard Offset Shadow）**
   所有主要容器、按鈕、徽章與角色插圖皆採用 `2px–3px` 深墨黑描邊（`#13100F` / `#201512`），搭配 `3px–5px` 零模糊硬陰影（`box-shadow: 4px 4px 0 #13100F`），按壓時實體位移 `translate(2px, 2px)`，像按下真實的復古按鍵或翻動厚紙繪本。
2. **高辨識度的玩具箱原色組（Toybox Tri-Chromatic Pop）**
   以柔和暖紙（`#F7F3E8` / `#FDE3CC`）或工作室斜線灰底（`#E9E9E9`）為舞台，讓四組飽和但帶復古印刷溫度的插畫色彩跳出來：**晴空藍（`#3C82B3` / `#499BCD`）**、**鐵皮朱紅（`#C84B2F` / `#D14A26`）**、**火箭尾焰檸檬黃（`#F5EC9C` / `#FDFD9D`）**、以及 **草地翡翠綠（`#479362` / `#7CB361`）**。
3. **玩具造型畫框與動態插畫語彙（Playful Hardware & Comic Motifs）**
   - **黑框機器人螢幕（Robot Monitor Bezel）**：霧面純黑厚邊框（`#13100F`）、頂部雙小機器人剪影（`o o` / `x x` 雙眼）、左右手臂與雙腳底座、螢幕左上角斜切玻璃反光。
   - **紅白條紋降落傘／遮陽篷（Parachute Canopy）**：朱紅（`#D14A26`）與象牙白（`#F1EFE8`）交替條紋、金色內襯（`#ECB363`），作為頁首裝飾或主視覺冠頂。
   - **放射漫畫速度線與雲朵波浪（Comic Rays, Clouds & Waves）**：主視覺後方搭配放射短虛線、手繪蓬鬆白雲、深海軍藍海浪白沫、微斜編號金屬徽章（`NO.01`–`NO.07`）。

---

## 2. 完整色彩系統與角色分工（Color Palette & Roles）

### 2.1 畫布與卡片層（Surfaces & Grounds）

| Token | Hex | 來源與用途 |
|-------|-----|-----------|
| `--ti-canvas-cream` | `#F7F3E8` | 暖象牙繪本紙底（主內容區預設背景，不刺眼） |
| `--ti-canvas-ivory` | `#F1EFE8` | 降落傘白條紋、次要面板、次級按鈕底色 |
| `--ti-canvas-peach` | `#FDE3CC` | 夕陽蜜桃天空底（暖系繪本主題首屏背景） |
| `--ti-canvas-apricot` | `#EFD3B7` | 夕陽橘雲帶、暖色漸層過渡與邊欄底 |
| `--ti-canvas-studio` | `#E9E9E9` | 工作室斜線展示牆底色（搭配 `#D6D6D6` 45° 細斜紋） |
| `--ti-canvas-taupe` | `#CCB69C` | 復古暖卡其結構側條、建築剪影框與書背色 |
| `--ti-card-white` | `#FFFDF7` | 作品卡片與主內容白底（永不使用純冷白 `#FFFFFF`） |

### 2.2 墨線與文字（Ink & Typography）

| Token | Hex | 用途 |
|-------|-----|------|
| `--ti-ink` | `#13100F` | 機器人黑框、主標題、卡片粗描邊、硬陰影本體 |
| `--ti-ink-espresso` | `#201512` | 暖焦糖黑墨線（暖夕陽風格中的溫潤描邊與正文） |
| `--ti-ink-charcoal` | `#282525` | 內文深灰黑、螢幕框高光次層 |
| `--ti-ink-muted` | `#5C534A` | 副標題、裝置支援標籤、說明小字 |
| `--ti-ink-faint` | `#8E8478` | 編號次要註解、未選中分頁、停用狀態 |

### 2.3 品牌插畫重點色（Hero Illustration Accents）

| Token | Hex | 角色定位 |
|-------|-----|---------|
| `--ti-sky-cerulean` | `#3C82B3` | 晴空藍主視覺底、鎖屏/動態島重點標註、科技類作品徽章 |
| `--ti-sky-bright` | `#499BCD` | 亮晴空藍高光、波浪中層、互動 hover 輔助 |
| `--ti-wave-navy` | `#274765` | 深海浪底、底部導覽或深色模組底座、睡眠類徽章 |
| `--ti-robot-red` | `#C84B2F` | 鐵皮機器人主紅、降落傘條紋、熱血焦點標籤 |
| `--ti-vermilion` | `#D14A26` | 夕陽紅日、紅蘿蔔橘紅、核心警示與新年紅字強調 |
| `--ti-rust-crimson` | `#9F3D2A` | 暮色紅夜空、深紅底板、卡片書籤旗 |
| `--ti-robot-gold` | `#F7C67E` | 黃金巨人機器人主色、溫潤重點徽章 |
| `--ti-ochre-amber` | `#ECB363` | 降落傘內層金、金屬螺絲、復古按鈕立體底 |
| `--ti-contrail-yellow` | `#F5EC9C` | **主要行動按鈕 CTA（App Store 下載鍵）底色**、火箭尾焰、月亮高光 |
| `--ti-laser-lemon` | `#FDFD9D` | 亮檸檬黃閃光點、微高光標籤 |
| `--ti-meadow-green` | `#479362` | 草地山丘深綠、線上運作狀態（Live / app-ads.txt 認證） |
| `--ti-sprout-green` | `#7CB361` | 嫩芽翠綠、健康/步數/護眼類作品徽章 |

### 2.4 7 款作品專屬玩具銘牌色（App Plate Rotation）

每款 App 配有一張含手繪線條圖示與編號（`01`–`07`）的復古玩具銘牌，色彩直接對應三張插畫色盤，避免鄰近重複：

1. **01 敲醒 WakeMotto** — 火箭檸檬黃 `#F5EC9C` + 朱紅警鈴點綴 `#D14A26`
2. **02 守護睡眠 SleepProof** — 深海浪夜藍 `#274765` + 彎月淡黃 `#F5EC9C`
3. **03 脆爆 ThreadsBar** — 鐵皮朱紅 `#C84B2F` + 象牙白條 `#F1EFE8`
4. **04 五十分五十步** — 草地嫩綠 `#7CB361` + 紅蘿蔔橘 `#D14A26`
5. **05 國一三視圖** — 晴空藍 `#499BCD` + 黃金積木 `#F7C67E`
6. **06 框拍 PoseFrame** — 霧黑取景框 `#13100F` + 嫩芽合焦綠 `#7CB361`
7. **07 存股記帳 SaveFolio** — 暖金琥珀 `#ECB363` + 深海墨線 `#274765`

### 2.5 深色模式（Toybox Night Mode）

保留玩具墨線與高對比手感，切換至「深夜工作室畫桌」色盤：
- 背景畫布：`#181A20`（深夜海浪藍黑）或 `#1C1816`（焦糖墨黑）
- 卡片底面：`#23262E` / `#28221F`，描邊改用暖奶油線 `#E8DEC8`（`2px`）或高對比墨線加柔光邊
- 硬偏移陰影：`#0A0908`
- 主文：`#F6F1E4`，次文：`#B8B0A0`
- 行動按鈕維持 `--ti-contrail-yellow`（`#F5EC9C`）配黑字 `#13100F`，確保黑底上依然瞬間吸睛。

---

## 3. 字體與排版系統（Typography）

### 3.1 字體家族（Font Stacks）
- **繁體中文主體與標題**：`"PingFang TC"`, `"Noto Sans TC"`, `"Hiragino Sans TC"`, `-apple-system`, `sans-serif`（嚴格使用 `PingFang TC`，絕不使用 `PingFang SC`）。
- **復古玩具標題與編號（Display / Robot Numbers）**：`"Trebuchet MS"`, `"Arial Rounded MT Bold"`, `"SF Pro Rounded"`, `"PingFang TC"`, `sans-serif` — 圓潤紮實、帶 2000s 遊戲標題與玩具包裝箱質感。
- **工作室微標籤與型號（Micro Spec / Tag）**：`ui-monospace`, `"SF Mono"`, `"Menlo"`, `"PingFang TC"`, `monospace` — 用於 `【 MEWEAL 】`、`NO.01`、`0:08`、`v2027`、`app-ads.txt`，呼應圖二左側印刷微字美學。

### 3.2 字級階層（Type Scale，以 390–440px 手機寬度為基準）

| 角色 | 字體與粗細 | 字級 | 行高 | 備註 |
|------|-----------|------|------|------|
| Studio 品牌大標 | Rounded / PingFang TC 800 | `20–24px` | `1.15` | 字距 `-0.02em`，可加微字陰影 |
| 主打作品標題 | PingFang TC 800 | `20–22px` | `1.2` | 例：「敲醒 WakeMotto」 |
| 主打文宣大字 | PingFang TC 600 / 800 | `15.5–16.5px` | `1.55` | 內含紅字 `#D14A26`、粗黑、晴空藍 `#1D5FD6` / `#2B6CB0` 重點詞 |
| 區塊標題 | PingFang TC 800 | `18–20px` | `1.2` | 左側搭配小方塊/機器人點綴圖示 |
| App 卡片名稱 | PingFang TC 800 | `15–16px` | `1.25` | 單行截斷，清晰直覺 |
| App 一句話介紹 | PingFang TC 500 | `12–12.5px` | `1.35` | `--ti-ink-muted` |
| 膠囊按鈕 / 分頁 | PingFang TC 700 | `11.5–13px` | `1.2` | 搭配粗墨框 |
| 編號與型號微字 | Mono 700 | `9.5–11px` | `1.2` | `letter-spacing: 0.06em`，大寫 |

---

## 4. 三種主題變體對應（Three Template Directions）

為讓個人網站能依照心境或改版方向挑選最合適的舞台，本設計系統規範三種完全相容同一色票與規範的版型方向：

1. **樣板 A — `Robot 99` 復古玩具降落傘海報風（Sky Comic & Parachute）**
   - 錨點參考：**圖三（Robot 99）** + 圖一暖紙細節。
   - 構造：晴空藍（`#3C82B3`）放射速度線頁首 + 紅白條紋降落傘花邊頂飾 + 暖象牙漫畫紙主體（`#F7F3E8`）+ 粗黑框硬陰影卡片 + 檸檬黃火箭尾焰 CTA。
   - 氣質：最活潑、最有熱血創意能量，一眼記住獨立開發者靈魂。
2. **樣板 B — `Robot Monitor` 黑框機器人展示窗風（Black Bezel & Studio Stripes）**
   - 錨點參考：**圖二（黑框機器人畫框 + 斜線展示牆）**。
   - 構造：45° 細斜線工作室亮灰牆面（`#E9E9E9` / `#D6D6D6`）+ 主打影片直接嵌在「有小頭、手臂與雙腳的霧黑機器人螢幕」內（附左上角斜切玻璃反光）+ 畫廊收藏卡式 App 列表 + 側邊印刷微標 `【 MEWEAL 】`。
   - 氣質：最具設計感與藝廊精裝質感，視覺焦點高度集中在主打影片與作品卡片。
3. **樣板 C — `Sunset Giant` 暖橘夕陽繪本故事集風（Warm Peach Storybook）**
   - 錨點參考：**圖一（暖蜜桃夕陽 + 黃金巨人機器人 + 翠綠山丘 + 暖卡其側框）**。
   - 構造：暖蜜桃夕陽天空頁首（`#FDE3CC` 疊淡橘雲帶、紅太陽、白雲與翠綠波浪草丘）+ 暖卡其書背外框（`#CCB69C`）+ 焦糖墨線繪本卡片（`#201512`）+ 柔和日系台灣獨立插畫溫度。
   - 氣質：最溫暖、親和、治癒，同時保留清晰的 App Store 下載轉換動線。

---

## 5. 核心元件規範（Component Specifications）

### 5.1 卡片（Toybox Card）
- 背景：`#FFFDF7`
- 邊框：`2px solid var(--ti-ink)`
- 圓角：`14px–18px`
- 陰影：`4px 4px 0 var(--ti-ink)`（靜態），hover 上浮 `-1px, -1px` 陰影增至 `5px 5px 0`，點擊下壓 `translate(2px, 2px)` 陰影縮至 `2px 2px 0`。

### 5.2 主行動按鈕（App Store CTA Pill）
- 背景：`--ti-contrail-yellow`（`#F5EC9C`）
- 文字：`#13100F`，`PingFang TC 800`
- 邊框：`2px solid #13100F`
- 圓角：全膠囊 `9999px` 或微復古圓角 `10px`
- 陰影：`2px 2px 0 #13100F`，按壓塌陷至 `0 0 0`。

### 5.3 主打 9:16 影片舞台（WakeMotto Promo Stage）
- 維持首屏一眼可見：左 9:16 靜音自動循環影片（點擊開啟全螢幕有聲 Lightbox，右下獨立靜音切換鈕 + 底部黃色進度條），右標題 + 2027 新年新希望重點文案 + 雙操作鍵（App Store 下載 / 放大看完整影片）。
- 影片框加粗墨邊框（`2.5px`）與左上角 `REC 0:08` 膠囊標記。

### 5.4 分類篩選條（Comic Tabs）
- 支援 `全部 (7)` 與 7 款作品獨立篩選，並支援 `?app=<slug>` 網址深度連結。
- 選中態：朱紅（`#C84B2F`）或晴空藍（`#3C82B3`）或墨黑（`#13100F`）實心粗框膠囊 + 硬陰影；未選中態：暖紙白底 + 細墨框。

### 5.5 彩蛋互動小遊戲（Robot Hoops 投籃機）
- 保留原站紙上小籃球物理引擎，將籃球改為朱紅/琥珀復古手繪籃球、籃板與星星粒子改用檸檬黃 `#F5EC9C` 與晴空藍/墨黑線條，並記錄 `localStorage` 最高分。

### 5.6 頁尾與品牌衛生（Studio Footer & Identity Hygiene）
- 工作室名稱固定為 **`MeWeAl Studio`（千本）**（`A` 必大寫）。
- 聯絡信箱固定為 **`meweal.studio@gmail.com`**。
- 頁尾保留 `app-ads.txt` 綠燈認證列（`https://chingjen-taipei.github.io/app-ads.txt`）。

---

## 6. 版面結構與響應式原則（Layout & Responsive）

- **行動優先窄欄舞台（Mobile-First Showcase）**：手機全寬（左右留白 `14px–18px`），平板與桌機居中為 `max-width: 480px–540px` 的精緻海報／畫冊欄位，讓桌機瀏覽者也能看到周圍的插畫背景舞台（晴空放射紋、斜線展示牆、或暖卡其繪本框），絕不拉成鬆散空洞的寬螢幕文字表單。
- **首屏轉換率原則**：頁首高度精簡，確保手機 390×844 / 430×932 打開第一眼就能同時看見 **品牌頭銜 + WakeMotto 2027 影片主打卡 + App 篩選條與第一款作品卡片**。
- **Safe Area**：完整支援 `env(safe-area-inset-top)` 與 `env(safe-area-inset-bottom)`，底部固定導覽列不遮擋內容。

---

## 7. Do's & Don'ts

### Do（必須堅持）
- 每一張主要卡片與按鈕都帶清晰深墨描邊（`2px–2.5px`）與乾脆的硬偏移陰影。
- 保留 2000s 手繪玩具幽默細節：小螺絲鉚釘、編號 `01`–`07`、小雲朵、星星閃點、條紋邊飾或機器人剪影。
- 維持三張參考圖的復古溫潤高彩配色，讓畫面像一幅印刷精美的插畫明信片。
- 所有圖示以手繪感粗線 SVG 呈現，線端一律 `stroke-linecap="round"` 與 `stroke-linejoin="round"`。

### Don't（絕對避免）
- 避免柔和模糊的現代大面積投影（`blur 24px` 玻璃感）或霓虹賽博龐克紫粉漸層。
- 避免純冷白 `#FFFFFF` 大底色造成廉價塑膠感，一律使用 `#FFFDF7` / `#F7F3E8` / `#E9E9E9`。
- 避免同時把紅、藍、黃、綠全鋪滿整頁背景：大背景只能選一種舞台底色，高彩留給標題徽章、條紋點綴、銘牌與按鈕。
- 避免任何未經授權的個人信箱外流，全站僅允許 `meweal.studio@gmail.com`。

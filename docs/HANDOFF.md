# br-aluguel-igpm 專案交接

## 專案定位與地區標記
- **產品名稱**：Reajuste e Multa de Aluguel（BR Rent Reajuste & Fine / 巴西租屋調漲與解約違約金）
- **Slug / Repo**：`br-aluguel-igpm` / `peterkuo/br-aluguel-igpm`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`BR`**（公開清單 `webApps` 標記 `data-region="BR"`）。
- **語系政策**：依規格，Beta 期產品內文 UI 提供 `pt` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附巴西地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps` 與 `#feedback` 精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-aluguel-igpm --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-aluguel-igpm
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：已完成本機開發、全數驗收與本機 `main` 分支提交（尚未建倉／推送）。
- **待辦交接**：**待 GH 發布員統一建倉、推送、啟用 Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="BR"` 與 `Beta` 標籤）**。
- **目標正式網址**：`https://peterkuo.github.io/br-aluguel-igpm/`
- **Local 測試清單**：已透過 `catalog.mjs --add br-aluguel-igpm "BR Rent Reajuste & Fine"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `180/192/512` PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` IPCA/IGP-M 調漲與 Lei 8.245/91 Art. 4º 比例違約金、期滿無固定期歸零、雇主調職豁免、`(A)` 類 `pt`+`en` 語系回退、18 語系 `directory-names.json`、離線雙導流白名單、`#share`/`#moreApps` 位置與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs br-aluguel-igpm --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs br-aluguel-igpm`：PASS（5/5 gates）
- 無頭 Edge 深度 DOM 與 `file://offline.html` 檢驗（`1280x800` 桌面與 `390x844` 手機、Reajuste / Multa 雙分頁與 `?` 彈窗、手機全按鈕 ≥ 44×44px、`file://offline.html?lang=pt`）：ALL PASS（0 溢位、0 error）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／財務意見」。
- 法規常數與來源：
  - 巴西租賃法 *Lei do Inquilinato*（Lei nº 8.245/1991, Art. 4º 比例違約金與雇主調職豁免；Art. 18 年度調整／自由協商；Plano Real 年調原則）。
  - 2025–2026 官方參考指數：IBGE **IPCA**（12 個月參考 `4.82%`；2025 年收盤 `4.26%`）與 FGV **IGP-M**（12 個月參考 `6.26%`；2025 年收盤 `-1.05%`）。

## 已知限制與下一步
- 各租約周年月份對應的實際 12 個月累積 IPCA / IGP-M 依 IBGE / FGV 當月公告為準，使用者可透過「Personalizado / Custom %」手動微調確切數值。
- 待轉正（移除 `Beta`）前可補齊全 18 語系 UI 翻譯、5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T00:40:42.998Z
- **GitHub 儲存庫**：https://github.com/peterkuo/br-aluguel-igpm（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/br-aluguel-igpm/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs br-aluguel-igpm --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

- 2026-12-29 v003 本機候選 BR-ALUGUEL-IGPM-P1-001。依原數值欄有效範圍與原步距對齊滑桿，驗原例、端點、相鄰、反向、恢復與離線。未提交、未發布，待獨立複驗。

- T3 phase9 v003，本機靜態修正 css-grid-unbounded-single-col、css-top-gap-double-safe-area、header-language-select、missing-data-region。網頁與離線測試見 phase9/T3/br-aluguel-igpm.json。LAW_META 與複核提示待查證，未找到原有 reviewDue，未推定日期或更動公式。未提交或發布，待獨立複驗。

## 2027-01-01 `v003` R274 R0 雙核＋`calculator-kit` L1 同位取代完成
- **階段一（R274 R0 獨立雙核）**：`docs/LAW-SPEC.md` 補齊 Lei nº 8.245/1991（Art. 4º 比例違約金＋`ou, na sua falta, a que for judicialmente estipulada`＋異地調職＆30 日書面通知雙條件、Art. 17–19、Art. 46 §1º、排除 Art. 54-A §2º）、Lei nº 9.069/1995 Art. 28、Lei nº 10.192/2001 Art. 2º、IBGE IPCA / FGV IGP-M 2026-11／2026-12／2025-12 一次官方法源與 7 筆（9 情境）獨立手算算例；經獨立 `R0 Law Auditor` 子代理雙核通過並標記 **`R0-VERIFIED`**，`node tools/check-law-spec.mjs br-aluguel-igpm --require-r0-verified` 綠燈（0 error / 0 warn）。
- **階段二（12 步同位取代）**：完整保留未提交的 `v003` 修補（`BR-ALUGUEL-IGPM-P1-001` `syncAmountRange`、`T3 phase9` CSS／`data-region="BR"`／`#language` 入彈窗）零閹割；新建 `tools/calculator-kit/descriptor.json`（R254 A+C 純 L1 JSON）與 `tools/oracles/index.json`（9 獨立 Oracle＋7 項 R230 探針），編譯產出 16 個單庫自足檔案（`calc-kit.js`、`calc-descriptor.js`、`calculator-kit.lock.json` 等）；`calc.js` 改為呼叫 `CalculatorKit` 精確 `BigInt` 引擎之薄轉接層並導出 `LAW_META`；補齊 `floorAtZeroIfNegative` 零底線條款開關（預設 `false` 保留負指數負號）、`ratePct` 擴為 `[-50, 100]`、越界撤回結果、`#lawReviewBanner` 跨期黃條、`nov/2026` 參照月標示、`employerTransfer` 雙條件文字與桌機 `1280×800` 雙欄一屏零捲動版面；保留 `br-aluguel-igpm.state.v1` 與 `br-aluguel-igpm.language` 儲存鍵無損遷移（`sw.js` 納入 `calc-kit.js`/`calc-descriptor.js`，重建 `offline.html`）。
- **階段三（硬防線＋三方對拍＋評審團 2.1）**：
  - 三方對拍（舊浮點引擎 × `calculator-kit` × 獨立 `BigInt` Oracle）：**2,200/2,200 Oracle 驗證通過、8,800/8,800 不變式通過、0 退步、0 未決差異、抓出並修正 178 筆舊缺陷**（含 `floorAtZeroIfNegative` 缺口、`-50..-30.01` 截斷及 `R$ 125 × 6.26%` IEEE-754 浮點 `132.82 → 132.83` 半分錢誤差）。
  - 雙向遷移與回退演練：`passed: true`（舊版 v1 缺 `floorAtZeroIfNegative` 無損讀取、預設 `false`）。
  - `node --test tools/verify.mjs`：**19/19 PASS**
  - `node tools/verify-calc-app.mjs br-aluguel-igpm --require-law-spec --smoke`：**`ok: true`**（9 Oracle、7 R230、browser policy PASS、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 關**）。
  - 實機 CDP 驗證（Chrome headless，R221／R115／R160）：桌機 `1280×800` 雙分頁皆 `scrollH = 800` 零捲動、手機 `390×844` `<header>` `44px` 單行且 0 顆小於 `44px` 按鈕、`P1-001` `30 → 29.9 → 30` 通過、`-1.05%` 負號保留／`Piso 0%` 開關／`-150%` 撤回恢復／`file://offline.html` 全通過。
  - 獨立唯讀評審團 2.1 實看 6 張截圖：**`92 / 100`（PASS，0 P0 / 0 P1，`R105`/`R110`/`R053`/`R098`/`R099`/`R203` 全綠）**。
- **轉正前可選 P2 打磨清單（不阻擋本次 `v003` 換代）**：
  1. `pt` 模式下 `#rateDown`/`#rateUp` 小數點號 `−0.5%`/`+0.5%` 與 `aria-label` 本地化為 `−0,5%`/`+0,5%`。
  2. `#toast` 依 `R137` 移至頂部安全區，`dialog form` 補 `position: sticky; top: 0`（`R094`）與 `max-height: calc(100dvh - 1.5rem)`。
  3. `#totalMonths`/`#elapsed` 補與 `#rent`/`#rate` 一致之結果撤回提示，並收斂桌機 `#copySummary` 過寬長條比例及 `og:image`。
- **法規複核提醒**：`LAW_META.reviewDue = 2027-01-15`（屆時 IBGE 將發布 `2026-12` IPCA）。

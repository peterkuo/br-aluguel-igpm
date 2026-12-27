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

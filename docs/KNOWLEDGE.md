# br-aluguel-igpm 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `br-aluguel-igpm` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓巴西租屋族與房東在手機上 1 秒試算年度租金調漲（IPCA vs IGP-M 差異與 12 個月影響），並算清提前解約依《租賃法》（Lei do Inquilinato）第 4 條「依剩餘月數比例計算」的法定上限違約金，避免被收取違法全額罰金。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`BR`)**：僅針對巴西租賃法規與通貨膨脹指數設計，公開清單標記 `data-region="BR"`。
- **語系規則**：Beta 期內文 UI 提供 `pt`（目標國母語）＋ `en`（英文），其餘首選語言依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **雙導流按鈕歸位 (R053)**：純個人／家庭試算工具，`#share` 放「？」說明彈窗頂端、`#moreApps` 放「？」彈窗底部（`#feedback` 旁），主頁保持極簡。
- **100% 本機試算＋明確免責**：所有金額與租約天期只存本機 `localStorage`，零上傳、零外部 CDN，並在結果區與「？」頁面明示「僅供本機試算參考，非正式法律／財務意見」與 2025–2026 法規來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Brazil Lei do Inquilinato annual rent adjustment (IPCA / IGP-M) and proportional early-termination penalty (multa proporcional aos meses restantes)」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜為何同屏提供 IPCA 與 IGP-M 對照｜巴西傳統租約多綁定 FGV 的 IGP-M（波動劇烈），近年大量房客協商改採 IBGE 官方 IPCA；預設以 `4.82%` (IPCA) 與 `6.26%` (IGP-M) 作 2025–2026 參考值並允許自訂負數通縮率（例如 2025 IGP-M 收盤 `-1.05%`），直接量化「改用 IPCA 一年省下多少黑奧 (R$)」。
- `2026-12-27`｜Art. 4º 比例違約金與兩大零罰金情境｜依 Lei nº 8.245/1991 Art. 4º，即使合約寫死 3 個月違約金，提前解約也只能按 `(Multa Integral / Meses Totais) × Meses Restantes` 比例計收；若合約已滿原定期限轉為不定期（prazo indeterminado），或因雇主調職（Art. 4º § único，附 30 天書面通知）解約，法定違約金皆為 `R$ 0,00`。
- `2026-12-27`｜離線封存與雙白名單相容｜`tools/history.mjs` 与 `tools/verify.mjs` 要求 `#moreApps` 與 `#feedback` 屬性順序與精確網址完全匹配，且不允許主頁出現外部導流連結。
- `2027-01-01`｜`calculator-kit` L1 同位取代與 `BigInt` 精度真相｜`calc.js` 轉接至編譯後的 `calc-kit.js`＋`calc-descriptor.js`（純 L1 JSON），消除 `R$ 125 × 6.26%` 舊版 IEEE-754 浮點誤差（`132.82 → 132.83`）。`ratePct` 採 `[-50, 100]` 並新增 `floorAtZeroIfNegative`（預設 `false` 保留負數降租負號，避免沉默條款被誤鎖）；輸入越界（如 `-150%`）時撤回輸出而非靜默夾值。
- `2027-01-01`｜`Lei 8.245/1991` Art. 4º 原文與參考月揭露｜無約定違約金時法條明定「或由法院核定（`ou, na sua falta, a que for judicialmente estipulada`）」，不等於保證免罰；`employerTransfer` 免罰須同時滿足「異地調職」與「提前 30 日書面通知」；內建預設明標 `nov/2026`（IPCA `4.82%` / IGP-M `6.26%`），不冒充即時查詢日數值，`2026-12` IGP-M `6.73%` 與 `2025-12` `-1.05%` 列入說明供自訂輸入；`history.mjs` 正則會誤抓 `const src =`，JS 變數避免使用 `src =`／`href =`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜共用「目前月租 (R$)」搭配雙分頁切換｜將「Reajuste Anual（年調漲）」與「Multa Rescisória（解約違約金）」做為頂部兩枚單手分頁，共用同一個月租輸入框，避免重複輸入且維持 80/20 首屏克制。
- `2026-12-27`｜純內聯 SVG 線性遞減曲線｜Multa 分頁以無依賴內聯 SVG 繪製從第 0 月至合約期滿的違約金遞減曲線，手機可直接點擊曲線跳選已履約月數。
- `2027-01-01`｜桌機 `1280×800` 雙欄一屏＋手機單行 `44px` 頂列｜保留 `br-aluguel-igpm.state.v1` 與 `BR-ALUGUEL-IGPM-P1-001` 滑桿步進錨點（`syncAmountRange`），桌機雙分頁皆 `800px` 零捲動，通過 R0 雙核（`R0-VERIFIED`）與評審團 2.1 `92/100`。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）

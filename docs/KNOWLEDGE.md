# br-aluguel-igpm 專案知識庫

> 最後壓縮日期：2026-12-27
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

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜共用「目前月租 (R$)」搭配雙分頁切換｜將「Reajuste Anual（年調漲）」與「Multa Rescisória（解約違約金）」做為頂部兩枚單手分頁，共用同一個月租輸入框，避免重複輸入且維持 80/20 首屏克制。
- `2026-12-27`｜純內聯 SVG 線性遞減曲線｜Multa 分頁以無依賴內聯 SVG 繪製從第 0 月至合約期滿的違約金遞減曲線，手機可直接點擊曲線跳選已履約月數。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）

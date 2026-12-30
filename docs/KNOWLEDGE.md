# 專案知識庫 (`pt-passe-verde`)

## 🎯 願景、憲法與真人原話

- 聚焦葡萄牙通勤族 2026 年最常見決策：**CP Passe Ferroviário Verde (€20/30d)**、**navegante® (Municipal €30 / Metropolitano €40 / +65 €20)**、**兩者組合**與**Metro/Carris Zapping (€1,72) / Simples (€1,90)＋CP 單程票**的四向 30 天總成本比對。
- 嚴守 R266 護欄：全程 `BigInt` 歐元分（`moneyDigits: 2`）、`lookup.exact`、`traceRuleVal` 納入 `DERIVED_OUTPUT_IDS`、無效草稿同步撤回所有衍生輸出與動態標籤、`weekdayDays (0..5) + weekendDays (0..2) <= 7`、平手感知文案與動態亞軍名稱、預設拒絕分享（`privacy.share: "none"`）。

## 💡 給人看的技術真相與決策依據

- **為何要比較「四向策略」而非單純比三張票？** 因為 Passe Ferroviário Verde **不涵蓋**里斯本地鐵與 Carris 公車，而 navegante® **不涵蓋** AML 以外的 CP Regional / Intercidades；對跨區通勤族而言，真正最省的方案往往是「Passe Verde + Zapping」（重鐵路輕市區）或「Navegante + Passe Verde」（重鐵路重市區）。將 4 個選項完整並列，4 組快速情境也自然對應 4 個不同勝出者。
- **2026-01-01 Metro Lisboa / Carris 偶發票價上調**：Zapping 從 2025 年的 €1,66 調漲至 €1,72，Bilhete Simples 從 €1,85 調漲至 €1,90；而 Navegante 月票維持凍漲（€30 / €40 / €20），因此 2026 年損益平衡趟數略降（Municipal + Zapping 為 18 趟，Municipal + Simples 為 16 趟）。
- **零單程票價防除以零**：`cpSingleFareCents` 允許 `0,00 €`（如零 CP 行程或邊界測試），在 `descriptor.json` 中透過 `safeCpFareDivisor = max(checkedCpSingleFareCents, 1)` 搭配 `logic.if` 回傳 `breakEvenCpTrips = 0`，避免除零錯誤。

## ⭐ 核心決策與踩坑解法

- `calculator-kit` 的 `type: "money"` 輸入欄位在 `descriptor.json` 的 `default` 與 `oracles/index.json` 的 `input` 須傳入十進位字串（依 `format.decimal: ","` 如 `"7,50"`），`min`/`max` 與 `expected` 則為最小單位整數（歐元分字串如 `"750"`）。
- `calc.js` 的 `parseEurCentsStrict` 同時接受逗號（`7,50`）與小數點（`7.50`）方便葡語／英語鍵盤輸入，並嚴格拒絕千分位空白、負數與超過 2 位小數。

## 📥 近期收件區

- `2026-12-30`：初版 `v001 · Beta` 建置完成（16 組獨立手算 Oracle + 8 組 R230 Probe）。

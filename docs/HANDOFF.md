# 交接紀錄 (`pt-passe-verde`)

- **狀態**：`v001 · Beta` 已完成 Codex Round-2 獨立官方法規與程式碼審核（`95/100 PASS: 0 P0 / 0 P1`，18/18 Oracles）、本機 `main` commit 與 Local `catalog.mjs` 登記，待 GH 發布員單線建倉、推送與投遞 `directory-queue`。
- **分類**：`(A)` 類硬法規地區限定（`data-region="PT"`，`PT-11`，`Europe/Lisbon`，`EUR` 歐元分 `BigInt`）
- **測試覆蓋矩陣**：[tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`，`checkedVersion: "v001"`）
- **母版與護欄**：對齊 `se-sl-kort` 與 `fr-navigo`（`calculator-kit` 1.0.0 + 全套 R266 護欄）

## 2026 官方費率核對摘要

- **Passe Ferroviário Verde**（[cp.pt](https://www.cp.pt/info/w/ferroviario-verde)）：`2024-10-21` 首推、`2026-09-27` 擴展 CP Urbanos、`2026-11-30` 支援 Fertagus 數位卡；€20,00 / 30 連續日（60 天 €40 / 90 天 €60）；含 CP Regional、InterRegional、Intercidades 2 等艙（發車前 24 小時內免費劃位，每日最多 2 趟）及 CP Urbanos；**明確揭露不含里斯本地鐵、Carris、Transtejo、Alfa Pendular、1 等艙、IC-E、Celta 與 Elvas–Badajoz**。CP 參考票價：Regional Lisboa–Santarém €7,50、Intercidades 2 等艙 Lisboa–Porto **€28,05**。
- **navegante®**（[navegante.pt](https://www.navegante.pt/)，日曆月、2025–2026 凍漲）：Municipal €30,00/月、Metropolitano €40,00/月（含 Carregado/Jerumelo 等 AML CP 走廊；輸入之 CP 趟數明確限定為 AML 以外行程）、+65 €20,00/月（65 歲以上），並新增可選 **Sub23 / 免費（`€0`）** 級距（涵蓋 ≤23 歲 Metropolitano 與里斯本稅籍 65 歲以上 Urbano）。
- **Metro Lisboa / Carris 偶發票價**（[metrolisboa.pt](https://www.metrolisboa.pt/comprar/tarifarios/)，自 **`2026-01-01`** 生效）：Zapping €1,72（明確揭露為單一營運商單向計次，Carris ↔ Metro 轉乘各扣 €1,72）、Bilhete Simples €1,90（含 60 分鐘跨營運商轉乘）、Contactless €1,92、24h €7,25。年化採 12 × 30 天（360 天 vs 365 天日曆年）。

## 驗收狀態

- `upgrade-fleet.mjs --apps pt-passe-verde --rebuild-offline --verify --smoke`：**PASS**（`ok: true`, `upgraded: true`, `offlineRebuilt: true`, `verified: true`）
- `node --test tools/verify.mjs`：**22/22 PASS**
- `test-profile.mjs --require-confirmed`：**PASS**（`R219 planned v001 general`）
- `stability-lint.mjs --strict`：**PASS（0 error, 0 warn）**
- `stability-smoke.mjs`：**PASS（8/8 gates）**
- 18 組獨立手算 Oracle（`PT-PV-01`–`PT-PV-18`，含 `Sub23 / €0` 免費方案與 Lisboa–Porto €28,05 驗證）＋ 8 組 R230 Probe（1 amount + 4 field + 3 boundary）全綠
- 雙端（桌機 `1280×800` 一屏無捲動、手機 `390×844` 頂列 44px 無溢位）、A4 列印與離線單檔截圖已完成檢查（存於 scratch，不入庫）

# Passe Ferroviário Verde vs. Navegante (`pt-passe-verde`)

葡萄牙 2026 年 CP **Passe Ferroviário Verde**（€20,00 / 30 天；60 天 €40 / 90 天 €60）與里斯本都會區 **navegante®**（Municipal €30,00、Metropolitano €40,00、+65 €20,00）及 Metro Lisboa / Carris 單程票／Zapping 損益試算工具。

- **版本**：`v001 · Beta`（`(A)` 類地區法規工具，`data-region="PT"`，`PT-11`，`Europe/Lisbon`）
- **UI 語言**：`pt`（葡萄牙文）與 `en`（英文）；公開目錄 18 語見 [tools/directory-names.json](tools/directory-names.json)
- **幣別與精度**：ISO 4217 `EUR`，全程 `BigInt` 歐元分（`moneyDigits: 2`、`HALF_UP`/`CEIL`）
- **隱私預設**：100 % 本機離線運算；預設分享僅含公開網址（`privacy.share: "none"`），勾選 `#shareIncludeScenarioBtn` 才附帶個人情境 `#-link`

## 2026 官方費率來源

| 方案／票種 | 2026 官方費率 | 生效日與適用範圍 | 官方來源 |
| --- | --- | --- | --- |
| **Passe Ferroviário Verde** | **€20,00 / 30 天（連續日）**（60 天 €40 / 90 天 €60） | `2024-10-21` 首推、`2026-09-27` 擴展涵蓋 CP Urbanos、`2026-11-30` 支援 Fertagus 數位卡；涵蓋 CP Regional、InterRegional、Intercidades 2 等艙（發車前 24 小時內免費強制劃位，每日上限 2 趟）及里斯本／波多／科英布拉 CP Urbanos；**不含**里斯本地鐵、Carris、Transtejo、Alfa Pendular、1 等艙、IC-E、Celta 與 Elvas–Badajoz | [cp.pt/info/w/ferroviario-verde](https://www.cp.pt/info/w/ferroviario-verde) |
| **navegante® Municipal** | **€30,00 / 月（日曆月）** | 2025–2026 凍漲；AML 單一市鎮全運具（Metro、Carris、CP Urbanos、Fertagus、Transtejo） | [navegante.pt](https://www.navegante.pt/) |
| **navegante® Metropolitano** | **€40,00 / 月（日曆月）** | 2025–2026 凍漲；AML 全 18 個市鎮全運具（含 Carregado/Jerumelo 等 AML CP 走廊；輸入欄僅填 **AML 覆蓋以外** 之 CP 行程） | [navegante.pt](https://www.navegante.pt/) |
| **navegante® +65 / Sub23 免費** | **+65 €20,00 / 月**；**Sub23（≤23 歲）Metropolitano 免費 €0**；**里斯本市稅籍 65 歲以上 Urbano 免費 €0** | 皆可在介面直接選擇（`+65 (€20)`、`Sub23 / €0`） | [navegante.pt](https://www.navegante.pt/) |
| **Metro Lisboa / Carris 單程** | **Zapping €1,72**（單一營運商單向計次，Carris ↔ Metro 轉乘各扣 €1,72）；**Bilhete Simples €1,90**（含 60 分鐘跨營運商轉乘）；Contactless €1,92；24h €7,25 | 自 **`2026-01-01`** 起調整生效（2025 年為 €1,66 / €1,85）。CP 參考單程：Regional Lisboa–Santarém €7,50；Intercidades 2 等艙 Lisboa–Porto **€28,05**。年化採 12 × 30 天（360 天對照日曆年 365 天） | [metrolisboa.pt/comprar/tarifarios](https://www.metrolisboa.pt/comprar/tarifarios/) |

## 本機開發與驗收

```powershell
node ..\webapp-kit\tools\upgrade-fleet.mjs --apps pt-passe-verde --rebuild-offline --verify --smoke
node --test tools\verify.mjs
node ..\webapp-kit\tools\test-profile.mjs . --require-confirmed
```

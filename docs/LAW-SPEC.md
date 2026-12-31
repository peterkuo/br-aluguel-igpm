# LAW-SPEC: Brazil Residential Rent Adjustment — Lei do Inquilinato IGP-M / IPCA (`br-aluguel-igpm`)

## 1. Metadata & Effective Window
- **App Slug**: `br-aluguel-igpm`
- **Jurisdiction**: Brazil (BR — Lei do Inquilinato / FGV / IBGE)
- **Statute / Scheme**: Law No. 8,245/1991 (Lei do Inquilinato Art. 17–19 & 28) & Law No. 10,192/2001 — Annual 12-Month Rent Indexation Formula (IGP-M / IPCA), Prohibition on FX/Min-Wage Indexing, & 3-Year Judicial Review
- **Active Law Window**: `2001-02-14` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Presidência da República (Planalto) | Lei nº 8.245/1991 (Lei do Inquilinato — Art. 17, 18, 19 e 28: Reajuste Anual e Proibições) | https://www.planalto.gov.br/ccivil_03/leis/l8245.htm |
| S2 | IBGE / FGV | Índices Oficiais de Reajuste de Aluguel (IPCA / IGP-M Acumulado 12 Meses) | https://www.ibge.gov.br/indicadores |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `currentRentBrl` | number | `> 0` | `2000` | Current monthly rent in BRL. |
| `accumulated12mPct` | number | `-50..100` | `4.82` | Accumulated 12-month official index variation (%) (e.g., IGP-M or IPCA). |
| `floorAtZeroIfNegative` | boolean | `true` \| `false` | `false` | Optional contractual clause freezing rent at 0% if the 12-month index is negative. |

### 3.2 Core Statutory Rules (Law 8,245/1991 & Law 10,192/2001, S1, S2)
1. **12-Month Minimum Frequency**: Rent adjustment is permitted **only once every 12 months**; shorter automatic indexation clauses are void.
2. **Prohibited Indices (Art. 17)**: Tying rent to foreign currency (e.g., USD) or the national minimum wage is strictly prohibited.
3. **Adjustment Formula**: `effectivePct = (floorAtZeroIfNegative and accumulated12mPct < 0) ? 0 : accumulated12mPct`; `newRentBrl = round2(currentRentBrl * (1 + effectivePct / 100))`.
4. **Judicial Market Review (Art. 19)**: Permitted only after **3 years** of contract execution or last mutual agreement.

### 3.3 Exact Calculation Algorithm
```text
effectivePct = (floorAtZeroIfNegative and accumulated12mPct < 0) ? 0 : accumulated12mPct
newRentBrl = round2(currentRentBrl * (1 + effectivePct / 100))
monthlyDeltaBrl = round2(newRentBrl - currentRentBrl)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (R$2,000.00 @ +4.82% -> R$2,096.40, delta +R$96.40)**: `currentRentBrl=2000, accumulated12mPct=4.82, floorAtZeroIfNegative=false, newRentBrl=2096.4, monthlyDeltaBrl=96.4` (S1, S2).
2. **Case 2 (R$3,000.00 @ +6.73% -> R$3,201.90, delta +R$201.90)**: `currentRentBrl=3000, accumulated12mPct=6.73, floorAtZeroIfNegative=false, newRentBrl=3201.9, monthlyDeltaBrl=201.9` (S2).
3. **Case 3 (Negative IGP-M -3.0%, no floor clause -> R$2,000.00 drops to R$1,940.00)**: `currentRentBrl=2000, accumulated12mPct=-3.0, floorAtZeroIfNegative=false, newRentBrl=1940, monthlyDeltaBrl=-60` (S1).
4. **Case 4 (Negative IGP-M -3.0%, WITH zero-floor clause -> stays R$2,000.00)**: `currentRentBrl=2000, accumulated12mPct=-3.0, floorAtZeroIfNegative=true, newRentBrl=2000, monthlyDeltaBrl=0` (S1).
5. **Case 5 (R$5,000.00 @ +10.0% -> R$5,500.00, delta +R$500.00)**: `currentRentBrl=5000, accumulated12mPct=10, floorAtZeroIfNegative=false, newRentBrl=5500, monthlyDeltaBrl=500` (S1).

## 5. Uncertainties & Open Questions
- **Runtime MISMATCH (MED)**: Law 8,245/91 12-month adjustment formula and `round2` pass Cases 1, 2, 3, and 5 (`calc.js:5-16,49-53`), but Case 4 fails because `floorAtZeroIfNegative` zero-floor clause toggle is absent (`calc.js:23-68`, `index.html:88-115`) and `ratePct` clamps at `-30` instead of `-50`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil Lei do Inquilinato (Law 8,245/91) 12-month IGP-M/IPCA indexation formula and negative-index handling across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T2-B2 | `implementation-bug` | Runtime `calc.js` omits `floorAtZeroIfNegative` toggle (failing Case 4); kept as DRAFT (MED priority). | S1, S2 |

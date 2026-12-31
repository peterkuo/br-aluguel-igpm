# LAW-SPEC: Brazil Residential Rent Adjustment & Proportional Termination Fine (`br-aluguel-igpm`)

> **Truth-First Constitution (R274 r3 #3431)**:
> 1. All statutory rules, reference index months, and spot checks are derived directly from official primary sources before writing `descriptor.json`, runtime code, or Oracles.
> 2. Architecture migration (`calculator-kit` L1) is separated from index month changes: reference presets remain anchored to `2026-11` official data (with explicit month labels), while `2026-12` IGP-M and `2025-12` deflation values are documented for user custom input.
> 3. Oracle expectations are independently hand-calculated from Sections 2–3, never reverse-engineered from legacy code.

---

## 1. Metadata & Effective Window

- **App Slug**: `br-aluguel-igpm`
- **Primary Model / Region**: `A+C (L1)` · `BR` (`timeZone`: `America/Sao_Paulo`, currency `BRL`, `HALF_UP` to 2 decimals / centavos)
- **Statutes & Schemes**:
  - Lei nº 8.245/1991 (Lei do Inquilinato — Art. 4º *caput* & *parágrafo único* [wording by Lei nº 12.112/2009], Art. 17 *caput* & *parágrafo único*, Art. 18, Art. 19, Art. 46 §1º; excludes Art. 54-A §2º *built-to-suit* [added by Lei nº 12.744/2012])
  - Lei nº 9.069/1995 (Art. 28 *caput* & §1º) & Lei nº 10.192/2001 (Art. 2º *caput*, §1º & §3º — Plano Real 12-month minimum indexation interval)
  - IBGE IPCA (`2026-11` reference preset: `4.82%`) & FGV IGP-M (`2026-11` reference preset: `6.26%`; `2026-12`: `6.73%`; `2025-12`: `-1.05%`)
- **Active Law Window**: `2026-11-01` to `2027-01-15` (`reviewDue`: `2027-01-15`)
- **R0 Status**: `R0-VERIFIED`（獨立雙核通過 · Checked At: `2027-01-01` UTC+8 / `2026-12-31` BRT）
- **Rule pin**:
  - `BR.IBGE.IPCA.12m@2026-11` (`S3`, published `2026-12-11`, 12-month accumulated `4.82%`; prior month `2026-10`: `4.63%`; `2025-12` close: `4.26%` — product assumption: preset displays explicit `Nov/2026` month label; never represented as live query-date value)
  - `BR.FGV.IGPM.12m@2026-11` (`S4`, 12-month accumulated `6.26%`; `2026-12` close: `6.73%`; `2025-12` close: `-1.05%` — product assumption: preset displays explicit `Nov/2026` month label; `2026-12` and negative rates entered via Custom %)
  - `BR.lease.8245.art4@in-force` (`S1`, Lei 8.245/1991 consolidated text, standing law in force since `1991-10-18`, Art. 4º proportional fine wording updated by Lei nº 12.112/2009; excludes Art. 54-A §2º added by Lei nº 12.744/2012, judicial determination when no penalty clause is stipulated, and other statutory exemptions)
  - `BR.lease.8245.art17-19.planoreal@in-force` (`S1`, `S2`, annual 12-month indexation rule, prohibition on FX / minimum-wage linking, 3-year judicial review)
  - Product differences vs statutory scope: UI input domain clamps `currentRent` to `R$ 100.00–R$ 1,000,000.00` (statutorily any positive BRL rent is valid), `ratePct` to `-50.00%–100.00%` (covers realistic deflation/inflation), `totalMonths` to `1–120`, `fineMonths` to `0.00–24.00`; optional `floorAtZeroIfNegative` defaults to `false` to apply the literal signed index rate (no zero-floor clause applied; users must check lease wording and judicial divergence on omitted clauses).
- **Review**: Independent R0 dual-verification completed (`2027-01-01` UTC+8 / `2026-12-31` BRT): all statutory texts (Lei 8.245/1991 Art. 4º, 17–19, 46 §1º, 54-A §2º; Lei 9.069/1995 Art. 28; Lei 10.192/2001 Art. 2º), official primary indices (IBGE IPCA `2026-11`/`2026-10`/`2025-12`, FGV IGP-M `2026-11`/`2026-12`/`2025-12`), §3.3 judicial-fine clause, §3.2 `BigInt` integer scaling, and all 7 independent spot checks verified exact. Cleared for `calculator-kit` descriptor, runtime migration, and Oracle authoring.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Câmara dos Deputados / Presidência da República (Planalto) — Lei nº 8.245/1991 (Lei do Inquilinato, Art. 4º [Lei 12.112/2009], 17 *caput* & § único, 18, 19, 46 §1º, 54-A §2º [Lei 12.744/2012]) | `1991-10-18` – in force (consolidated text) | `in-force` | https://www2.camara.leg.br/legin/fed/lei/1991/lei-8245-18-outubro-1991-322506-normaatualizada-pl.html |
| S1b | Presidência da República (Planalto) — Lei nº 8.245/1991 (mirror consolidated text) | `1991-10-18` – in force | `in-force` | https://www.planalto.gov.br/ccivil_03/leis/l8245.htm |
| S2 | Presidência da República (Planalto) — Lei nº 10.192/2001 (Art. 2º *caput*, §1º & §3º — Plano Real 12-month minimum indexation) | `2001-02-14` – in force | `in-force` | https://www.planalto.gov.br/ccivil_03/leis/leis_2001/l10192.htm |
| S2b | Presidência da República (Planalto) — Lei nº 9.069/1995 (Art. 28 *caput* & §1º — annual monetary correction rule) | `1995-06-29` – in force | `in-force` | https://www.planalto.gov.br/ccivil_03/leis/l9069.htm |
| S3 | IBGE — Indicadores IBGE: IPCA/INPC Novembro 2026 (`ipca-inpc_202611caderno.pdf`, p. 8, published `2026-12-11`; `2025-12` close `4.26%` independently confirmed via `ibge.gov.br`) | `2026-11-01` – `2026-11-30` (reference month) | `in-force` | https://ftp.ibge.gov.br/Precos_Indices_de_Precos_ao_Consumidor/IPCA/Fasciculo_Indicadores_IBGE/ipca-inpc_202611caderno.pdf |
| S4 | FGV IBRE — IGP-M 2026: acumulado em 12 meses e mês a mês (`2026-11`: `6.26%`, `2026-12`: `6.73%`, `2025-12`: `-1.05%`) | `2025-12-01` – `2026-12-31` (reference table) | `in-force` | https://portal.fgv.br/noticias/igp-m-2026 |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Input Parameters & Reference Constants
| Field | Type / Precision | Product Domain | Default | Notes / Basis |
|---|---|---|---|---|
| `mode` | enum (`reajuste` \| `multa`) | — | `reajuste` | Shared `currentRent` across both tabs |
| `currentRent` | money BRL (2 decimals / centavos) | `100.00` – `1,000,000.00` | `2500.00` | Statutorily any `> 0` BRL rent (product input guard) |
| `indexPreset` | enum (`ipca` \| `igpm` \| `custom`) | — | `ipca` | `ipca` = `4.82%` (Nov/2026, S3); `igpm` = `6.26%` (Nov/2026, S4) |
| `ratePct` | decimal (2 decimals / bps, signed) | `-50.00` – `100.00` | `4.82` | Custom 12m % variation; preserves negative sign for deflation |
| `floorAtZeroIfNegative` | boolean | `true` \| `false` | `false` | Optional contractual *cláusula de piso zero* (S1 freedom of contract) |
| `totalMonths` | integer (months) | `1` – `120` | `30` | Original fixed-term contract duration (S1 Art. 4º) |
| `elapsedMonths` | integer (months) | `0` – `120` | `12` | Completed months; capped at `totalMonths` for remaining-term calculation |
| `fineMonths` | decimal (2 decimals) | `0.00` – `24.00` | `3.00` | Contractual penalty basis (market standard is 3 months; not mandated by statute) |
| `employerTransfer` | boolean | `true` \| `false` | `false` | Exempt ONLY when BOTH employer-mandated transfer to a different locality AND ≥30-day written notice are satisfied (S1 Art. 4º § único) |

Reference index constants (explicitly labeled by month, S3 & S4):
- `IPCA 12m (Nov/2026)`: `4.82%` (`482 bps`) — `Oct/2026`: `4.63%`; `Dec/2025` close: `4.26%` (directly confirmed via `ibge.gov.br`, not used as active preset).
- `IGP-M 12m (Nov/2026)`: `6.26%` (`626 bps`) — `Dec/2026` close: `6.73%`; `Dec/2025` close: `-1.05%`.

### 3.2 Formula, Calculation Order & Statutory Rounding
All inputs are parsed directly as exact base-10 scaled integers (`BigInt`, NEVER IEEE-754 float multiplication such as `ratePct * 100`). All monetary values execute in exact integer minor units (`centavos`, 1 BRL = 100 centavos) using symmetric `HALF_UP` rounding (`abs(rem) * 2 >= den` rounds away from zero):

1. **Annual Rent Reajuste (S1 Art. 17–18, S2, S2b)**:
   - `activeRateBps = (indexPreset === 'ipca') ? 482 : (indexPreset === 'igpm') ? 626 : parseScaledInt(ratePct, 2)`
   - `effectiveRateBps = (floorAtZeroIfNegative && activeRateBps < 0) ? 0 : activeRateBps`
   - `newRentMinor = divRound(currentRentMinor * (10000 + effectiveRateBps), 10000, HALF_UP)` (numerator always `> 0` since `effectiveRateBps >= -5000`)
   - `monthlyDiffMinor = newRentMinor - currentRentMinor` (preserves negative sign on deflation)
   - `annualDiffMinor = monthlyDiffMinor * 12`
   - Benchmark comparison (always against explicit `Nov/2026` presets):
     - `ipcaNewRentMinor = divRound(currentRentMinor * 10482, 10000, HALF_UP)`
     - `igpmNewRentMinor = divRound(currentRentMinor * 10626, 10000, HALF_UP)`
     - `igpmVsIpcaMonthlyMinor = igpmNewRentMinor - ipcaNewRentMinor`
     - `igpmVsIpcaAnnualMinor = igpmVsIpcaMonthlyMinor * 12`

2. **Proportional Early-Termination Fine (S1 Art. 4º *caput* & *parágrafo único*)**:
   - `effectiveElapsedMonths = min(elapsedMonths, totalMonths)`
   - `remainingMonths = totalMonths - effectiveElapsedMonths`
   - `fullFineMinor = divRound(currentRentMinor * fineMonthsScaled, 100, HALF_UP)` (where `fineMonthsScaled = parseScaledInt(fineMonths, 2)`)
   - `rawProportionalFineMinor = divRound(fullFineMinor * remainingMonths, totalMonths, HALF_UP)` (two-step rounding guarantees `proportionalFineMinor + savingsMinor === fullFineMinor`)
   - `proportionalFineMinor = employerTransfer ? 0 : rawProportionalFineMinor`
   - `savingsMinor = fullFineMinor - proportionalFineMinor`
   - `equivalentRentMonthsScaled = divRound(proportionalFineMinor * 100, currentRentMinor, HALF_UP)`
   - `isIndeterminate = (remainingMonths === 0)` (product proxy flag only: under Art. 46 §1º, written residential leases ≥30 months convert to *prazo indeterminado* only when occupancy continues >30 days past expiry without landlord opposition, preserving prior contract clauses)
   - `isExempt = employerTransfer`

**Statutory Rules vs Local Conventions / Product Assumptions**:
- **Hard Law**: 12-month minimum indexation frequency (S2 Art. 2º, S2b Art. 28); prohibition of foreign-currency or minimum-wage indexation (S1 Art. 17 *caput*; *parágrafo único* defers residential adjustment criteria to specific legislation); proportional reduction of agreed (or judicially stipulated) early-termination penalty (S1 Art. 4º *caput*); full fine exemption on employer-mandated transfer to a different locality with ≥30-day written notice (S1 Art. 4º § único); 3-year judicial market review (S1 Art. 19).
- **Contractual / Local Convention (Non-Statutory)**: `3x` monthly rent penalty basis is market convention, not mandated by Lei 8.245/91; `floorAtZeroIfNegative` is a contractual clause (*cláusula de piso zero*) valid under freedom of contract when written in the lease; `Nov/2026` preset values are illustrative reference snapshots, not live index lookups; rounding to nearest centavo (`HALF_UP`), two-step fine proration, and `elapsedMonths` integer-month granularity are product estimation conventions (leases may calculate exact daily proration).

### 3.3 Eligibility, Exceptions & Exclusions
- **Art. 54-A §2º (*built-to-suit*, Lei nº 12.744/2012)**: Excluded — commercial built-to-suit contracts allow higher agreed penalties up to the sum of remaining rentals.
- **No Penalty Clause in Contract (Art. 4º *caput*)**: **Omitting a contractual penalty clause does NOT guarantee `R$ 0.00` liability.** Per Lei nº 8.245/1991 Art. 4º *caput*, early termination requires paying *"a multa pactuada, proporcional ao período de cumprimento do contrato, ou, na sua falta, a que for judicialmente estipulada."* A judicially stipulated fine is outside deterministic calculation; setting `fineMonths = 0.00` only models a zero contractual penalty input.
- **Other Exemptions / Defenses**: Landlord breach, mutual termination, or judicial reduction (including Civil Code Art. 412/413 limits) are out of scope.
- **Employer Transfer False Positive**: Same-city moves, voluntary resignations, dismissals, or written notice `< 30` days do **NOT** qualify for the Art. 4º § único exemption; user must verify both prerequisites before toggling `employerTransfer`.
- **Negative Index**: With `floorAtZeroIfNegative = false` (default), the formula applies the literal signed index rate (preserving the minus sign, no zero-floor clause applied). With `floorAtZeroIfNegative = true`, negative indices clamp `effectiveRatePct` to `0.00%`. Brazilian jurisprudence is cautious/divided on reducing rent below its nominal value when a lease is silent on deflation — always check exact contract wording.
- **Completed Term (`remainingMonths === 0`)**: Does not automatically prove *prazo indeterminado* in all cases; under Art. 46 §1º (written residential leases ≥30 months), conversion occurs when occupancy continues >30 days past expiry without landlord opposition, keeping prior clauses active.
- **Prohibited Indices (Art. 17)**: FX (e.g., USD) and minimum wage cannot be used as adjustment indices.

---

## 4. Independent Ground-Truth Spot Checks（7 筆獨立手算算例）

> Derived directly from Sections 2–3 formulas in exact centavos BEFORE writing `descriptor.json`, runtime code, or Oracles:

1. **Case 1 (Default Reajuste — IPCA Nov/2026)**: `currentRent=2500.00, indexPreset=ipca (4.82%), floorAtZeroIfNegative=false` → `250000 × 10482 / 10000 = 262050` centavos → `newRent=R$ 2,620.50, monthlyDiff=+R$ 120.50, annualDiff=+R$ 1,446.00`; vs IGP-M Nov/2026 (`6.26%`): `250000 × 10626 / 10000 = 265650` (`R$ 2,656.50`), `igpmVsIpcaMonthly=R$ 36.00, igpmVsIpcaAnnual=R$ 432.00` = **`newRent: 2620.50, igpmVsIpcaAnnual: 432.00`** (S1, S3, S4).
2. **Case 2 (Custom IGP-M Dec/2026 Close)**: `currentRent=3000.00, indexPreset=custom, ratePct=6.73, floorAtZeroIfNegative=false` → `300000 × 10673 / 10000 = 320190` centavos → `newRent=R$ 3,201.90, monthlyDiff=+R$ 201.90, annualDiff=+R$ 2,422.80` = **`newRent: 3201.90, monthlyDiff: 201.90, annualDiff: 2422.80`** (S2, S4).
3. **Case 3 (Negative Deflation — Literal Signed Index, No Zero-Floor Clause)**: `currentRent=2500.00, indexPreset=custom, ratePct=-1.05 (IGP-M 2025-12), floorAtZeroIfNegative=false` → `effectiveRateBps = -105`, `250000 × (10000 - 105) / 10000 = 250000 × 9895 / 10000 = 247375` centavos → `newRent=R$ 2,473.75, monthlyDiff=-R$ 26.25, annualDiff=-R$ 315.00` = **`newRent: 2473.75, monthlyDiff: -26.25, annualDiff: -315.00`** (S1, S4).
4. **Case 4 (Negative Deflation — Zero-Floor Clause Enabled)**: `currentRent=2000.00, indexPreset=custom, ratePct=-3.00, floorAtZeroIfNegative=true` → `effectiveRateBps = 0` (`floorAtZeroIfNegative=true && -300 < 0`), `200000 × 10000 / 10000 = 200000` centavos → `newRent=R$ 2,000.00, monthlyDiff=R$ 0.00, annualDiff=R$ 0.00` = **`newRent: 2000.00, monthlyDiff: 0.00, annualDiff: 0.00`** (S1).
5. **Case 5 (Proportional Early-Termination Fine — Art. 4º caput)**: `currentRent=2000.00, totalMonths=30, elapsedMonths=12, fineMonths=3.00, employerTransfer=false` → `fullFine = 200000 × 300 / 100 = 600000` (`R$ 6,000.00`), `remainingMonths = 30 - 12 = 18`, `proportionalFine = 600000 × 18 / 30 = 360000` (`R$ 3,600.00`), `savings = 240000` (`R$ 2,400.00`), `equivalentRentMonths = 360000 × 100 / 200000 = 180` (`1.80x`) = **`proportionalFine: 3600.00, savings: 2400.00, equivalentRentMonths: 1.80`** (S1).
6. **Case 6 (Employer Transfer Exemption & Completed Term Boundaries)**:
   - Subcase 6a (`employerTransfer=true`, different locality + ≥30d written notice): `currentRent=2000.00, totalMonths=30, elapsedMonths=12, fineMonths=3.00, employerTransfer=true` → `proportionalFine=0.00, savings=6000.00, isExempt=true, isIndeterminate=false` = **`proportionalFine: 0.00, savings: 6000.00`** (S1).
   - Subcase 6b (completed term proxy, `currentRent=2000.00, totalMonths=30, elapsedMonths=30` or `40, fineMonths=3.00, employerTransfer=false`): `effectiveElapsed=30, remainingMonths=0, proportionalFine=0.00, isIndeterminate=true` (product proxy flag; Art. 46 §1º still requires >30d occupancy without opposition) = **`remainingMonths: 0, proportionalFine: 0.00`** (S1).
7. **Case 7 (Non-Exact `HALF_UP` Rounding Checks)**:
   - Subcase 7a (exact half-cent tie in Reajuste): `currentRent=125.00, indexPreset=custom, ratePct=-0.02, floorAtZeroIfNegative=false` → `12500 × 9998 / 10000 = 124975000 / 10000 = 12497` rem `5000` (`5000 × 2 >= 10000`) → `12498` centavos (`newRent`-first `HALF_UP`, avoiding delta-first `124.97`) = **`newRent: 124.98, monthlyDiff: -0.02, annualDiff: -0.24`** (S1).
   - Subcase 7b (repeating third in Multa): `currentRent=1000.00, totalMonths=3, elapsedMonths=2, fineMonths=1.00, employerTransfer=false` → `fullFine=100000`, `remainingMonths=1`, `100000 × 1 / 3 = 33333` rem `1` (`1 × 2 < 3`) → `33333` centavos, `savings = 100000 - 33333 = 66667`, `eqMonths = 33333 × 100 / 100000 = 33` (`0.33x`) = **`proportionalFine: 333.33, savings: 666.67, equivalentRentMonths: 0.33`** (S1).

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Initial backfill of Lei 8.245/91 12-month adjustment formula (5 spot checks) | `verified-enacted-in-force` | S1, S2 | Backfilled draft `LAW-SPEC.md` |
| 2026-12-31 | R0 Auditor P2-T2-B2 flagged missing `floorAtZeroIfNegative` toggle & `-30` vs `-50` rate clamp | `implementation-bug` | S1 | Logged for migration fix (default `false` preserves negative sign) |
| 2027-01-01 | Added Art. 4º proportional fine, Art. 4º § único dual-condition wording, Art. 54-A §2º & Art. 46 §1º exclusions, and explicit `Nov/2026` preset labels | `verified-enacted-in-force` | S1, S2, S3, S4 | Expanded `LAW-SPEC.md` to full app scope; sent for independent R0 dual-verification |
| 2027-01-01 | R0 Law Auditor caught omitted judicial-fine clause in §3.3 (`ou, na sua falta, a que for judicialmente estipulada`) and recommended silent-deflation framing, Lei 9.069/1995 & Lei 12.744/2012 citations, integer-scaled input parsing note, and Case 7 non-exact rounding checks | `verified-enacted-in-force` | S1, S1b, S2, S2b, S3, S4 | Fixed §3.3, §1, §2, §3.2, added Case 7; delta audit passed all law/math checks |
| 2027-01-01 | Replaced Case 7a with true exact half-cent tie (`125.00 × -0.02% → 124.98`, `rem 5000/10000`) after delta audit caught label mismatch on `100.01 × -0.50%` | `verified-enacted-in-force` | S1, S1b, S2, S2b, S3, S4 | Promoted to `R0-VERIFIED`; cleared for `calculator-kit` migration |

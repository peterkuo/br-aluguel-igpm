'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "br-aluguel-igpm",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BR",
    "jurisdiction": "BR-Federal",
    "taxYear": 2026,
    "effectiveFrom": "2026-11-01",
    "effectiveTo": "2027-01-15",
    "reviewDue": "2027-01-15",
    "authority": "Lei nº 8.245/1991 · Lei nº 10.192/2001 · IBGE / FGV",
    "officialUrl": "https://www2.camara.leg.br/legin/fed/lei/1991/lei-8245-18-outubro-1991-322506-normaatualizada-pl.html",
    "checkedAt": "2027-01-01",
    "timeZone": "America/Sao_Paulo",
    "sources": [
      "Lei nº 8.245/1991 (Lei do Inquilinato — Art. 4º [Lei 12.112/2009], Art. 17-19, Art. 46 §1º; excludes Art. 54-A §2º built-to-suit [Lei 12.744/2012])",
      "Lei nº 9.069/1995 (Art. 28) & Lei nº 10.192/2001 (Art. 2º — Plano Real 12-month minimum indexation)",
      "IBGE IPCA 12m accumulated Nov/2026 = 4.82% (published 2026-12-11; Oct/2026 = 4.63%; Dec/2025 close = 4.26%)",
      "FGV IBRE IGP-M 12m accumulated Nov/2026 = 6.26% (Dec/2026 close = 6.73%; Dec/2025 close = -1.05%)"
    ],
    "exclusions": [
      "Excludes Art. 54-A §2º built-to-suit commercial leases, judicially stipulated penalties absent a contract clause, landlord breach, and Civil Code Art. 412/413 reductions",
      "Prohibits foreign currency and minimum wage indexation (Art. 17)",
      "Employer transfer exemption (Art. 4º § único) requires BOTH transfer to a different locality AND >=30-day written notice"
    ],
    "assumptions": [
      "Nov/2026 IPCA (4.82%) and IGP-M (6.26%) presets are illustrative reference snapshots, not live query-date values",
      "floorAtZeroIfNegative defaults to false (literal signed index); check lease wording and judicial divergence on silent contracts",
      "Two-step HALF_UP centavo rounding and integer-month granularity are product conventions; actual contracts may prorate by exact days"
    ]
  },
  "ruleSets": [
    {
      "id": "br-lei-8245-2026-11-ref",
      "from": "2026-11-01",
      "toExclusive": "2027-01-16",
      "paramsRef": "br2026Nov"
    }
  ],
  "format": {
    "currency": "BRL",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "reajuste",
        "multa"
      ],
      "default": "reajuste",
      "privacy": "public",
      "required": true
    },
    {
      "id": "currentRent",
      "type": "money",
      "min": "10000",
      "max": "100000000",
      "default": "2500.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "indexPreset",
      "type": "enum",
      "options": [
        "ipca",
        "igpm",
        "custom"
      ],
      "default": "ipca",
      "privacy": "public",
      "required": true
    },
    {
      "id": "ratePct",
      "type": "decimal",
      "scale": 2,
      "signed": true,
      "min": "-5000",
      "max": "10000",
      "default": "4.82",
      "slider": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "floorAtZeroIfNegative",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "totalMonths",
      "type": "integer",
      "min": "1",
      "max": "120",
      "default": "30",
      "privacy": "private",
      "required": true
    },
    {
      "id": "elapsedMonths",
      "type": "integer",
      "min": "0",
      "max": "120",
      "default": "12",
      "privacy": "private",
      "required": true
    },
    {
      "id": "fineMonths",
      "type": "decimal",
      "scale": 2,
      "signed": false,
      "min": "0",
      "max": "2400",
      "default": "3.00",
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerTransfer",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "ipca-nov-2026",
      "kind": "synthetic",
      "values": {
        "mode": "reajuste",
        "currentRent": "2500.00",
        "indexPreset": "ipca",
        "ratePct": "4.82",
        "floorAtZeroIfNegative": false,
        "totalMonths": "30",
        "elapsedMonths": "12",
        "fineMonths": "3.00",
        "employerTransfer": false
      }
    },
    {
      "id": "igpm-dec-2025-deflation",
      "kind": "synthetic",
      "values": {
        "mode": "reajuste",
        "currentRent": "2500.00",
        "indexPreset": "custom",
        "ratePct": "-1.05",
        "floorAtZeroIfNegative": false,
        "totalMonths": "30",
        "elapsedMonths": "12",
        "fineMonths": "3.00",
        "employerTransfer": false
      }
    },
    {
      "id": "multa-art4-standard",
      "kind": "synthetic",
      "values": {
        "mode": "multa",
        "currentRent": "2000.00",
        "indexPreset": "ipca",
        "ratePct": "4.82",
        "floorAtZeroIfNegative": false,
        "totalMonths": "30",
        "elapsedMonths": "12",
        "fineMonths": "3.00",
        "employerTransfer": false
      }
    }
  ],
  "params": {
    "br2026Nov": {
      "ipca12mBps": "482",
      "igpm12mBps": "626",
      "ipcaFactorBps": "10482",
      "igpmFactorBps": "10626",
      "bpsBase": "10000",
      "monthsPerYear": "12",
      "percentScale": "100"
    }
  },
  "nodes": [
    {
      "id": "isIpca",
      "op": "logic.eq",
      "args": [
        "$in.indexPreset",
        {
          "literal": "ipca"
        }
      ]
    },
    {
      "id": "isIgpm",
      "op": "logic.eq",
      "args": [
        "$in.indexPreset",
        {
          "literal": "igpm"
        }
      ]
    },
    {
      "id": "rateIfNotIpca",
      "op": "logic.if",
      "args": [
        "$n.isIgpm",
        "$p.igpm12mBps",
        "$in.ratePct"
      ]
    },
    {
      "id": "activeRateBps",
      "op": "logic.if",
      "args": [
        "$n.isIpca",
        "$p.ipca12mBps",
        "$n.rateIfNotIpca"
      ]
    },
    {
      "id": "isNegRate",
      "op": "logic.lt",
      "args": [
        "$n.activeRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "zeroFloorApplied",
      "op": "logic.and",
      "args": [
        "$in.floorAtZeroIfNegative",
        "$n.isNegRate"
      ]
    },
    {
      "id": "effectiveRateBps",
      "op": "logic.if",
      "args": [
        "$n.zeroFloorApplied",
        {
          "int": "0"
        },
        "$n.activeRateBps"
      ]
    },
    {
      "id": "newRentFactorBps",
      "op": "math.add",
      "args": [
        "$p.bpsBase",
        "$n.effectiveRateBps"
      ]
    },
    {
      "id": "newRent",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentRent",
        "$n.newRentFactorBps",
        "$p.bpsBase"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyDiff",
      "op": "math.sub",
      "args": [
        "$n.newRent",
        "$in.currentRent"
      ]
    },
    {
      "id": "annualDiff",
      "op": "math.mul",
      "args": [
        "$n.monthlyDiff",
        "$p.monthsPerYear"
      ]
    },
    {
      "id": "ipcaNewRent",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentRent",
        "$p.ipcaFactorBps",
        "$p.bpsBase"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "igpmNewRent",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentRent",
        "$p.igpmFactorBps",
        "$p.bpsBase"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "igpmVsIpcaMonthly",
      "op": "math.sub",
      "args": [
        "$n.igpmNewRent",
        "$n.ipcaNewRent"
      ]
    },
    {
      "id": "igpmVsIpcaAnnual",
      "op": "math.mul",
      "args": [
        "$n.igpmVsIpcaMonthly",
        "$p.monthsPerYear"
      ]
    },
    {
      "id": "effectiveElapsedMonths",
      "op": "math.min",
      "args": [
        "$in.elapsedMonths",
        "$in.totalMonths"
      ]
    },
    {
      "id": "remainingMonths",
      "op": "math.sub",
      "args": [
        "$in.totalMonths",
        "$n.effectiveElapsedMonths"
      ]
    },
    {
      "id": "fullFine",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentRent",
        "$in.fineMonths",
        "$p.percentScale"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawProportionalFine",
      "op": "math.mulDivRound",
      "args": [
        "$n.fullFine",
        "$n.remainingMonths",
        "$in.totalMonths"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "proportionalFine",
      "op": "logic.if",
      "args": [
        "$in.employerTransfer",
        {
          "int": "0"
        },
        "$n.rawProportionalFine"
      ]
    },
    {
      "id": "savings",
      "op": "math.sub",
      "args": [
        "$n.fullFine",
        "$n.proportionalFine"
      ]
    },
    {
      "id": "equivalentRentMonths",
      "op": "math.mulDivRound",
      "args": [
        "$n.proportionalFine",
        "$p.percentScale",
        "$in.currentRent"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isIndeterminate",
      "op": "logic.eq",
      "args": [
        "$n.remainingMonths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isExempt",
      "op": "logic.if",
      "args": [
        "$in.employerTransfer",
        {
          "literal": true
        },
        {
          "literal": false
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "activeRateBps",
      "ref": "$n.activeRateBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "zeroFloorApplied",
      "ref": "$n.zeroFloorApplied",
      "type": "boolean"
    },
    {
      "id": "newRent",
      "ref": "$n.newRent",
      "type": "money"
    },
    {
      "id": "monthlyDiff",
      "ref": "$n.monthlyDiff",
      "type": "money"
    },
    {
      "id": "annualDiff",
      "ref": "$n.annualDiff",
      "type": "money"
    },
    {
      "id": "ipcaNewRent",
      "ref": "$n.ipcaNewRent",
      "type": "money"
    },
    {
      "id": "igpmNewRent",
      "ref": "$n.igpmNewRent",
      "type": "money"
    },
    {
      "id": "igpmVsIpcaMonthly",
      "ref": "$n.igpmVsIpcaMonthly",
      "type": "money"
    },
    {
      "id": "igpmVsIpcaAnnual",
      "ref": "$n.igpmVsIpcaAnnual",
      "type": "money"
    },
    {
      "id": "effectiveElapsedMonths",
      "ref": "$n.effectiveElapsedMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "remainingMonths",
      "ref": "$n.remainingMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "fullFine",
      "ref": "$n.fullFine",
      "type": "money"
    },
    {
      "id": "rawProportionalFine",
      "ref": "$n.rawProportionalFine",
      "type": "money"
    },
    {
      "id": "proportionalFine",
      "ref": "$n.proportionalFine",
      "type": "money"
    },
    {
      "id": "savings",
      "ref": "$n.savings",
      "type": "money"
    },
    {
      "id": "equivalentRentMonths",
      "ref": "$n.equivalentRentMonths",
      "type": "decimal",
      "scale": 2,
      "unit": "x"
    },
    {
      "id": "isIndeterminate",
      "ref": "$n.isIndeterminate",
      "type": "boolean"
    },
    {
      "id": "isExempt",
      "ref": "$n.isExempt",
      "type": "boolean"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "newRent",
          "proportionalFine"
        ]
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "reajuste",
      "multa"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "BR-REAJUSTE-IPCA-NOV2026-2500",
      "BR-REAJUSTE-IGPM-DEC2026-3000",
      "BR-REAJUSTE-DEFLATION-SIGNED-2500",
      "BR-REAJUSTE-DEFLATION-FLOOR-2000",
      "BR-MULTA-ART4-PROPORTIONAL-18OF30",
      "BR-MULTA-ART4-TRANSFER-EXEMPT",
      "BR-MULTA-TERM-COMPLETE-BOUNDARY",
      "BR-REAJUSTE-HALF-CENT-TIE-125",
      "BR-MULTA-ONE-THIRD-ROUNDING-1000"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Verified via browser slider keyboard step round-trip test (BR-ALUGUEL-IGPM-P1-001 at 30% -> 29.9% -> 30%) and stability-smoke."
    },
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

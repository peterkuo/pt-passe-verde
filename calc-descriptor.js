'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pt-passe-verde",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PT",
    "jurisdiction": "PT-11",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "CP (Comboios de Portugal) · TML (navegante®) · Metropolitano de Lisboa",
    "officialUrl": "https://www.cp.pt/info/w/ferroviario-verde",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Lisbon",
    "sources": [
      "CP — Comboios de Portugal, Passe Ferroviário Verde (https://www.cp.pt/info/w/ferroviario-verde): lançamento inicial em 2024-10-21, alargado aos CP Urbanos em 2026-09-27 e com suporte digital Fertagus desde 2026-11-30; €20,00 / 30 dias corridos (€40,00 / 60 dias; €60,00 / 90 dias). Válido em Regionais, InterRegionais, Intercidades 2.ª classe (reserva de lugar gratuita e obrigatória nas 24 h anteriores à partida de origem, máx. 2 viagens distintas/dia) e Urbanos de Lisboa, Porto e Coimbra.",
      "TML — Transportes Metropolitanos de Lisboa, tarifário navegante® de mês civil congelado em 2025 e 2026 (https://www.navegante.pt/): navegante® Municipal €30,00/mês (1 município da AML), navegante® Metropolitano €40,00/mês (18 municípios da AML, incluindo corredores CP Urbanos/Regionais AML até Carregado/Jerumelo), navegante® +65 €20,00/mês (65 ou mais anos / pensionistas), Sub23 até 23 anos Metropolitano gratuito (€0,00) e residentes fiscais em Lisboa com 65 ou mais anos gratuitos no concelho (Urbano €0,00).",
      "Metropolitano de Lisboa / Carris, tarifário ocasional em vigor desde 2026-01-01 (https://www.metrolisboa.pt/comprar/tarifarios/): Zapping €1,72/validação (1 operador por sentido; transbordo Carris ↔ Metro cobra €1,72 em cada operador; 2025: €1,66), Bilhete Simples Carris/Metro €1,90 (inclui transbordo 60 min; 2025: €1,85), Contactless €1,92, 24h Carris/Metro €7,25. Referências CP: Regional Lisboa–Santarém €7,50; Intercidades 2.ª classe Lisboa–Porto €28,05."
    ],
    "exclusions": [
      "O Passe Ferroviário Verde NÃO cobre Metropolitano de Lisboa, Carris, Carris Metropolitana, Transtejo/Soflusa nem Metro Transportes do Sul, e exclui Alfa Pendular, Intercidades 1.ª classe, Intercidades Especiais (IC-E), Celta e ligação internacional Elvas–Badajoz. As viagens CP introduzidas devem corresponder a percursos fora da cobertura AML do navegante®. Não inclui custos de emissão do Cartão CP nem do Cartão navegante®."
    ],
    "assumptions": [
      "Todos os montantes são calculados em cêntimos de euro exatos (1 € = 100 cêntimos, BigInt, HALF_UP/CEIL). Cada dia urbano (Metro/Carris) conta 2 validações (ida e volta; em Zapping assume 1 operador por sentido — transbordos Carris ↔ Metro cobram €1,72 por operador). As viagens urbanas em 30 dias são apuradas em passo único: round_half_up((dias úteis + dias de fim de semana) × 2 × 30 / 7). Nota de calendário: o navegante® vigora por mês civil enquanto o Passe Ferroviário Verde vigora por 30 dias corridos (12 ciclos × 30 d = 360 d face ao ano civil de 365 d)."
    ]
  },
  "ruleSets": [
    {
      "id": "pt-cp-navegante-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pt2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": " ",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "naveganteTier",
      "type": "enum",
      "options": [
        "municipal",
        "metropolitano",
        "senior65",
        "free"
      ],
      "default": "metropolitano",
      "privacy": "public",
      "required": true
    },
    {
      "id": "urbanTicketType",
      "type": "enum",
      "options": [
        "zapping",
        "simple"
      ],
      "default": "zapping",
      "privacy": "public",
      "required": true
    },
    {
      "id": "weekdayDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "4",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekendDays",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cpRailTripsPerMonth",
      "type": "integer",
      "min": "0",
      "max": "60",
      "default": "8",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cpSingleFareCents",
      "type": "money",
      "min": "0",
      "max": "20000",
      "default": "7,50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "multimodal",
      "kind": "synthetic",
      "values": {
        "naveganteTier": "metropolitano",
        "urbanTicketType": "zapping",
        "weekdayDays": "4",
        "weekendDays": "1",
        "cpRailTripsPerMonth": "8",
        "cpSingleFareCents": "7,50"
      }
    },
    {
      "id": "occasional",
      "kind": "synthetic",
      "values": {
        "naveganteTier": "municipal",
        "urbanTicketType": "zapping",
        "weekdayDays": "2",
        "weekendDays": "0",
        "cpRailTripsPerMonth": "0",
        "cpSingleFareCents": "7,50"
      }
    },
    {
      "id": "cpRegional",
      "kind": "synthetic",
      "values": {
        "naveganteTier": "metropolitano",
        "urbanTicketType": "zapping",
        "weekdayDays": "1",
        "weekendDays": "0",
        "cpRailTripsPerMonth": "16",
        "cpSingleFareCents": "7,50"
      }
    },
    {
      "id": "lisbonDaily",
      "kind": "synthetic",
      "values": {
        "naveganteTier": "municipal",
        "urbanTicketType": "zapping",
        "weekdayDays": "5",
        "weekendDays": "0",
        "cpRailTripsPerMonth": "0",
        "cpSingleFareCents": "7,50"
      }
    }
  ],
  "params": {
    "pt2026": {
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "maxCpTrips": "60",
      "maxCpFareCents": "20000",
      "passeVerde30dCents": "2000",
      "naveganteTiers": {
        "municipal": {
          "monthlyCents": "3000"
        },
        "metropolitano": {
          "monthlyCents": "4000"
        },
        "senior65": {
          "monthlyCents": "2000"
        },
        "free": {
          "monthlyCents": "0"
        }
      },
      "urbanTickets": {
        "zapping": {
          "fareCents": "172"
        },
        "simple": {
          "fareCents": "190"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedWeekdayDays",
      "op": "round.clamp",
      "args": [
        "$in.weekdayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekdayDays",
      "errorField": "weekdayDays"
    },
    {
      "id": "checkedWeekendDays",
      "op": "round.clamp",
      "args": [
        "$in.weekendDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekendDays",
      "errorField": "weekendDays"
    },
    {
      "id": "checkedCpTrips",
      "op": "round.clamp",
      "args": [
        "$in.cpRailTripsPerMonth"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCpTrips",
      "errorField": "cpRailTripsPerMonth"
    },
    {
      "id": "checkedCpSingleFareCents",
      "op": "round.clamp",
      "args": [
        "$in.cpSingleFareCents"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCpFareCents",
      "errorField": "cpSingleFareCents"
    },
    {
      "id": "naveganteFareCents",
      "op": "lookup.exact",
      "args": [
        "$p.naveganteTiers",
        "$in.naveganteTier"
      ],
      "field": "monthlyCents"
    },
    {
      "id": "urbanFareCents",
      "op": "lookup.exact",
      "args": [
        "$p.urbanTickets",
        "$in.urbanTicketType"
      ],
      "field": "fareCents"
    },
    {
      "id": "passeVerdeFareCents",
      "op": "math.add",
      "args": [
        "$p.passeVerde30dCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "weeklyUrbanDays",
      "op": "math.add",
      "args": [
        "$n.checkedWeekdayDays",
        "$n.checkedWeekendDays"
      ]
    },
    {
      "id": "weeklyUrbanTrips",
      "op": "math.mul",
      "args": [
        "$n.weeklyUrbanDays",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "urbanTripsPer30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.weeklyUrbanTrips",
        {
          "int": "30"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "urbanSingleTotalCents",
      "op": "math.mul",
      "args": [
        "$n.urbanTripsPer30d",
        "$n.urbanFareCents"
      ]
    },
    {
      "id": "cpSingleTotalCents",
      "op": "math.mul",
      "args": [
        "$n.checkedCpTrips",
        "$n.checkedCpSingleFareCents"
      ]
    },
    {
      "id": "singleTotalCents",
      "op": "math.add",
      "args": [
        "$n.urbanSingleTotalCents",
        "$n.cpSingleTotalCents"
      ]
    },
    {
      "id": "passeVerdeComboCents",
      "op": "math.add",
      "args": [
        "$n.passeVerdeFareCents",
        "$n.urbanSingleTotalCents"
      ]
    },
    {
      "id": "navegantePlusCpSingleCents",
      "op": "math.add",
      "args": [
        "$n.naveganteFareCents",
        "$n.cpSingleTotalCents"
      ]
    },
    {
      "id": "navegantePlusVerdeCents",
      "op": "math.add",
      "args": [
        "$n.naveganteFareCents",
        "$n.passeVerdeFareCents"
      ]
    },
    {
      "id": "minOpt01",
      "op": "math.min",
      "args": [
        "$n.singleTotalCents",
        "$n.passeVerdeComboCents"
      ]
    },
    {
      "id": "minOpt23",
      "op": "math.min",
      "args": [
        "$n.navegantePlusCpSingleCents",
        "$n.navegantePlusVerdeCents"
      ]
    },
    {
      "id": "bestMonthlyCostCents",
      "op": "math.min",
      "args": [
        "$n.minOpt01",
        "$n.minOpt23"
      ]
    },
    {
      "id": "opt0IsBest",
      "op": "logic.eq",
      "args": [
        "$n.singleTotalCents",
        "$n.bestMonthlyCostCents"
      ]
    },
    {
      "id": "opt1IsBest",
      "op": "logic.eq",
      "args": [
        "$n.passeVerdeComboCents",
        "$n.bestMonthlyCostCents"
      ]
    },
    {
      "id": "opt2IsBest",
      "op": "logic.eq",
      "args": [
        "$n.navegantePlusCpSingleCents",
        "$n.bestMonthlyCostCents"
      ]
    },
    {
      "id": "code2Or3",
      "op": "logic.if",
      "args": [
        "$n.opt2IsBest",
        {
          "int": "2"
        },
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "code1OrHigher",
      "op": "logic.if",
      "args": [
        "$n.opt1IsBest",
        {
          "int": "1"
        },
        "$n.code2Or3"
      ]
    },
    {
      "id": "cheapestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.opt0IsBest",
        {
          "int": "0"
        },
        "$n.code1OrHigher"
      ]
    },
    {
      "id": "minWithoutOpt0",
      "op": "math.min",
      "args": [
        "$n.passeVerdeComboCents",
        "$n.minOpt23"
      ]
    },
    {
      "id": "minWithoutOpt1",
      "op": "math.min",
      "args": [
        "$n.singleTotalCents",
        "$n.minOpt23"
      ]
    },
    {
      "id": "minWithoutOpt2",
      "op": "math.min",
      "args": [
        "$n.minOpt01",
        "$n.navegantePlusVerdeCents"
      ]
    },
    {
      "id": "minWithoutOpt3",
      "op": "math.min",
      "args": [
        "$n.minOpt01",
        "$n.navegantePlusCpSingleCents"
      ]
    },
    {
      "id": "second2Or3",
      "op": "logic.if",
      "args": [
        "$n.opt2IsBest",
        "$n.minWithoutOpt2",
        "$n.minWithoutOpt3"
      ]
    },
    {
      "id": "second1OrHigher",
      "op": "logic.if",
      "args": [
        "$n.opt1IsBest",
        "$n.minWithoutOpt1",
        "$n.second2Or3"
      ]
    },
    {
      "id": "secondBestMonthlyCostCents",
      "op": "logic.if",
      "args": [
        "$n.opt0IsBest",
        "$n.minWithoutOpt0",
        "$n.second1OrHigher"
      ]
    },
    {
      "id": "savingsVsNextBestCents",
      "op": "math.sub",
      "args": [
        "$n.secondBestMonthlyCostCents",
        "$n.bestMonthlyCostCents"
      ]
    },
    {
      "id": "savingsVsSingleCents",
      "op": "math.sub",
      "args": [
        "$n.singleTotalCents",
        "$n.bestMonthlyCostCents"
      ]
    },
    {
      "id": "annualizedBestCostCents",
      "op": "math.mul",
      "args": [
        "$n.bestMonthlyCostCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "breakEvenUrbanTrips",
      "op": "math.mulDivRound",
      "args": [
        "$n.naveganteFareCents",
        {
          "int": "1"
        },
        "$n.urbanFareCents"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "cpFareIsPositive",
      "op": "logic.gt",
      "args": [
        "$n.checkedCpSingleFareCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeCpFareDivisor",
      "op": "math.max",
      "args": [
        "$n.checkedCpSingleFareCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawBreakEvenCpTrips",
      "op": "math.mulDivRound",
      "args": [
        "$n.passeVerdeFareCents",
        {
          "int": "1"
        },
        "$n.safeCpFareDivisor"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "breakEvenCpTrips",
      "op": "logic.if",
      "args": [
        "$n.cpFareIsPositive",
        "$n.rawBreakEvenCpTrips",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "urbanFareCents",
      "ref": "$n.urbanFareCents",
      "type": "money"
    },
    {
      "id": "naveganteFareCents",
      "ref": "$n.naveganteFareCents",
      "type": "money"
    },
    {
      "id": "passeVerdeFareCents",
      "ref": "$n.passeVerdeFareCents",
      "type": "money"
    },
    {
      "id": "weeklyUrbanDays",
      "ref": "$n.weeklyUrbanDays",
      "type": "integer"
    },
    {
      "id": "urbanTripsPer30d",
      "ref": "$n.urbanTripsPer30d",
      "type": "integer"
    },
    {
      "id": "cpRailTripsPerMonth",
      "ref": "$n.checkedCpTrips",
      "type": "integer"
    },
    {
      "id": "urbanSingleTotalCents",
      "ref": "$n.urbanSingleTotalCents",
      "type": "money"
    },
    {
      "id": "cpSingleTotalCents",
      "ref": "$n.cpSingleTotalCents",
      "type": "money"
    },
    {
      "id": "singleTotalCents",
      "ref": "$n.singleTotalCents",
      "type": "money"
    },
    {
      "id": "passeVerdeComboCents",
      "ref": "$n.passeVerdeComboCents",
      "type": "money"
    },
    {
      "id": "navegantePlusCpSingleCents",
      "ref": "$n.navegantePlusCpSingleCents",
      "type": "money"
    },
    {
      "id": "navegantePlusVerdeCents",
      "ref": "$n.navegantePlusVerdeCents",
      "type": "money"
    },
    {
      "id": "cheapestOptionCode",
      "ref": "$n.cheapestOptionCode",
      "type": "integer"
    },
    {
      "id": "bestMonthlyCostCents",
      "ref": "$n.bestMonthlyCostCents",
      "type": "money"
    },
    {
      "id": "secondBestMonthlyCostCents",
      "ref": "$n.secondBestMonthlyCostCents",
      "type": "money"
    },
    {
      "id": "savingsVsNextBestCents",
      "ref": "$n.savingsVsNextBestCents",
      "type": "money"
    },
    {
      "id": "savingsVsSingleCents",
      "ref": "$n.savingsVsSingleCents",
      "type": "money"
    },
    {
      "id": "annualizedBestCostCents",
      "ref": "$n.annualizedBestCostCents",
      "type": "money"
    },
    {
      "id": "breakEvenUrbanTrips",
      "ref": "$n.breakEvenUrbanTrips",
      "type": "integer"
    },
    {
      "id": "breakEvenCpTrips",
      "ref": "$n.breakEvenCpTrips",
      "type": "integer"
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
          "bestMonthlyCostCents",
          "savingsVsNextBestCents",
          "annualizedBestCostCents",
          "breakEvenUrbanTrips"
        ]
      },
      {
        "type": "compare"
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
      "result",
      "input",
      "detail"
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
      "PT-PV-01-DEFAULT-MULTIMODAL-COMBO-WINS",
      "PT-PV-02-OCCASIONAL-2WD-SINGLE-WINS",
      "PT-PV-03-CP-REGIONAL-16TRIPS-VERDE-WINS",
      "PT-PV-04-LISBON-DAILY-MUNICIPAL-WINS",
      "PT-PV-05-SIMPLE-TICKET-2WD-MUNICIPAL-FLIPS",
      "PT-PV-06-SENIOR65-DAILY-URBAN-NAVEGANTE-WINS",
      "PT-PV-07-SENIOR65-MULTIMODAL-COMBO-WINS",
      "PT-PV-08-PURE-CP-INTERCIDADES-LISBOA-PORTO-VERDE-WINS",
      "PT-PV-09-CP-ONLY-BELOW-CLIFF-2TRIPS-750-SINGLE-WINS",
      "PT-PV-10-CP-ONLY-AT-CLIFF-3TRIPS-750-VERDE-WINS",
      "PT-PV-11-EXACT-TIE-CP-2TRIPS-10EUR-SINGLE-TIEBREAK",
      "PT-PV-12-EXACT-TIE-NAVEGANTE-VS-COMBO-2TRIPS-10EUR",
      "PT-PV-13-ZERO-TRIPS-BOUNDARY",
      "PT-PV-14-METRO-3WD-ZAPPING-NAVEGANTE-METRO-WINS",
      "PT-PV-15-METRO-2WD-ZAPPING-SINGLE-WINS",
      "PT-PV-16-MAX-BOUNDARY-7DAYS-60CP-100EUR",
      "PT-PV-17-SUB23-FREE-TIER-0EUR-COMBO-20EUR",
      "PT-PV-18-SUB23-FREE-URBAN-ONLY-0EUR"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

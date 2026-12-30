'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const ptCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof PtPasseVerdeCalc !== 'undefined' ? PtPasseVerdeCalc : null);

if (!ptCalcMod) {
  throw new Error('PtPasseVerdeCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  NAVEGANTE_TIERS,
  URBAN_TICKET_TYPES,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_CP_TRIPS,
  MAX_CP_FARE_CENTS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEurCents,
  formatCentsToInput,
  parseWholeIntStrict,
  parseEurCentsStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = ptCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 Guardrail: include traceRuleVal and all derived outputs for atomic retraction on invalid draft.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'bestCostOut',
    'savingsInlineOut',
    'barSingleVal',
    'barPasseVerdeVal',
    'barNaveganteVal',
    'barComboVal',
    'tripsOut',
    'tripsSub',
    'annualOut',
    'breakEvenOut',
    'breakEvenSub',
    'savingsSingleOut',
    'savingsSingleSub',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    naveganteTier: { type: 'enum', options: [...NAVEGANTE_TIERS], default: DEFAULT_STATE.naveganteTier },
    urbanTicketType: { type: 'enum', options: [...URBAN_TICKET_TYPES], default: DEFAULT_STATE.urbanTicketType },
    weekdayDays: { type: 'int', min: 0, max: MAX_WEEKDAY_DAYS, default: DEFAULT_STATE.weekdayDays },
    weekendDays: { type: 'int', min: 0, max: MAX_WEEKEND_DAYS, default: DEFAULT_STATE.weekendDays },
    cpRailTripsPerMonth: { type: 'int', min: 0, max: MAX_CP_TRIPS, default: DEFAULT_STATE.cpRailTripsPerMonth },
    cpSingleFareCents: { type: 'int', min: 0, max: MAX_CP_FARE_CENTS, default: DEFAULT_STATE.cpSingleFareCents }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['occasional', 'presetOccasionalBtn'],
    ['cpRegional', 'presetCpRegionalBtn'],
    ['lisbonDaily', 'presetLisbonDailyBtn'],
    ['multimodal', 'presetMultimodalBtn']
  ];

  function detectMatchingPreset(state) {
    for (const [key, preset] of Object.entries(SCENARIO_PRESETS)) {
      if (
        state.naveganteTier === preset.naveganteTier &&
        state.urbanTicketType === preset.urbanTicketType &&
        state.weekdayDays === preset.weekdayDays &&
        state.weekendDays === preset.weekendDays &&
        state.cpRailTripsPerMonth === preset.cpRailTripsPerMonth &&
        state.cpSingleFareCents === preset.cpSingleFareCents
      ) {
        return key;
      }
    }
    return null;
  }

  function tierShortName(tier, t) {
    if (tier === 'municipal') return t.tierShortMunicipal;
    if (tier === 'senior65') return t.tierShortSenior65;
    if (tier === 'free') return t.tierShortFree;
    return t.tierShortMetropolitano;
  }

  function tierFullName(tier, t) {
    if (tier === 'municipal') return t.tierMunicipal;
    if (tier === 'senior65') return t.tierSenior65;
    if (tier === 'free') return t.tierFree;
    return t.tierMetropolitano;
  }

  function optionNameForCode(code, t) {
    if (code === 0) return t.optNameSingle;
    if (code === 1) return t.optNamePasseVerde;
    if (code === 2) return t.optNameNavegante;
    return t.optNameCombo;
  }

  function nextBestNameForResult(res, t) {
    const entries = [
      { code: 0, cost: res.singleTotalCents },
      { code: 1, cost: res.passeVerdeComboCents },
      { code: 2, cost: res.navegantePlusCpSingleCents },
      { code: 3, cost: res.navegantePlusVerdeCents }
    ].filter(e => e.code !== res.cheapestOptionCode);
    entries.sort((a, b) => a.cost - b.cost || a.code - b.code);
    return optionNameForCode(entries[0].code, t);
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'pt-passe-verde',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'weekdayDaysInput',
        field: 'weekdayDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKDAY_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekdayDaysDown',
        stepUpId: 'weekdayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKDAY_DAYS
      },
      {
        id: 'weekendDaysInput',
        field: 'weekendDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKEND_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekendDaysDown',
        stepUpId: 'weekendDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKEND_DAYS
      },
      {
        id: 'cpTripsInput',
        field: 'cpRailTripsPerMonth',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_CP_TRIPS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'cpTripsDown',
        stepUpId: 'cpTripsUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_CP_TRIPS
      },
      {
        id: 'cpFareInput',
        field: 'cpSingleFareCents',
        parse: raw => parseEurCentsStrict(raw, { min: 0, max: MAX_CP_FARE_CENTS }),
        formatDisplay: (val, lang) => formatCentsToInput(val, lang),
        formatFocus: (val, lang) => formatCentsToInput(val, lang),
        stepDownId: 'cpFareDown',
        stepUpId: 'cpFareUp',
        stepDelta: 50,
        stepMin: 0,
        stepMax: MAX_CP_FARE_CENTS
      }
    ],
    segmented: [
      {
        selector: '[data-navegante-tier]',
        datasetKey: 'naveganteTier',
        field: 'naveganteTier'
      },
      {
        selector: '[data-urban-ticket]',
        datasetKey: 'urbanTicket',
        field: 'urbanTicketType'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const tierHint = el('tierHint');
      if (tierHint) {
        tierHint.textContent = state.naveganteTier === 'municipal'
          ? t.tierHintMunicipal
          : (state.naveganteTier === 'senior65'
              ? t.tierHintSenior65
              : (state.naveganteTier === 'free' ? t.tierHintFree : t.tierHintMetropolitano));
      }

      const urbanHint = el('urbanTicketHint');
      if (urbanHint) {
        urbanHint.textContent = state.urbanTicketType === 'simple' ? t.urbanHintSimple : t.urbanHintZapping;
      }

      const cpFareDownBtn = el('cpFareDown');
      const cpFareUpBtn = el('cpFareUp');
      if (cpFareDownBtn) {
        cpFareDownBtn.textContent = t.stepDownHalf;
        cpFareDownBtn.setAttribute('aria-label', t.stepDownHalfAria);
      }
      if (cpFareUpBtn) {
        cpFareUpBtn.textContent = t.stepUpHalf;
        cpFareUpBtn.setAttribute('aria-label', t.stepUpHalfAria);
      }

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('bestCostOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'money'
              ? t.invalidMoneyFmt
              : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr));

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        // Retract all derived outputs + traceRuleVal + dynamic bar labels cleanly (R266).
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        const bNavLbl = el('barNaveganteLabel');
        if (bNavLbl) bNavLbl.textContent = t.barNaveganteLabel;
        const bComboLbl = el('barComboLabel');
        if (bComboLbl) bComboLbl.textContent = t.barComboLabel;

        for (const fillId of ['barSingleFill', 'barPasseVerdeFill', 'barNaveganteFill', 'barComboFill']) {
          const f = el(fillId);
          if (f) {
            f.style.width = '0%';
            f.classList.remove('is-winner');
          }
        }
        for (const valId of ['barSingleVal', 'barPasseVerdeVal', 'barNaveganteVal', 'barComboVal']) {
          el(valId)?.classList.remove('accent-text');
        }
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const nextBestName = nextBestNameForResult(res, t);
      const shortTier = tierShortName(res.state.naveganteTier, t);

      heroOut.textContent = `${winnerName} · ${fmtEurCents(res.bestMonthlyCostCents, lang)}${t.perMonthSuffix}`;
      el('savingsInlineOut').textContent = t.subMetricSavingsFmt
        .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, lang))
        .replaceAll('{annual}', fmtEurCents(res.annualizedBestCostCents, lang))
        .replaceAll('{urban}', String(res.urbanTripsPer30d))
        .replaceAll('{cp}', String(res.cpRailTripsPerMonth));

      pill.dataset.status = 'ok';
      pill.textContent = res.savingsVsNextBestCents > 0
        ? t.statusWinnerSavingsFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, lang))
        : t.statusWinnerTieFmt.replaceAll('{winner}', winnerName);

      // Dynamic Navegante-tier bar labels
      el('barNaveganteLabel').textContent = t.barNaveganteLabelFmt.replaceAll('{tier}', shortTier);
      el('barComboLabel').textContent = t.barComboLabelFmt.replaceAll('{tier}', shortTier);

      // 4-way visual monthly cost bars
      const maxCost = Math.max(
        res.singleTotalCents,
        res.passeVerdeComboCents,
        res.navegantePlusCpSingleCents,
        res.navegantePlusVerdeCents,
        1
      );
      const calcBarWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxCost) * 100)) : 0);

      const barSpecs = [
        [0, 'barSingleFill', 'barSingleVal', res.singleTotalCents],
        [1, 'barPasseVerdeFill', 'barPasseVerdeVal', res.passeVerdeComboCents],
        [2, 'barNaveganteFill', 'barNaveganteVal', res.navegantePlusCpSingleCents],
        [3, 'barComboFill', 'barComboVal', res.navegantePlusVerdeCents]
      ];
      for (const [code, fillId, valId, amount] of barSpecs) {
        const isWin = res.cheapestOptionCode === code;
        const fNode = el(fillId);
        const vNode = el(valId);
        fNode.style.width = `${calcBarWidth(amount).toFixed(1)}%`;
        fNode.classList.toggle('is-winner', isWin);
        vNode.textContent = fmtEurCents(amount, lang);
        vNode.classList.toggle('accent-text', isWin);
      }

      // 4 KPI cells
      const totalTrips = res.urbanTripsPer30d + res.cpRailTripsPerMonth;
      el('tripsOut').textContent = t.kpiTripsFmt.replaceAll('{total}', String(totalTrips));
      el('tripsSub').textContent = t.kpiTripsSubFmt
        .replaceAll('{urban}', String(res.urbanTripsPer30d))
        .replaceAll('{days}', String(res.weeklyUrbanDays))
        .replaceAll('{cp}', String(res.cpRailTripsPerMonth));

      el('annualOut').textContent = fmtEurCents(res.annualizedBestCostCents, lang);

      el('breakEvenOut').textContent = t.kpiBreakEvenFmt
        .replaceAll('{urban}', String(res.breakEvenUrbanTrips))
        .replaceAll('{cp}', res.breakEvenCpTrips > 0 ? String(res.breakEvenCpTrips) : '—');
      el('breakEvenSub').textContent = res.breakEvenCpTrips > 0
        ? t.kpiBreakEvenSubFmt
            .replaceAll('{urban}', String(res.breakEvenUrbanTrips))
            .replaceAll('{cp}', String(res.breakEvenCpTrips))
        : t.kpiBreakEvenSubNoCpFmt.replaceAll('{urban}', String(res.breakEvenUrbanTrips));

      el('savingsSingleOut').textContent = fmtEurCents(res.savingsVsSingleCents, lang);
      el('savingsSingleSub').textContent = t.kpiSavingsSingleSubFmt
        .replaceAll('{urbanFare}', fmtEurCents(res.urbanFareCents, lang))
        .replaceAll('{cpFare}', fmtEurCents(res.state.cpSingleFareCents, lang));

      // Contextual insight banner (tie-aware + dynamic runner-up name)
      banner.dataset.tone = res.cheapestOptionCode === 0 ? 'info' : 'ok';
      if (res.savingsVsNextBestCents === 0) {
        banner.textContent = t.insightTieFmt
          .replaceAll('{winner}', winnerName)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{cost}', fmtEurCents(res.bestMonthlyCostCents, lang))
          .replaceAll('{urban}', String(res.urbanTripsPer30d))
          .replaceAll('{cp}', String(res.cpRailTripsPerMonth));
      } else if (res.cheapestOptionCode === 0) {
        banner.textContent = t.insightSingleWinsFmt
          .replaceAll('{urban}', String(res.urbanTripsPer30d))
          .replaceAll('{cp}', String(res.cpRailTripsPerMonth))
          .replaceAll('{single}', fmtEurCents(res.singleTotalCents, lang))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestMonthlyCostCents, lang));
      } else if (res.cheapestOptionCode === 1) {
        banner.textContent = t.insightPasseVerdeWinsFmt
          .replaceAll('{cost}', fmtEurCents(res.passeVerdeComboCents, lang))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestMonthlyCostCents, lang));
      } else if (res.cheapestOptionCode === 2) {
        banner.textContent = t.insightNaveganteWinsFmt
          .replaceAll('{tier}', shortTier)
          .replaceAll('{naveganteFare}', fmtEurCents(res.naveganteFareCents, lang))
          .replaceAll('{cost}', fmtEurCents(res.navegantePlusCpSingleCents, lang))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestMonthlyCostCents, lang))
          .replaceAll('{vsSingle}', fmtEurCents(res.savingsVsSingleCents, lang));
      } else {
        banner.textContent = t.insightComboWinsFmt
          .replaceAll('{tier}', shortTier)
          .replaceAll('{cost}', fmtEurCents(res.navegantePlusVerdeCents, lang))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestMonthlyCostCents, lang))
          .replaceAll('{vsSingle}', fmtEurCents(res.savingsVsSingleCents, lang))
          .replaceAll('{single}', fmtEurCents(res.singleTotalCents, lang));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy (privacy.share: "none")
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const tierLabel = tierShortName(state.naveganteTier, t);
      const ticketLabel = state.urbanTicketType === 'simple' ? t.ticketSimple : t.ticketZapping;
      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const summary = t.summaryTemplate
        .replaceAll('{tier}', tierLabel)
        .replaceAll('{ticket}', ticketLabel)
        .replaceAll('{urban}', String(res.urbanTripsPer30d))
        .replaceAll('{cp}', String(res.cpRailTripsPerMonth))
        .replaceAll('{cpFare}', fmtEurCents(state.cpSingleFareCents, lang))
        .replaceAll('{winner}', winnerName)
        .replaceAll('{best}', fmtEurCents(res.bestMonthlyCostCents, lang))
        .replaceAll('{annual}', fmtEurCents(res.annualizedBestCostCents, lang))
        .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, lang))
        .replaceAll('{single}', fmtEurCents(res.singleTotalCents, lang))
        .replaceAll('{verde}', fmtEurCents(res.passeVerdeComboCents, lang))
        .replaceAll('{nav}', fmtEurCents(res.navegantePlusCpSingleCents, lang))
        .replaceAll('{combo}', fmtEurCents(res.navegantePlusVerdeCents, lang));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const tierLabel = tierFullName(state.naveganteTier, t);
      const ticketLabel = state.urbanTicketType === 'simple' ? t.ticketSimple : t.ticketZapping;
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.naveganteTierLabel }, { kind: 'text', value: tierLabel }, { kind: 'text', value: t.csvUnitTier }],
        [{ kind: 'text', value: t.urbanTicketLabel }, { kind: 'text', value: ticketLabel }, { kind: 'text', value: t.csvUnitTicket }],
        [{ kind: 'text', value: t.weekdayDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekdayDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.weekendDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekendDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.cpTripsLabel }, { kind: 'validated-number', minor: BigInt(state.cpRailTripsPerMonth), digits: 0 }, { kind: 'text', value: t.csvUnitTripsMo }],
        [{ kind: 'text', value: t.cpFareLabel }, { kind: 'validated-number', minor: BigInt(state.cpSingleFareCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurTrip }],
        [{ kind: 'text', value: t.optNameSingle }, { kind: 'validated-number', minor: BigInt(res.singleTotalCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.optNamePasseVerde }, { kind: 'validated-number', minor: BigInt(res.passeVerdeComboCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.optNameNavegante }, { kind: 'validated-number', minor: BigInt(res.navegantePlusCpSingleCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.optNameCombo }, { kind: 'validated-number', minor: BigInt(res.navegantePlusVerdeCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'text', value: winnerName }, { kind: 'text', value: t.csvUnitOption }],
        [{ kind: 'text', value: t.csvRowLowest }, { kind: 'validated-number', minor: BigInt(res.bestMonthlyCostCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.csvRowSavingsNext }, { kind: 'validated-number', minor: BigInt(res.savingsVsNextBestCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.kpiAnnualLabel }, { kind: 'validated-number', minor: BigInt(res.annualizedBestCostCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }]
      ];
    }
  });

  // Wire 4 scenario presets via applyMutation so invalid drafts are cleared cleanly
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const preset = SCENARIO_PRESETS[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { ...preset },
        clearFieldDrafts: ['weekdayDays', 'weekendDays', 'cpRailTripsPerMonth', 'cpSingleFareCents'],
        mergeKey: `preset-${key}`
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = ptCalcMod;
}
})();

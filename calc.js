'use strict';

// Single-source-of-truth adapter delegating all Portugal 2026 Passe Ferroviário Verde (€20/30d)
// vs Navegante (Municipal €30 / Metropolitano €40 / +65 €20) & Metro/Carris Single/Zapping
// exact BigInt EUR-cent calculations to calculator-kit + descriptor.
const PtPasseVerdeCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const PT_PARAMS = DESCRIPTOR.params.pt2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

const LAW_META = Object.freeze({
  region: 'PT',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Lisbon',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const NAVEGANTE_TIERS = Object.freeze(['municipal', 'metropolitano', 'senior65', 'free']);
const URBAN_TICKET_TYPES = Object.freeze(['zapping', 'simple']);
const MAX_WEEKDAY_DAYS = Number(PT_PARAMS.maxWeekdayDays);
const MAX_WEEKEND_DAYS = Number(PT_PARAMS.maxWeekendDays);
const MAX_CP_TRIPS = Number(PT_PARAMS.maxCpTrips);
const MAX_CP_FARE_CENTS = Number(PT_PARAMS.maxCpFareCents);
const PASSE_VERDE_30D_CENTS = Number(PT_PARAMS.passeVerde30dCents);

const DEFAULT_STATE = Object.freeze({
  naveganteTier: 'metropolitano',
  urbanTicketType: 'zapping',
  weekdayDays: 4,
  weekendDays: 1,
  cpRailTripsPerMonth: 8,
  cpSingleFareCents: 750
});

const SCENARIO_PRESETS = Object.freeze({
  occasional: Object.freeze({
    naveganteTier: 'municipal',
    urbanTicketType: 'zapping',
    weekdayDays: 2,
    weekendDays: 0,
    cpRailTripsPerMonth: 0,
    cpSingleFareCents: 750
  }),
  cpRegional: Object.freeze({
    naveganteTier: 'metropolitano',
    urbanTicketType: 'zapping',
    weekdayDays: 1,
    weekendDays: 0,
    cpRailTripsPerMonth: 16,
    cpSingleFareCents: 750
  }),
  lisbonDaily: Object.freeze({
    naveganteTier: 'municipal',
    urbanTicketType: 'zapping',
    weekdayDays: 5,
    weekendDays: 0,
    cpRailTripsPerMonth: 0,
    cpSingleFareCents: 750
  }),
  multimodal: Object.freeze({
    naveganteTier: 'metropolitano',
    urbanTicketType: 'zapping',
    weekdayDays: 4,
    weekendDays: 1,
    cpRailTripsPerMonth: 8,
    cpSingleFareCents: 750
  })
});

// Exact integer-cent EUR formatter with sign-after-rounding: -0.4c -> "0,00 €", -1c -> "−0,01 €".
function fmtEurCents(cents, lang = 'pt') {
  const num = Number(cents) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const euros = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : 'en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(euros);
  return lang === 'pt' ? `${neg}${formatted}\u00A0€` : `${neg}€${formatted}`;
}

function fmtSignedEurCents(cents, lang = 'pt') {
  const num = Number(cents) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const euros = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : 'en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(euros);
  return lang === 'pt' ? `${sign}${formatted}\u00A0€` : `${sign}€${formatted}`;
}

function formatCentsToInput(cents, lang = 'pt') {
  const safe = Math.max(0, Math.round(Number(cents) || 0));
  const whole = Math.floor(safe / 100);
  const frac = String(safe % 100).padStart(2, '0');
  const sep = lang === 'en' ? '.' : ',';
  return `${whole}${sep}${frac}`;
}

function formatCentsToDescriptorStr(cents) {
  const safe = Math.max(0, Math.round(Number(cents) || 0));
  const whole = Math.floor(safe / 100);
  const frac = String(safe % 100).padStart(2, '0');
  return `${whole},${frac}`;
}

function parseWholeIntStrict(raw, { min = 0, max = 100 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') || trimmed.includes('.') || /\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'fractional-or-grouped', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

// Strict EUR-cents parser: accepts comma or dot decimal (e.g. "7,50" or "7.50"), rejects grouping, negatives, >2 decimals.
function parseEurCentsStrict(raw, { min = 0, max = MAX_CP_FARE_CENTS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'space-not-allowed', value: null };
  }
  if (trimmed.includes(',') && trimmed.includes('.')) {
    return { ok: false, status: 'invalid', reason: 'mixed-separators', value: null };
  }
  const canonical = trimmed.replace('.', ',');
  const parsed = CK.parseStrictInputNumber(canonical, {
    digits: 2,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const naveganteTier = NAVEGANTE_TIERS.includes(obj.naveganteTier) ? obj.naveganteTier : DEFAULT_STATE.naveganteTier;
  const urbanTicketType = URBAN_TICKET_TYPES.includes(obj.urbanTicketType) ? obj.urbanTicketType : DEFAULT_STATE.urbanTicketType;
  const weekdayDays = clampInt(obj.weekdayDays, 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
  const weekendDays = clampInt(obj.weekendDays, 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
  const cpRailTripsPerMonth = clampInt(obj.cpRailTripsPerMonth, 0, MAX_CP_TRIPS, DEFAULT_STATE.cpRailTripsPerMonth);
  const cpSingleFareCents = clampInt(obj.cpSingleFareCents, 0, MAX_CP_FARE_CENTS, DEFAULT_STATE.cpSingleFareCents);
  return { naveganteTier, urbanTicketType, weekdayDays, weekendDays, cpRailTripsPerMonth, cpSingleFareCents };
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    nt: s.naveganteTier,
    ut: s.urbanTicketType,
    wd: String(s.weekdayDays),
    we: String(s.weekendDays),
    cp: String(s.cpRailTripsPerMonth),
    cf: String(s.cpSingleFareCents)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('nt') && !p.has('ut') && !p.has('wd') && !p.has('cp')) return null;

    const nt = p.get('nt') ?? DEFAULT_STATE.naveganteTier;
    const ut = p.get('ut') ?? DEFAULT_STATE.urbanTicketType;
    if (!NAVEGANTE_TIERS.includes(nt) || !URBAN_TICKET_TYPES.includes(ut)) return null;

    const parseBounded = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const wd = parseBounded('wd', 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
    const we = parseBounded('we', 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
    const cp = parseBounded('cp', 0, MAX_CP_TRIPS, DEFAULT_STATE.cpRailTripsPerMonth);
    const cf = parseBounded('cf', 0, MAX_CP_FARE_CENTS, DEFAULT_STATE.cpSingleFareCents);
    if ([wd, we, cp, cf].some(x => x === null)) return null;

    return normalizeStateRuntime({
      naveganteTier: nt,
      urbanTicketType: ut,
      weekdayDays: wd,
      weekendDays: we,
      cpRailTripsPerMonth: cp,
      cpSingleFareCents: cf
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'weekdayDays', domId: 'weekdayDaysInput', kind: 'int', min: 0, max: MAX_WEEKDAY_DAYS },
  { stateKey: 'weekendDays', domId: 'weekendDaysInput', kind: 'int', min: 0, max: MAX_WEEKEND_DAYS },
  { stateKey: 'cpRailTripsPerMonth', domId: 'cpTripsInput', kind: 'int', min: 0, max: MAX_CP_TRIPS },
  { stateKey: 'cpSingleFareCents', domId: 'cpFareInput', kind: 'money', min: 0, max: MAX_CP_FARE_CENTS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    urbanFareCents: intOut('urbanFareCents'),
    naveganteFareCents: intOut('naveganteFareCents'),
    passeVerdeFareCents: intOut('passeVerdeFareCents'),
    weeklyUrbanDays: intOut('weeklyUrbanDays'),
    urbanTripsPer30d: intOut('urbanTripsPer30d'),
    cpRailTripsPerMonth: intOut('cpRailTripsPerMonth'),
    urbanSingleTotalCents: intOut('urbanSingleTotalCents'),
    cpSingleTotalCents: intOut('cpSingleTotalCents'),
    singleTotalCents: intOut('singleTotalCents'),
    passeVerdeComboCents: intOut('passeVerdeComboCents'),
    navegantePlusCpSingleCents: intOut('navegantePlusCpSingleCents'),
    navegantePlusVerdeCents: intOut('navegantePlusVerdeCents'),
    cheapestOptionCode: intOut('cheapestOptionCode'),
    bestMonthlyCostCents: intOut('bestMonthlyCostCents'),
    secondBestMonthlyCostCents: intOut('secondBestMonthlyCostCents'),
    savingsVsNextBestCents: intOut('savingsVsNextBestCents'),
    savingsVsSingleCents: intOut('savingsVsSingleCents'),
    annualizedBestCostCents: intOut('annualizedBestCostCents'),
    breakEvenUrbanTrips: intOut('breakEvenUrbanTrips'),
    breakEvenCpTrips: intOut('breakEvenCpTrips')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const cleanRuntime = normalizeStateRuntime(state);

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = fSpec.kind === 'money'
        ? parseEurCentsStrict(rawDraft, { min: fSpec.min, max: fSpec.max })
        : parseWholeIntStrict(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: fSpec.kind,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    naveganteTier: cleanRuntime.naveganteTier,
    urbanTicketType: cleanRuntime.urbanTicketType,
    weekdayDays: String(cleanRuntime.weekdayDays),
    weekendDays: String(cleanRuntime.weekendDays),
    cpRailTripsPerMonth: String(cleanRuntime.cpRailTripsPerMonth),
    cpSingleFareCents: formatCentsToDescriptorStr(cleanRuntime.cpSingleFareCents)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computePasseVerde(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const naveganteTier = src.naveganteTier !== undefined ? src.naveganteTier : DEFAULT_STATE.naveganteTier;
  const urbanTicketType = src.urbanTicketType !== undefined ? src.urbanTicketType : DEFAULT_STATE.urbanTicketType;
  if (!NAVEGANTE_TIERS.includes(naveganteTier)) {
    return { ok: false, status: 'invalid', errorField: 'naveganteTier', actionsAllowed: false, snapshot: null };
  }
  if (!URBAN_TICKET_TYPES.includes(urbanTicketType)) {
    return { ok: false, status: 'invalid', errorField: 'urbanTicketType', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, naveganteTier, urbanTicketType };
  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = fSpec.kind === 'money'
        ? parseEurCentsStrict(rawVal, { min: fSpec.min, max: fSpec.max })
        : parseWholeIntStrict(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.stateKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  NAVEGANTE_TIERS,
  URBAN_TICKET_TYPES,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_CP_TRIPS,
  MAX_CP_FARE_CENTS,
  PASSE_VERDE_30D_CENTS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEurCents,
  fmtSignedEurCents,
  formatCentsToInput,
  parseWholeIntStrict,
  parseEurCentsStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computePasseVerde
});
})();

if (typeof module !== 'undefined') {
  module.exports = PtPasseVerdeCalc;
}

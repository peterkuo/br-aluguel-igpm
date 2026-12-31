'use strict';

// Official Brazilian rental law & inflation index engine backed 100% by calculator-kit L1 runtime.
// Single-repo self-contained (R236): zero hand-written floating-point tax/rent formulas.
const _calcKit = typeof CalculatorKit !== 'undefined'
  ? CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _calcDescriptor = typeof CalculatorDescriptor !== 'undefined'
  ? CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!_calcKit || !_calcDescriptor) {
  throw new Error('calculator-kit runtime or descriptor not loaded');
}

const _calcEngine = _calcKit.createCalculatorEngine(_calcDescriptor);

const LAW_META = Object.freeze({
  region: _calcDescriptor.LAW_META.region,
  taxYear: _calcDescriptor.LAW_META.taxYear,
  effectiveFrom: _calcDescriptor.LAW_META.effectiveFrom,
  effectiveTo: _calcDescriptor.LAW_META.effectiveTo,
  reviewDue: _calcDescriptor.LAW_META.reviewDue,
  authority: _calcDescriptor.LAW_META.authority,
  officialUrl: _calcDescriptor.LAW_META.officialUrl,
  timeZone: _calcDescriptor.LAW_META.timeZone,
  checkedAt: _calcDescriptor.LAW_META.checkedAt
});

const BR_RENT_CONSTANTS = Object.freeze({
  ipca12m: 4.82,            // IBGE IPCA 12m accumulated (Nov/2026 ref; Oct/2026: 4.63%; Dec/2025: 4.26%)
  igpm12m: 6.26,            // FGV IGP-M 12m accumulated (Nov/2026 ref; Dec/2026: 6.73%; Dec/2025: -1.05%)
  presetMonth: '2026-11',
  defaultRent: 2500,
  minRent: 100,
  maxRent: 1000000,
  minRatePct: -50,
  maxRatePct: 100,
  defaultTotalMonths: 30,
  defaultElapsedMonths: 12,
  defaultFineMonths: 3
});

function _minorToNum(bigVal, digits = 2) {
  const num = Number(_calcKit.formatMinorToDecimalString(bigVal, digits, '.'));
  return Object.is(num, -0) ? 0 : num;
}

function _numToFixedStr(val, digits = 2) {
  const big = _calcKit.roundMajorNumberToMinorBigInt(Number(val), digits, 'HALF_UP');
  return _calcKit.formatMinorToDecimalString(big, digits, '.');
}

function _clampFinite(n, min, max, fallback) {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const rawObj = raw && typeof raw === 'object' ? raw : {};
  const mode = rawObj.mode === 'multa' ? 'multa' : 'reajuste';
  const rentRounded = _minorToNum(_calcKit.roundMajorNumberToMinorBigInt(
    _clampFinite(rawObj.currentRent, BR_RENT_CONSTANTS.minRent, BR_RENT_CONSTANTS.maxRent, BR_RENT_CONSTANTS.defaultRent),
    2,
    'HALF_UP'
  ), 2);
  const indexPreset = ['ipca', 'igpm', 'custom'].includes(rawObj.indexPreset) ? rawObj.indexPreset : 'ipca';
  let ratePct;
  if (indexPreset === 'ipca') ratePct = BR_RENT_CONSTANTS.ipca12m;
  else if (indexPreset === 'igpm') ratePct = BR_RENT_CONSTANTS.igpm12m;
  else {
    const clampedRate = _clampFinite(rawObj.ratePct, BR_RENT_CONSTANTS.minRatePct, BR_RENT_CONSTANTS.maxRatePct, BR_RENT_CONSTANTS.ipca12m);
    ratePct = _minorToNum(_calcKit.roundMajorNumberToMinorBigInt(clampedRate, 2, 'HALF_UP'), 2);
  }
  const floorAtZeroIfNegative = Boolean(rawObj.floorAtZeroIfNegative);

  const totalMonths = Math.round(_clampFinite(rawObj.totalMonths, 1, 120, BR_RENT_CONSTANTS.defaultTotalMonths));
  const elapsedMonths = Math.round(_clampFinite(rawObj.elapsedMonths, 0, totalMonths, Math.min(BR_RENT_CONSTANTS.defaultElapsedMonths, totalMonths)));
  const fineMonths = _minorToNum(_calcKit.roundMajorNumberToMinorBigInt(
    _clampFinite(rawObj.fineMonths, 0, 24, BR_RENT_CONSTANTS.defaultFineMonths),
    2,
    'HALF_UP'
  ), 2);
  const employerTransfer = Boolean(rawObj.employerTransfer);

  return {
    schemaVersion: 1,
    mode,
    currentRent: rentRounded,
    indexPreset,
    ratePct,
    floorAtZeroIfNegative,
    totalMonths,
    elapsedMonths,
    fineMonths,
    employerTransfer
  };
}

function _toEngineInput(config, rawOverrides = {}) {
  return {
    mode: config.mode,
    currentRent: rawOverrides.currentRent !== undefined ? String(rawOverrides.currentRent) : _numToFixedStr(config.currentRent, 2),
    indexPreset: config.indexPreset,
    ratePct: rawOverrides.ratePct !== undefined ? String(rawOverrides.ratePct) : _numToFixedStr(config.ratePct, 2),
    floorAtZeroIfNegative: Boolean(config.floorAtZeroIfNegative),
    totalMonths: rawOverrides.totalMonths !== undefined ? String(rawOverrides.totalMonths) : String(config.totalMonths),
    elapsedMonths: rawOverrides.elapsedMonths !== undefined ? String(rawOverrides.elapsedMonths) : String(config.elapsedMonths),
    fineMonths: rawOverrides.fineMonths !== undefined ? String(rawOverrides.fineMonths) : _numToFixedStr(config.fineMonths, 2),
    employerTransfer: Boolean(config.employerTransfer)
  };
}

function evaluateCalculator(rawInputs, options = {}) {
  return _calcEngine.evaluate(rawInputs, options);
}

function computeReajuste(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const res = _calcEngine.evaluate(_toEngineInput(config));
  if (!res.actionsAllowed) {
    throw new Error(`Reajuste evaluation failed: ${res.errorField} (${res.reason})`);
  }
  const o = res.snapshot.outputs;
  return {
    config,
    currentRent: config.currentRent,
    activeRatePct: _minorToNum(o.activeRateBps, 2),
    ratePct: _minorToNum(o.effectiveRateBps, 2),
    zeroFloorApplied: o.zeroFloorApplied,
    newRent: _minorToNum(o.newRent, 2),
    monthlyDiff: _minorToNum(o.monthlyDiff, 2),
    annualDiff: _minorToNum(o.annualDiff, 2),
    ipcaRate: BR_RENT_CONSTANTS.ipca12m,
    igpmRate: BR_RENT_CONSTANTS.igpm12m,
    ipcaNewRent: _minorToNum(o.ipcaNewRent, 2),
    igpmNewRent: _minorToNum(o.igpmNewRent, 2),
    igpmVsIpcaMonthly: _minorToNum(o.igpmVsIpcaMonthly, 2),
    igpmVsIpcaAnnual: _minorToNum(o.igpmVsIpcaAnnual, 2),
    reviewNotice: res.reviewNotice
  };
}

function computeMulta(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const res = _calcEngine.evaluate(_toEngineInput(config));
  if (!res.actionsAllowed) {
    throw new Error(`Multa evaluation failed: ${res.errorField} (${res.reason})`);
  }
  const o = res.snapshot.outputs;
  const totalM = Number(config.totalMonths);
  const fullFineMinor = o.fullFine;
  const totalBig = BigInt(totalM);
  const points = [];
  for (let m = 0; m <= totalM; m++) {
    const remBig = totalBig - BigInt(m);
    const fineMinor = config.employerTransfer
      ? 0n
      : _calcKit.divRoundBigInt(fullFineMinor * remBig, totalBig, 'HALF_UP');
    points.push({ month: m, fine: _minorToNum(fineMinor, 2) });
  }

  return {
    config,
    currentRent: config.currentRent,
    totalMonths: totalM,
    elapsedMonths: Number(o.effectiveElapsedMonths),
    remainingMonths: Number(o.remainingMonths),
    fineMonths: config.fineMonths,
    fullFine: _minorToNum(o.fullFine, 2),
    rawProportionalFine: _minorToNum(o.rawProportionalFine, 2),
    proportionalFine: _minorToNum(o.proportionalFine, 2),
    savings: _minorToNum(o.savings, 2),
    equivalentRentMonths: _minorToNum(o.equivalentRentMonths, 2),
    isIndeterminate: o.isIndeterminate,
    isExempt: o.isExempt,
    points,
    reviewNotice: res.reviewNotice
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    BR_RENT_CONSTANTS,
    normalizeConfig,
    evaluateCalculator,
    computeReajuste,
    computeMulta
  };
}

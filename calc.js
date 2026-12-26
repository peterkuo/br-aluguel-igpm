'use strict';

// Official 2025-2026 Brazilian rental law & inflation index reference constants (BRL).
// Sources: Lei nº 8.245/1991 (Lei do Inquilinato, Art. 4º & Art. 18), IBGE (IPCA), FGV (IGP-M).
const BR_RENT_CONSTANTS = Object.freeze({
  ipca12m: 4.82,     // IBGE IPCA 12-month accumulated reference (2026; 2025 close: 4.26%)
  igpm12m: 6.26,     // FGV IGP-M 12-month accumulated reference (2026; 2025 close: -1.05%)
  defaultRent: 2500,
  defaultTotalMonths: 30,
  defaultElapsedMonths: 12,
  defaultFineMonths: 3
});

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function clamp(n, min, max, fallback) {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const mode = raw.mode === 'multa' ? 'multa' : 'reajuste';
  const currentRent = round2(clamp(raw.currentRent, 100, 1000000, BR_RENT_CONSTANTS.defaultRent));
  const indexPreset = ['ipca', 'igpm', 'custom'].includes(raw.indexPreset) ? raw.indexPreset : 'ipca';
  let ratePct;
  if (indexPreset === 'ipca') ratePct = BR_RENT_CONSTANTS.ipca12m;
  else if (indexPreset === 'igpm') ratePct = BR_RENT_CONSTANTS.igpm12m;
  else ratePct = round2(clamp(raw.ratePct, -30, 100, BR_RENT_CONSTANTS.ipca12m));

  const totalMonths = Math.round(clamp(raw.totalMonths, 1, 120, BR_RENT_CONSTANTS.defaultTotalMonths));
  const elapsedMonths = Math.round(clamp(raw.elapsedMonths, 0, totalMonths, Math.min(BR_RENT_CONSTANTS.defaultElapsedMonths, totalMonths)));
  const fineMonths = round2(clamp(raw.fineMonths, 0, 24, BR_RENT_CONSTANTS.defaultFineMonths));
  const employerTransfer = Boolean(raw.employerTransfer);

  return {
    schemaVersion: 1,
    mode,
    currentRent,
    indexPreset,
    ratePct,
    totalMonths,
    elapsedMonths,
    fineMonths,
    employerTransfer
  };
}

function computeReajuste(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const newRent = Math.max(0, round2(config.currentRent * (1 + config.ratePct / 100)));
  const monthlyDiff = round2(newRent - config.currentRent);
  const annualDiff = round2(monthlyDiff * 12);

  const ipcaNewRent = round2(config.currentRent * (1 + BR_RENT_CONSTANTS.ipca12m / 100));
  const igpmNewRent = round2(config.currentRent * (1 + BR_RENT_CONSTANTS.igpm12m / 100));
  const igpmVsIpcaMonthly = round2(igpmNewRent - ipcaNewRent);
  const igpmVsIpcaAnnual = round2(igpmVsIpcaMonthly * 12);

  return {
    config,
    currentRent: config.currentRent,
    ratePct: config.ratePct,
    newRent,
    monthlyDiff,
    annualDiff,
    ipcaRate: BR_RENT_CONSTANTS.ipca12m,
    igpmRate: BR_RENT_CONSTANTS.igpm12m,
    ipcaNewRent,
    igpmNewRent,
    igpmVsIpcaMonthly,
    igpmVsIpcaAnnual
  };
}

function computeMulta(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const remainingMonths = Math.max(0, config.totalMonths - config.elapsedMonths);
  const fullFine = round2(config.currentRent * config.fineMonths);
  const rawProportionalFine = config.totalMonths > 0
    ? round2((fullFine / config.totalMonths) * remainingMonths)
    : 0;
  const proportionalFine = config.employerTransfer ? 0 : rawProportionalFine;
  const savings = round2(fullFine - proportionalFine);
  const equivalentRentMonths = config.currentRent > 0 ? round2(proportionalFine / config.currentRent) : 0;
  const isIndeterminate = remainingMonths === 0;
  const isExempt = config.employerTransfer;

  const points = [];
  for (let m = 0; m <= config.totalMonths; m++) {
    const rem = config.totalMonths - m;
    const fine = config.employerTransfer ? 0 : round2((fullFine / config.totalMonths) * rem);
    points.push({ month: m, fine });
  }

  return {
    config,
    currentRent: config.currentRent,
    totalMonths: config.totalMonths,
    elapsedMonths: config.elapsedMonths,
    remainingMonths,
    fineMonths: config.fineMonths,
    fullFine,
    rawProportionalFine,
    proportionalFine,
    savings,
    equivalentRentMonths,
    isIndeterminate,
    isExempt,
    points
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    BR_RENT_CONSTANTS,
    normalizeConfig,
    computeReajuste,
    computeMulta
  };
}

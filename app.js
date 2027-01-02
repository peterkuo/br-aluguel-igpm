'use strict';

const el = id => document.getElementById(id);
const storageKey = 'br-aluguel-igpm.language';
const stateKey = 'br-aluguel-igpm.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  mode: 'reajuste',
  currentRent: 2500,
  indexPreset: 'ipca',
  ratePct: 4.82,
  floorAtZeroIfNegative: false,
  totalMonths: 30,
  elapsedMonths: 12,
  fineMonths: 3,
  employerTransfer: false
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;
let activeInputError = null;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatBRL(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (num < 0 ? '−R$ ' : 'R$ ') + formatted;
}

function formatSignedBRL(amount) {
  const num = Number(amount) || 0;
  const prefix = num > 0 ? '+' : num < 0 ? '−' : '';
  const formatted = Math.abs(num).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return prefix + 'R$ ' + formatted;
}

function formatPct(pct) {
  const num = Number(pct) || 0;
  const prefix = num < 0 ? '−' : '';
  return prefix + Math.abs(num).toLocaleString(currentLang() === 'pt' ? 'pt-BR' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function checkReviewDueBanner(t, reviewNotice) {
  const banner = el('lawReviewBanner');
  if (!banner) return;
  const dueDate = LAW_META?.reviewDue || '';
  const isDue = Boolean(reviewNotice?.due);
  banner.hidden = !isDue;
  if (isDue) {
    banner.textContent = t.lawReviewBannerFmt.replace('{due}', dueDate);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'br-aluguel-igpm', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderFineChart(multa) {
  const svg = el('fineSvg');
  if (!svg) return;
  const W = 640;
  const H = 210;
  const pad = { top: 20, right: 20, bottom: 28, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxY = Math.max(100, multa.fullFine);
  const totalM = Math.max(1, multa.totalMonths);

  const xOf = m => pad.left + (Math.min(totalM, Math.max(0, m)) / totalM) * plotW;
  const yOf = val => pad.top + (1 - Math.min(maxY, Math.max(0, val)) / maxY) * plotH;

  const nodes = [];

  for (const frac of [0, 0.5, 1]) {
    const val = maxY * frac;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    const label = val >= 1000 ? 'R$' + (val / 1000).toFixed(1) + 'k' : 'R$' + Math.round(val);
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, label));
  }

  const midM = Math.round(totalM / 2);
  const ticks = totalM >= 4 ? [0, midM, totalM] : [0, totalM];
  for (const m of ticks) {
    nodes.push(svgEl('text', {
      x: xOf(m), y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, m + 'm'));
  }

  nodes.push(svgEl('line', {
    x1: pad.left, y1: yOf(multa.fullFine), x2: W - pad.right, y2: yOf(multa.fullFine),
    stroke: '#b7b4a6', 'stroke-width': 1.2, 'stroke-dasharray': '4 4'
  }));

  const pts = multa.points.map(p => `${xOf(p.month).toFixed(1)},${yOf(p.fine).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: pts
  }));

  const cx = xOf(multa.elapsedMonths);
  const cy = yOf(multa.proportionalFine);
  nodes.push(svgEl('line', {
    x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx, cy, r: 6,
    fill: '#fffef9', stroke: '#2f5746', 'stroke-width': 2.5
  }));
  nodes.push(svgEl('text', {
    x: cx > W - 90 ? cx - 10 : cx + 10,
    y: Math.max(pad.top + 12, cy - 8),
    'text-anchor': cx > W - 90 ? 'end' : 'start',
    fill: '#2f5746', 'font-size': 11, 'font-weight': 700
  }, multa.elapsedMonths + 'm'));

  svg.replaceChildren(...nodes);
}

function updateInputErrorUI(t) {
  const banner = el('inputErrorBanner');
  if (!banner) return;
  if (!activeInputError) {
    banner.hidden = true;
    banner.textContent = '';
    return;
  }
  banner.hidden = false;
  if (activeInputError === 'currentRent') banner.textContent = t.inputErrorRent;
  else if (activeInputError === 'ratePct') banner.textContent = t.inputErrorRate;
  else banner.textContent = t.inputErrorGeneric;
}

function retractHeroOutputs() {
  el('reajusteHeroValue').textContent = '—';
  el('reajusteActiveTag').textContent = '';
  el('reajusteMonthlyDiff').textContent = '—';
  el('reajusteAnnualDiff').textContent = '—';
  el('compareIpcaVal').textContent = '—';
  el('compareIgpmVal').textContent = '—';
  el('compareNote').textContent = '';
  el('multaHeroValue').textContent = '—';
  el('multaEqMonths').textContent = '';
  el('multaActiveTag').textContent = '';
  el('multaSavedHint').textContent = '';
  el('bdFullFine').textContent = '—';
  el('bdRemaining').textContent = '—';
  el('bdPropFine').textContent = '—';
  el('bdSavings').textContent = '—';
}

function render() {
  const code = currentLang();
  const t = messages[code];
  state = normalizeConfig(state);
  const reaj = computeReajuste(state);
  const multa = computeMulta(state);

  checkReviewDueBanner(t, reaj.reviewNotice);
  updateInputErrorUI(t);

  // Mode tabs & panels
  const isReajuste = state.mode === 'reajuste';
  el('modeReajuste').setAttribute('aria-selected', String(isReajuste));
  el('modeMulta').setAttribute('aria-selected', String(!isReajuste));
  el('reajusteSection').hidden = !isReajuste;
  el('multaSection').hidden = isReajuste;

  // Shared rent input (preserve active user typing)
  const rentInput = el('rent');
  if (document.activeElement !== rentInput) rentInput.value = String(state.currentRent);

  // Preset & toggle button states
  for (const btn of document.querySelectorAll('[data-index]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.index === state.indexPreset));
  }
  const rateInput = el('rate');
  if (document.activeElement !== rateInput) rateInput.value = String(state.ratePct);
  if (activeInputError === 'ratePct') {
    el('rateRange').disabled = true;
  } else {
    syncAmountRange(el('rateRange'), document.getElementById('rate'), state.ratePct);
  }

  const floorBtn = el('floorZeroToggle');
  floorBtn.setAttribute('aria-pressed', String(state.floorAtZeroIfNegative));
  el('floorZeroState').textContent = state.floorAtZeroIfNegative ? t.floorZeroOn : t.floorZeroOff;

  for (const btn of document.querySelectorAll('[data-term]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.term) === state.totalMonths));
  }
  const totalInput = el('totalMonths');
  if (document.activeElement !== totalInput) totalInput.value = String(state.totalMonths);

  const elapsedInput = el('elapsed');
  if (document.activeElement !== elapsedInput) elapsedInput.value = String(state.elapsedMonths);
  const elapsedRange = el('elapsedRange');
  elapsedRange.max = String(state.totalMonths);
  elapsedRange.value = String(state.elapsedMonths);
  el('monthsRemainingHint').textContent = t.monthsRemainingFmt
    .replace('{rem}', String(multa.remainingMonths))
    .replace('{total}', String(multa.totalMonths));

  for (const btn of document.querySelectorAll('[data-fine]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.fine) === state.fineMonths));
  }

  const exemptBtn = el('exemptToggle');
  exemptBtn.setAttribute('aria-pressed', String(state.employerTransfer));
  el('exemptState').textContent = state.employerTransfer ? t.exemptOn : t.exemptOff;

  const copyBtn = el('copySummary');
  copyBtn.disabled = Boolean(activeInputError);

  if (activeInputError) {
    retractHeroOutputs();
    return;
  }

  // Reajuste hero & benchmark
  el('reajusteHeroValue').textContent = formatBRL(reaj.newRent);
  const idxLabel = state.indexPreset === 'ipca' ? 'IPCA (nov/2026)'
    : state.indexPreset === 'igpm' ? 'IGP-M (nov/2026)'
    : t.presetCustom;
  el('reajusteActiveTag').textContent = reaj.zeroFloorApplied
    ? t.reajusteTagFloor.replace('{raw}', formatPct(reaj.activeRatePct))
    : `${idxLabel} · ${formatPct(reaj.ratePct)}%`;
  el('reajusteMonthlyDiff').textContent = formatSignedBRL(reaj.monthlyDiff);
  el('reajusteAnnualDiff').textContent = formatSignedBRL(reaj.annualDiff);

  el('compareIpcaVal').textContent = formatBRL(reaj.ipcaNewRent);
  el('compareIgpmVal').textContent = formatBRL(reaj.igpmNewRent);
  const maxBar = Math.max(reaj.ipcaNewRent, reaj.igpmNewRent, 1);
  el('compareIpcaBar').style.width = ((reaj.ipcaNewRent / maxBar) * 100).toFixed(1) + '%';
  el('compareIgpmBar').style.width = ((reaj.igpmNewRent / maxBar) * 100).toFixed(1) + '%';
  el('compareNote').textContent = t.compareNote.replace('{amount}', formatBRL(reaj.igpmVsIpcaAnnual));

  // Multa hero & chart
  el('multaHeroValue').textContent = formatBRL(multa.proportionalFine);
  const badge = el('multaBadge');
  if (multa.isExempt) {
    badge.dataset.status = 'exempt';
    badge.textContent = t.multaBadgeExempt;
  } else if (multa.isIndeterminate) {
    badge.dataset.status = 'safe';
    badge.textContent = t.multaBadgeIndet;
  } else {
    badge.dataset.status = 'warn';
    badge.textContent = t.multaBadgeActive;
  }

  const eqStr = multa.equivalentRentMonths.toLocaleString(code === 'pt' ? 'pt-BR' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  el('multaEqMonths').textContent = t.eqMonthsFmt.replace('{m}', eqStr);
  el('multaActiveTag').textContent = t.multaTermTagFmt
    .replace('{rem}', String(multa.remainingMonths))
    .replace('{total}', String(multa.totalMonths))
    .replace('{rent}', formatBRL(multa.currentRent));
  el('multaSavedHint').textContent = multa.isIndeterminate && !multa.isExempt
    ? t.indeterminateNote
    : t.fineSavedFmt.replace('{saved}', formatBRL(multa.savings));

  el('bdFullFine').textContent = formatBRL(multa.fullFine);
  el('bdRemaining').textContent = multa.remainingMonths + 'm';
  el('bdPropFine').textContent = formatBRL(multa.proportionalFine);
  el('bdSavings').textContent = '−' + formatBRL(multa.savings);

  renderFineChart(multa);
}

// Mode switching
for (const btn of [el('modeReajuste'), el('modeMulta')]) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, mode: btn.dataset.mode });
    saveState();
    render();
  };
}

// Strict validation helper powered directly by calculator-kit engine
function validateRawField(field, rawValue) {
  const probe = evaluateCalculator({
    mode: state.mode,
    currentRent: field === 'currentRent' ? rawValue : String(state.currentRent),
    indexPreset: field === 'ratePct' ? 'custom' : state.indexPreset,
    ratePct: field === 'ratePct' ? rawValue : String(state.ratePct),
    floorAtZeroIfNegative: state.floorAtZeroIfNegative,
    totalMonths: String(state.totalMonths),
    elapsedMonths: String(state.elapsedMonths),
    fineMonths: String(state.fineMonths),
    employerTransfer: state.employerTransfer
  });
  return probe;
}

// Shared rent controls
function updateRent(next) {
  activeInputError = null;
  state = normalizeConfig({ ...state, currentRent: next });
  saveState();
  render();
}
el('rentDown').onclick = () => updateRent(state.currentRent - 100);
el('rentUp').onclick = () => updateRent(state.currentRent + 100);
el('rent').oninput = () => {
  const raw = el('rent').value.trim();
  const res = validateRawField('currentRent', raw);
  if (!res.actionsAllowed && res.errorField === 'currentRent') {
    activeInputError = 'currentRent';
    render();
    return;
  }
  updateRent(Number(raw));
};
el('rent').onblur = () => {
  if (activeInputError === 'currentRent') {
    render();
    return;
  }
  el('rent').value = String(state.currentRent);
};

// Reajuste controls
for (const btn of document.querySelectorAll('[data-index]')) {
  btn.onclick = () => {
    activeInputError = null;
    const preset = btn.dataset.index;
    const rate = preset === 'ipca' ? BR_RENT_CONSTANTS.ipca12m
      : preset === 'igpm' ? BR_RENT_CONSTANTS.igpm12m
      : state.ratePct;
    state = normalizeConfig({ ...state, indexPreset: preset, ratePct: rate });
    saveState();
    render();
  };
}

function updateRate(next) {
  activeInputError = null;
  state = normalizeConfig({ ...state, indexPreset: 'custom', ratePct: next });
  saveState();
  render();
}
el('rateDown').onclick = () => updateRate(state.ratePct - 0.5);
el('rateUp').onclick = () => updateRate(state.ratePct + 0.5);
el('rate').oninput = () => {
  const raw = el('rate').value.trim();
  const res = validateRawField('ratePct', raw);
  if (!res.actionsAllowed && res.errorField === 'ratePct') {
    state = normalizeConfig({ ...state, indexPreset: 'custom' });
    activeInputError = 'ratePct';
    render();
    return;
  }
  updateRate(Number(raw));
};
el('rate').onblur = () => {
  if (activeInputError === 'ratePct') {
    render();
    return;
  }
  el('rate').value = String(state.ratePct);
};
el('rateRange').oninput = () => updateRate(Number(el('rateRange').value));

el('floorZeroToggle').onclick = () => {
  state = normalizeConfig({ ...state, floorAtZeroIfNegative: !state.floorAtZeroIfNegative });
  saveState();
  render();
};

// Multa controls
for (const btn of document.querySelectorAll('[data-term]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, totalMonths: Number(btn.dataset.term) });
    saveState();
    render();
  };
}

function updateTotalMonths(next) {
  state = normalizeConfig({ ...state, totalMonths: next });
  saveState();
  render();
}
el('totalMonthsDown').onclick = () => updateTotalMonths(state.totalMonths - 1);
el('totalMonthsUp').onclick = () => updateTotalMonths(state.totalMonths + 1);
el('totalMonths').oninput = () => {
  const v = Number(el('totalMonths').value);
  if (Number.isFinite(v) && v >= 1) updateTotalMonths(v);
};
el('totalMonths').onblur = () => { el('totalMonths').value = String(state.totalMonths); };

function updateElapsed(next) {
  state = normalizeConfig({ ...state, elapsedMonths: next });
  saveState();
  render();
}
el('elapsedDown').onclick = () => updateElapsed(state.elapsedMonths - 1);
el('elapsedUp').onclick = () => updateElapsed(state.elapsedMonths + 1);
el('elapsed').oninput = () => {
  const v = Number(el('elapsed').value);
  if (Number.isFinite(v) && v >= 0) updateElapsed(v);
};
el('elapsed').onblur = () => { el('elapsed').value = String(state.elapsedMonths); };
el('elapsedRange').oninput = () => updateElapsed(Number(el('elapsedRange').value));

for (const btn of document.querySelectorAll('[data-fine]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, fineMonths: Number(btn.dataset.fine) });
    saveState();
    render();
  };
}

el('exemptToggle').onclick = () => {
  state = normalizeConfig({ ...state, employerTransfer: !state.employerTransfer });
  saveState();
  render();
};

// Direct click scrubbing on fine SVG
el('fineSvg').addEventListener('pointerdown', e => {
  const svg = el('fineSvg');
  if (!svg || activeInputError) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((e.clientX - rect.left) / rect.width) * 640;
  const t = Math.max(0, Math.min(1, (svgX - 66) / (640 - 66 - 20)));
  updateElapsed(Math.round(t * state.totalMonths));
});

// Copy summary (blocked when inputs are invalid / outputs retracted)
el('copySummary').onclick = async () => {
  if (activeInputError) return;
  const t = messages[currentLang()];
  let text;
  if (state.mode === 'reajuste') {
    const res = computeReajuste(state);
    const indexName = state.indexPreset === 'ipca' ? t.presetIpca
      : state.indexPreset === 'igpm' ? t.presetIgpm : t.presetCustom;
    text = t.summaryReajuste
      .replace('{index}', indexName)
      .replace('{current}', formatBRL(res.currentRent))
      .replace('{rate}', formatPct(res.ratePct))
      .replace('{next}', formatBRL(res.newRent))
      .replace('{diff}', formatSignedBRL(res.monthlyDiff))
      .replace('{annual}', formatSignedBRL(res.annualDiff));
  } else {
    const res = computeMulta(state);
    if (res.isExempt) {
      text = t.summaryMultaExempt
        .replace('{current}', formatBRL(res.currentRent))
        .replace('{total}', String(res.totalMonths))
        .replace('{elapsed}', String(res.elapsedMonths));
    } else {
      const eq = res.equivalentRentMonths.toLocaleString(currentLang() === 'pt' ? 'pt-BR' : 'en-US', {
        minimumFractionDigits: 2, maximumFractionDigits: 2
      });
      text = t.summaryMulta
        .replace('{current}', formatBRL(res.currentRent))
        .replace('{total}', String(res.totalMonths))
        .replace('{elapsed}', String(res.elapsedMonths))
        .replace('{rem}', String(res.remainingMonths))
        .replace('{mult}', String(res.fineMonths))
        .replace('{full}', formatBRL(res.fullFine))
        .replace('{prop}', formatBRL(res.proportionalFine))
        .replace('{eqMonths}', eq);
    }
  }
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

// Reset + Undo
el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  activeInputError = null;
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  activeInputError = null;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Keyboard shortcut '?' to open Help
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Use the existing input domain. Anchor the native step grid at the accepted
// amount so a keyboard step and its reverse preserve any fractional offset.
function syncAmountRange(range, input, value) {
  const low = Number(input.min);
  const high = Number(input.max);
  const step = Number(range.step);
  const valid = Number.isFinite(value) && value >= low && value <= high;
  range.disabled = !valid;
  if (!valid) return;
  const below = Math.floor((value - low) / step + 1e-8);
  const above = Math.floor((high - value) / step + 1e-8);
  range.min = String(Number((value - below * step).toFixed(8)));
  range.max = String(Number((value + above * step).toFixed(8)));
  range.value = String(value);
}

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();

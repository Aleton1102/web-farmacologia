// State & Constants
const SYRINGES = PeptideCalculator.syringes;
const FAM = {
  mg: { f: 1000, fam: 'mass' },
  mcg: { f: 1, fam: 'mass' },
  iu: { f: 1, fam: 'iu' }
};
const UNIT_LABEL = { mg: 'mg', mcg: 'mcg', iu: 'UI' };
const FREQ_MAP = {
  daily: { label: 'Diario', perWeek: 7 },
  eod: { label: 'Día por medio', perWeek: 3.5 },
  '3w': { label: '3× semana', perWeek: 3 },
  '2w': { label: '2× semana', perWeek: 2 },
  weekly: { label: 'Semanal', perWeek: 1 }
};

const PRESETS = [
  { id: 'sema', name: 'Semaglutida', vials: [{ amount: 2, unit: 'mg' }, { amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }] },
  { id: 'tirz', name: 'Tirzepatida', vials: [{ amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }, { amount: 15, unit: 'mg' }, { amount: 20, unit: 'mg' }] },
  { id: 'reta', name: 'Retatrutida', vials: [{ amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }, { amount: 15, unit: 'mg' }] },
  { id: 'cagri', name: 'Cagrilintida', vials: [{ amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }] },
  { id: 'cagrisema', name: 'CagriSema', vials: [{ amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }], hint: 'Revisa en la etiqueta la potencia total en el vial.' },
  { id: 'bpc', name: 'BPC-157', vials: [{ amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }] },
  { id: 'tb', name: 'TB-500', vials: [{ amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }] },
  { id: 'ghk', name: 'GHK-Cu', vials: [{ amount: 50, unit: 'mg' }, { amount: 100, unit: 'mg' }] },
  { id: 'ipa', name: 'Ipamorelina', vials: [{ amount: 2, unit: 'mg' }, { amount: 5, unit: 'mg' }, { amount: 10, unit: 'mg' }] },
  { id: 'cjc', name: 'CJC-1295', vials: [{ amount: 2, unit: 'mg' }, { amount: 5, unit: 'mg' }] },
  { id: 'tesa', name: 'Tesamorelina', vials: [{ amount: 2, unit: 'mg' }, { amount: 5, unit: 'mg' }] },
  { id: 'serm', name: 'Sermorelina', vials: [{ amount: 2, unit: 'mg' }, { amount: 5, unit: 'mg' }] },
  { id: 'frag', name: 'HGH Frag 176-191', vials: [{ amount: 2, unit: 'mg' }, { amount: 5, unit: 'mg' }] },
  { id: 'hgh', name: 'Somatropina (HGH)', vials: [{ amount: 10, unit: 'iu' }, { amount: 12, unit: 'iu' }, { amount: 15, unit: 'iu' }], hint: 'Confirma la unidad y potencia específicas en la etiqueta y con el profesional sanitario.' },
  { id: 'nad', name: 'NAD+', vials: [{ amount: 100, unit: 'mg' }, { amount: 500, unit: 'mg' }, { amount: 1000, unit: 'mg' }] },
  { id: 'mots', name: 'MOTS-c', vials: [{ amount: 10, unit: 'mg' }, { amount: 40, unit: 'mg' }] },
  { id: 'ss31', name: 'SS-31', vials: [{ amount: 10, unit: 'mg' }, { amount: 50, unit: 'mg' }] },
  { id: 'epi', name: 'Epitalón', vials: [{ amount: 10, unit: 'mg' }, { amount: 50, unit: 'mg' }] },
  { id: 'pt', name: 'PT-141', vials: [{ amount: 10, unit: 'mg' }] }
];

let state = {
  mode: 'mix',
  syr: 100,
  peptide: '',
  name: '',
  vial: '',
  vialUnit: 'mg',
  diluent: '',
  dose: '',
  doseUnit: 'mcg',
  freq: '',
  mixDate: '',
  finerTarget: null
};

const $ = (id) => document.getElementById(id);
const renderIcons = () => window.lucide?.createIcons();
function getStored(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function setStored(key, value) {
  try { window.localStorage.setItem(key, value); return true; }
  catch { $('storageStatus').textContent = 'El navegador no permite guardar localmente. El cálculo sigue disponible.'; return false; }
}
function readSaved() {
  try {
    const items = JSON.parse(getStored('pepcalc.saved') || '[]');
    return Array.isArray(items) ? items.filter(item => item && typeof item.name === 'string' && typeof item.summaryLine === 'string' && item.state && typeof item.state === 'object').slice(0,20) : [];
  } catch { return []; }
}
function escapeText(value) {
  const node = document.createElement('span');
  node.textContent = String(value);
  return node.innerHTML;
}
function normalizeState(saved) {
  return {
    mode: saved.mode === 'liquid' ? 'liquid' : 'mix',
    syr: SYRINGES[Number(saved.syr)] ? Number(saved.syr) : 100,
    peptide: PRESETS.some(p => p.id === saved.peptide) ? saved.peptide : '',
    name: typeof saved.name === 'string' ? saved.name.slice(0,100) : '',
    vial: String(saved.vial ?? ''), vialUnit: Object.hasOwn(FAM, saved.vialUnit) ? saved.vialUnit : 'mg',
    diluent: String(saved.diluent ?? ''), dose: String(saved.dose ?? ''),
    doseUnit: Object.hasOwn(FAM, saved.doseUnit) ? saved.doseUnit : 'mcg',
    freq: Object.hasOwn(FREQ_MAP, saved.freq) ? saved.freq : '',
    mixDate: validDate(saved.mixDate) ? saved.mixDate : '',
    finerTarget: null
  };
}
function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return year >= 1000 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
function renderDate() {
  if (!validDate(state.mixDate)) { $('mixDateHint').textContent = state.mixDate ? 'Revisa la fecha indicada.' : ''; return; }
  const [year, month, day] = state.mixDate.split('-').map(Number);
  const then = Date.UTC(year, month - 1, day);
  const today = new Date();
  const diff = Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - then) / 86400000);
  $('mixDateHint').textContent = diff < 0 ? 'La fecha es futura. Revisa el dato.' : diff === 0 ? 'Fecha registrada: hoy. Confirma la conservación indicada para tu producto.' : 'Reconstitución registrada hace ' + diff + ' días. No establece estabilidad ni fecha de caducidad.';
}
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  $('themeIcon').innerHTML = '<i data-lucide="' + (theme === 'dark' ? 'sun' : 'moon') + '" aria-hidden="true"></i>';
  $('themeText').textContent = theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro';
  renderIcons();
}

function fmt(n) { return PeptideCalculator.format(Number(n)); }

function formatAmount(base, fam) {
  if (!Number.isFinite(base)) return '—';
  if (fam === 'iu') return fmt(base, base < 1 ? 3 : 2) + ' UI';
  if (Math.abs(base) >= 1000) return fmt(base / 1000, 3) + ' mg';
  return fmt(base, 2) + ' mcg';
}

function tickInfo(ui, step) {
  return PeptideCalculator.tickInfo(ui, step);
}

function fitSyringe(ui) {
  for (const size of [30, 50, 100]) {
    if (ui <= size + 1e-9) return size;
  }
  return null;
}

function finerSyringe(ui, current) {
  if (tickInfo(ui, SYRINGES[current].step).on && ui <= current + 1e-9) return null;
  for (const size of [30, 50, 100]) {
    if (size === current) continue;
    if (ui > size + 1e-9) continue;
    if (tickInfo(ui, SYRINGES[size].step).on) return size;
  }
  return null;
}

function calc() {
  const result = PeptideCalculator.calculate({
    mode: state.mode, syr: state.syr, vial: Number(state.vial), vu: state.vialUnit,
    dil: Number(state.diluent), dose: Number(state.dose), du: state.doseUnit
  });
  return { ...result, syr: state.syr, fam: result.family };
}

// Render Syringe SVG
function drawSyringe(r, syr, zoom = false) {
  const X0 = 100, L = 600, STOP = 28, BEND = 734, TOP = 74, H = 64, VBW = 800;
  const cfg = SYRINGES[syr];
  const drawable = r.valid && !r.big;
  const shown = drawable ? Math.min(Math.max(r.ui, 0), syr) : 0;
  const sx = +(X0 + (L * shown) / syr).toFixed(2);
  const cy = TOP + H / 2;
  const bot = TOP + H;
  const span = syr >= 100 ? 16 : 8;

  let u0 = shown - span / 2, u1 = shown + span / 2;
  if (u0 < 0) { u1 -= u0; u0 = 0; }
  if (u1 > syr) { u0 -= u1 - syr; u1 = syr; }
  if (u0 < 0) u0 = 0;
  const pad = 48;
  const x_u0 = +(X0 + (L * u0) / syr).toFixed(2);
  const x_u1 = +(X0 + (L * u1) / syr).toFixed(2);

  const viewBox = zoom
    ? `${x_u0 - pad} 36 ${x_u1 - x_u0 + pad * 2} 136`
    : `0 0 ${VBW} 216`;

  let svg = `<svg viewBox="${viewBox}" class="syringe-svg ${r.valid && r.over ? 'over' : ''}" role="img" aria-label="Escala ilustrativa U-100 de ${syr} unidades${drawable ? ', equivalencia de ' + fmt(r.ui) + ' unidades' : ', sin equivalencia representada'}">
    <defs>
      <linearGradient id="s-liq-${zoom ? 'z' : 'm'}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--liquid)" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="var(--liquid)" stop-opacity="1"/>
      </linearGradient>
      <linearGradient id="s-glass-${zoom ? 'z' : 'm'}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.4"/>
        <stop offset="30%" stop-color="#ffffff" stop-opacity="0.05"/>
        <stop offset="85%" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.15"/>
      </linearGradient>
      <linearGradient id="s-stop-${zoom ? 'z' : 'm'}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--stopper)" stop-opacity="0.9"/>
        <stop offset="50%" stop-color="var(--stopper)" stop-opacity="1"/>
        <stop offset="100%" stop-color="var(--stopper)" stop-opacity="0.75"/>
      </linearGradient>
    </defs>`;

  if (!zoom) {
    svg += `
      <line class="s-needle" x1="8" y1="${cy}" x2="60" y2="${cy}"/>
      <line class="s-needle-bevel" x1="8" y1="${cy-1}" x2="16" y2="${cy+1}"/>
      <path class="s-hub" d="M58 ${cy-10} L${X0} ${cy-22} L${X0} ${cy+22} L58 ${cy+10} Z"/>
      <line x1="72" y1="${cy-16}" x2="72" y2="${cy+16}" stroke="var(--line)" stroke-width="1.5"/>
    `;
  }

  svg += `<rect class="s-glass" x="${X0}" y="${TOP}" width="${BEND - X0}" height="${H}" rx="4"/>`;
  if (sx > X0) {
    svg += `<rect class="s-liquid" fill="url(#s-liq-${zoom ? 'z' : 'm'})" x="${X0}" y="${TOP + 1}" width="${sx - X0}" height="${H - 2}"/>`;
  }
  svg += `<rect class="s-flange" x="${BEND}" y="${TOP - 16}" width="14" height="${H + 32}" rx="4"/>`;
  svg += `<rect class="s-rod" x="${sx + STOP}" y="${cy - 7}" width="${Math.max(0, VBW - (sx + STOP) - 16)}" height="14" rx="2"/>`;

  if (!zoom && sx + STOP < VBW - 20) {
    svg += `<rect x="${VBW - 16}" y="${cy - 20}" width="10" height="40" rx="3" fill="var(--rod)" stroke="var(--ink)" stroke-width="1.5"/>`;
  }

  svg += `
    <rect class="s-stopper" fill="url(#s-stop-${zoom ? 'z' : 'm'})" x="${sx}" y="${TOP + 1}" width="${STOP}" height="${H - 2}" rx="3"/>
    <line x1="${sx + 8}" y1="${TOP + 3}" x2="${sx + 8}" y2="${bot - 3}" stroke="rgba(255,255,255,0.25)" stroke-width="1.5"/>
    <line x1="${sx + STOP - 8}" y1="${TOP + 3}" x2="${sx + STOP - 8}" y2="${bot - 3}" stroke="rgba(0,0,0,0.3)" stroke-width="1.5"/>
    <rect x="${X0}" y="${TOP}" width="${BEND - X0}" height="${H}" rx="4" fill="url(#s-glass-${zoom ? 'z' : 'm'})" pointer-events="none"/>
    <rect class="s-barrel" x="${X0}" y="${TOP}" width="${BEND - X0}" height="${H}" rx="4"/>
  `;

  // Ticks
  for (let i = 0; i <= syr; i += cfg.step) {
    const x = +(X0 + (L * i) / syr).toFixed(2);
    const isMajor = i % cfg.every === 0;
    const len = zoom ? (isMajor ? 20 : 13) : (isMajor ? 20 : 10);
    svg += `<line class="s-tick ${isMajor ? 'major' : ''}" x1="${x}" y1="${bot}" x2="${x}" y2="${bot - len}"/>`;
    if (zoom) {
      const fw = isMajor ? '700' : '500';
      svg += `<text class="s-num-zoom" x="${x}" y="${bot + 14}" font-size="5.2px" font-weight="${fw}" text-anchor="middle">${i}</text>`;
    } else if (isMajor) {
      svg += `<text class="s-num" x="${x}" y="${bot + 30}" text-anchor="middle">${i}</text>`;
    }
  }

  if (!zoom) {
    svg += `
      <text class="s-cap" x="${X0}" y="${bot + 66}">0 mL</text>
      <text class="s-cap" x="${X0 + L / 2}" y="${bot + 66}" text-anchor="middle">1 UI = 0.01 mL · U-100</text>
      <text class="s-cap" x="${X0 + L}" y="${bot + 66}" text-anchor="end">${cfg.ml} mL (${syr} UI)</text>
    `;
  }

  if (drawable && !zoom) {
    const txt = r.over ? `Máx. ${syr} UI` : `${fmt(r.ui)} UI`;
    const pillW = Math.max(104, txt.length * 15 + 32);
    const pillX = Math.min(Math.max(sx - pillW / 2, 8), VBW - 8 - pillW);
    svg += `
      <line class="s-line" x1="${sx}" y1="50" x2="${sx}" y2="${bot + 6}"/>
      <path class="s-tri" d="M${sx - 8} 42 L${sx + 8} 42 L${sx} 53 Z"/>
      <rect class="s-pill" x="${pillX}" y="6" width="${pillW}" height="36" rx="18"/>
      <text class="s-pilltxt" x="${pillX + pillW / 2}" y="${30}" text-anchor="middle">${txt}</text>
    `;
  }

  if (drawable && zoom) {
    svg += `
      <line class="s-line" x1="${sx}" y1="46" x2="${sx}" y2="${bot + 6}" stroke-width="3"/>
      <circle cx="${sx}" cy="50" r="4" fill="var(--accent)"/>
    `;
  }

  svg += `</svg>`;
  return svg;
}

function renderAltWaterTable(r) {
  if (!r.valid || r.big || state.mode === 'liquid') {
    $('altWaterCard').style.display = 'none';
    return;
  }
  $('altWaterCard').style.display = 'block';

  const curDil = Number(state.diluent);
  const vols = [1, 1.5, 2, 2.5, 3, 5];
  if (curDil > 0 && !vols.some((v) => Math.abs(v - curDil) < 1e-9)) vols.push(curDil);
  vols.sort((a, b) => a - b);

  const tbody = $('altWaterTbody');
  tbody.innerHTML = vols.map((v) => {
    const rowResult = PeptideCalculator.calculate({ mode: 'mix', syr: state.syr, vial: Number(state.vial), vu: state.vialUnit, dil: v, dose: Number(state.dose), du: state.doseUnit });
    const ui = rowResult.ui;
    const t = rowResult.valid ? tickInfo(ui, SYRINGES[state.syr].step) : { on: false };
    const isCur = Math.abs(v - curDil) < 1e-9;
    const bad = !rowResult.valid || rowResult.over;
    const stText = bad ? '<span style="color:var(--crit);font-weight:700;">' + (rowResult.valid ? 'No cabe' : 'Fuera de rango') + '</span>' : t.on ? '<span style="color:var(--ok);font-weight:700;">En marca</span>' : '<span style="color:var(--muted);">Entre marcas</span>';
    return `
      <tr class="${isCur ? 'active-vol' : ''}">
        <td>${fmt(v)} mL</td>
        <td style="color:var(--muted);">${fmt(rowResult.conc)} ${r.base}/mL</td>
        <td style="font-weight:700;">${fmt(ui)} UI</td>
        <td>${stText}</td>
        <td style="text-align:right;">
          <button type="button" class="btn-apply-vol" ${bad || isCur ? 'disabled' : ''} aria-label="${isCur ? 'Volumen actual' : 'Comparar volumen final de ' + fmt(v) + ' mL'}" onclick="applyWater(${v})">${isCur ? 'Actual' : 'Comparar'}</button>
        </td>
      </tr>
    `;
  }).join('');
}

window.applyWater = function(v) {
  state.diluent = v;
  $('diluentInput').value = v;
  render();
};

function renderSaved() {
  const list = readSaved();
  const container = $('savedList');
  if (list.length === 0) {
    container.innerHTML = '<li style="text-align:center;font-size:0.8rem;color:var(--muted);padding:0.75rem;">No tienes fórmulas guardadas aún.</li>';
    return;
  }
  container.innerHTML = list.map((item, idx) => `
    <li class="saved-item">
      <div>
        <div class="saved-item-title">${escapeText(item.name)}</div>
        <div class="saved-item-sub">${escapeText(item.summaryLine)}</div>
      </div>
      <div style="display:flex;gap:0.4rem;">
        <button type="button" class="btn" style="padding:0.3rem 0.65rem;font-size:0.78rem;" onclick="loadSavedItem(${idx})">Cargar</button>
        <button type="button" class="btn" aria-label="Eliminar fórmula guardada" title="Eliminar fórmula guardada" style="padding:0.3rem 0.5rem;font-size:0.78rem;color:var(--crit);" onclick="deleteSavedItem(${idx})"><i data-lucide="trash-2" aria-hidden="true"></i></button>
      </div>
    </li>
  `).join('');
  renderIcons();
}

window.loadSavedItem = function(idx) {
  const list = readSaved();
  const item = list[idx];
  if (!item) return;
  state = normalizeState(item.state);
  $('formulaNameInput').value = item.name.slice(0, 100);
  syncUI();
  render();
  $('vialInput').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};

window.deleteSavedItem = function(idx) {
  let list = readSaved();
  list.splice(idx, 1);
  setStored('pepcalc.saved', JSON.stringify(list));
  renderSaved();
};

function syncUI() {
  $('mode-mix').checked = state.mode === 'mix';
  $('mode-liquid').checked = state.mode === 'liquid';
  $('diluentGroup').style.display = state.mode === 'liquid' ? 'none' : 'block';
  $('liquidSuffix').style.display = state.mode === 'liquid' ? 'grid' : 'none';
  $('vialLabel').textContent = state.mode === 'liquid' ? 'Concentración del líquido' : 'Potencia total en el vial';
  $('vialHint').textContent = state.mode === 'liquid' ? 'Cantidad de fármaco contenida en 1 mL.' : 'Cantidad total de sustancia en polvo indicada en la etiqueta.';

  $('s30').checked = state.syr === 30;
  $('s50').checked = state.syr === 50;
  $('s100').checked = state.syr === 100;

  $('presetSelect').value = state.peptide;
  $('vialInput').value = state.vial;
  $('vialUnitSelect').value = state.vialUnit;
  $('diluentInput').value = state.diluent;
  $('doseInput').value = state.dose;
  $('doseUnitSelect').value = state.doseUnit;
  $('mixDateInput').value = state.mixDate;

  document.querySelectorAll('[data-water]').forEach(btn => btn.classList.toggle('active', Number(btn.dataset.water) === Number(state.diluent) && state.diluent !== ''));
  document.querySelectorAll('#freqChips [data-freq]').forEach(btn => btn.classList.toggle('active', btn.dataset.freq === state.freq));
  renderDate();
  // Update preset chips
  const p = PRESETS.find(x => x.id === state.peptide);
  const chipsEl = $('vialChips');
  if (p && p.vials && p.vials.length > 0 && state.mode !== 'liquid') {
    chipsEl.innerHTML = '<span class="chip-label">Viales:</span>' + p.vials.map(v => `
      <button type="button" class="chip" data-vial="${v.amount}" data-unit="${v.unit}" onclick="applyVial(${v.amount}, '${v.unit}')">${v.amount} ${v.unit}</button>
    `).join('');
  } else {
    chipsEl.innerHTML = '';
  }

  if (p && p.hint) {
    $('presetHint').textContent = p.hint;
    $('presetHint').style.display = 'block';
  } else {
    $('presetHint').style.display = 'none';
  }
}

window.applyVial = function(amt, unit) {
  state.vial = amt;
  state.vialUnit = unit;
  $('vialInput').value = amt;
  $('vialUnitSelect').value = unit;
  render();
};

function render() {
  const r = calc();
  for (const button of document.querySelectorAll('[data-water], [data-freq], [data-vial]')) {
    const active = button.hasAttribute('data-water') ? state.diluent !== '' && Number(button.dataset.water) === Number(state.diluent)
      : button.hasAttribute('data-freq') ? button.dataset.freq === state.freq
      : Number(button.dataset.vial) === Number(state.vial) && button.dataset.unit === state.vialUnit;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  $('copyStatus').textContent = '';
  $('copyBtn').disabled = !r.valid || r.big || r.over;
  $('shareBtn').disabled = !r.valid || r.big || r.over;
  $('saveFormulaBtn').disabled = !r.valid || r.big || r.over;
  renderDate();
  const heroBar = $('heroBar');
  const numEl = $('readoutNum');
  const mlEl = $('readoutMl');
  const statusBadge = $('statusBadge');
  const actionMsg = $('actionMsg');
  const cfg = SYRINGES[state.syr];

  $('syrSpecLabel').textContent = `Jeringa U-100 · ${state.syr} UI (${cfg.ml} mL)`;

  if (!r.valid) {
    const untouched = state.vial === '' && state.dose === '' && (state.mode === 'liquid' || state.diluent === '');
    heroBar.className = untouched ? 'hero-bar' : 'hero-bar bad';
    numEl.textContent = '—';
    numEl.className = untouched ? 'readout-num' : 'readout-num bad';
    mlEl.textContent = '';
    statusBadge.className = untouched ? 'badge-status' : 'badge-status crit';
    statusBadge.textContent = untouched ? 'Completa los datos' : r.reason === 'empty' ? 'Incompleto' : 'Revisa los datos';
    actionMsg.className = untouched ? 'action-instruction' : 'action-instruction bad';
    actionMsg.textContent = r.reason === 'family'
      ? 'Las unidades del vial y de la dosis no coinciden (masa vs UI).'
      : r.reason === 'range' ? 'Los valores exceden el rango de cálculo. Revisa los datos.'
      : state.mode === 'liquid' ? 'Completa concentración y dosis con valores mayores que 0.'
      : 'Completa contenido del vial, volumen final y dosis con valores mayores que 0.';
    $('syringeSvgContainer').innerHTML = drawSyringe(r, state.syr, false);
    $('zoomLensBox').style.display = 'none';
    $('metricsGrid').innerHTML = '';
    $('notesContainer').innerHTML = '';
    $('mathExplainBox').innerHTML = '';
    $('suggestionBox').style.display = 'none';
    state.finerTarget = null;
    $('summaryText').textContent = 'El resumen se generará automáticamente cuando los valores sean válidos.';
    renderAltWaterTable(r);
    return;
  }

  const t = tickInfo(r.ui, cfg.step);
  numEl.textContent = fmt(r.ui);
  mlEl.textContent = `= ${fmt(r.ml, 3)} mL`;

  if (r.big) {
    heroBar.className = 'hero-bar bad';
    numEl.className = 'readout-num bad';
    statusBadge.className = 'badge-status crit';
    statusBadge.textContent = 'Supera el contenido del vial';
    actionMsg.className = 'action-instruction bad';
    actionMsg.textContent = 'La cantidad indicada excede el vial. Confirma los datos con tu médico o farmacéutico.';
  } else if (r.over) {
    heroBar.className = 'hero-bar bad';
    numEl.className = 'readout-num bad';
    statusBadge.className = 'badge-status crit';
    statusBadge.textContent = `⚠ Excede jeringa (${fmt(r.ui)} UI)`;
    actionMsg.className = 'action-instruction bad';
    actionMsg.textContent = `La dosis requiere ${fmt(r.ui)} UI (${fmt(r.ml, 3)} mL) y no cabe en la jeringa seleccionada de ${state.syr} UI.`;
  } else if (t.on) {
    heroBar.className = 'hero-bar ok';
    numEl.className = 'readout-num';
    statusBadge.className = 'badge-status ok';
    statusBadge.textContent = `✓ Marca exacta (${fmt(t.at)} UI)`;
    actionMsg.className = 'action-instruction';
    actionMsg.textContent = `Equivalencia matemática en la marca ${fmt(t.at)} de la escala U-100 de ${state.syr} unidades.`;
  } else {
    heroBar.className = 'hero-bar warn';
    numEl.className = 'readout-num';
    statusBadge.className = 'badge-status warn';
    statusBadge.textContent = `Entre marcas (${t.lo} y ${t.hi} UI)`;
    actionMsg.className = 'action-instruction';
    actionMsg.textContent = `Equivalencia de ${fmt(r.ui)} unidades U-100 entre las marcas ${t.lo} y ${t.hi}. No redondees la dosis por tu cuenta.`;
  }

  // Syringe SVGs
  $('syringeSvgContainer').innerHTML = drawSyringe(r, state.syr, false);
  if (!r.over && !r.big) {
    $('zoomLensBox').style.display = 'block';
    $('syringeZoomContainer').innerHTML = drawSyringe(r, state.syr, true);
  } else {
    $('zoomLensBox').style.display = 'none';
  }

  // Metrics
  const fullDoses = r.doses === null ? null : PeptideCalculator.wholePortions(r.doses);
  const rest = fullDoses === null ? 0 : Math.max(0,r.vialBase - fullDoses * r.doseBase);
  const mass = r.fam === 'mass';
  const concText = mass ? `${fmt(r.conc / 1000, 3)} mg/mL` : `${fmt(r.conc, 2)} UI/mL`;
  const perText = mass ? `${fmt(r.per, 2)} mcg` : `${fmt(r.per, 3)} UI`;

  $('metricsGrid').innerHTML = `
    <div class="metric-card">
      <div class="metric-card-label">Concentración</div>
      <div class="metric-card-val">${concText}</div>
      <div class="metric-card-sub">${mass ? fmt(r.conc, 1) + ' mcg/mL' : ''}</div>
    </div>
    <div class="metric-card">
      <div class="metric-card-label">Por cada 1 UI</div>
      <div class="metric-card-val">${perText}</div>
      <div class="metric-card-sub">${cfg.step > 1 ? '1 marca = ' + fmt(r.per * cfg.step, 2) + ' ' + r.base : ''}</div>
    </div>
    <div class="metric-card">
      <div class="metric-card-label">Rendimiento</div>
      <div class="metric-card-val">${fullDoses === null ? 'No calculable' : fullDoses + ' porciones'}</div>
      <div class="metric-card-sub">${fullDoses === null ? 'Falta el volumen total del envase' : rest > 1e-6 ? 'sobra ' + formatAmount(rest, r.fam) : 'Sin contar pérdidas ni estabilidad'}</div>
    </div>
  `;

  // Finer syringe suggestion
  const finer = finerSyringe(r.ui, state.syr);
  if (finer && !r.over && !r.big) {
    state.finerTarget = finer;
    $('suggestionText').textContent = `Comparación de escala: ${fmt(r.ui)} unidades coinciden con una línea ilustrativa en la jeringa de ${finer}. Confirma el dispositivo con tu farmacéutico.`;
    $('suggestionBox').style.display = 'flex';
  } else {
    $('suggestionBox').style.display = 'none';
    state.finerTarget = null;
  }

  // Notes
  const notes = [];
  if (r.big) {
    notes.push({ lvl: 'crit', tag: 'Dosis Excesiva', text: `La dosis (${formatAmount(r.doseBase, r.fam)}) supera el contenido completo del vial (${formatAmount(r.vialBase, r.fam)}).` });
  }
  if (r.over) {
    const fit = fitSyringe(r.ui);
    notes.push({ lvl: 'crit', tag: 'Capacidad Superada', text: fit ? `La capacidad seleccionada es insuficiente. Consulta con tu farmacéutico; no cambies la dosis ni la reconstitución por este cálculo.` : `El volumen (${fmt(r.ml, 3)} mL) excede 1 mL completo.` });
  } else {
    if (!t.on) {
      notes.push({ lvl: 'warn', tag: 'Entre Marcas', text: `Cae entre ${t.lo} y ${t.hi} unidades U-100. Confirma la medición con un profesional; la tabla es solo una simulación.` });
    }
    if (r.ui < 2 * cfg.step) {
      notes.push({ lvl: 'warn', tag: 'Volumen Pequeño', text: `Ocupa menos de dos divisiones de la escala ilustrada. Confirma la precisión del dispositivo; no ajustes el diluyente por tu cuenta.` });
    }
  }
  $('notesContainer').innerHTML = notes.map(n => `
    <div class="note-item ${n.lvl}">
      <span class="tag">${n.tag}</span>
      <span>${n.text}</span>
    </div>
  `).join('');

  // Math text
  $('mathExplainBox').textContent = state.mode === 'liquid'
    ? `Concentración: ${concText}. Cada unidad U-100 contiene ${perText}. ${fmt(r.doseBase)} ${r.base} ÷ (${perText} por unidad U-100) = ${fmt(r.ui)} unidades U-100.`
    : `${fmt(state.vial)} ${UNIT_LABEL[state.vialUnit]} = ${fmt(r.vialBase)} ${r.base}. En ${fmt(state.diluent)} mL: ${concText}. Cada UI contiene ${perText}. Dosis ${fmt(state.dose)} ${UNIT_LABEL[state.doseUnit]} = ${fmt(r.ui)} UI (${fmt(r.ml, 3)} mL).`;

  // Summary
  const pName = state.name || (PRESETS.find(x => x.id === state.peptide)?.name) || 'Péptido';
  const freqObj = FREQ_MAP[state.freq];
  let sumText = `Resumen del cálculo: ${pName}\n` +
    (state.mode === 'liquid' ? `• Concentración declarada: ${fmt(state.vial)} ${UNIT_LABEL[state.vialUnit]}/mL\n` : `• Contenido del vial: ${fmt(state.vial)} ${UNIT_LABEL[state.vialUnit]} en un volumen final de ${fmt(state.diluent)} mL\n`) +
    `• Concentración: ${concText}\n` +
    `• Dosis indicada: ${fmt(state.dose)} ${UNIT_LABEL[state.doseUnit]}\n` +
    `• Equivalencia: ${fmt(r.ui)} unidades U-100 (${fmt(r.ml, 3)} mL) en escala de ${state.syr} unidades\n` +
    (fullDoses === null ? `• Rendimiento: no calculable sin volumen total del envase\n` : `• Rendimiento teórico: ~${fullDoses} porciones, sin contar pérdidas ni estabilidad\n`);
  if (freqObj) {
    sumText += `• Frecuencia: ${freqObj.label} (${fmt(r.ui * freqObj.perWeek)} UI/semana)\n`;
  }
  sumText += `(Herramienta aritmética. No prescribe dosis ni valida su seguridad. Confirma el resultado con tu médico o farmacéutico.)`;
  $('summaryText').textContent = r.big ? 'No se genera un resumen utilizable: la cantidad indicada supera el contenido del vial.' : r.over ? 'No se genera un resumen utilizable: el volumen supera la capacidad de la jeringa seleccionada.' : sumText;

  renderAltWaterTable(r);
}

// Event Listeners
function changeMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  state.vial = '';
  syncUI();
  render();
}
$('mode-mix').addEventListener('change', () => changeMode('mix'));
$('mode-liquid').addEventListener('change', () => changeMode('liquid'));

['s30', 's50', 's100'].forEach(id => {
  $(id).addEventListener('change', (e) => {
    state.syr = Number(e.target.value);
    render();
  });
});

$('presetSelect').addEventListener('change', (e) => {
  state.peptide = e.target.value;
  const p = PRESETS.find(x => x.id === state.peptide);
  state.name = p?.name || '';
  if (p) {
    if (state.mode === 'mix' && p.vials && p.vials[0]) {
      state.vial = p.vials[0].amount;
      state.vialUnit = p.vials[0].unit;
    }
  }
  syncUI();
  render();
});

$('vialInput').addEventListener('input', (e) => { state.vial = e.target.value; render(); });
$('vialUnitSelect').addEventListener('change', (e) => { state.vialUnit = e.target.value; render(); });
$('diluentInput').addEventListener('input', (e) => { state.diluent = e.target.value; render(); });
$('doseInput').addEventListener('input', (e) => { state.dose = e.target.value; render(); });
$('doseUnitSelect').addEventListener('change', (e) => { state.doseUnit = e.target.value; render(); });

document.querySelectorAll('[data-water]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    document.querySelectorAll('[data-water]').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    state.diluent = Number(e.target.dataset.water);
    $('diluentInput').value = state.diluent;
    render();
  });
});

document.querySelectorAll('#freqChips [data-freq]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const val = e.target.dataset.freq;
    if (state.freq === val) {
      state.freq = '';
      e.target.classList.remove('active');
    } else {
      document.querySelectorAll('#freqChips [data-freq]').forEach(b => b.classList.remove('active'));
      state.freq = val;
      e.target.classList.add('active');
    }
    render();
  });
});

$('mixDateInput').addEventListener('change', (e) => {
  state.mixDate = e.target.value;
  render();
});

$('applyFinerBtn').addEventListener('click', () => {
  if (state.finerTarget) {
    state.syr = state.finerTarget;
    $('s' + state.finerTarget).checked = true;
    render();
  }
});

$('resetBtn').addEventListener('click', () => {
  $('formulaNameInput').value = '';
  $('storageStatus').textContent = '';
  state = {
    mode: 'mix',
    syr: 100,
    peptide: '',
    name: '',
    vial: '',
    vialUnit: 'mg',
    diluent: '',
    dose: '',
    doseUnit: 'mcg',
    freq: '',
    mixDate: '',
    finerTarget: null
  };
  syncUI();
  render();
});

// Theme Toggle
$('themeBtn').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  setStored('pepcalc.theme', next);
});

// Copy & Share
$('copyBtn').addEventListener('click', async () => {
  const r = calc();
  if (!r.valid || r.big || r.over) return;
  const text = $('summaryText').textContent;
  try {
    await navigator.clipboard.writeText(text);
    $('copyStatus').textContent = 'Resumen copiado.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('summaryText'));
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    $('copyStatus').textContent = 'Resumen seleccionado para copiarlo.';
  }
});

$('shareBtn').addEventListener('click', async () => {
  const r = calc();
  if (!r.valid || r.big || r.over) return;
  const text = $('summaryText').textContent;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Cálculo de Péptidos', text });
      return;
    } catch (error) { if (error.name === 'AbortError') return; }
  }
  $('copyBtn').click();
});

// Saved Formulas
$('saveFormulaBtn').addEventListener('click', () => {
  const name = $('formulaNameInput').value.trim() || state.name || 'Fórmula guardada';
  const r = calc();
  if (!r.valid || r.big || r.over) return;
  const summaryLine = state.mode === 'liquid'
    ? `${fmt(Number(state.vial))} ${state.vialUnit}/mL → ${fmt(r.ui)} U-100 (${fmt(Number(state.dose))} ${state.doseUnit})`
    : `${fmt(Number(state.vial))} ${state.vialUnit} en ${fmt(Number(state.diluent))} mL → ${fmt(r.ui)} U-100 (${fmt(Number(state.dose))} ${state.doseUnit})`;
  const list = readSaved();
  list.unshift({ name, summaryLine, state: { ...state } });
  if (!setStored('pepcalc.saved', JSON.stringify(list.slice(0, 20)))) return;
  $('formulaNameInput').value = '';
  renderSaved();
  $('storageStatus').textContent = 'Fórmula guardada en este navegador.';
});

window.addEventListener('storage', (event) => {
  if (event.key === 'pepcalc.saved' || event.key === null) renderSaved();
});

// Initial run
const savedTheme = getStored('pepcalc.theme');
applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.querySelector('[data-icons]')?.addEventListener('load', renderIcons);
syncUI();
render();
renderSaved();

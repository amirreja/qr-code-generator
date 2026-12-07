import '@fontsource-variable/dm-sans/wght.css';
import './styles.css';
import {
  AlignLeft, ArrowDown, ArrowUp, ArrowUpRight, AtSign, AudioLines, CalendarDays, ChevronDown, Contact, Download,
  Eye, EyeOff, FileText, Globe, Image, Infinity, Layers, Link2, Mail, MapPin,
  Phone, Pipette, Plus, QrCode, RotateCcw, ShieldCheck, SlidersHorizontal,
  Wifi, createIcons,
} from 'lucide';
import { encoders, panels, readFields, renderFields } from './content.js';
import { createMatrix, createPng, drawSvg, hasContrast, measureContrast } from './qr.js';

const icons = {
  AlignLeft, ArrowDown, ArrowUp, ArrowUpRight, AtSign, AudioLines, CalendarDays, ChevronDown, Contact, Download,
  Eye, EyeOff, FileText, Globe, Image, Infinity, Layers, Link2, Mail, MapPin,
  Phone, Pipette, Plus, QrCode, RotateCcw, ShieldCheck, SlidersHorizontal, Wifi,
};

const panel = document.querySelector('#content-fields');
const tabs = Array.from(document.querySelectorAll('[data-type]'));
const art = document.querySelector('#qr-art');
const empty = document.querySelector('#preview-empty');
const emptyMessage = empty.querySelector('p');
const previewState = document.querySelector('#preview-state');
const previewStatus = document.querySelector('#preview-status');
const contrastValue = document.querySelector('#contrast-value');
const pngButton = document.querySelector('#download-png');
const svgButton = document.querySelector('#download-svg');
const outputSize = document.querySelector('#export-size');
const exportStatus = document.querySelector('#export-status');
const foreground = document.querySelector('#foreground');
const background = document.querySelector('#background');
const colorFields = document.querySelector('#color-fields');
const contrastWarning = document.querySelector('#contrast-warning');
const colorToggle = document.querySelector('#toggle-colors');
const paletteInputs = Array.from(document.querySelectorAll('[name="palette"]'));
const shapeInputs = Array.from(document.querySelectorAll('[name="shape"]'));
const designInputs = Array.from(document.querySelectorAll('[name="design"]'));

const designs = {
  classic: { foreground: '#222820', background: '#ffffff', shape: 'square' },
  evergreen: { foreground: '#245740', background: '#e8f3e7', shape: 'soft' },
  blueprint: { foreground: '#244a75', background: '#e8f1ff', shape: 'square' },
  clay: { foreground: '#993721', background: '#fff1e5', shape: 'dot' },
  orchid: { foreground: '#623d7a', background: '#f6ecfd', shape: 'soft' },
};
const savedFields = new Map();
let activeType = tabs.find(tab => tab.getAttribute('aria-selected') === 'true').dataset.type;
let lastPayload = '';
let matrix;
let animationFrame;
let exporting = false;

function updateIcons() {
  createIcons({ icons, attrs: { 'aria-hidden': 'true', 'stroke-width': '1.65' } });
}

function selectedStyle() {
  return {
    foreground: foreground.value,
    background: background.value,
    shape: shapeInputs.find(input => input.checked).value,
  };
}

function previewFeedback(state, label) {
  previewState.dataset.state = state;
  if (previewStatus.textContent !== label) previewStatus.textContent = label;
}

function setDownloadsEnabled(enabled) {
  pngButton.disabled = !enabled || exporting;
  svgButton.disabled = !enabled;
}

function updatePreview() {
  const fields = readFields(panel);
  const hint = panel.querySelector('#field-hint');
  const style = selectedStyle();
  const { ratio, readable, inverted } = measureContrast(style);
  let payload = '';
  let error = '';

  try {
    payload = encoders[activeType](fields, panel);
    if (payload !== lastPayload) {
      matrix = payload ? createMatrix(payload) : undefined;
      lastPayload = payload;
    }
  } catch (cause) {
    error = payload ? 'This content is too long for one QR code. Try a shorter version.' : cause.message;
    matrix = undefined;
    lastPayload = '';
  }

  hint.textContent = error || panels[activeType].hint;
  hint.classList.toggle('field-error', Boolean(error));
  contrastWarning.hidden = readable;
  contrastValue.textContent = `${ratio.toFixed(1)}:1`;
  art.hidden = !matrix;
  empty.hidden = Boolean(matrix);
  setDownloadsEnabled(Boolean(matrix) && readable);

  if (matrix) {
    art.innerHTML = drawSvg(matrix, style, 512);
    art.setAttribute('aria-label', `QR code preview for ${panels[activeType].name}`);
    const contrastStatus = inverted ? 'Use darker ink' : 'Low contrast';
    previewFeedback(readable ? 'ready' : 'error', readable ? 'Code ready' : contrastStatus);
  } else {
    art.replaceChildren();
    emptyMessage.textContent = error ? 'Check the content to preview a code.' : panels[activeType].placeholder;
    previewFeedback(error ? 'error' : 'waiting', error ? 'Check input' : 'Waiting for input');
  }
}

function schedulePreview() {
  cancelAnimationFrame(animationFrame);
  animationFrame = requestAnimationFrame(updatePreview);
}

function updateWifiFields() {
  const passwordInput = panel.querySelector('[name="password"]');
  const openNetwork = panel.querySelector('[name="security"]').value === 'nopass';
  passwordInput.disabled = openNetwork;
  panel.querySelector('#password-field').hidden = openNetwork;
}

function chooseType(nextTab) {
  if (nextTab.dataset.type === activeType) return;

  savedFields.set(activeType, readFields(panel));
  activeType = nextTab.dataset.type;

  for (const tab of tabs) {
    tab.setAttribute('aria-selected', String(tab === nextTab));
    tab.tabIndex = tab === nextTab ? 0 : -1;
  }

  panel.innerHTML = renderFields(activeType);
  panel.setAttribute('aria-labelledby', nextTab.id);
  for (const [name, value] of Object.entries(savedFields.get(activeType) || {})) {
    const field = panel.querySelector(`[name="${name}"]`);
    if (field.type === 'checkbox') field.checked = value;
    else field.value = value;
  }

  if (activeType === 'wifi') updateWifiFields();
  updateIcons();
  updatePreview();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => chooseType(tab));
}

document.querySelector('.type-tabs').addEventListener('keydown', event => {
  const current = tabs.indexOf(event.target);
  const shortcuts = {
    ArrowLeft: (current + tabs.length - 1) % tabs.length,
    ArrowRight: (current + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  if (current < 0 || !Object.hasOwn(shortcuts, event.key)) return;
  event.preventDefault();
  const next = tabs[shortcuts[event.key]];
  chooseType(next);
  next.focus();
});

panel.addEventListener('input', schedulePreview);
panel.addEventListener('change', event => {
  if (event.target.name === 'security') updateWifiFields();
  schedulePreview();
});
panel.addEventListener('click', event => {
  const button = event.target.closest('.password-toggle');
  if (!button) return;
  const passwordInput = panel.querySelector('[name="password"]');
  const reveal = passwordInput.type === 'password';
  passwordInput.type = reveal ? 'text' : 'password';
  button.setAttribute('aria-pressed', String(reveal));
  button.setAttribute('aria-label', `${reveal ? 'Hide' : 'Show'} Wi-Fi password`);
  button.innerHTML = `<i data-lucide="${reveal ? 'eye-off' : 'eye'}" aria-hidden="true"></i>`;
  updateIcons();
});

for (const input of shapeInputs) {
  input.addEventListener('change', () => {
    syncStyleControls();
    schedulePreview();
  });
}
for (const input of paletteInputs) {
  input.addEventListener('change', () => {
    foreground.value = input.value;
    background.value = designs.classic.background;
    syncStyleControls();
    schedulePreview();
  });
}

function syncStyleControls() {
  const style = selectedStyle();
  for (const input of paletteInputs) {
    input.checked = input.value === style.foreground && style.background === designs.classic.background;
  }
  for (const input of designInputs) {
    const design = designs[input.value];
    input.checked = design.foreground === style.foreground && design.background === style.background && design.shape === style.shape;
  }
  colorToggle.classList.toggle('is-custom', !paletteInputs.some(input => input.checked));
}

function applyDesign(design) {
  foreground.value = design.foreground;
  background.value = design.background;
  shapeInputs.find(input => input.value === design.shape).checked = true;
  syncStyleControls();
  schedulePreview();
}

const exampleMatrix = createMatrix('https://example.com');
for (const input of designInputs) {
  const design = designs[input.value];
  input.closest('.design-card').querySelector('.design-sample').innerHTML = drawSvg(exampleMatrix, design, 120);
  input.addEventListener('change', () => applyDesign(design));
}

for (const input of [foreground, background]) {
  input.addEventListener('input', () => {
    syncStyleControls();
    schedulePreview();
  });
}

colorToggle.addEventListener('click', () => {
  colorFields.hidden = !colorFields.hidden;
  colorToggle.setAttribute('aria-expanded', String(!colorFields.hidden));
});
document.querySelector('#reset-style').addEventListener('click', () => applyDesign(designs.classic));

function download(blob, extension, type) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `imprint-${type}-qr.${extension}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 15000);
}

function exportArt(pixels) {
  updatePreview();
  const style = selectedStyle();
  return matrix && hasContrast(style) ? drawSvg(matrix, style, pixels) : '';
}

svgButton.addEventListener('click', () => {
  const svg = exportArt(1024);
  if (!svg) return;
  download(new Blob([svg], { type: 'image/svg+xml' }), 'svg', activeType);
  exportStatus.textContent = 'SVG download started.';
});

pngButton.addEventListener('click', async () => {
  const type = activeType;
  const pixels = Number(outputSize.value);
  const svg = exportArt(pixels);
  if (!svg) return;

  exporting = true;
  pngButton.disabled = true;
  exportStatus.textContent = 'Preparing your PNG.';
  try {
    const png = await createPng(svg, pixels);
    download(png, 'png', type);
    exportStatus.textContent = 'PNG download started.';
  } catch {
    exportStatus.textContent = 'PNG export failed. Try SVG or a smaller PNG size.';
    previewFeedback('error', 'PNG export failed');
  } finally {
    exporting = false;
    setDownloadsEnabled(Boolean(matrix) && hasContrast(selectedStyle()));
  }
});

if (activeType === 'wifi') updateWifiFields();
updateIcons();
updatePreview();

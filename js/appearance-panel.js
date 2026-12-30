import { APPEARANCE_COLORS, getAppearance, setAppearance } from './appearance.js';
import { icon, esc } from './core.js';

let panel = null;
let activeTrigger = null;
let returnFocus = null;
let bound = false;

function settingIcon(name) {
 const paths = {
  monitor: 'M3 4h18v13H3z M8 21h8 M12 17v4',
  border: 'M4 4h.01 M8 4h.01 M12 4h.01 M16 4h.01 M20 4h.01 M4 8h.01 M20 8h.01 M4 12h.01 M20 12h.01 M4 16h.01 M20 16h.01 M4 20h.01 M8 20h.01 M12 20h.01 M16 20h.01 M20 20h.01',
  clarity: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 6v12 M15 7a6 6 0 0 1 0 10',
  expand: 'M8 3H3v5 M3 3l6 6 M16 21h5v-5 M21 21l-6-6',
  fit: 'M9 3v6H3 M9 9 3 3 M15 21v-6h6 M15 15l6 6'
 };
 if (name === 'type') return '<span class="appearance-type-icon" aria-hidden="true">A<span>a</span></span>';
 return paths[name] ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>' : icon(name, 18);
}

function label(text, symbol, id = '') {
 return '<span class="appearance-label"' + (id ? ' id="' + id + '"' : '') + '>' + settingIcon(symbol) + '<span>' + text + '</span></span>';
}

function choices(key, title, items, extraClass = '') {
 return '<div class="appearance-segmented ' + extraClass + '" role="radiogroup" aria-label="' + title + '">' + items.map(([value, text, symbol]) => '<button type="button" class="appearance-choice" role="radio" aria-checked="false" tabindex="-1" data-appearance-key="' + key + '" data-appearance-value="' + value + '">' + (symbol ? settingIcon(symbol) : '') + '<span>' + text + '</span></button>').join('') + '</div>';
}

function content() {
 return [
  '<button type="button" class="appearance-close" aria-label="Đóng cài đặt giao diện">' + icon('x', 17) + '</button>',
  '<section class="appearance-section appearance-colors"><div class="appearance-heading">' + label('Màu chủ đạo', 'palette') + '<span class="appearance-current-color" aria-live="polite"></span></div>',
  '<div class="appearance-swatches" role="radiogroup" aria-label="Màu chủ đạo">',
  APPEARANCE_COLORS.map(color => '<button type="button" class="appearance-swatch" role="radio" aria-label="' + esc(color.label) + '" aria-checked="false" title="' + esc(color.label) + '" tabindex="-1" style="--swatch:' + esc(color.color) + '" data-appearance-key="accent" data-appearance-value="' + esc(color.id) + '">' + icon('check', 20) + '</button>').join(''),
  '</div></section>',
  '<section class="appearance-section appearance-display"><div class="appearance-heading">' + label('Chế độ hiển thị', 'sun') + '</div>',
  choices('mode', 'Chế độ hiển thị', [['light', 'Sáng', 'sun'], ['dark', 'Tối', 'moon'], ['system', 'Hệ thống', 'monitor']], 'appearance-three'),
  '</section>',
  '<section class="appearance-section appearance-tuning">',
  '<div class="appearance-setting-row">' + label('Độ đậm viền', 'border') + choices('border', 'Độ đậm viền', [['light', 'Nhẹ'], ['medium', 'Vừa'], ['strong', 'Đậm']], 'appearance-three') + '</div>',
  '<div class="appearance-setting-row">' + label('Cỡ hiển thị', 'type') + choices('size', 'Cỡ hiển thị', [['medium', 'Vừa'], ['large', 'Lớn']]) + '</div>',
  '<div class="appearance-setting-row">' + label('Độ rõ chữ', 'clarity') + choices('clarity', 'Độ rõ chữ', [['normal', 'Thường'], ['clear', 'Rõ']]) + '</div>',
  '</section>',
  '<section class="appearance-section appearance-holiday">' + label('Giao diện dịp lễ, Tết', 'sparkles', 'appearance-holiday-label') + '<button type="button" class="appearance-switch" role="switch" aria-labelledby="appearance-holiday-label" aria-checked="true" data-appearance-key="holiday"><span aria-hidden="true"></span></button></section>',
  '<section class="appearance-width"><div class="appearance-heading">' + label('Độ rộng nội dung', 'sort') + '</div>',
  choices('width', 'Độ rộng nội dung', [['fluid', 'Toàn màn hình', 'expand'], ['contained', 'Vừa khung', 'fit']]),
  '</section><p class="appearance-error" role="alert" hidden></p>'
 ].join('');
}

function updatePanel() {
 if (!panel) return;
 const appearance = getAppearance();
 panel.querySelectorAll('[data-appearance-key]').forEach(control => {
  const key = control.dataset.appearanceKey;
  const selected = key === 'holiday' ? appearance.holiday : appearance[key] === control.dataset.appearanceValue;
  control.setAttribute('aria-checked', String(selected));
  if (control.getAttribute('role') === 'radio') control.tabIndex = selected ? 0 : -1;
 });
 panel.querySelector('.appearance-current-color').textContent = APPEARANCE_COLORS.find(color => color.id === appearance.accent)?.label || '';
 positionPanel();
}

function positionPanel() {
 if (!panel) return;
 const viewportWidth = window.visualViewport?.width || window.innerWidth;
 const viewportHeight = window.visualViewport?.height || window.innerHeight;
 const mobile = viewportWidth <= 720;
 panel.style.maxHeight = Math.max(180, viewportHeight - (mobile ? 102 : 24)) + 'px';
 const bounds = panel.getBoundingClientRect();
 let left;
 let top;
 if (mobile) {
  left = Math.max(12, (viewportWidth - bounds.width) / 2);
  top = Math.max(12, viewportHeight - bounds.height - 86);
 } else {
  const anchor = activeTrigger?.isConnected ? activeTrigger.getBoundingClientRect() : null;
  const inSidebar = activeTrigger?.closest('.sidebar');
  left = inSidebar || !anchor ? 4 : anchor.left;
  top = anchor ? anchor.top - bounds.height + 4 : viewportHeight - bounds.height - 24;
  left = Math.max(4, Math.min(left, viewportWidth - bounds.width - 12));
  top = Math.max(12, Math.min(top, viewportHeight - bounds.height - 12));
 }
 panel.style.left = Math.round(left) + 'px';
 panel.style.top = Math.round(top) + 'px';
}

function closeAppearancePanel(restoreFocus = true) {
 if (!panel) return;
 panel.remove();
 panel = null;
 activeTrigger?.setAttribute('aria-expanded', 'false');
 document.querySelectorAll('[data-appearance-trigger]').forEach(trigger => trigger.setAttribute('aria-expanded', 'false'));
 const focusTarget = activeTrigger?.isConnected && activeTrigger.getClientRects().length ? activeTrigger : [...document.querySelectorAll('[data-appearance-trigger]')].find(trigger => trigger.getClientRects().length) || returnFocus;
 activeTrigger = null;
 returnFocus = null;
 if (restoreFocus && focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
}

function applyChoice(control) {
 if (!panel) return;
 const key = control.dataset.appearanceKey;
 const value = key === 'holiday' ? !getAppearance().holiday : control.dataset.appearanceValue;
 const errorMessage = panel.querySelector('.appearance-error');
 try {
  setAppearance({ [key]: value });
  errorMessage.hidden = true;
  errorMessage.textContent = '';
  updatePanel();
 } catch (error) {
  errorMessage.textContent = error.message || 'Chưa thể lưu cài đặt. Vui lòng thử lại.';
  errorMessage.hidden = false;
  updatePanel();
 }
}

function focusableControls() {
 return panel ? [...panel.querySelectorAll('button:not([disabled])')].filter(control => control.tabIndex >= 0 && control.getClientRects().length) : [];
}

function handleKeys(event) {
 if (!panel) return;
 if (document.querySelector('dialog[open]') || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
  closeAppearancePanel(false);
  return;
 }
 if (event.key === 'Escape') {
  event.preventDefault();
  event.stopPropagation();
  closeAppearancePanel();
  return;
 }
 const selected = event.target.closest?.('[role="radio"]');
 if (selected && panel.contains(selected) && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
  event.preventDefault();
  const radios = [...selected.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')];
  const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? radios.length - 1 : (radios.indexOf(selected) + direction + radios.length) % radios.length;
  applyChoice(radios[index]);
  radios[index].focus({ preventScroll: true });
  return;
 }
 if (event.key === 'Tab') {
  const controls = focusableControls();
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!controls.length) { event.preventDefault(); panel.focus(); return; }
  if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
 }
}

export function bindAppearancePanel() {
 if (bound) return;
 bound = true;
 document.addEventListener('click', event => {
  const trigger = event.target.closest?.('[data-appearance-trigger]');
  if (!trigger) return;
  event.preventDefault();
  if (panel && trigger === activeTrigger) closeAppearancePanel();
  else openAppearancePanel(trigger);
 });
 document.addEventListener('pointerdown', event => {
  if (panel && !panel.contains(event.target) && !event.target.closest?.('[data-appearance-trigger]')) closeAppearancePanel(false);
 }, true);
 document.addEventListener('keydown', handleKeys, true);
 document.addEventListener('appearancechange', updatePanel);
 window.addEventListener('resize', positionPanel);
 window.visualViewport?.addEventListener('resize', positionPanel);
}

export function openAppearancePanel(trigger) {
 bindAppearancePanel();
 const nextTrigger = trigger instanceof HTMLElement ? trigger : [...document.querySelectorAll('[data-appearance-trigger]')].find(item => item.getClientRects().length);
 if (panel) {
  activeTrigger?.setAttribute('aria-expanded', 'false');
  activeTrigger = nextTrigger || activeTrigger;
  activeTrigger?.setAttribute('aria-expanded', 'true');
  positionPanel();
  panel.querySelector('[role="radio"][aria-checked="true"]')?.focus({ preventScroll: true });
  return;
 }
 returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
 activeTrigger = nextTrigger || null;
 panel = document.createElement('section');
 panel.id = 'appearance-panel';
 panel.className = 'appearance-panel';
 panel.setAttribute('role', 'dialog');
 panel.setAttribute('aria-label', 'Cài đặt giao diện');
 panel.tabIndex = -1;
 panel.innerHTML = content();
 document.body.append(panel);
 activeTrigger?.setAttribute('aria-expanded', 'true');
 activeTrigger?.setAttribute('aria-controls', panel.id);
 panel.querySelector('.appearance-close').addEventListener('click', () => closeAppearancePanel());
 panel.addEventListener('click', event => {
  const control = event.target.closest('[data-appearance-key]');
  if (control) applyChoice(control);
 });
 updatePanel();
 panel.querySelector('[role="radio"][aria-checked="true"]')?.focus({ preventScroll: true });
}

export const APPEARANCE_KEY = 'su-ky-ngay-nay:appearance:v1';
export const APPEARANCE_COLORS = [
 { id: 'indigo', label: 'Mực xanh', color: '#303fb3', dark: '#26318e', soft: '#eef0ff', softDark: '#303a65', light: '#4352bd', deep: '#222d82' },
 { id: 'navy', label: 'Xanh đêm', color: '#263479', dark: '#1a255a', soft: '#eef0fa', softDark: '#2d3658', light: '#36468d', deep: '#1b275f' },
 { id: 'forest', label: 'Xanh rừng', color: '#204e3b', dark: '#143b2b', soft: '#ecf5ef', softDark: '#29463d', light: '#32654f', deep: '#163a2c' },
 { id: 'teal', label: 'Xanh ngọc', color: '#224e5f', dark: '#173b49', soft: '#eaf3f6', softDark: '#29434f', light: '#356477', deep: '#183b49' },
 { id: 'wine', label: 'Đỏ son', color: '#9e2435', dark: '#7d1929', soft: '#fcf0ef', softDark: '#4c303d', light: '#b43142', deep: '#701b2b' },
 { id: 'plum', label: 'Tím mận', color: '#3b214e', dark: '#2a153b', soft: '#f4eef8', softDark: '#42304f', light: '#563766', deep: '#2c183d' },
 { id: 'coffee', label: 'Nâu trầm', color: '#4c3023', dark: '#392219', soft: '#f6efeb', softDark: '#473a34', light: '#6a4735', deep: '#39241b' },
 { id: 'slate', label: 'Than chì', color: '#252a36', dark: '#171d27', soft: '#eff1f5', softDark: '#353c4e', light: '#3e4655', deep: '#1b202b' }
];
export const APPEARANCE_DEFAULTS = Object.freeze({ accent: 'wine', mode: 'light', border: 'medium', size: 'medium', clarity: 'normal', holiday: true, width: 'contained' });
const choices = {
 accent: APPEARANCE_COLORS.map(color => color.id), mode: ['light', 'dark', 'system'],
 border: ['light', 'medium', 'strong'], size: ['medium', 'large'],
 clarity: ['normal', 'clear'], width: ['fluid', 'contained']
};
let appearance = { ...APPEARANCE_DEFAULTS };
let systemMode = null;
let initialized = false;

export function normalizeAppearance(raw, fallback = APPEARANCE_DEFAULTS) {
 const next = { ...APPEARANCE_DEFAULTS };
 for (const values of [fallback, raw]) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) continue;
  for (const [key, allowed] of Object.entries(choices)) {
   if (Object.hasOwn(values, key) && allowed.includes(values[key])) next[key] = values[key];
  }
  if (Object.hasOwn(values, 'holiday') && typeof values.holiday === 'boolean') next.holiday = values.holiday;
 }
 return next;
}

export function getAppearance() { return { ...appearance }; }

function applyAppearance() {
 const root = document.documentElement;
 const color = APPEARANCE_COLORS.find(item => item.id === appearance.accent);
 const dark = appearance.mode === 'dark' || (appearance.mode === 'system' && Boolean(systemMode?.matches));
 Object.assign(root.dataset, {
  accent: appearance.accent, displayMode: appearance.mode, resolvedMode: dark ? 'dark' : 'light',
  uiBorder: appearance.border, uiSize: appearance.size, textClarity: appearance.clarity,
  holidayTheme: String(appearance.holiday), contentWidth: appearance.width
 });
 for (const [key, value] of Object.entries({
  '--accent-color': color.color, '--accent-dark': color.dark, '--accent-soft': color.soft,
  '--accent-soft-dark': color.softDark, '--sidebar-light': color.light, '--sidebar-dark': color.deep
 })) root.style.setProperty(key, value);
 root.style.colorScheme = dark ? 'dark' : 'light';
 document.body.classList.toggle('dark', dark);
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color.color);
 document.dispatchEvent(new CustomEvent('appearancechange', { detail: getAppearance() }));
}

function systemChanged() { if (appearance.mode === 'system') applyAppearance(); }

export function initializeAppearance(legacySettings = {}) {
 let saved = null;
 try {
  const serialized = localStorage.getItem(APPEARANCE_KEY);
  if (serialized) saved = JSON.parse(serialized);
 } catch { /* Invalid or unavailable saved preferences fall back to this browser's defaults. */ }
 appearance = normalizeAppearance(saved, { ...APPEARANCE_DEFAULTS, mode: legacySettings.dark ? 'dark' : 'light' });
 if (systemMode) systemMode.removeEventListener('change', systemChanged);
 systemMode = window.matchMedia('(prefers-color-scheme: dark)');
 systemMode.addEventListener('change', systemChanged);
 initialized = true;
 applyAppearance();
 return getAppearance();
}

export function setAppearance(patch) {
 if (!initialized) initializeAppearance();
 const next = normalizeAppearance(patch, appearance);
 try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(next)); }
 catch { throw new Error('Không thể lưu giao diện trên trình duyệt này. Hãy kiểm tra dung lượng lưu trữ và thử lại.'); }
 appearance = next;
 applyAppearance();
 return getAppearance();
}

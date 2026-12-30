import test from 'node:test';
import assert from 'node:assert/strict';

const key = 'su-ky-ngay-nay:appearance:v1';
let serial = 0;

function memoryStorage() {
  const values = new Map();
  return {
    fail: false,
    getItem(name) { return values.has(name) ? values.get(name) : null; },
    setItem(name, value) { if (this.fail) throw new Error('QuotaExceededError'); values.set(name, String(value)); },
    removeItem(name) { values.delete(name); }
  };
}

function element() {
  const styles = new Map(), attributes = new Map(), classes = new Set();
  return {
    dataset: {},
    style: { setProperty(name, value) { styles.set(name, value); }, getPropertyValue(name) { return styles.get(name) || ''; }, removeProperty(name) { styles.delete(name); } },
    classList: { toggle(name, force) { if (force ?? !classes.has(name)) classes.add(name); else classes.delete(name); return classes.has(name); }, contains(name) { return classes.has(name); } },
    setAttribute(name, value) { attributes.set(name, String(value)); },
    getAttribute(name) { return attributes.get(name) ?? null; }
  };
}

async function fresh({ storage = memoryStorage(), saved, legacy = {}, systemDark = false } = {}) {
  if (saved !== undefined) storage.setItem(key, typeof saved === 'string' ? saved : JSON.stringify(saved));
  const root = element(), body = element(), meta = element(), events = [], listeners = new Set();
  const media = {
    matches: systemDark, media: '(prefers-color-scheme: dark)',
    addEventListener(type, callback) { if (type === 'change') listeners.add(callback); },
    removeEventListener(type, callback) { if (type === 'change') listeners.delete(callback); }
  };
  globalThis.localStorage = storage;
  globalThis.document = { documentElement: root, body, querySelector() { return meta; }, dispatchEvent(event) { events.push(event); return true; } };
  globalThis.window = { matchMedia() { return media; }, addEventListener() {}, removeEventListener() {} };
  globalThis.matchMedia = window.matchMedia;
  const module = await import(new URL('../js/appearance.js?test=' + ++serial, import.meta.url));
  module.initializeAppearance(legacy);
  return {
    ...module, storage, root, body, events,
    changeSystem(dark) { media.matches = dark; for (const callback of listeners) callback({ matches: dark, media: media.media }); }
  };
}

test('appearance choices persist across pages and partial updates retain other choices', async () => {
  const first = await fresh();
  first.setAppearance({ accent: 'forest', mode: 'dark', border: 'strong', size: 'large', clarity: 'clear', holiday: false, width: 'fluid' });
  first.setAppearance({ accent: 'teal' });
  const expected = first.getAppearance();
  assert.equal(expected.accent, 'teal');
  assert.equal(expected.mode, 'dark');
  assert.equal(expected.size, 'large');
  assert.equal(expected.holiday, false);
  const copy = first.getAppearance();
  copy.accent = 'coffee';
  assert.equal(first.getAppearance().accent, 'teal');
  const next = await fresh({ storage: first.storage });
  assert.deepEqual(next.getAppearance(), expected);
  assert.equal(next.root.dataset.uiSize, 'large');
  assert.equal(next.root.dataset.holidayTheme, 'false');
  assert.equal(next.root.dataset.contentWidth, 'fluid');
  assert.equal(next.body.classList.contains('dark'), true);
});

test('invalid saved values are constrained while valid preferences and the original saved copy are kept', async () => {
  const saved = { accent: 'navy', mode: 'system', border: 'unlimited', size: 'tiny', clarity: 'clear', holiday: 'false', width: 'fluid', unrelated: 'ignored' };
  const current = await fresh({ saved });
  assert.deepEqual(current.getAppearance(), { accent: 'navy', mode: 'system', border: 'medium', size: 'medium', clarity: 'clear', holiday: true, width: 'fluid' });
  assert.equal(current.storage.getItem(key), JSON.stringify(saved));
  current.setAppearance({ mode: 'unsupported', border: null, accent: 'url(javascript:alert(1))', holiday: 0 });
  assert.equal(current.getAppearance().mode, 'system');
  assert.equal(current.getAppearance().accent, 'navy');
  assert.equal(current.getAppearance().holiday, true);
});

test('legacy dark preference initializes the new controls without overriding an explicit saved mode', async () => {
  const legacy = await fresh({ legacy: { dark: true } });
  assert.equal(legacy.getAppearance().mode, 'dark');
  assert.equal(legacy.body.classList.contains('dark'), true);
  assert.equal(legacy.storage.getItem(key), null);
  const explicit = await fresh({ saved: { mode: 'light' }, legacy: { dark: true } });
  assert.equal(explicit.getAppearance().mode, 'light');
  assert.equal(explicit.body.classList.contains('dark'), false);
});

test('system mode follows operating-system changes and manual light or dark mode takes precedence', async () => {
  const current = await fresh({ systemDark: false });
  current.setAppearance({ mode: 'system' });
  assert.equal(current.root.dataset.resolvedMode, 'light');
  current.changeSystem(true);
  assert.equal(current.getAppearance().mode, 'system');
  assert.equal(current.root.dataset.resolvedMode, 'dark');
  assert.equal(current.body.classList.contains('dark'), true);
  current.setAppearance({ mode: 'light' });
  current.changeSystem(false);
  current.changeSystem(true);
  assert.equal(current.body.classList.contains('dark'), false);
  current.setAppearance({ mode: 'dark' });
  current.changeSystem(false);
  assert.equal(current.body.classList.contains('dark'), true);
});

test('failed preference storage leaves the visible state and previously saved settings unchanged', async () => {
  const current = await fresh();
  current.setAppearance({ accent: 'coffee', holiday: true });
  const previous = current.getAppearance();
  const serialized = current.storage.getItem(key);
  const css = current.root.style.getPropertyValue('--accent-color');
  const eventCount = current.events.length;
  current.storage.fail = true;
  assert.throws(() => current.setAppearance({ accent: 'teal', holiday: false }));
  assert.deepEqual(current.getAppearance(), previous);
  assert.equal(current.storage.getItem(key), serialized);
  assert.equal(current.root.style.getPropertyValue('--accent-color'), css);
  assert.equal(current.root.dataset.holidayTheme, 'true');
  assert.equal(current.events.length, eventCount);
});

test('malformed saved JSON falls back to usable defaults without rewriting the damaged copy', async () => {
  const current = await fresh({ saved: '{invalid json' });
  assert.equal(current.getAppearance().accent, 'wine');
  assert.equal(current.getAppearance().mode, 'light');
  assert.equal(current.getAppearance().holiday, true);
  assert.equal(current.storage.getItem(key), '{invalid json');
});

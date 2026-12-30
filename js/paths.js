// Resolve bundled pages and assets relative to this deployment, including project Pages.
const root = new URL('../', import.meta.url);
export const appBase = /^https?:$/.test(root.protocol) ? root.pathname : '/';

export function appPath(value = '') {
 const path = String(value);
 if (!path || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i.test(path) || path.startsWith(appBase)) return path;
 return appBase + path.replace(/^\/+/, '');
}

import { icon, esc, safeUrl, openModal } from './core.js';

const MOTION_KEY = 'su-ky-ngay-nay:tet-motion';

export function tetDecorations() {
 return `<div class="tet-blossoms" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => {
  const flower = i % 2 ? 'peach' : 'apricot';
  return `<span class="tet-blossom tet-blossom-${flower}" style="--x:${8 + (i * 31) % 84}%;--size:${16 + i * 7 % 11}px;--delay:-${i * 2.3}s;--duration:${12 + i * 3 % 11}s;--drift:${i % 2 ? -24 : 24}px;--turn:${i % 2 ? -230 : 260}deg;--tilt:${i * 27 % 70 - 35}deg"><img src="assets/photos/flower-${flower}.png" alt="" width="128" height="128" decoding="async"></span>`;
 }).join('')}</div>`;
}

export function tetControl() {
 return `<button type="button" class="tet-toggle" id="tet-toggle" aria-label="Tạm dừng hiệu ứng Tết" aria-pressed="true" title="Tạm dừng hiệu ứng Tết">${icon('sparkles', 16)}<span>Tết an khang</span><span class="tet-toggle-state" aria-hidden="true"></span></button>`;
}

export function bindTetEffects() {
 document.getElementById('photo-credits')?.addEventListener('click', showPhotoCredits);
 const control = document.getElementById('tet-toggle');
 if (!control) return;
 const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
 let preference = null;
 try { preference = localStorage.getItem(MOTION_KEY); } catch { /* The effect also works without persistent storage. */ }
 let paused = reducedMotion.matches || preference === 'paused';
 const render = () => {
  document.documentElement.dataset.tetMotion = paused ? 'paused' : 'running';
  control.setAttribute('aria-pressed', String(!paused));
  const label = paused ? 'Bật hiệu ứng Tết' : 'Tạm dừng hiệu ứng Tết';
  control.setAttribute('aria-label', label);
  control.title = label;
 };
 control.addEventListener('click', () => {
  paused = !paused;
  try { localStorage.setItem(MOTION_KEY, paused ? 'paused' : 'running'); } catch { /* Keep the choice for this page. */ }
  render();
 });
 reducedMotion.addEventListener('change', event => {
  if (event.matches) { paused = true; render(); }
 });
 render();
}

async function showPhotoCredits() {
 const dialog = openModal({ title: 'Nguồn ảnh chụp', wide: true, body: '<p class="muted" role="status">Đang tải thông tin ảnh…</p>' });
 try {
  const response = await fetch(new URL('../assets/photos/credits.json',import.meta.url));
  if (!response.ok) throw new Error('Không thể tải nguồn ảnh. Vui lòng thử lại.');
  const credits = await response.json();
  if (!dialog.isConnected) return;
  dialog.querySelector('.modal-body').innerHTML = `<p class="muted small">Tư liệu Wikimedia Commons được thu nhỏ, chuyển sang JPEG và có thể cắt viền khi hiển thị. Hoa rơi được tách nền từ ảnh thật. Bản đồ dùng đường bờ biển <a href="https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/" target="_blank" rel="noopener noreferrer">Natural Earth 1:50m</a>. Dấu chấm chỉ địa điểm tham khảo, không thể hiện biên giới hay phạm vi lãnh thổ lịch sử.</p><div class="photo-credit-list">${credits.filter(item => /^[a-z0-9-]+\.(jpg|png)$/.test(item.file)).map(item => `<article class="photo-credit"><img src="assets/photos/${esc(item.file)}" alt="${esc(item.alt)}" width="90" height="64" loading="lazy"><div><strong>${esc(item.alt)}</strong><p>${esc(item.author)}</p><a href="${esc(safeUrl(item.page))}" target="_blank" rel="noopener noreferrer">Ảnh gốc</a><span aria-hidden="true"> · </span><a href="${esc(safeUrl(item.licenseUrl || item.page))}" target="_blank" rel="noopener noreferrer">${esc(item.license)}</a></div></article>`).join('')}</div>`;
 } catch (error) {
  if (dialog.isConnected) dialog.querySelector('.modal-body').innerHTML = `<p class="muted" role="alert">${esc(error.message)}</p>`;
 }
}

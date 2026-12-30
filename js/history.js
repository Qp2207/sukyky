import { store } from './store.js';
import { icon, esc } from './core.js';
import { appPath } from './paths.js';

export function yearLabel(value) {
 const year = Number(value);
 return Number.isFinite(year) ? year < 0 ? `${Math.abs(year)} TCN` : String(year) : String(value || '');
}

export function scopeOf(row) {
 return (row?.scope || (row?.periodId ? store.find('periods', row.periodId)?.scope : '')) === 'world' ? 'world' : 'vietnam';
}

export function gradesOf(row) {
 const period = row?.periodId ? store.find('periods', row.periodId) : null;
 return row?.grades || (row?.grade ? [Number(row.grade)] : period?.grades || [11, 12]);
}

export function matchesHistory(row, scope = '', grade = '') {
 return (!scope || scopeOf(row) === scope) && (!grade || gradesOf(row).some(value => String(value) === String(grade)));
}

export function historyArt(row, className = '', index = 0) {
 const src = String(row?.image || '');
 const valid = ['assets/', '/', 'https://', 'http://', 'data:image/'].some(prefix => src.startsWith(prefix));
 if (valid || scopeOf(row) !== 'world') return `<img class="${esc(className)}" src="${esc(appPath(valid ? src : `assets/photos/history-${index % 6 + 1}.jpg`))}" alt="Minh họa ${esc(row?.name || row?.title || 'lịch sử')}">`;
 return `<div class="history-art ${esc(className)}" role="img" aria-label="Thẻ kiến thức lịch sử thế giới"><span class="history-art-orbit" aria-hidden="true"></span>${icon('globe', 40)}<span>LỊCH SỬ THẾ GIỚI</span><strong>${row?.year !== undefined ? esc(yearLabel(row.year)) : esc(gradesOf(row).map(grade => 'Lớp ' + grade).join(' · '))}</strong><small>${esc(row?.location || 'Kết nối những nền văn minh')}</small></div>`;
}

export function historyScopeOptions(selected = '') {
 return [['', 'Việt Nam & Thế giới'], ['vietnam', 'Lịch sử Việt Nam'], ['world', 'Lịch sử thế giới']].map(([value, label]) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${label}</option>`).join('');
}

export function historyGradeOptions(selected = '') {
 return [['', 'Tất cả khối lớp'], ['10', 'Lớp 10'], ['11', 'Lớp 11'], ['12', 'Lớp 12']].map(([value, label]) => `<option value="${value}" ${String(value) === String(selected) ? 'selected' : ''}>${label}</option>`).join('');
}

import { store } from './store.js';
import { icon, esc, formatDate } from './core.js';
import { appPath } from './paths.js';

export const fold = value => value.toLocaleLowerCase('vi').normalize('NFD').replace(/[̀-ͯ]/gu, '').replaceAll('đ','d');

export function yearLabel(value) {
 const year = Number(value);
 return Number.isFinite(year) ? year < 0 ? `${Math.abs(year)} TCN` : String(year) : String(value || '');
}

export function eventDate(row) {
 const label = String(row.dateLabel || '');
 if (label && !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(label)) return label;
 if (row.datePrecision !== 'century' && row.datePrecision !== 'year' && (row.date || label)) return formatDate(row.date || label);
 return yearLabel(row.year);
}

export function chronological(a, b) {
 return Number(a.year) - Number(b.year) || String(a.date || '').localeCompare(String(b.date || ''));
}

export function scopeOf(row) {
 return (row?.scope || (row?.periodId ? store.find('periods', row.periodId)?.scope : '')) === 'world' ? 'world' : 'vietnam';
}

export function gradesOf(row) {
 if (row?.grades?.length) return row.grades;
 if (row?.grade) return [Number(row.grade)];
 const period = row?.periodId ? store.find('periods', row.periodId) : null;
 return period?.grades || [11, 12];
}

export function matchesHistory(row, scope = '', grade = '') {
 return (!scope || scopeOf(row) === scope) && (!grade || gradesOf(row).some(value => String(value) === String(grade)));
}

// Percent coordinates are precomputed against bundled Natural Earth coastline tiles.
const regions = new Set(['america','asia','east','europe','sea','south','vn']);
function locatorMap(row, className = '') {
 const point = row?.locator;
 if (!point || !regions.has(point.region) || ![point.x,point.y].every(v => Number.isFinite(v) && v >= 0 && v <= 100)) return '';
 const alt = 'Vị trí tham khảo trên bản đồ: ' + point.place;
 return `<svg class="locator-map ${esc(className)}" role="img" aria-label="${esc(alt)}" viewBox="0 0 960 600" preserveAspectRatio="xMidYMid meet">
  <image href="${appPath('assets/maps/' + point.region + '.webp')}" width="960" height="600"/>
  <g transform="translate(${point.x * 9.6} ${point.y * 6})"><circle r="65" fill="#a6223a" opacity=".17"/><circle r="31" fill="#a6223a" stroke="white" stroke-width="9"/><circle r="8" fill="white"/></g>
 </svg>`;
}

export function eventMedia(row) {
 const map = locatorMap(row);
 const picture = row.image || !map ? `<figure>${historyArt(row,'st-event-cover')}${row.imageAlt ? `<figcaption>${esc(row.imageAlt)}</figcaption>` : ''}</figure>` : '';
 const locator = map ? `<figure class="st-locator">${map}<figcaption>Vị trí tham khảo · ${esc(row.locator.place)}</figcaption></figure>` : '';
 return `<div class="st-event-media">${picture}${locator}</div>`;
}

export function historyArt(row, className = '') {
 const src = String(row?.image || '');
 const valid = ['assets/', '/', 'https://', 'http://', 'data:image/'].some(prefix => src.startsWith(prefix));
 if (valid) return `<img class="${esc(className)}" src="${esc(appPath(src))}" loading="lazy" decoding="async" alt="${esc(row.imageAlt || ('Minh họa ' + (row.name || row.title || 'lịch sử')))}">`;
 const map = locatorMap(row,className);
 if (map) return map;
 const label = scopeOf(row) === 'world' ? 'Lịch sử thế giới' : 'Lịch sử Việt Nam';
 return `<div class="history-art ${esc(className)}" role="img" aria-label="Thẻ kiến thức ${label}"><span class="history-art-orbit" aria-hidden="true"></span>${icon('globe', 40)}<span>${label.toUpperCase()}</span><strong>${row?.year !== undefined ? esc(eventDate(row)) : esc(gradesOf(row).map(grade => 'Lớp ' + grade).join(' · '))}</strong><small>${esc(row?.location || row?.title || label)}</small></div>`;
}

export function historyScopeOptions(selected = '') {
 return [['', 'Việt Nam & Thế giới'], ['vietnam', 'Lịch sử Việt Nam'], ['world', 'Lịch sử thế giới']].map(([value, label]) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${label}</option>`).join('');
}

export function historyGradeOptions(selected = '') {
 return [['', 'Tất cả khối lớp'], ['10', 'Lớp 10'], ['11', 'Lớp 11'], ['12', 'Lớp 12']].map(([value, label]) => `<option value="${value}" ${String(value) === String(selected) ? 'selected' : ''}>${label}</option>`).join('');
}

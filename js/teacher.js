import { eventDate, yearLabel, scopeOf, matchesHistory, historyArt, historyScopeOptions, historyGradeOptions } from './history.js';
import { appPath } from './paths.js';
import { store } from './store.js';
import { icon, esc, toast, openModal, closeModal, empty, badge, formatDate, download, pageHeader } from './core.js';
export { renderTeacher };

let host;
let route;
let searchTimer;
const view = { query: '', period: '', status: '', scope: '', grade: '', layout: 'list', classId: '', classTab: 'students' };
const same = (a, b) => String(a ?? '') === String(b ?? '');
const teacher = () => store.user();
const teacherId = () => teacher()?.id;
const list = name => store.list(name);
const own = name => list(name).filter(row => !row.teacherId || same(row.teacherId, teacherId()));
const find = (name, id) => store.find(name, id);
const periodName = id => find('periods', id)?.name || 'Chưa phân giai đoạn';
const className = id => find('classes', id)?.name || 'Lớp đã lưu trữ';
const userName = id => find('users', id)?.name || 'Người dùng đã lưu trữ';
const initials = name => String(name || 'TL').trim().split(/\s+/).slice(-2).map(s => s[0]).join('').toUpperCase();
const str = value => esc(String(value ?? ''));
const attr = value => str(value);
const dateInput = value => { if (!value) return ''; const d = new Date(value); if (!Number.isFinite(d.getTime())) return ''; const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const shortText = (text, n = 95) => String(text || '').length > n ? String(text).slice(0, n) + '…' : String(text || '');
const action = (label, name, id = '', kind = 'btn', ico = '') => `<button type="button" class="${kind}" data-action="${name}" data-id="${attr(id)}">${ico ? icon(ico, 18) : ''}<span>${str(label)}</span></button>`;
const link = (label, href, ico = '', kind = 'btn') => `<a class="${kind}" href="${attr(href)}">${ico ? icon(ico, 18) : ''}<span>${str(label)}</span></a>`;
const mini = (label, name, id, ico) => `<button type="button" class="btn btn-icon btn-sm" data-action="${name}" data-id="${attr(id)}" aria-label="${str(label)}" title="${str(label)}">${icon(ico, 17)}</button>`;
const input = (label, name, value = '', options = {}) => `<label class="field ${options.className || ''}"><span>${str(label)}${options.required ? ' <b class="t-required">*</b>' : ''}</span><input name="${name}" type="${options.type || 'text'}" value="${attr(value)}" ${options.required ? 'required' : ''} ${options.min !== undefined ? `min="${options.min}"` : ''} ${options.max !== undefined ? `max="${options.max}"` : ''} ${options.step ? `step="${options.step}"` : ''} ${options.maxLength ? `maxlength="${options.maxLength}"` : ''} ${options.placeholder ? `placeholder="${str(options.placeholder)}"` : ''}></label>`;
const textarea = (label, name, value = '', required = false, rows = 4) => `<label class="field"><span>${str(label)}${required ? ' <b class="t-required">*</b>' : ''}</span><textarea name="${name}" rows="${rows}" ${required ? 'required' : ''} maxlength="20000">${str(value)}</textarea></label>`;
const select = (label, name, choices, value = '', required = false) => `<label class="field"><span>${str(label)}${required ? ' <b class="t-required">*</b>' : ''}</span><select name="${name}" ${required ? 'required' : ''}>${choices.map(([id, text]) => `<option value="${attr(id)}" ${same(id, value) ? 'selected' : ''}>${str(text)}</option>`).join('')}</select></label>`;
const check = (label, name, checked = false) => `<label class="check-row"><input type="checkbox" name="${name}" ${checked ? 'checked' : ''}><span>${str(label)}</span></label>`;
const periodSelect = (name = 'periodId', value = '', optional = false) => select('Giai đoạn lịch sử', name, [...(optional ? [['', 'Tất cả giai đoạn']] : []), ...list('periods').map(p => [p.id, p.name])], value, !optional);
const statuses = value => select('Trạng thái', 'status', [['published', 'Đã xuất bản'], ['draft', 'Bản nháp']], value || 'published');
const matched = (record, fields = ['title', 'name', 'description', 'question', 'content']) => {
 const q = view.query.toLocaleLowerCase('vi').trim();
 return (!q || fields.some(k => String(record[k] || '').toLocaleLowerCase('vi').includes(q))) && (!view.period || same(record.periodId, view.period)) && (!view.status || record.status === view.status) && matchesHistory(record,view.scope,view.grade);
};
const table = (headers, rows, caption = '') => `<div class="table-wrap"><table class="data-table t-table">${caption ? `<caption class="sr-only">${str(caption)}</caption>` : ''}<thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const tags = ids => (ids || []).map(id => `<span class="t-class-tag">${str(className(id))}</span>`).join('') || '<span class="muted">Chưa giao lớp</span>';
const noRows = (title, desc, createAction = '', createLabel = 'Tạo mới') => empty(title, desc, createAction ? action(createLabel, createAction, '', 'btn btn-primary', 'plus') : '');
const formFooter = (saveLabel = 'Lưu thay đổi', extra = '') => `<p class="t-form-error" role="alert" hidden></p><div class="form-actions">${extra}<button type="button" class="btn" data-modal-cancel>Hủy</button><button type="submit" class="btn btn-primary">${icon('save', 18)}${str(saveLabel)}</button></div>`;
const classChecks = selected => `<div class="t-check-grid">${own('classes').map(c => `<label class="check-row"><input type="checkbox" name="classIds" value="${attr(c.id)}" ${(selected || []).some(id => same(id, c.id)) ? 'checked' : ''}><span><strong>${str(c.name)}</strong><small class="muted">${str(c.grade || 'THPT')} · ${list('users').filter(u => u.role === 'student' && same(u.classId, c.id)).length} học sinh</small></span></label>`).join('') || '<p class="muted">Tạo một lớp học trước khi giao nội dung.</p>'}</div>`;
function formModal(title, body, onSave, wide = false, saveLabel = 'Lưu thay đổi', onMount) {
 return openModal({ title, wide, body: `<form class="t-form" data-teacher-form>${body}${formFooter(saveLabel)}</form>`, onMount: node => {
  node.querySelector('[data-modal-cancel]')?.addEventListener('click', closeModal);
  const form = node.querySelector('form');
  form.addEventListener('submit', async event => {
   event.preventDefault(); if (!form.reportValidity()) return;
   const submit = event.submitter;
   try { if (submit) submit.disabled = true; await onSave(new FormData(form), form, event); }
   catch (error) { const panel = node.querySelector('.t-form-error'); if (panel) { panel.textContent = error.message || 'Không thể lưu dữ liệu. Vui lòng thử lại.'; panel.hidden = false; } toast(error.message || 'Không thể lưu dữ liệu.', 'error'); }
   finally { if (submit) submit.disabled = false; }
  });
  onMount?.(node);
 }});
}
const persist = (collection, id, values) => id ? store.update(collection, id, values) : store.add(collection, values);
const finish = message => { closeModal(); toast(message); draw(); };
const notifyStudent = (userId, title, message, href) => { try { store.notify(userId, title, message, href); } catch { toast('Nội dung đã lưu. Bộ nhớ trình duyệt không đủ để thêm thông báo.', 'error'); } };
const notifyClasses = (classIds, title, message, href) => { list('users').filter(u => u.role === 'student' && u.active !== false && classIds.some(id => same(id, u.classId))).forEach(u => notifyStudent(u.id, title, message, href)); };
function archiveRecord(collection, id, label) {
 const record = find(collection, id); if (!record) return;
 openModal({ title: 'Lưu trữ nội dung?', body: `<div class="t-confirm-symbol">${icon('trash', 28)}</div><p><strong>${str(label || record.title || record.name || 'Nội dung này')}</strong> sẽ được chuyển vào thùng rác. Bạn có thể khôi phục trong Thùng rác.</p>`, footer: `<button type="button" class="btn" data-cancel>Giữ lại</button><button type="button" class="btn btn-danger" data-confirm>Lưu trữ</button>`, onMount: dialog => {
  dialog.querySelector('[data-cancel]')?.addEventListener('click', closeModal);
  dialog.querySelector('[data-confirm]')?.addEventListener('click', () => { try { store.archive(collection, id); finish('Đã chuyển vào thùng rác.'); } catch (error) { toast(error.message, 'error'); } });
 }});
}
function toolbar({ placeholder = 'Tìm kiếm…', period = false, status = false, extra = '' } = {}) {
 return `<div class='toolbar t-toolbar'><label class='search-field'>${icon('search',18)}<input type='search' data-search value='${attr(view.query)}' placeholder='${str(placeholder)}' aria-label='${str(placeholder)}'></label>${period ? `<select class='t-filter' data-filter='scope' aria-label='Phạm vi lịch sử'>${historyScopeOptions(view.scope)}</select><select class='t-filter' data-filter='grade' aria-label='Khối lớp học liệu'>${historyGradeOptions(view.grade)}</select><select class='t-filter' data-filter='period' aria-label='Lọc theo giai đoạn'><option value=''>Tất cả giai đoạn</option>${list('periods').filter(p => matchesHistory(p,view.scope,view.grade)).map(p => `<option value='${attr(p.id)}' ${same(view.period,p.id) ? 'selected' : ''}>${str(p.name)}</option>`).join('')}</select>` : ''}${status ? `<select class='t-filter' data-filter='status' aria-label='Lọc trạng thái'><option value=''>Tất cả trạng thái</option><option value='published' ${view.status === 'published' ? 'selected' : ''}>Đã xuất bản</option><option value='draft' ${view.status === 'draft' ? 'selected' : ''}>Bản nháp</option></select>` : ''}${extra}</div>`;
}
async function renderTeacher(page, root) {
 host = root; route = page; view.query = ''; view.period = ''; view.status = '';
 const params = new URLSearchParams(location.search); view.scope=params.get('scope') || ''; view.grade=params.get('grade') || ''; view.period=params.get('period') || ''; view.classId = params.get('id') || ''; view.classTab = params.get('tab') || 'students';
 host.onclick = onClick;
 host.onchange = event => { const target = event.target; if (target.matches('[data-filter]')) { view[target.dataset.filter] = target.value; if(['scope','grade'].includes(target.dataset.filter)) view.period=''; const p=new URLSearchParams(location.search); ['scope','grade','period','status'].forEach(key=>{ if(view[key]) p.set(key,view[key]); else p.delete(key); }); history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')); draw(); } };
 host.oninput = event => { if (!event.target.matches('[data-search]')) return; view.query = event.target.value; const cursor = event.target.selectionStart; clearTimeout(searchTimer); searchTimer = setTimeout(() => { draw(); const search = host.querySelector('[data-search]'); if (search) { search.focus(); search.setSelectionRange(cursor, cursor); } }, 160); };
 draw();
 if (params.get('new') === '1') { const create = { 'teacher-assignment': assignmentForm, 'teacher-event-manage': eventForm, 'teacher-exams': examForm, 'teacher-classes': classForm, 'teacher-questions': questionForm, 'teacher-courses': courseForm, 'teacher-feed': postForm }; create[route]?.(); }
}
function draw() {
 const screens = { 'teacher-dashboard': dashboard, 'teacher-event-manage': eventsPage, 'teacher-timeline-build': timelinesPage, 'teacher-causality-build': causalityPage, 'teacher-assignment': assignmentsPage, 'teacher-exams': examsPage, 'teacher-classes': classesPage, 'teacher-questions': questionsPage, 'teacher-courses': coursesPage, 'teacher-library': libraryPage, 'teacher-feed': feedPage };
 (screens[route] || dashboard)();
}
function dashboard() {
 const classes = own('classes'), classIds = classes.map(c => c.id);
 const students = list('users').filter(u => u.role === 'student' && classIds.some(id => same(id, u.classId)));
 const assignments = own('assignments'), assignmentIds = assignments.map(a => a.id);
 const submissions = list('submissions').filter(s => assignmentIds.some(id => same(id, s.assignmentId)));
 const pending = submissions.filter(s => s.status === 'submitted');
 const latest = [...submissions].sort((a, b) => String(b.submittedAt || b.createdAt).localeCompare(String(a.submittedAt || a.createdAt))).slice(0, 4);
 const upcoming = assignments.filter(a => a.status === 'published').sort((a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'))).slice(0, 4);
 const quick = [['file', 'Bài tập', 'Giao bài và theo dõi bài nộp', 'teacher-assignment.html', 't-blue'], ['folder', 'Đề thi', 'Tạo đề, xem điểm và kết quả', 'teacher-exams.html', 't-violet'], ['users', 'Quản lý lớp', `${classes.length} lớp · ${students.length} học sinh`, 'teacher-classes.html', 't-green'], ['book', 'Khóa học', 'Sắp xếp học liệu theo chương', 'teacher-courses.html', 't-amber']];
 host.innerHTML = `<div class="t-dashboard">${pageHeader('Màn hình chính', `Chào ${teacher()?.name || 'thầy cô'}, một ngày dạy học thật nhiều cảm hứng!`, link('Giao bài mới', 'teacher-assignment.html?new=1', 'plus', 'btn btn-primary'))}<div class="t-quick-grid">${quick.map(([ico, title, desc, href, color]) => `<a class="card t-quick-card" href="${href}"><span class="t-quick-icon ${color}">${icon(ico, 25)}</span><strong>${title}</strong><span>${str(desc)}</span>${icon('arrow', 17)}</a>`).join('')}</div>
 <div class="t-section-heading"><h2>Nội dung & công cụ</h2><span class="pill">${icon('book', 14)} Chỉ dành cho Lịch sử</span></div><div class="t-tool-grid">${[['timeline', 'Trục thời gian', 'Kết nối những dấu mốc lịch sử', 'teacher-timeline-build.html', 't-blue'], ['network', 'Sơ đồ nhân quả', 'Kể câu chuyện bằng mối liên hệ', 'teacher-causality-build.html', 't-violet'], ['bank', 'Ngân hàng câu hỏi', `${own('quizQuestions').length} câu hỏi đang có`, 'teacher-questions.html', 't-green'], ['layers', 'Kho nội dung', 'Sự kiện, tư liệu và hình ảnh', 'teacher-library.html', 't-amber']].map(([ico, title, desc, href, color]) => `<a class="card t-tool-card" href="${href}"><span class="t-small-icon ${color}">${icon(ico, 22)}</span><div><strong>${title}</strong><p>${str(desc)}</p></div>${icon('chevron', 17)}</a>`).join('')}</div>
 <div class="t-section-heading"><h2>Lớp học của bạn</h2>${link('Tất cả lớp', 'teacher-classes.html', 'arrow', 't-text-link')}</div><div class="t-dashboard-lower"><section class="card t-class-overview">${classes.slice(0, 3).map((c, index) => { const count = students.filter(u => same(u.classId, c.id)).length; const work = assignments.filter(a => a.classIds?.some(id => same(id, c.id))).length; return `<a href="teacher-classes.html?id=${encodeURIComponent(c.id)}" class="t-class-row"><span class="t-class-avatar t-class-color-${index % 3}">${str(c.name)}</span><div><strong>${str(c.name)}</strong><p>${count} học sinh <span>·</span> ${work} bài tập <span>·</span> ${str(c.schoolYear || '2026–2027')}</p></div>${icon('chevron', 19)}</a>`; }).join('') || noRows('Chưa có lớp học', 'Tạo lớp đầu tiên để bắt đầu.', 'new-class', 'Tạo lớp')}</section><section class="card t-review-card"><div class="t-review-top"><span class="t-small-icon t-amber">${icon('clock', 24)}</span><span class="t-review-number">${pending.length}</span></div><h3>Bài nộp chờ chấm</h3><p>Gửi phản hồi để học sinh hiểu bài và tiến bộ hơn mỗi ngày.</p>${link('Chấm bài ngay', 'teacher-assignment.html', 'arrow', 'btn btn-primary')}</section></div>
 <div class="t-dashboard-bottom"><section class="card"><div class="card-head"><h2>Bài tập gần đây</h2>${link('Xem tất cả', 'teacher-assignment.html', '', 't-text-link')}</div><div class="t-compact-list">${upcoming.map(a => `<button type="button" data-action="assignment-results" data-id="${attr(a.id)}" class="t-compact-row"><span class="t-small-icon t-blue">${icon('file', 19)}</span><span><strong>${str(a.title)}</strong><small>${a.dueDate ? `Hạn nộp ${str(formatDate(a.dueDate))}` : 'Không giới hạn thời gian'}</small></span>${badge(a.status)}</button>`).join('') || '<p class="t-pad muted">Chưa có bài tập đã xuất bản.</p>'}</div></section><section class="card"><div class="card-head"><h2>Hoạt động mới</h2>${icon('chart', 20)}</div><div class="t-activity-list">${latest.map(s => `<div class="t-activity"><span class="avatar t-initial">${str(initials(userName(s.userId)))}</span><div><strong>${str(userName(s.userId))}</strong><p>${s.status === 'graded' ? 'Đã nhận phản hồi cho' : 'Vừa nộp'} ${str(shortText(find('assignments', s.assignmentId)?.title, 50))}</p><small>${str(formatDate(s.submittedAt || s.createdAt))}</small></div></div>`).join('') || '<p class="t-pad muted">Hoạt động của lớp sẽ xuất hiện tại đây.</p>'}</div></section></div></div>`;
}
function eventsPage() {
 const rows = list('events').filter(row => matched(row, ['name', 'desc', 'location']));
 host.innerHTML = `${pageHeader('Quản lý sự kiện', `${list('events').length} sự kiện · Những dấu mốc làm nên lịch sử`, action('Thêm sự kiện', 'new-event', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm sự kiện, địa điểm…', period: true, status: true, extra: action('Quản lý thời kỳ', 'periods', '', 'btn', 'layers') })}<section class="card">${rows.length ? table(['Sự kiện', 'Giai đoạn', 'Mốc thời gian', 'Trạng thái', '<span class="sr-only">Thao tác</span>'], rows.map(e => `<tr><td><button type="button" class="t-table-name" data-action="event-detail" data-id="${attr(e.id)}">${historyArt(e,'t-event-thumb')}<span><strong>${str(e.name)}</strong><small>${str(e.location || '')}</small></span></button></td><td><span class="t-period-label">${str(periodName(e.periodId))}</span></td><td><strong class="t-year">${str(yearLabel(e.year))}</strong></td><td>${badge(e.status || 'published')}</td><td><div class="t-actions">${mini('Sửa sự kiện', 'edit-event', e.id, 'edit')}${mini('Lưu trữ sự kiện', 'archive-event', e.id, 'trash')}</div></td></tr>`), 'Danh sách sự kiện lịch sử') : noRows('Không tìm thấy sự kiện', 'Thử từ khóa khác hoặc thêm một sự kiện mới.', 'new-event', 'Thêm sự kiện')}</section>`;
}
function imageSelect(row, label = 'Ảnh minh họa') {
 const choices = [['', 'Không dùng ảnh']];
 if (row.image) choices.push([row.image, row.imageAlt || 'Giữ ảnh hiện tại']);
 const images = new Map(list('events').filter(e => e.image && e.imageAlt).map(e => [e.image, e.imageAlt]));
 for (let i = 1; i <= 6; i++) {
  const src = appPath('assets/photos/history-' + i + '.jpg');
  if (!images.has(src)) images.set(src, 'Ảnh chụp địa danh ' + i);
 }
 for (const [src, alt] of images) if (src !== row.image) choices.push([src, alt]);
 return select(label, 'image', choices, row.image || '');
}
function selectedImage(row, data) {
 const image = data.get('image');
 if (image === row.image) return { image };
 const imageAlt = image ? list('events').find(e => e.image === image && e.imageAlt)?.imageAlt : '';
 return { image, imageAlt: imageAlt || '' };
}
function eventForm(id) {
 const row = id ? find('events', id) : {};
 formModal(id ? 'Chỉnh sửa sự kiện' : 'Thêm sự kiện lịch sử', `<div class="form-grid">${input('Tên sự kiện', 'name', row.name, { required: true, maxLength: 180 })}${periodSelect('periodId', row.periodId)}${input('Năm diễn ra', 'year', row.year || 1945, { type: 'number', min: -5000, max: 2100, required: true })}${input('Ngày cụ thể (không bắt buộc)', 'date', row.date, { type: 'date' })}${input('Địa điểm', 'location', row.location)}${statuses(row.status)}</div>${textarea('Diễn biến / mô tả', 'desc', row.desc, true)}${textarea('Ý nghĩa lịch sử', 'significance', row.significance, true, 3)}<div class="form-grid">${input('Nguồn tham khảo', 'source', row.source, { placeholder: 'https://…' })}${imageSelect(row)}</div>`, data => {
  const period = find('periods', data.get('periodId')), year = Number(data.get('year'));
  if (period && (year < Number(period.startYear) || year > Number(period.endYear))) throw new Error(`Năm sự kiện cần nằm trong giai đoạn ${period.startYear}–${period.endYear}.`);
  const date = data.get('date'), location = data.get('location').trim();
  if (!year || (date && Number(date.slice(0, 4)) !== year)) throw new Error('Năm diễn ra phải khác 0 và khớp với ngày cụ thể nếu có.');
  persist('events', id, {
   name: data.get('name').trim(), periodId: data.get('periodId'), year, date, location,
   ...(Number(row.year) === year && (row.date || '') === date ? {} : { dateLabel: '', datePrecision: date ? 'day' : 'year' }),
   ...(row.locator && row.location !== location ? { locator: null } : {}),
   ...(period && !same(row.periodId, period.id) ? { grades: period.grades, scope: scopeOf(period) } : {}),
   status: data.get('status'), desc: data.get('desc').trim(), significance: data.get('significance').trim(),
   source: data.get('source').trim(), ...selectedImage(row, data), teacherId: teacherId()
  });
  finish(id ? 'Đã cập nhật sự kiện.' : 'Đã thêm sự kiện mới.');
 }, true, id ? 'Lưu thay đổi' : 'Thêm sự kiện');
}
function eventDetail(id) {
 const row = find('events', id); if (!row) return;
 openModal({ title: row.name, wide: true, body: `${historyArt(row,'t-detail-cover')}<div class="t-detail-meta"><span class="pill">${str(eventDate(row))}</span><span>${icon('map', 16)}${str(row.location || (scopeOf(row) === 'world' ? 'Thế giới' : 'Việt Nam'))}</span>${badge(row.status || 'published')}</div><h3>Diễn biến</h3><p class="t-prose">${str(row.desc)}</p><h3>Ý nghĩa lịch sử</h3><p class="t-prose">${str(row.significance)}</p><p class="small muted">Nguồn: ${str(row.source || 'Nội dung học liệu của giáo viên')}</p>`, footer: `<button type="button" class="btn" data-close>Đóng</button><button type="button" class="btn btn-primary" data-edit>${icon('edit', 17)} Chỉnh sửa</button>`, onMount: node => { node.querySelector('[data-close]')?.addEventListener('click', closeModal); node.querySelector('[data-edit]')?.addEventListener('click', () => { closeModal(); eventForm(id); }); } });
}
function periodsModal() {
 openModal({ title: 'Thời kỳ lịch sử', wide: true, body: `<div class="t-period-list">${list('periods').map(p => `<div class="t-period-row"><span class="t-period-dot" style="background:${/^#[a-f0-9]{3,8}$/i.test(p.color || '') ? p.color : '#3d4ac4'}"></span><div><strong>${str(p.name)}</strong><p>${str(yearLabel(p.startYear))} – ${str(yearLabel(p.endYear))}</p></div><button type="button" class="btn btn-sm" data-edit-period="${attr(p.id)}">Chỉnh sửa</button></div>`).join('')}</div>`, footer: `<button type="button" class="btn" data-close>Đóng</button><button type="button" class="btn btn-primary" data-new>${icon('plus', 17)} Thêm thời kỳ</button>`, onMount: node => { node.querySelector('[data-close]')?.addEventListener('click', closeModal); node.querySelector('[data-new]')?.addEventListener('click', () => { closeModal(); periodForm(); }); node.querySelectorAll('[data-edit-period]').forEach(button => button.addEventListener('click', () => { closeModal(); periodForm(button.dataset.editPeriod); })); } });
}
function periodForm(id) {
 const row = id ? find('periods', id) : {};
 formModal(id ? 'Chỉnh sửa thời kỳ' : 'Thêm thời kỳ lịch sử', `${input('Tên thời kỳ', 'name', row.name, { required: true })}<div class="form-grid">${input('Năm bắt đầu', 'startYear', row.startYear || 1858, { type: 'number', min: -5000, max: 2100, required: true })}${input('Năm kết thúc', 'endYear', row.endYear || 1945, { type: 'number', min: -5000, max: 2100, required: true })}</div>${textarea('Giới thiệu', 'description', row.description)}${input('Màu nhận diện', 'color', row.color || '#4153c7', { type: 'color' })}`, data => {
  const startYear = Number(data.get('startYear')), endYear = Number(data.get('endYear'));
  if (startYear > endYear) throw new Error('Năm bắt đầu phải nhỏ hơn hoặc bằng năm kết thúc.');
  if (id && list('events').some(e => same(e.periodId, id) && (Number(e.year) < startYear || Number(e.year) > endYear))) throw new Error('Khoảng thời gian mới đang bỏ ngoài một số sự kiện của thời kỳ.');
  persist('periods', id, { name: data.get('name').trim(), startYear, endYear, description: data.get('description').trim(), color: data.get('color'), image: row.image || (scopeOf(row) === 'world' ? '' : appPath('assets/photos/history-1.jpg')) }); finish('Đã lưu thời kỳ lịch sử.');
 });
}
function timelinePreview(ids) {
 const events = ids.map(id => find('events',id)).filter(e => e && !e.archived);
 if(!events.length) return `<div class='t-preview-empty'>Chọn sự kiện để xem trước trục thời gian.</div>`;
 return `<div class='t-timeline-rail' tabindex='0' aria-label='Xem trước trục thời gian, cuộn ngang'><div class='t-timeline-preview' style='min-width:${Math.max(580,events.length*170)}px'><div class='t-time-axis'></div>${events.map((e,i)=>`<div class='t-time-point ${i%2 ? 't-below' : ''}' style='left:${(i+1)*100/(events.length+1)}%'><span class='t-time-dot'></span><strong>${str(yearLabel(e.year))}</strong><span>${str(shortText(e.name,55))}</span></div>`).join('')}</div></div>`;
}
function timelinesPage() {
 const rows = own('timelines').filter(row => matched(row));
 host.innerHTML = `${pageHeader('Dựng trục thời gian', 'Biến những dấu mốc rời rạc thành một câu chuyện xuyên suốt', action('Tạo trục thời gian', 'new-timeline', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm trục thời gian…', period: true, status: true })}<div class="t-timeline-cards">${rows.map(t => `<article class="card t-timeline-card"><div class="card-head"><div><span class="eyebrow">${str(periodName(t.periodId))}</span><h2>${str(t.title)}</h2></div>${badge(t.status || 'published')}</div><div class="t-pad">${timelinePreview(t.eventIds || [])}<p class="muted">${str(t.description)}</p></div><div class="t-card-footer"><span class="small muted">${(t.eventIds || []).length} sự kiện · ${str(formatDate(t.updatedAt || t.createdAt))}</span><div class="t-actions">${mini('Lưu trữ trục thời gian', 'archive-timeline', t.id, 'trash')}${link('Xem trước', `visitor-preview.html?id=${encodeURIComponent(t.id)}`, 'eye', 'btn btn-sm')}${action('Chỉnh sửa', 'edit-timeline', t.id, 'btn btn-primary btn-sm', 'edit')}</div></div></article>`).join('') || `<section class="card">${noRows('Chưa có trục thời gian phù hợp', 'Tạo trục thời gian bằng cách kết nối các sự kiện.', 'new-timeline', 'Tạo trục thời gian')}</section>`}</div>`;
}
function timelineForm(id) {
 const row = id ? find('timelines', id) : {};
 let selected = [...(row.eventIds || [])];
 const events = [...list('events')].sort((a, b) => Number(a.year) - Number(b.year));
 formModal(id ? 'Chỉnh sửa trục thời gian' : 'Dựng trục thời gian mới', `<div class="form-grid">${input('Tên trục thời gian', 'title', row.title, { required: true })}${periodSelect('periodId', row.periodId)}</div>${textarea('Giới thiệu', 'description', row.description, false, 2)}<div class="t-editor-split"><section><h3>Thêm sự kiện</h3><p class="small muted">Chọn các mốc cần kể trong trục thời gian.</p><div class="t-event-picker">${events.map(e => `<label class="check-row"><input type="checkbox" data-timeline-event="${attr(e.id)}" ${selected.some(x => same(x, e.id)) ? 'checked' : ''}><span><strong>${str(yearLabel(e.year))} · ${str(e.name)}</strong><small>${str(periodName(e.periodId))}</small></span></label>`).join('')}</div></section><section><h3>Thứ tự trình bày</h3><div data-selected-events></div></section></div><div data-timeline-preview>${timelinePreview(selected)}</div>${statuses(row.status)}`, data => {
  if (!selected.length) throw new Error('Chọn ít nhất một sự kiện cho trục thời gian.');
  persist('timelines', id, { title: data.get('title').trim(), description: data.get('description').trim(), periodId: data.get('periodId'), eventIds: selected, status: data.get('status'), teacherId: teacherId() }); finish('Đã lưu trục thời gian.');
 }, true, 'Lưu trục thời gian', node => {
  const refresh = () => { node.querySelector('[data-selected-events]').innerHTML = selected.map((eventId, i) => { const e = find('events', eventId); return `<div class="t-ordered-event"><span>${i + 1}</span><strong>${str(e?.name || '')}</strong><button type="button" class="btn btn-icon btn-sm" data-move="-1" data-index="${i}" aria-label="Đưa lên" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="btn btn-icon btn-sm" data-move="1" data-index="${i}" aria-label="Đưa xuống" ${i === selected.length - 1 ? 'disabled' : ''}>↓</button></div>`; }).join('') || '<p class="small muted">Chưa chọn sự kiện nào.</p>'; node.querySelector('[data-timeline-preview]').innerHTML = timelinePreview(selected); };
  node.querySelectorAll('[data-timeline-event]').forEach(box => box.addEventListener('change', () => { if (box.checked) selected.push(box.dataset.timelineEvent); else selected = selected.filter(x => !same(x, box.dataset.timelineEvent)); refresh(); }));
  node.querySelector('[data-selected-events]').addEventListener('click', event => { const button = event.target.closest('[data-move]'); if (!button) return; const i = Number(button.dataset.index), j = i + Number(button.dataset.move); if (j >= 0 && j < selected.length) { [selected[i], selected[j]] = [selected[j], selected[i]]; refresh(); } }); refresh();
 });
}
function graphPreview(edges) {
 const ids = [...new Set(edges.flatMap(e => [String(e.fromEventId), String(e.toEventId)]))];
 if (!ids.length) return '<div class="t-preview-empty">Thêm quan hệ để dựng sơ đồ nhân quả.</div>';
 const width = Math.max(760, ids.length * 230), positions = new Map(ids.map((id, i) => [id, { x: 30 + i * 224, y: i % 2 ? 200 : 35 }]));
 return `<div class="t-graph-preview"><svg viewBox="0 0 ${width} 350" width="${width}" height="350" role="img" aria-label="Sơ đồ các mối liên hệ giữa sự kiện"><defs><marker id="t-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10Z" fill="#7180cc"/></marker></defs>${edges.map(e => { const a = positions.get(String(e.fromEventId)), b = positions.get(String(e.toEventId)); return `<path d="M${a.x + 180} ${a.y + 45} C${a.x + 225} ${a.y + 45}, ${b.x - 40} ${b.y + 45}, ${b.x} ${b.y + 45}" fill="none" stroke="#8793d6" stroke-width="2" marker-end="url(#t-arrow)"/><text x="${(a.x + b.x + 180) / 2}" y="${(a.y + b.y) / 2 + 30}" fill="#65709e" font-size="11" text-anchor="middle">${str(shortText(e.label, 22))}</text>`; }).join('')}${ids.map(id => { const event = find('events', id), p = positions.get(id); return `<g><rect x="${p.x}" y="${p.y}" width="180" height="90" rx="14" fill="#fff" stroke="#dce1f7"/><text x="${p.x + 14}" y="${p.y + 25}" fill="#3c4cc1" font-size="14" font-weight="700">${str(event ? yearLabel(event.year) : '')}</text><text x="${p.x + 14}" y="${p.y + 48}" fill="#26324a" font-size="11">${str(shortText(event?.name, 25))}</text><text x="${p.x + 14}" y="${p.y + 67}" fill="#65728b" font-size="10">${str(shortText(event?.location, 24))}</text></g>`; }).join('')}</svg></div>`;
}
function causalityPage() {
 const edges = own('causalityLinks').filter(e => matched({ ...e, title: `${find('events', e.fromEventId)?.name} ${find('events', e.toEventId)?.name} ${e.label}` }));
 host.innerHTML = `${pageHeader('Dựng sơ đồ nhân quả', 'Làm rõ điều gì dẫn đến sự kiện và điều gì thay đổi sau đó', action('Thêm quan hệ', 'new-link', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm sự kiện hoặc quan hệ…', period: true })}<section class="card"><div class="card-head"><h2>Xem trước sơ đồ</h2><span class="small muted">${edges.length} mối liên hệ</span></div>${graphPreview(edges)}</section><section class="card t-space-top">${edges.length ? table(['Sự kiện nguyên nhân', 'Mối quan hệ', 'Sự kiện kết quả', '<span class="sr-only">Thao tác</span>'], edges.map(e => `<tr><td><strong>${str(find('events', e.fromEventId)?.name)}</strong><small class="t-block muted">${str(find('events', e.fromEventId)?.year)}</small></td><td><span class="t-relation-label">${icon('arrow', 16)}${str(e.label)}</span></td><td><strong>${str(find('events', e.toEventId)?.name)}</strong><small class="t-block muted">${str(find('events', e.toEventId)?.year)}</small></td><td><div class="t-actions">${mini('Sửa quan hệ', 'edit-link', e.id, 'edit')}${mini('Lưu trữ quan hệ', 'archive-link', e.id, 'trash')}</div></td></tr>`)) : noRows('Chưa có quan hệ phù hợp', 'Nối hai sự kiện để bắt đầu câu chuyện nhân quả.', 'new-link', 'Thêm quan hệ')}</section>`;
}
function causalityForm(id) {
 const row = id ? find('causalityLinks', id) : {}, choices = list('events').map(e => [e.id, `${e.year} · ${e.name}`]);
 formModal(id ? 'Chỉnh sửa quan hệ nhân quả' : 'Thêm quan hệ nhân quả', `${periodSelect('periodId', row.periodId)}${select('Sự kiện nguyên nhân', 'fromEventId', choices, row.fromEventId, true)}${select('Sự kiện kết quả', 'toEventId', choices, row.toEventId || choices[1]?.[0], true)}${input('Nhãn quan hệ', 'label', row.label, { required: true, placeholder: 'Ví dụ: tạo tiền đề cho', maxLength: 90 })}${textarea('Giải thích mối liên hệ', 'description', row.description, true, 3)}<p class="small muted">Mô tả cụ thể mối liên hệ, tránh quy một diễn biến lịch sử phức tạp về một nguyên nhân duy nhất.</p>`, data => {
  if (same(data.get('fromEventId'), data.get('toEventId'))) throw new Error('Sự kiện nguyên nhân và kết quả phải khác nhau.');
  if (own('causalityLinks').some(e => !same(e.id, id) && same(e.fromEventId, data.get('fromEventId')) && same(e.toEventId, data.get('toEventId')))) throw new Error('Hai sự kiện này đã có quan hệ. Hãy sửa quan hệ hiện có.');
  persist('causalityLinks', id, { periodId: data.get('periodId'), fromEventId: data.get('fromEventId'), toEventId: data.get('toEventId'), label: data.get('label').trim(), description: data.get('description').trim(), teacherId: teacherId() }); finish('Đã lưu quan hệ nhân quả.');
 });
}
function assignmentsPage() {
 const rows = own('assignments').filter(row => matched(row));
 host.innerHTML = `${pageHeader('Bài tập', 'Giao bài, theo dõi tiến độ và gửi phản hồi cho học sinh', action('Tạo bài tập', 'new-assignment', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm tên bài tập…', period: true, status: true })}<section class="card">${rows.length ? table(['Tên bài tập', 'Đã giao cho', 'Hạn nộp', 'Bài đã nộp', 'Trạng thái', '<span class="sr-only">Thao tác</span>'], rows.map(a => { const subs = list('submissions').filter(s => same(s.assignmentId, a.id)), pending = subs.filter(s => s.status === 'submitted').length; return `<tr><td><button class="t-table-name" type="button" data-action="assignment-results" data-id="${attr(a.id)}"><span class="t-small-icon t-blue">${icon('file', 20)}</span><span><strong>${str(a.title)}</strong><small>${str(shortText(a.description, 65))}</small></span></button></td><td>${tags(a.classIds)}</td><td>${a.dueDate ? str(formatDate(a.dueDate)) : '<span class="muted">Không giới hạn</span>'}</td><td><button type="button" class="t-text-link" data-action="assignment-results" data-id="${attr(a.id)}">${subs.length} bài nộp</button>${pending ? `<small class="t-block t-pending">${pending} chờ chấm</small>` : ''}</td><td>${badge(a.status)}</td><td><div class="t-actions">${mini('Chỉnh sửa bài tập', 'edit-assignment', a.id, 'edit')}${mini('Sao chép bài tập', 'copy-assignment', a.id, 'copy')}${mini('Lưu trữ bài tập', 'archive-assignment', a.id, 'trash')}</div></td></tr>`; })) : noRows('Chưa có bài tập phù hợp', 'Tạo một bài tập và giao cho lớp để học sinh bắt đầu.', 'new-assignment', 'Tạo bài tập')}</section>`;
}
async function fileData(files) {
 const selected = [...files];
 if (selected.length > 3) throw new Error('Mỗi bài tập đính kèm tối đa 3 tệp.');
 if (selected.some(f => f.size > 350 * 1024)) throw new Error('Mỗi tệp tối đa 350 KB để lưu trên trình duyệt.');
 return Promise.all(selected.map(file => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({ name: file.name, type: file.type, dataUrl: reader.result, size: file.size }); reader.onerror = () => reject(new Error('Không đọc được tệp đính kèm.')); reader.readAsDataURL(file); })));
}
function attachmentHtml(attachments = []) {
 return attachments.map((a, i) => a.dataUrl && /^(data:(application|image|text|audio|video)\/)/i.test(a.dataUrl) ? `<a class="t-attachment" download="${attr(a.name || `tep-${i + 1}`)}" href="${attr(a.dataUrl)}">${icon('download', 16)}${str(a.name)}</a>` : `<span class="t-attachment">${icon('file', 16)}${str(a.name || 'Tệp đính kèm')}</span>`).join('');
}
function assignmentForm(id) {
 const row = id ? find('assignments', id) : {};
 formModal(id ? 'Chỉnh sửa bài tập' : 'Tạo bài tập mới', `<div class="t-assignment-editor"><div class="stack"><section class="t-form-panel"><h3>Thông tin bài tập</h3>${input('Tên bài tập', 'title', row.title, { required: true, maxLength: 180, placeholder: 'Ví dụ: Phân tích ý nghĩa Cách mạng tháng Tám' })}${periodSelect('periodId', row.periodId)}<span class="t-subject-lock">${icon('book', 16)} Môn học: Lịch sử</span></section><section class="t-form-panel"><h3>Nội dung</h3>${textarea('Yêu cầu bài tập', 'description', row.description, true, 6)}<label class="t-upload-zone">${icon('upload', 25)}<strong>Thêm tệp bài tập</strong><span>Ảnh, PDF, tài liệu · tối đa 3 tệp, 350 KB/tệp</span><input type="file" name="files" multiple accept="image/*,.pdf,.doc,.docx,.txt"></label><div class="t-file-names" data-file-names></div>${attachmentHtml(row.attachments)}</section><section class="t-form-panel"><h3>Giao cho lớp</h3>${classChecks(row.classIds)}</section></div><aside class="stack"><section class="t-form-panel"><h3>Thời gian nộp bài</h3>${input('Từ', 'startDate', dateInput(row.startDate), { type: 'datetime-local' })}${input('Đến', 'dueDate', dateInput(row.dueDate), { type: 'datetime-local' })}<p class="small muted">Bỏ trống nếu không giới hạn thời gian.</p></section><section class="t-form-panel"><h3>Tùy chọn</h3>${statuses(row.status)}${check('Cho phép nộp muộn', 'allowLate', row.allowLate !== false)}${check('Học sinh được xem điểm / phản hồi', 'showResult', row.showResult !== false)}${row.attachments?.length ? check('Xóa các tệp đính kèm cũ', 'removeAttachments') : ''}</section><p class="t-side-note">${icon('shield', 17)} Chỉ học sinh thuộc lớp đã chọn mới nhìn thấy bài tập đã xuất bản.</p></aside></div>`, async (data, form) => {
  const classIds = data.getAll('classIds'); if (!classIds.length) throw new Error('Chọn ít nhất một lớp nhận bài.');
  const startDate = data.get('startDate') ? new Date(data.get('startDate')).toISOString() : '', dueDate = data.get('dueDate') ? new Date(data.get('dueDate')).toISOString() : '';
  if (startDate && dueDate && new Date(startDate) >= new Date(dueDate)) throw new Error('Hạn nộp phải sau thời gian bắt đầu.');
  const uploaded = await fileData(form.elements.files.files);
  const attachments = [...(data.has('removeAttachments') ? [] : row.attachments || []), ...uploaded]; if (attachments.length > 3) throw new Error('Tổng số tệp đính kèm tối đa là 3.');
  const record = persist('assignments', id, { title: data.get('title').trim(), description: data.get('description').trim(), periodId: data.get('periodId'), classIds, teacherId: teacherId(), startDate, dueDate, status: data.get('status'), allowLate: data.has('allowLate'), showResult: data.has('showResult'), attachments });
  if (record.status === 'published') notifyClasses(classIds, id ? 'Bài tập vừa được cập nhật' : 'Bạn có bài tập Lịch sử mới', record.title, `student-submission.html?id=${encodeURIComponent(record.id)}`);
  finish(record.status === 'draft' ? 'Đã lưu bản nháp bài tập.' : 'Đã xuất bản bài tập cho lớp.');
 }, true, 'Lưu bài tập', node => { node.querySelector('[name="files"]')?.addEventListener('change', event => { node.querySelector('[data-file-names]').textContent = [...event.target.files].map(f => f.name).join(' · '); }); });
}
function assignmentResults(id) {
 const row = find('assignments', id); if (!row) return;
 const subs = list('submissions').filter(s => same(s.assignmentId, id));
 const population = list('users').filter(u => u.role === 'student' && row.classIds?.some(c => same(c, u.classId)));
 openModal({ title: row.title, wide: true, body: `<div class="t-detail-meta">${badge(row.status)}${tags(row.classIds)}<span class="muted">${row.dueDate ? `Hạn nộp ${str(formatDate(row.dueDate))}` : 'Không giới hạn thời gian'}</span></div><p class="t-prose">${str(row.description)}</p><div>${attachmentHtml(row.attachments)}</div><div class="t-result-summary"><span><strong>${subs.length}</strong> Đã nộp</span><span><strong>${Math.max(0, population.length - new Set(subs.map(s => String(s.userId))).size)}</strong> Chưa nộp</span><span><strong>${subs.filter(s => s.status === 'submitted').length}</strong> Chờ chấm</span></div>${subs.length ? table(['Học sinh', 'Nộp lúc', 'Trạng thái', 'Điểm', ''], subs.map(s => `<tr><td><strong>${str(userName(s.userId))}</strong><small class="t-block muted">${str(className(find('users', s.userId)?.classId))}</small></td><td>${str(formatDate(s.submittedAt || s.createdAt))}</td><td>${badge(s.status)}</td><td><strong>${s.score === null || s.score === undefined ? '—' : str(s.score)}</strong></td><td><button type="button" class="btn btn-sm btn-primary" data-grade="${attr(s.id)}">${s.status === 'graded' ? 'Xem / sửa điểm' : 'Chấm bài'}</button></td></tr>`)) : empty('Chưa có bài nộp', 'Bài làm của học sinh sẽ xuất hiện tại đây.')}`, footer: `<button type="button" class="btn" data-close>Đóng</button><button type="button" class="btn" data-export>${icon('download', 17)} Xuất CSV</button><button type="button" class="btn btn-primary" data-edit>${icon('edit', 17)} Chỉnh sửa bài tập</button>`, onMount: node => {
  node.querySelector('[data-close]')?.addEventListener('click', closeModal);
  node.querySelector('[data-edit]')?.addEventListener('click', () => { closeModal(); assignmentForm(id); });
  node.querySelector('[data-export]')?.addEventListener('click', () => exportSubmissions(row, subs));
  node.querySelectorAll('[data-grade]').forEach(button => button.addEventListener('click', () => { closeModal(); gradeForm(button.dataset.grade); }));
 }});
}
function gradeForm(id) {
 const row = find('submissions', id); if (!row) return;
 const assignment = find('assignments', row.assignmentId);
 formModal(`Chấm bài · ${userName(row.userId)}`, `<div class="t-submission-context"><span class="eyebrow">${str(assignment?.title)}</span><p class="small muted">Nộp lúc ${str(formatDate(row.submittedAt || row.createdAt))}</p><div class="t-answer-content">${str(row.content || 'Học sinh nộp bài bằng tệp đính kèm.')}</div>${attachmentHtml(row.attachments)}</div><div class="form-grid">${input('Điểm (thang 10)', 'score', row.score ?? '', { type: 'number', min: 0, max: 10, step: '0.1' })}${select('Trạng thái xử lý', 'status', [['graded', 'Đã chấm'], ['returned', 'Yêu cầu làm lại'], ['submitted', 'Đang chờ chấm']], row.status === 'submitted' ? 'graded' : row.status)}</div>${textarea('Nhận xét / hướng dẫn cải thiện', 'feedback', row.feedback, true, 5)}`, data => {
  const status = data.get('status'), score = data.get('score') === '' ? null : Number(data.get('score'));
  if (status === 'graded' && (score === null || !Number.isFinite(score) || score < 0 || score > 10)) throw new Error('Nhập điểm từ 0 đến 10 trước khi đánh dấu đã chấm.');
  store.update('submissions', id, { status, score: status === 'graded' ? score : null, feedback: data.get('feedback').trim(), gradedAt: status === 'graded' ? new Date().toISOString() : null });
  notifyStudent(row.userId, status === 'returned' ? 'Bài làm cần bổ sung' : 'Giáo viên đã phản hồi bài tập', assignment?.title || 'Bài tập Lịch sử', `student-submission.html?id=${encodeURIComponent(row.assignmentId)}`);
  finish('Đã lưu điểm và phản hồi cho học sinh.');
 }, true, 'Lưu phản hồi');
}
function csvCell(value) { const text = String(value ?? ''); return `"${(/^[=+@\-\t\r]/.test(text) ? "'" : '') + text.replaceAll('"', '""')}"`; }
function exportCsv(name, rows) { download(name, '\ufeff' + rows.map(row => row.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8'); toast('Đã xuất tệp CSV.'); }
function exportSubmissions(assignment, rows) { exportCsv('ket-qua-bai-tap.csv', [['Bài tập', 'Học sinh', 'Lớp', 'Điểm', 'Trạng thái', 'Nhận xét', 'Nộp lúc'], ...rows.map(s => [assignment.title, userName(s.userId), className(find('users', s.userId)?.classId), s.score, s.status, s.feedback, s.submittedAt])]); }
function questionsPage() {
 const rows = own('quizQuestions').filter(q => matched(q));
 host.innerHTML = `${pageHeader('Ngân hàng câu hỏi', `${own('quizQuestions').length} câu hỏi Lịch sử · Mỗi câu hỏi là một cơ hội hiểu sâu hơn`, action('Thêm câu hỏi', 'new-question', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm nội dung câu hỏi…', period: true })}<div class="t-question-list">${rows.map((q, index) => `<article class="card t-question-card"><div class="t-question-top"><span class="t-question-index">${index + 1}</span><div><span class="eyebrow">${str(periodName(q.periodId))}</span><h2>${str(q.question)}</h2></div><span class="pill">${str(({ easy: 'Nhận biết', medium: 'Thông hiểu', hard: 'Vận dụng' })[q.difficulty] || q.difficulty || 'Thông hiểu')}</span><div class="t-actions">${mini('Chỉnh sửa câu hỏi', 'edit-question', q.id, 'edit')}${mini('Lưu trữ câu hỏi', 'archive-question', q.id, 'trash')}</div></div><div class="t-answer-grid">${(q.options || []).map((option, i) => `<div class="t-answer-option ${Number(q.answer) === i ? 't-correct' : ''}"><span>${String.fromCharCode(65 + i)}</span>${str(option)}${Number(q.answer) === i ? icon('check', 17) : ''}</div>`).join('')}</div><p class="t-question-explanation"><strong>Giải thích:</strong> ${str(q.explanation)}</p></article>`).join('') || `<section class="card">${noRows('Chưa có câu hỏi phù hợp', 'Thêm câu hỏi kèm giải thích để học sinh tự ôn tập.', 'new-question', 'Thêm câu hỏi')}</section>`}</div>`;
}
function questionForm(id) {
 const row = id ? find('quizQuestions', id) : {}, eventChoices = [['', 'Không gắn sự kiện cụ thể'], ...list('events').map(e => [e.id, `${e.year} · ${e.name}`])];
 formModal(id ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi Lịch sử', `${textarea('Nội dung câu hỏi', 'question', row.question, true, 3)}<div class="form-grid">${periodSelect('periodId', row.periodId)}${select('Mức độ', 'difficulty', [['easy', 'Nhận biết'], ['medium', 'Thông hiểu'], ['hard', 'Vận dụng']], row.difficulty || 'medium')}${select('Sự kiện liên quan', 'eventId', eventChoices, row.eventId || '')}${select('Đáp án đúng', 'answer', [0, 1, 2, 3].map(i => [i, `Đáp án ${String.fromCharCode(65 + i)}`]), row.answer ?? 0)}</div><div class="form-grid">${[0, 1, 2, 3].map(i => input(`Đáp án ${String.fromCharCode(65 + i)}`, `option${i}`, row.options?.[i], { required: true, maxLength: 500 })).join('')}</div>${textarea('Giải thích đáp án và bối cảnh', 'explanation', row.explanation, true, 4)}`, data => {
  const options = [0, 1, 2, 3].map(i => data.get(`option${i}`).trim());
  if (new Set(options.map(x => x.toLocaleLowerCase('vi'))).size !== 4) throw new Error('Bốn phương án cần khác nhau.');
  persist('quizQuestions', id, { question: data.get('question').trim(), periodId: data.get('periodId'), eventId: data.get('eventId') || null, options, answer: Number(data.get('answer')), explanation: data.get('explanation').trim(), difficulty: data.get('difficulty'), teacherId: teacherId() }); finish('Đã lưu câu hỏi vào ngân hàng.');
 }, true, 'Lưu câu hỏi');
}
function examsPage() {
 const rows = own('exams').filter(row => matched(row));
 host.innerHTML = `${pageHeader('Đề thi', 'Tổ chức kiểm tra và theo dõi kết quả học tập môn Lịch sử', action('Tạo đề thi', 'new-exam', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm tên đề thi…', period: true, status: true })}<section class="card">${rows.length ? table(['Tên đề thi', 'Đã giao cho', 'Thời lượng', 'Lượt làm', 'Trạng thái', ''], rows.map(e => { const results = list('quizResults').filter(r => same(r.quizId, e.id)); return `<tr><td><button type="button" class="t-table-name" data-action="exam-results" data-id="${attr(e.id)}"><span class="t-small-icon t-violet">${icon('folder', 20)}</span><span><strong>${str(e.title)}</strong><small>${(e.questionIds || []).length} câu hỏi · ${str(periodName(e.periodId))}</small></span></button></td><td>${tags(e.classIds)}</td><td>${str(e.duration)} phút</td><td><button type="button" class="t-text-link" data-action="exam-results" data-id="${attr(e.id)}">${results.length} lượt làm</button></td><td>${badge(e.status)}</td><td><div class="t-actions">${mini('Sửa đề thi', 'edit-exam', e.id, 'edit')}${mini('Sao chép đề thi', 'copy-exam', e.id, 'copy')}${mini('Lưu trữ đề thi', 'archive-exam', e.id, 'trash')}</div></td></tr>`; })) : noRows('Chưa có đề thi phù hợp', 'Chọn câu hỏi từ ngân hàng để tạo đề đầu tiên.', 'new-exam', 'Tạo đề thi')}</section>`;
}
function examForm(id) {
 const row = id ? find('exams', id) : {};
 const questions = own('quizQuestions');
 formModal(id ? 'Chỉnh sửa đề thi' : 'Tạo đề thi từ ngân hàng câu hỏi', `<div class="t-assignment-editor"><div class="stack"><section class="t-form-panel"><h3>Thông tin đề thi</h3>${input('Tên đề thi', 'title', row.title, { required: true, maxLength: 180 })}${textarea('Hướng dẫn làm bài', 'description', row.description, false, 3)}${periodSelect('periodId', row.periodId)}</section><section class="t-form-panel"><h3>Chọn câu hỏi <span class="t-count-bubble" data-question-count>${row.questionIds?.length || 0}</span></h3><div class="t-event-picker">${questions.map((q, i) => `<label class="check-row"><input type="checkbox" name="questionIds" value="${attr(q.id)}" ${row.questionIds?.some(qId => same(qId, q.id)) ? 'checked' : ''}><span><strong>${i + 1}. ${str(q.question)}</strong><small>${str(periodName(q.periodId))} · ${str(({ easy: 'Nhận biết', medium: 'Thông hiểu', hard: 'Vận dụng' })[q.difficulty] || 'Thông hiểu')}</small></span></label>`).join('') || '<p class="muted">Thêm câu hỏi trong Ngân hàng câu hỏi trước.</p>'}</div></section><section class="t-form-panel"><h3>Giao cho lớp</h3>${classChecks(row.classIds)}</section></div><aside class="stack"><section class="t-form-panel"><h3>Cấu hình</h3>${input('Thời gian làm bài (phút)', 'duration', row.duration || 15, { type: 'number', min: 1, max: 180, required: true })}${input('Hạn hoàn thành', 'dueDate', dateInput(row.dueDate), { type: 'datetime-local' })}${statuses(row.status)}${check('Cho xem kết quả sau khi nộp', 'showResult', row.showResult !== false)}</section><p class="t-side-note">${icon('quiz', 18)} Học sinh làm trắc nghiệm trực tuyến. Kết quả được lưu cùng tài khoản học tập.</p></aside></div>`, data => {
  const questionIds = data.getAll('questionIds'), classIds = data.getAll('classIds');
  if (!questionIds.length) throw new Error('Chọn ít nhất một câu hỏi cho đề thi.');
  if (!classIds.length) throw new Error('Chọn lớp nhận đề thi.');
  const record = persist('exams', id, { title: data.get('title').trim(), description: data.get('description').trim(), periodId: data.get('periodId'), questionIds, classIds, duration: Number(data.get('duration')), dueDate: data.get('dueDate') ? new Date(data.get('dueDate')).toISOString() : '', status: data.get('status'), showResult: data.has('showResult'), teacherId: teacherId() });
  if (record.status === 'published') notifyClasses(classIds, 'Đề kiểm tra Lịch sử mới', record.title, `student-quiz.html?exam=${encodeURIComponent(record.id)}`);
  finish(record.status === 'draft' ? 'Đã lưu nháp đề thi.' : 'Đã xuất bản đề thi.');
 }, true, 'Lưu đề thi', node => node.querySelectorAll('[name="questionIds"]').forEach(box => box.addEventListener('change', () => { node.querySelector('[data-question-count]').textContent = node.querySelectorAll('[name="questionIds"]:checked').length; })));
}
function examResults(id) {
 const row = find('exams', id); if (!row) return;
 const results = list('quizResults').filter(r => same(r.quizId, id));
 const avg = results.length ? (results.reduce((sum, r) => sum + Number(r.score || 0), 0) / results.length).toFixed(1) : '—';
 openModal({ title: `Kết quả · ${row.title}`, wide: true, body: `<div class="t-detail-meta">${badge(row.status)}${tags(row.classIds)}<span class="muted">${row.duration} phút · ${(row.questionIds || []).length} câu hỏi</span></div><div class="t-result-summary"><span><strong>${results.length}</strong> Lượt làm</span><span><strong>${avg}</strong> Điểm trung bình</span><span><strong>${results.filter(r => Number(r.score) >= 5).length}</strong> Đạt từ 5 điểm</span></div>${results.length ? table(['Học sinh', 'Số câu đúng', 'Điểm', 'Hoàn thành lúc'], results.map(r => `<tr><td><strong>${str(userName(r.userId))}</strong></td><td>${str(r.correct ?? '—')} / ${str(r.total ?? row.questionIds.length)}</td><td><span class="t-score">${str(r.score)}</span></td><td>${str(formatDate(r.createdAt))}</td></tr>`)) : empty('Chưa có lượt làm', 'Kết quả sẽ được cập nhật khi học sinh nộp bài.')}<details class="t-exam-content"><summary>Xem nội dung đề (${row.questionIds?.length || 0} câu)</summary>${(row.questionIds || []).map((qId, i) => { const q = find('quizQuestions', qId); return q ? `<div class="t-exam-question"><strong>${i + 1}. ${str(q.question)}</strong><ol type="A">${(q.options || []).map((o, n) => `<li class="${n === Number(q.answer) ? 't-correct-text' : ''}">${str(o)}</li>`).join('')}</ol><p class="small muted">${str(q.explanation)}</p></div>` : ''; }).join('')}</details>`, footer: `<button type="button" class="btn" data-close>Đóng</button><button type="button" class="btn" data-export>${icon('download', 17)} Xuất CSV</button><button type="button" class="btn btn-primary" data-edit>${icon('edit', 17)} Chỉnh sửa đề</button>`, onMount: node => {
  node.querySelector('[data-close]')?.addEventListener('click', closeModal);
  node.querySelector('[data-edit]')?.addEventListener('click', () => { closeModal(); examForm(id); });
  node.querySelector('[data-export]')?.addEventListener('click', () => exportCsv('ket-qua-de-thi.csv', [['Học sinh', 'Điểm', 'Câu đúng', 'Tổng câu', 'Thời gian'], ...results.map(r => [userName(r.userId), r.score, r.correct, r.total, r.createdAt])]));
 }});
}
function coursesPage() {
 const rows = own('courses').filter(row => matched(row));
 host.innerHTML = `${pageHeader('Khóa học', 'Sắp xếp bài học theo chương, đồng hành cùng tiến độ của lớp', action('Tạo khóa học', 'new-course', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm khóa học…', period: true, status: true })}<div class="t-course-grid">${rows.map((c, i) => { const enrolled = list('enrollments').filter(e => same(e.courseId, c.id)); return `<article class="card t-course-card"><button type="button" data-action="course-detail" data-id="${attr(c.id)}" class="t-course-cover">${historyArt(c,'',i)}<span class="pill">Lịch sử ${str(c.grade || 'THPT')}</span></button><div class="t-course-body"><div class="split">${badge(c.status)}<span class="small muted">${(c.lessons || []).length} bài học</span></div><button type="button" class="t-title-button" data-action="course-detail" data-id="${attr(c.id)}"><h2>${str(c.title)}</h2></button><p>${str(shortText(c.description, 105))}</p><div class="t-course-meta">${icon('users', 17)} ${enrolled.length} học sinh tham gia ${c.sequential ? `<span class="pill">Học tuần tự</span>` : ''}</div><div class="t-course-classes">${tags(c.classIds)}</div></div><div class="t-card-footer"><div class="t-actions">${mini('Lưu trữ khóa học', 'archive-course', c.id, 'trash')}${mini('Sao chép khóa học', 'copy-course', c.id, 'copy')}</div>${action('Quản lý nội dung', 'edit-course', c.id, 'btn btn-sm', 'edit')}</div></article>`; }).join('') || `<section class="card">${noRows('Chưa có khóa học phù hợp', 'Tạo khóa học để tập hợp những bài học và học liệu.', 'new-course', 'Tạo khóa học')}</section>`}</div>`;
}
function lessonEditor(lesson = {}, index = 0) {
 return `<div class="t-lesson-editor" data-lesson-id="${attr(lesson.id || '')}"><div class="split"><strong data-lesson-label>Bài ${index + 1}</strong><button type="button" class="btn btn-icon btn-sm" data-remove-lesson aria-label="Xóa bài khỏi khóa học">${icon('x', 17)}</button></div>${input('Tên bài học', 'lessonTitle', lesson.title, { required: true, maxLength: 180 })}${textarea('Nội dung / hướng dẫn học', 'lessonDescription', lesson.description, true, 3)}<label class="field"><span>Sự kiện trong bài học</span><select multiple name="lessonEvents" size="4">${list('events').map(e => `<option value="${attr(e.id)}" ${lesson.eventIds?.some(id => same(id, e.id)) ? 'selected' : ''}>${str(yearLabel(e.year))} · ${str(e.name)}</option>`).join('')}</select><small class="muted">Giữ Ctrl / Command để chọn nhiều sự kiện.</small></label></div>`;
}
function courseForm(id) {
 const row = id ? find('courses', id) : {};
 formModal(id ? 'Quản lý khóa học' : 'Tạo khóa học Lịch sử', `<div class="t-assignment-editor"><div class="stack"><section class="t-form-panel"><h3>Thông tin khóa học</h3>${input('Tên khóa học', 'title', row.title, { required: true, maxLength: 180 })}${textarea('Giới thiệu khóa học', 'description', row.description, true, 3)}<div class="form-grid">${periodSelect('periodId', row.periodId)}${select('Khối học', 'grade', [['10', 'Khối 10'], ['11', 'Khối 11'], ['12', 'Khối 12']], row.grade || '12')}</div></section><section class="t-form-panel"><div class="split"><h3>Nội dung khóa học</h3><button type="button" class="btn btn-sm" data-add-lesson>${icon('plus', 16)} Thêm bài</button></div><div class="stack" data-lessons>${(row.lessons?.length ? row.lessons : [{}]).map(lessonEditor).join('')}</div></section></div><aside class="stack"><section class="t-form-panel"><h3>Xuất bản</h3>${statuses(row.status)}${check('Học tuần tự', 'sequential', row.sequential)}<p class="small muted">Hoàn thành bài hiện tại để mở bài tiếp theo.</p>${imageSelect(row, 'Ảnh bìa')}</section><section class="t-form-panel"><h3>Lớp học</h3>${classChecks(row.classIds)}</section></aside></div>`, (data, form) => {
  const lessons = [...form.querySelectorAll('.t-lesson-editor')].map((el, i) => ({ id: el.dataset.lessonId || `lesson-${Date.now()}-${i}`, title: el.querySelector('[name="lessonTitle"]').value.trim(), description: el.querySelector('[name="lessonDescription"]').value.trim(), eventIds: [...el.querySelector('[name="lessonEvents"]').selectedOptions].map(o => o.value) }));
  if (!lessons.length) throw new Error('Khóa học cần có ít nhất một bài học.');
  if (lessons.some(l => !l.title || !l.description || !l.eventIds.length)) throw new Error('Mỗi bài học cần tên, nội dung và ít nhất một sự kiện.');
  persist('courses', id, { title: data.get('title').trim(), description: data.get('description').trim(), grade: data.get('grade'), periodId: data.get('periodId'), ...selectedImage(row, data), classIds: data.getAll('classIds'), sequential: data.has('sequential'), status: data.get('status'), lessons, teacherId: teacherId() }); finish('Đã lưu khóa học và nội dung bài học.');
 }, true, 'Lưu khóa học', node => {
  const container = node.querySelector('[data-lessons]');
  node.querySelector('[data-add-lesson]').addEventListener('click', () => { if (container.children.length >= 12) { toast('Mỗi khóa học tối đa 12 bài trong bản này.', 'error'); return; } container.insertAdjacentHTML('beforeend', lessonEditor({}, container.children.length)); });
  container.addEventListener('click', event => { const remove = event.target.closest('[data-remove-lesson]'); if (!remove) return; remove.closest('.t-lesson-editor').remove(); container.querySelectorAll('[data-lesson-label]').forEach((label, i) => { label.textContent = `Bài ${i + 1}`; }); });
 });
}
function courseDetail(id) {
 const row = find('courses', id); if (!row) return;
 const enrolled = list('enrollments').filter(e => same(e.courseId, id));
 openModal({ title: row.title, wide: true, body: `${historyArt(row,'t-detail-cover')}<div class="t-detail-meta">${badge(row.status)}${tags(row.classIds)}<span>${row.lessons?.length || 0} bài học</span></div><p class="t-prose">${str(row.description)}</p><h3>Nội dung khóa học</h3><div class="t-course-lessons">${(row.lessons || []).map((l, i) => `<div><span class="t-question-index">${i + 1}</span><div><strong>${str(l.title)}</strong><p>${str(shortText(l.description, 160))}</p><small>${l.eventIds?.length || 0} sự kiện</small></div></div>`).join('')}</div><h3>Tiến độ học sinh</h3>${enrolled.length ? table(['Học sinh', 'Bài đã hoàn thành', 'Tiến độ'], enrolled.map(e => { const count = e.completedLessonIds?.length || 0, pct = Math.min(100, Math.round(count / Math.max(1, row.lessons?.length || 0) * 100)); return `<tr><td>${str(userName(e.userId))}</td><td>${count} / ${row.lessons?.length || 0}</td><td><div class="t-inline-progress"><span style="width:${pct}%"></span></div>${pct}%</td></tr>`; })) : '<p class="muted">Chưa có học sinh tham gia khóa học.</p>'}`, footer: `<button type="button" class="btn" data-close>Đóng</button><button type="button" class="btn btn-primary" data-edit>Quản lý nội dung</button>`, onMount: node => { node.querySelector('[data-close]')?.addEventListener('click', closeModal); node.querySelector('[data-edit]')?.addEventListener('click', () => { closeModal(); courseForm(id); }); } });
}
function safeResourceUrl(value) { const url = String(value || '').trim(); return /^(https?:\/\/)/i.test(url) || /^\/(?!\/)/.test(url) || /^assets\//.test(url) ? url : ''; }
function libraryPage() {
 const rows = own('materials').filter(row => matched(row));
 const materialTypes = { document: 'Tài liệu', image: 'Hình ảnh', video: 'Video', article: 'Bài đọc', reference: 'Tư liệu', slide: 'Slide' };
 host.innerHTML = `${pageHeader('Kho nội dung', 'Những tư liệu giúp bài học Lịch sử trở nên sinh động', action('Thêm học liệu', 'new-material', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm tài liệu, tư liệu, hình ảnh…', period: true })}<div class="t-material-layout"><aside class="card t-library-aside"><h3>Thư viện Lịch sử</h3><a class="active" href="teacher-library.html">${icon('layers', 19)} Tất cả học liệu</a><a href="teacher-event-manage.html">${icon('flag', 19)} Sự kiện lịch sử</a><a href="teacher-timeline-build.html">${icon('timeline', 19)} Trục thời gian</a><a href="teacher-questions.html">${icon('bank', 19)} Ngân hàng câu hỏi</a><a href="teacher-courses.html">${icon('book', 19)} Khóa học của bạn</a></aside><div class="t-material-grid">${rows.map((m, i) => `<article class="card t-material-card"><div class="t-material-image">${historyArt(m,'',i)}<span class="pill">${str(materialTypes[m.type] || m.type || 'Tư liệu')}</span></div><div class="t-material-content"><span class="eyebrow">${str(periodName(m.periodId))}</span><h2>${str(m.title)}</h2><p>${str(shortText(m.description, 100))}</p><div class="t-card-footer">${action('Xem học liệu', 'material-detail', m.id, 'btn btn-sm', 'eye')}<div class="t-actions">${mini('Sửa học liệu', 'edit-material', m.id, 'edit')}${mini('Lưu trữ học liệu', 'archive-material', m.id, 'trash')}</div></div></div></article>`).join('') || `<section class="card">${noRows('Chưa có học liệu phù hợp', 'Thêm tư liệu gắn với từng giai đoạn lịch sử.', 'new-material', 'Thêm học liệu')}</section>`}</div></div>`;
}
function materialForm(id) {
 const row = id ? find('materials', id) : {};
 formModal(id ? 'Chỉnh sửa học liệu' : 'Thêm học liệu', `${input('Tên học liệu', 'title', row.title, { required: true, maxLength: 180 })}<div class="form-grid">${periodSelect('periodId', row.periodId)}${select('Loại học liệu', 'type', [['document', 'Tài liệu'], ['article', 'Bài đọc'], ['image', 'Hình ảnh'], ['video', 'Video'], ['slide', 'Slide']], row.type || 'document')}</div>${textarea('Nội dung / mô tả học liệu', 'description', row.description, true, 5)}${input('Đường dẫn tham khảo (tùy chọn)', 'url', row.url, { type: 'url', placeholder: 'https://…' })}${imageSelect(row)}`, data => {
  const url = data.get('url').trim(); if (url && !safeResourceUrl(url)) throw new Error('Đường dẫn cần bắt đầu bằng https:// hoặc http://.');
  persist('materials', id, { title: data.get('title').trim(), description: data.get('description').trim(), periodId: data.get('periodId'), type: data.get('type'), url, ...selectedImage(row, data), teacherId: teacherId() }); finish('Đã lưu học liệu.');
 });
}
function materialDetail(id) {
 const row = find('materials', id); if (!row) return;
 const url = safeResourceUrl(row.url);
 openModal({ title: row.title, wide: true, body: `${historyArt(row,'t-detail-cover')}<p class="eyebrow">${str(periodName(row.periodId))}</p><div class="t-prose">${str(row.description)}</div>${url ? `<a class="btn btn-primary t-space-top" href="${attr(url)}" target="_blank" rel="noopener noreferrer">${icon('link', 17)} Mở nguồn tham khảo</a>` : ''}`, footer: '<button type="button" class="btn" data-close>Đóng</button>', onMount: node => node.querySelector('[data-close]')?.addEventListener('click', closeModal) });
}
function feedPage() {
 const rows = own('posts').filter(row => matched(row)).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || String(b.createdAt).localeCompare(String(a.createdAt)));
 host.innerHTML = `${pageHeader('Bảng tin lớp', 'Thông báo, nhắc lịch và kết nối cùng học sinh', action('Đăng thông báo', 'new-post', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm thông báo…' })}<div class="t-feed-list">${rows.map(p => `<article class="card t-post-card"><div class="t-post-author"><span class="avatar t-initial">${str(initials(teacher()?.name))}</span><div><strong>${str(teacher()?.name)}</strong><p>${str(formatDate(p.createdAt))}</p></div>${p.pinned ? `<span class="pill">${icon('flag', 14)} Đã ghim</span>` : ''}<div class="t-actions">${mini('Chỉnh sửa thông báo', 'edit-post', p.id, 'edit')}${mini('Lưu trữ thông báo', 'archive-post', p.id, 'trash')}</div></div><h2>${str(p.title)}</h2><p class="t-prose">${str(p.content)}</p><div class="t-post-footer">${tags(p.classIds)}<button type="button" class="t-text-link" data-action="pin-post" data-id="${attr(p.id)}">${p.pinned ? 'Bỏ ghim' : 'Ghim thông báo'}</button></div></article>`).join('') || `<section class="card">${noRows('Chưa có thông báo phù hợp', 'Gửi một lời nhắc hoặc chia sẻ học liệu với lớp.', 'new-post', 'Đăng thông báo')}</section>`}</div>`;
}
function postForm(id) {
 const row = id ? find('posts', id) : {};
 formModal(id ? 'Chỉnh sửa thông báo' : 'Đăng thông báo cho lớp', `${input('Tiêu đề', 'title', row.title, { required: true, maxLength: 180 })}${textarea('Nội dung thông báo', 'content', row.content, true, 6)}<h3>Gửi đến lớp</h3>${classChecks(row.classIds)}${check('Ghim thông báo lên đầu', 'pinned', row.pinned)}`, data => {
  const classIds = data.getAll('classIds'); if (!classIds.length) throw new Error('Chọn ít nhất một lớp nhận thông báo.');
  const record = persist('posts', id, { title: data.get('title').trim(), content: data.get('content').trim(), classIds, pinned: data.has('pinned'), teacherId: teacherId() });
  notifyClasses(classIds, 'Thông báo từ giáo viên Lịch sử', record.title, 'student-feed.html'); finish('Đã đăng thông báo cho lớp.');
 });
}
function classesPage() {
 const selected = view.classId && own('classes').find(c => same(c.id, view.classId));
 if (selected) { classDetail(selected); return; }
 const rows = own('classes').filter(c => matched(c));
 host.innerHTML = `${pageHeader('Danh sách lớp', `${own('classes').length} lớp học · Năm học 2026–2027`, action('Thêm lớp', 'new-class', '', 'btn btn-primary', 'plus'))}${toolbar({ placeholder: 'Tìm tên lớp…' })}<div class="t-class-grid">${rows.map((c, i) => { const students = list('users').filter(u => u.role === 'student' && same(u.classId, c.id)), assignments = own('assignments').filter(a => a.classIds?.some(id => same(id, c.id))); return `<article class="card t-class-card"><div class="t-class-banner t-class-color-${i % 3}"><span>${icon('users', 30)}</span><strong>${str(c.name)}</strong><span class="pill">Lịch sử ${str(c.grade || '')}</span></div><div class="t-class-card-body"><button type="button" class="t-title-button" data-action="open-class" data-id="${attr(c.id)}"><h2>Lớp ${str(c.name)}</h2></button><p>${str(shortText(c.description || 'Không gian học tập và khám phá Lịch sử.', 90))}</p><div class="t-class-card-stats"><span>${icon('users', 16)} ${students.length} học sinh</span><span>${icon('file', 16)} ${assignments.length} bài tập</span></div><span class="small muted">Năm học ${str(c.schoolYear || '2026–2027')}</span></div><div class="t-card-footer"><div class="t-actions">${mini('Chỉnh sửa lớp', 'edit-class', c.id, 'edit')}${mini('Lưu trữ lớp', 'archive-class', c.id, 'trash')}</div>${action('Vào lớp', 'open-class', c.id, 'btn btn-primary btn-sm', 'arrow')}</div></article>`; }).join('') || `<section class="card">${noRows('Chưa có lớp học phù hợp', 'Tạo lớp để kết nối học sinh với bài học Lịch sử.', 'new-class', 'Thêm lớp')}</section>`}</div>`;
}
function classForm(id) {
 const row = id ? find('classes', id) : {};
 formModal(id ? 'Chỉnh sửa lớp học' : 'Tạo lớp học mới', `<div class="form-grid">${input('Tên lớp', 'name', row.name, { required: true, placeholder: 'Ví dụ: 12A1', maxLength: 50 })}${select('Khối học', 'grade', [['10', 'Khối 10'], ['11', 'Khối 11'], ['12', 'Khối 12']], row.grade || '12')}${input('Năm học', 'schoolYear', row.schoolYear || '2026–2027', { required: true })}${input('Mã lớp', 'code', row.code || `LS${Math.random().toString(36).slice(2, 7).toUpperCase()}`, { required: true, maxLength: 30 })}</div>${textarea('Giới thiệu lớp học', 'description', row.description, false, 3)}`, data => {
  const code = data.get('code').trim().toUpperCase();
  if (list('classes').some(c => !same(c.id, id) && String(c.code).toUpperCase() === code)) throw new Error('Mã lớp đã được sử dụng.');
  persist('classes', id, { name: data.get('name').trim(), grade: data.get('grade'), schoolYear: data.get('schoolYear').trim(), code, description: data.get('description').trim(), teacherId: teacherId() }); finish('Đã lưu lớp học.');
 });
}
function studentScores(userId) {
 const graded = list('submissions').filter(s => same(s.userId, userId) && s.status === 'graded' && s.score !== null && own('assignments').some(a => same(a.id, s.assignmentId)));
 const results = list('quizResults').filter(r => same(r.userId, userId));
 const values = [...graded.map(s => Number(s.score)), ...results.map(r => Number(r.score))].filter(Number.isFinite);
 return { graded, results, average: values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : '—' };
}
function classDetail(c) {
 const tabs = [['students', 'Danh sách học sinh'], ['assignments', 'Bài tập, đề thi'], ['feed', 'Bảng tin'], ['grades', 'Bảng điểm'], ['courses', 'Khóa học trong lớp']];
 const students = list('users').filter(u => u.role === 'student' && same(u.classId, c.id));
 let content = '';
 const tab = view.classTab;
 if (tab === 'students') {
  const rows = students.filter(s => !view.query || `${s.name} ${s.email}`.toLocaleLowerCase('vi').includes(view.query.toLocaleLowerCase('vi')));
  content = `${toolbar({ placeholder: 'Tìm tên hoặc email học sinh…', extra: action('Thêm học sinh', 'add-students', c.id, 'btn btn-primary', 'plus') })}<section class="card">${rows.length ? table(['Học sinh', 'Email', 'Đã nộp', 'Điểm trung bình', ''], rows.map(u => { const scores = studentScores(u.id); return `<tr><td><div class="t-person"><span class="avatar t-initial">${str(initials(u.name))}</span><strong>${str(u.name)}</strong></div></td><td>${str(u.email)}</td><td>${scores.graded.length} bài đã chấm</td><td><strong>${scores.average}</strong></td><td>${action('Chuyển khỏi lớp', 'remove-student', u.id, 'btn btn-sm', 'x')}</td></tr>`; })) : noRows('Chưa có học sinh phù hợp', 'Thêm học sinh đã có tài khoản vào lớp.', 'add-students', 'Thêm học sinh')}</section>`;
 } else if (tab === 'assignments') {
  const assignments = own('assignments').filter(a => a.classIds?.some(id => same(id, c.id))), exams = own('exams').filter(e => e.classIds?.some(id => same(id, c.id)));
  content = `<div class="t-class-tab-toolbar"><p class="muted">${assignments.length} bài tập · ${exams.length} đề thi</p>${link('Giao bài mới', 'teacher-assignment.html?new=1', 'plus', 'btn btn-primary')}</div><section class="card">${assignments.length || exams.length ? table(['Nội dung', 'Loại', 'Hạn hoàn thành', 'Trạng thái', ''], [...assignments.map(a => `<tr><td><strong>${str(a.title)}</strong></td><td><span class="pill">Bài tập</span></td><td>${a.dueDate ? str(formatDate(a.dueDate)) : 'Không giới hạn'}</td><td>${badge(a.status)}</td><td>${action('Bài nộp', 'assignment-results', a.id, 'btn btn-sm', 'eye')}</td></tr>`), ...exams.map(e => `<tr><td><strong>${str(e.title)}</strong></td><td><span class="pill">Đề thi</span></td><td>${e.dueDate ? str(formatDate(e.dueDate)) : 'Không giới hạn'}</td><td>${badge(e.status)}</td><td>${action('Kết quả', 'exam-results', e.id, 'btn btn-sm', 'eye')}</td></tr>`)]) : noRows('Lớp chưa được giao bài', 'Giao bài tập hoặc đề thi cho lớp để bắt đầu.')}</section>`;
 } else if (tab === 'grades') {
  content = `<div class="t-class-tab-toolbar"><div><h2>Bảng điểm Lịch sử</h2><p class="small muted">Điểm trung bình từ bài tự luận đã chấm và quiz đã hoàn thành.</p></div>${action('Xuất bảng điểm CSV', 'export-grades', c.id, 'btn btn-primary', 'download')}</div><section class="card">${students.length ? table(['Học sinh', 'Bài tập đã chấm', 'Bài trắc nghiệm đã làm', 'Điểm trung bình'], students.map(u => { const s = studentScores(u.id); return `<tr><td><div class="t-person"><span class="avatar t-initial">${str(initials(u.name))}</span><strong>${str(u.name)}</strong></div></td><td>${s.graded.length}</td><td>${s.results.length}</td><td><span class="t-score">${s.average}</span></td></tr>`; })) : empty('Chưa có dữ liệu học sinh', 'Thêm học sinh và giao bài để xây dựng bảng điểm.')}</section>`;
 } else if (tab === 'feed') {
  const posts = own('posts').filter(p => p.classIds?.some(id => same(id, c.id))).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  content = `<div class="t-class-tab-toolbar"><p class="muted">Thông báo cho học sinh lớp ${str(c.name)}</p>${action('Đăng thông báo', 'new-post', '', 'btn btn-primary', 'plus')}</div><div class="t-feed-list">${posts.map(p => `<article class="card t-post-card"><div class="split"><span class="small muted">${str(formatDate(p.createdAt))}</span>${p.pinned ? '<span class="pill">Đã ghim</span>' : ''}</div><h2>${str(p.title)}</h2><p class="t-prose">${str(p.content)}</p>${action('Chỉnh sửa', 'edit-post', p.id, 'btn btn-sm', 'edit')}</article>`).join('') || `<section class="card">${noRows('Bảng tin chưa có thông báo', 'Gửi lời nhắc và chia sẻ với lớp.', 'new-post', 'Đăng thông báo')}</section>`}</div>`;
 } else {
  const courses = own('courses').filter(course => course.classIds?.some(id => same(id, c.id)));
  content = `<div class="t-class-tab-toolbar"><p class="muted">${courses.length} khóa học trong lớp</p>${link('Quản lý khóa học', 'teacher-courses.html', 'book', 'btn btn-primary')}</div><section class="card">${courses.length ? table(['Khóa học', 'Số bài học', 'Trạng thái', ''], courses.map(course => `<tr><td><strong>${str(course.title)}</strong></td><td>${course.lessons?.length || 0}</td><td>${badge(course.status)}</td><td>${action('Xem tiến độ', 'course-detail', course.id, 'btn btn-sm', 'chart')}</td></tr>`)) : empty('Lớp chưa có khóa học', 'Chọn lớp này khi tạo hoặc chỉnh sửa khóa học.')}</section>`;
 }
 host.innerHTML = `<button type="button" class="t-back-link" data-action="classes-back">${icon('arrow', 17)} Danh sách lớp</button>${pageHeader(`Lớp ${c.name}`, `${students.length} học sinh · Năm học ${c.schoolYear || '2026–2027'} · Mã lớp: ${c.code || '—'}`, action('Chỉnh sửa lớp', 'edit-class', c.id, 'btn', 'edit'))}<div class="tabs t-class-tabs">${tabs.map(([id, label]) => `<button type="button" class="tab ${tab === id ? 'active' : ''}" data-action="class-tab" data-id="${id}">${label}</button>`).join('')}</div>${content}`;
}
function addStudents(id = view.classId) {
 const c = find('classes', id); if (!c) { toast('Chọn một lớp học để thêm học sinh.', 'error'); return; }
 const candidates = list('users').filter(u => u.role === 'student' && u.active !== false && !same(u.classId, c.id));
 formModal(`Thêm học sinh vào ${c.name}`, `<p class="small muted">Chọn tài khoản học sinh đã có trong hệ thống. Nếu học sinh thuộc lớp khác, lớp mới sẽ thay thế lớp hiện tại.</p><div class="t-event-picker">${candidates.map(u => `<label class="check-row"><input type="checkbox" name="studentIds" value="${attr(u.id)}"><span><strong>${str(u.name)}</strong><small>${str(u.email)} · ${u.classId ? str(className(u.classId)) : 'Chưa có lớp'}</small></span></label>`).join('') || '<p class="muted">Tất cả học sinh hiện có đã thuộc lớp này. Tạo thêm tài khoản học sinh ở mục Quản trị tài khoản.</p>'}</div>`, data => {
  const ids = data.getAll('studentIds'); if (!ids.length) throw new Error('Chọn ít nhất một học sinh.');
  ids.forEach(userId => { store.update('users', userId, { classId: c.id }); notifyStudent(userId, 'Bạn đã được thêm vào lớp', `Chào mừng bạn đến với lớp ${c.name}.`, 'student-dashboard.html'); }); finish(`Đã thêm ${ids.length} học sinh vào lớp.`);
 }, false, 'Thêm vào lớp');
}
function removeStudent(id) {
 const row = find('users', id); if (!row || !same(row.classId, view.classId)) return;
 openModal({ title: 'Chuyển học sinh khỏi lớp?', body: `<p><strong>${str(row.name)}</strong> sẽ không còn thuộc lớp ${str(className(row.classId))}. Tài khoản và lịch sử học tập vẫn được giữ lại.</p>`, footer: '<button type="button" class="btn" data-cancel>Hủy</button><button type="button" class="btn btn-danger" data-remove>Chuyển khỏi lớp</button>', onMount: node => { node.querySelector('[data-cancel]')?.addEventListener('click', closeModal); node.querySelector('[data-remove]')?.addEventListener('click', () => { try { store.update('users', id, { classId: null }); finish('Đã chuyển học sinh khỏi lớp.'); } catch (error) { toast(error.message, 'error'); } }); } });
}
function copyRecord(collection, id) {
 const row = find(collection, id); if (!row) return;
 const { id: oldId, createdAt, updatedAt, archived, ...values } = row;
 values.title = `${values.title || values.name || 'Nội dung'} (bản sao)`; values.status = 'draft'; values.teacherId = teacherId();
 store.add(collection, values); toast('Đã tạo bản sao ở trạng thái nháp.'); draw();
}
function onClick(event) {
 const target = event.target.closest('[data-action]'); if (!target || !host.contains(target)) return;
 const id = target.dataset.id, name = target.dataset.action;
 const actions = {
  'new-event': () => eventForm(), 'edit-event': () => eventForm(id), 'event-detail': () => eventDetail(id), 'archive-event': () => archiveRecord('events', id), 'periods': periodsModal,
  'new-timeline': () => timelineForm(), 'edit-timeline': () => timelineForm(id), 'archive-timeline': () => archiveRecord('timelines', id),
  'new-link': () => causalityForm(), 'edit-link': () => causalityForm(id), 'archive-link': () => archiveRecord('causalityLinks', id, find('causalityLinks', id)?.label),
  'new-assignment': () => assignmentForm(), 'edit-assignment': () => assignmentForm(id), 'assignment-results': () => assignmentResults(id), 'archive-assignment': () => archiveRecord('assignments', id), 'copy-assignment': () => copyRecord('assignments', id),
  'new-question': () => questionForm(), 'edit-question': () => questionForm(id), 'archive-question': () => archiveRecord('quizQuestions', id, find('quizQuestions', id)?.question),
  'new-exam': () => examForm(), 'edit-exam': () => examForm(id), 'archive-exam': () => archiveRecord('exams', id), 'exam-results': () => examResults(id), 'copy-exam': () => copyRecord('exams', id),
  'new-course': () => courseForm(), 'edit-course': () => courseForm(id), 'course-detail': () => courseDetail(id), 'archive-course': () => archiveRecord('courses', id), 'copy-course': () => copyRecord('courses', id),
  'new-material': () => materialForm(), 'edit-material': () => materialForm(id), 'material-detail': () => materialDetail(id), 'archive-material': () => archiveRecord('materials', id),
  'new-post': () => postForm(), 'edit-post': () => postForm(id), 'archive-post': () => archiveRecord('posts', id), 'pin-post': () => { const row = find('posts', id); store.update('posts', id, { pinned: !row.pinned }); toast(row.pinned ? 'Đã bỏ ghim thông báo.' : 'Đã ghim thông báo.'); draw(); },
  'new-class': () => classForm(), 'edit-class': () => classForm(id), 'archive-class': () => archiveRecord('classes', id), 'open-class': () => { view.classId = id; view.classTab = 'students'; view.query = ''; history.replaceState(null, '', `teacher-classes.html?id=${encodeURIComponent(id)}`); draw(); }, 'classes-back': () => { view.classId = ''; view.query = ''; history.replaceState(null, '', 'teacher-classes.html'); draw(); }, 'class-tab': () => { view.classTab = id; view.query = ''; history.replaceState(null, '', `teacher-classes.html?id=${encodeURIComponent(view.classId)}&tab=${encodeURIComponent(id)}`); draw(); }, 'add-students': () => addStudents(id || view.classId), 'remove-student': () => removeStudent(id), 'export-grades': () => { const students = list('users').filter(u => u.role === 'student' && same(u.classId, id)); exportCsv(`bang-diem-${className(id)}.csv`, [['Học sinh', 'Email', 'Lớp', 'Bài tập đã chấm', 'Bài trắc nghiệm đã làm', 'Điểm trung bình'], ...students.map(u => { const s = studentScores(u.id); return [u.name, u.email, className(id), s.graded.length, s.results.length, s.average]; })]); }
 };
 try { actions[name]?.(); } catch (error) { toast(error.message || 'Không thể thực hiện thao tác.', 'error'); }
}


import { eventMedia, fold, chronological, eventDate, yearLabel, scopeOf, matchesHistory, historyArt, historyScopeOptions, historyGradeOptions } from './history.js';
import { appPath } from './paths.js';
import { store } from './store.js';
import { icon, esc, toast, openModal, closeModal, empty, badge, formatDate, pageHeader } from './core.js';

const eq = (a, b) => String(a) === String(b);
const rows = name => store.list(name) || [];
const user = () => store.user();
const mine = name => rows(name).filter(x => eq(x.userId, user()?.id));
const qp = () => new URLSearchParams(location.search);
const visible = x => !x.classIds?.length || x.classIds.some(id => eq(id, user()?.classId));
const events = () => rows('events').filter(e => e.status !== 'draft');
const periodName = id => store.find('periods', id)?.name || 'Lịch sử Việt Nam';
const className = id => store.find('classes', id)?.name || 'Lớp học';
const image = (value, i = 0) => ['assets/', '/', 'https://', 'http://', 'data:image/'].some(prefix => String(value || '').startsWith(prefix)) ? esc(appPath(value)) : appPath(`assets/photos/history-${i % 6 + 1}.jpg`);
const prose = text => esc(text || '').split(String.fromCharCode(10)).join('<br>');
const isPast = date => !!date && new Date(date).getTime() < Date.now();
const options = (selected, scope = '', grade = '') => `<option value=''>Tất cả giai đoạn</option>${rows('periods').filter(p => matchesHistory(p, scope, grade)).map(p => `<option value='${esc(p.id)}' ${eq(p.id, selected) ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}`;
const submissionFor = id => mine('submissions').find(s => eq(s.assignmentId, id));
const assignments = () => rows('assignments').filter(a => a.status === 'published' && visible(a));
const exams = () => rows('exams').filter(a => a.status === 'published' && visible(a));
const enrollment = id => mine('enrollments').find(e => eq(e.courseId, id));
const progress = course => Math.round((enrollment(course.id)?.completedLessonIds?.length || 0) / Math.max(1, course.lessons?.length || 0) * 100);
const searchMatch = (x, q) => fold(`${x.name || x.title || ''} ${x.description || x.desc || ''} ${x.location || ''}`).includes(fold(q.trim()));
const statusNames = { pending: 'Chưa làm', submitted: 'Đã nộp', graded: 'Đã chấm', returned: 'Cần chỉnh sửa', overdue: 'Quá hạn' };
const workStatus = (a, s) => s?.status || (isPast(a.dueDate) ? 'overdue' : 'pending');
const statusPill = s => `<span class='badge st-status-${esc(s)}'>${esc(statusNames[s] || s)}</span>`;
let quizTimer;

function courses(root) {
  if (requireStudent(root)) return;
  let tab = qp().get('tab') === 'self' ? 'self' : 'assigned', query = '', period = qp().get('period') || '', chosen = qp().get('id') || qp().get('course');
  let scope = qp().get('scope') || '', grade = qp().get('grade') || '';
  const syncFilters = () => { const p = new URLSearchParams(); if(tab === 'self') p.set('tab',tab); if(scope) p.set('scope',scope); if(grade) p.set('grade',grade); if(period) p.set('period',period); history.replaceState(null,'','student-courses.html' + (p.size ? '?' + p : '')); };
  const canSee = course => course && !course.archived && course.status === 'published' && (eq(course.ownerId, user().id) || (!course.ownerId && visible(course)));
  function draw() {
    if (chosen) { const course = store.find('courses', chosen); if (canSee(course)) { detail(course); return; } chosen = null; toast('Khóa học chưa được giao cho bạn hoặc đã được lưu trữ.', 'error'); }
    const items = rows('courses').filter(c => canSee(c) && (tab === 'self' ? eq(c.ownerId, user().id) : !c.ownerId) && matchesHistory(c,scope,grade) && (!period || eq(c.periodId, period)) && searchMatch(c, query));
    root.innerHTML = `${pageHeader('Khóa học Lịch sử', 'Từng bài học nhỏ, một bức tranh lịch sử lớn hơn.', '<button class="btn btn-primary" id="create-study">' + icon('plus', 17) + ' Tạo bộ tự ôn</button>')}<div class='tabs st-course-tabs'><button class='tab ${tab === 'assigned' ? 'active' : ''}' data-course-tab='assigned'>${icon('book', 17)} Được giao</button><button class='tab ${tab === 'self' ? 'active' : ''}' data-course-tab='self'>${icon('quiz', 17)} Tự học</button></div>${tab === 'self' ? `<div class='st-self-intro'><div><span class='eyebrow'>HỌC THEO NHỊP ĐỘ CỦA BẠN</span><h2>Tạo bộ ôn tập của riêng mình</h2><p>Chọn giai đoạn muốn tìm hiểu. Sử Ký Ngày Nay tập hợp các dấu mốc thành những bài học nhỏ.</p></div>${icon('book', 62)}</div>` : ''}<div class='toolbar'><div class='search-field'>${icon('search', 18)}<input id='course-search' aria-label='Tìm khóa học' placeholder='Tìm tên khóa học…' value='${esc(query)}'></div><select id='course-scope' aria-label='Phạm vi khóa học'>${historyScopeOptions(scope)}</select><select id='course-grade' aria-label='Khối lớp khóa học'>${historyGradeOptions(grade)}</select><select id='course-period' aria-label='Lọc giai đoạn khóa học'>${options(period,scope,grade)}</select><span class='muted small'>${items.length} khóa học</span></div><div class='st-course-grid'>${items.length ? items.map(courseCard).join('') : `<div class='card st-empty-wide'>${empty(tab === 'self' ? 'Bắt đầu hành trình tự học' : 'Chưa có khóa học phù hợp', 'Tạo một bộ ôn tập từ giai đoạn bạn yêu thích.', '<button class="btn btn-primary" id="empty-create-study">Tạo bộ tự ôn</button>')}</div>`}</div>`;
    root.querySelectorAll('[data-course-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.courseTab; draw(); }));
    root.querySelector('#course-scope').addEventListener('change',e => { scope=e.target.value; period=''; syncFilters(); draw(); });
    root.querySelector('#course-grade').addEventListener('change',e => { grade=e.target.value; period=''; syncFilters(); draw(); });
    root.querySelector('#course-period').addEventListener('change', e => { period = e.target.value; syncFilters(); draw(); });
    root.querySelector('#course-search').addEventListener('input', e => { const pos = e.target.selectionStart; query = e.target.value; draw(); const input = root.querySelector('#course-search'); input.focus(); input.setSelectionRange(pos, pos); });
    root.querySelector('#create-study').addEventListener('click', createStudy); root.querySelector('#empty-create-study')?.addEventListener('click', createStudy);
  }
  function createStudy() {
    openModal({ title: 'Tạo bộ tự ôn Lịch sử', body: `<form id='study-form'><p class='muted'>Bộ học liệu cá nhân được tổng hợp từ những sự kiện đã được công bố.</p><label class='field'>Tên bộ ôn tập<input name='title' required maxlength='120' placeholder='Ví dụ: Những dấu mốc mình muốn nhớ'></label><label class='field'>Giai đoạn lịch sử<select name='periodId' required><option value=''>Chọn giai đoạn</option>${rows('periods').map(p => `<option value='${esc(p.id)}'>${esc(p.name)}</option>`).join('')}</select></label><div class='form-actions'><button class='btn btn-primary' type='submit'>${icon('plus', 17)} Tạo bộ tự ôn</button></div></form>`, onMount(dialog) { dialog.querySelector('#study-form').addEventListener('submit', e => {
      e.preventDefault(); const form = e.currentTarget; if (!form.reportValidity()) return;
      const periodRecord = store.find('periods', form.elements.periodId.value), selectedEvents = events().filter(ev => eq(ev.periodId, periodRecord.id));
      if (!selectedEvents.length) { toast('Giai đoạn này chưa có sự kiện được công bố.', 'error'); return; }
      try { const course = store.add('courses', { title: form.elements.title.value.trim(), description: `Bộ tự ôn cá nhân về ${periodRecord.name}.`, grade: store.find('classes', user().classId)?.grade || '12', periodId: periodRecord.id, classIds: [], teacherId: null, ownerId: user().id, scope: scopeOf(periodRecord), grades: periodRecord.grades, image: periodRecord.image || '', sequential: false, status: 'published', lessons: selectedEvents.map(ev => ({ id: `event-${ev.id}`, title: ev.name, description: ev.desc, eventIds: [ev.id] })) }); closeModal(); toast('Bộ tự ôn đã sẵn sàng'); tab = 'self'; chosen = course.id; draw(); } catch (error) { toast(error.message, 'error'); }
    }); } });
  }
  function detail(course, lessonId) {
    let joined = enrollment(course.id);
    if (!joined) { try { joined = store.add('enrollments', { userId: user().id, courseId: course.id, completedLessonIds: [], lastLessonId: course.lessons?.[0]?.id || null }); } catch (error) { toast(error.message, 'error'); joined = { completedLessonIds: [] }; } }
    const lessons = course.lessons || [], completed = new Set((joined.completedLessonIds || []).map(String));
    const canOpen = i => !course.sequential || !i || lessons.slice(0, i).every(l => completed.has(String(l.id)));
    let index = lessons.findIndex(l => eq(l.id, lessonId || qp().get('lesson') || joined.lastLessonId));
    if (index < 0 || !canOpen(index)) index = Math.max(0, lessons.findIndex(l => !completed.has(String(l.id))));
    const lesson = lessons[index], percent = Math.round(completed.size / Math.max(1, lessons.length) * 100);
    root.innerHTML = `<div class='st-course-detail-top'><button class='btn btn-soft' id='back-courses'>← Tất cả khóa học</button><span class='pill'>${course.ownerId ? 'Bộ tự ôn cá nhân' : 'Khóa học của lớp'}</span></div>${pageHeader(course.title, course.description || periodName(course.periodId))}<div class='st-course-detail'><aside class='card st-lesson-list'><div class='st-lesson-heading'><h2>Nội dung khóa học</h2><div class='st-progress-label'><span>${completed.size}/${lessons.length} bài hoàn thành</span><strong>${percent}%</strong></div><div class='progress-bar'><span style='width:${percent}%'></span></div></div>${lessons.map((l, i) => `<button class='st-lesson-row ${i === index ? 'active' : ''}' data-lesson='${esc(l.id)}' ${canOpen(i) ? '' : 'disabled'}><span class='st-lesson-number ${completed.has(String(l.id)) ? 'done' : ''}'>${completed.has(String(l.id)) ? icon('check', 16) : canOpen(i) ? i + 1 : icon('lock', 15)}</span><span><strong>${esc(l.title)}</strong><small>${completed.has(String(l.id)) ? 'Đã hoàn thành' : canOpen(i) ? 'Bài học trực quan' : 'Hoàn thành bài trước để mở'}</small></span></button>`).join('')}</aside><section class='card st-lesson-content'>${lesson ? `<div class='st-lesson-cover'>${historyArt(course)}<span>BÀI ${index + 1}</span></div><div class='st-lesson-body'><span class='eyebrow'>${esc(periodName(course.periodId))}</span><h2>${esc(lesson.title)}</h2><p class='st-prose'>${prose(lesson.description)}</p><div class='st-lesson-events'>${(lesson.eventIds || []).map(id => store.find('events', id)).filter(ev => ev && !ev.archived && ev.status !== 'draft').map(ev => `<button data-lesson-event='${esc(ev.id)}'><span class='st-year-badge'>${esc(yearLabel(ev.year))}</span><div><strong>${esc(ev.name)}</strong><span>${esc(ev.location || 'Khám phá bối cảnh và ý nghĩa')}</span></div>${icon('arrow', 17)}</button>`).join('')}</div>${lesson.timelineId ? `<a class='st-text-link' href='student-timeline.html?id=${encodeURIComponent(lesson.timelineId)}'>Mở trục thời gian của bài học →</a>` : ''}<div class='st-lesson-actions'><a class='btn btn-soft' href='student-quiz.html?period=${encodeURIComponent(course.periodId)}'>${icon('quiz', 17)} Ôn tập giai đoạn</a><button class='btn btn-primary' id='complete-lesson' ${completed.has(String(lesson.id)) && !lessons[index + 1] ? 'disabled' : ''}>${icon('check', 17)} ${completed.has(String(lesson.id)) ? lessons[index + 1] ? 'Bài học tiếp theo' : 'Đã hoàn thành khóa học' : 'Đánh dấu hoàn thành'}</button></div></div>` : empty('Khóa học đang được chuẩn bị', 'Giáo viên sẽ bổ sung nội dung bài học sớm.')}</section></div>`;
    root.querySelector('#back-courses').addEventListener('click', () => { chosen = null; syncFilters(); draw(); });
    root.querySelectorAll('[data-lesson]').forEach(b => b.addEventListener('click', () => { try { if (joined.id) store.update('enrollments', joined.id, { lastLessonId: b.dataset.lesson }); history.replaceState(null, '', `student-courses.html?id=${encodeURIComponent(course.id)}&lesson=${encodeURIComponent(b.dataset.lesson)}`); detail(course, b.dataset.lesson); } catch (error) { toast(error.message, 'error'); } }));
    root.querySelectorAll('[data-lesson-event]').forEach(b => b.addEventListener('click', () => showEvent(store.find('events', b.dataset.lessonEvent))));
    root.querySelector('#complete-lesson')?.addEventListener('click', () => { try { completed.add(String(lesson.id)); (lesson.eventIds || []).forEach(markLearned); const next = lessons[index + 1]; if (joined.id) store.update('enrollments', joined.id, { completedLessonIds: [...completed], lastLessonId: next?.id || lesson.id }); toast(next ? 'Đã hoàn thành bài học. Tiếp tục khám phá nhé!' : 'Bạn đã hoàn thành khóa học này!'); history.replaceState(null, '', `student-courses.html?id=${encodeURIComponent(course.id)}&lesson=${encodeURIComponent(next?.id || lesson.id)}`); detail(course, next?.id || lesson.id); } catch (error) { toast(error.message, 'error'); } });
  }
  draw();
}

function feed(root) {
  if (requireStudent(root)) return;
  let query = '', pinned = false, readIds = [];
  const readKey = `timeline.feed.read.${user().id}`;
  try { const value = JSON.parse(localStorage.getItem(readKey) || '[]'); if (Array.isArray(value)) readIds = value; } catch {}
  function draw() {
    const posts = rows('posts').filter(p => visible(p) && (!pinned || p.pinned) && searchMatch(p, query)).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || String(b.createdAt).localeCompare(String(a.createdAt)));
    root.innerHTML = `${pageHeader('Bảng tin lớp học', 'Giữ kết nối, không bỏ lỡ những điều quan trọng.', `<span class='st-class-pill'>${icon('users', 17)} ${esc(className(user().classId))}</span>`)}<div class='st-feed-layout'><div><div class='toolbar'><div class='search-field'>${icon('search', 18)}<input id='feed-search' aria-label='Tìm thông báo lớp' placeholder='Tìm thông báo, nội dung…' value='${esc(query)}'></div><button class='btn ${pinned ? 'btn-primary' : 'btn-soft'}' id='pinned-toggle' aria-pressed='${pinned}'>${icon('flag', 16)} Đã ghim</button></div><div class='st-feed-list'>${posts.length ? posts.map(post => { const author = store.find('users', post.teacherId); const read = readIds.some(id => eq(id, post.id)); const initials = (author?.name || 'GV').split(' ').filter(Boolean).slice(-2).map(s => s[0]).join(''); return `<article class='card st-feed-post'><div class='st-post-author'><span class='avatar'>${esc(initials)}</span><div><strong>${esc(author?.name || 'Giáo viên Lịch sử')}</strong><span>${esc(formatDate(post.createdAt))} · Giáo viên</span></div>${post.pinned ? `<span class='st-pin-label'>${icon('flag', 14)} Đã ghim</span>` : ''}</div><h2>${esc(post.title)}</h2><p class='st-prose'>${prose(post.content)}</p><div class='st-post-footer'><span class='small muted'>${icon('users', 15)} ${esc(post.classIds?.length ? post.classIds.map(className).join(', ') : 'Tất cả lớp học')}</span><button class='btn btn-sm ${read ? 'btn-soft' : ''}' data-read-post='${esc(post.id)}' ${read ? 'disabled' : ''}>${icon('check', 15)} ${read ? 'Đã đọc' : 'Đánh dấu đã đọc'}</button></div></article>`; }).join('') : `<div class='card'>${empty('Chưa có thông báo phù hợp', 'Thông báo từ giáo viên sẽ xuất hiện tại đây.')}</div>`}</div></div><aside class='st-feed-aside'><div class='card'><span class='st-feature-icon purple'>${icon('users', 25)}</span><h2>${esc(className(user().classId))}</h2><p class='muted'>Cùng nhau học Lịch sử, kết nối quá khứ với hiện tại.</p><div class='st-class-facts'><span>Môn học<strong>Lịch sử</strong></span><span>Năm học<strong>2026 – 2027</strong></span><span>Thành viên<strong>${rows('users').filter(u => u.role === 'student' && eq(u.classId, user().classId)).length} học sinh</strong></span></div></div><div class='st-feed-reminder'>${icon('calendar', 26)}<h3>Đừng quên bài được giao</h3><p>Kiểm tra thời hạn và gửi bài làm để nhận phản hồi từ giáo viên.</p><a class='btn btn-primary' href='student-submission.html'>Xem bài tập ${icon('arrow', 16)}</a></div></aside></div>`;
    root.querySelector('#feed-search').addEventListener('input', e => { const pos = e.target.selectionStart; query = e.target.value; draw(); const input = root.querySelector('#feed-search'); input.focus(); input.setSelectionRange(pos, pos); });
    root.querySelector('#pinned-toggle').addEventListener('click', () => { pinned = !pinned; draw(); });
    root.querySelectorAll('[data-read-post]').forEach(b => b.addEventListener('click', () => { try { readIds.push(b.dataset.readPost); localStorage.setItem(readKey, JSON.stringify([...new Set(readIds)])); draw(); toast('Đã đánh dấu thông báo đã đọc'); } catch { toast('Không thể lưu trạng thái đã đọc.', 'error'); } }));
  }
  draw();
}

export async function renderStudent(page, root) {
  clearInterval(quizTimer);
  root.classList.add('student-content');
  const handlers = { 'student-dashboard': dashboard, 'student-timeline': timeline, 'visitor-preview': target => timeline(target, true), 'student-causality': causality, 'student-quiz': quiz, 'student-submission': submissions, 'student-courses': courses, 'student-feed': feed };
  if (handlers[page]) handlers[page](root);
  else root.innerHTML = empty('Không tìm thấy trang học tập', 'Quay về trang chủ để tiếp tục hành trình.', '<a class="btn btn-primary" href="student-dashboard.html">Trang chủ</a>');
}
window.addEventListener('pagehide', () => clearInterval(quizTimer));

function attachmentHtml(files) {
  return (files || []).map(file => { const url = String(file.dataUrl || ''); const safe = ['data:application/pdf;base64,', 'data:image/png;base64,', 'data:image/jpeg;base64,', 'data:image/webp;base64,', 'data:text/plain;base64,', 'data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,'].some(prefix => url.startsWith(prefix)); return safe ? `<a class='st-file-chip' download='${esc(file.name)}' href='${esc(url)}'>${icon('download', 15)} ${esc(file.name)}</a>` : `<span class='st-file-chip'>${icon('file', 15)} ${esc(file.name || 'Tệp đính kèm')}</span>`; }).join('');
}
async function readFiles(files) {
  if (files.length > 3 || files.reduce((n, file) => n + file.size, 0) > 1500000) throw new Error('Tối đa 3 tệp đính kèm, tổng dung lượng 1,5 MB.');
  if (files.some(file => !['pdf', 'png', 'jpg', 'jpeg', 'webp', 'txt', 'docx'].includes(file.name.split('.').pop().toLowerCase()))) throw new Error('Chọn tệp PDF, ảnh, TXT hoặc DOCX.');
  return Promise.all(files.map(file => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({ name: file.name, type: file.type, size: file.size, dataUrl: reader.result }); reader.onerror = () => reject(new Error('Không đọc được tệp. Vui lòng chọn lại.')); reader.readAsDataURL(file); })));
}
function submissions(root) {
  if (requireStudent(root)) return;
  let tab = qp().get('status') === 'done' ? 'done' : 'pending', query = '', type = '';
  function draw() {
    const work = [...assignments().map(a => ({ ...a, kind: 'assignment', submission: submissionFor(a.id) })), ...exams().map(e => ({ ...e, kind: 'exam', submission: mine('quizResults').some(r => eq(r.quizId, e.id)) ? { status: 'submitted' } : null }))];
    const pending = work.filter(a => !a.submission || a.submission.status === 'returned').length;
    const items = work.filter(a => (tab === 'all' || (tab === 'done' ? a.submission && a.submission.status !== 'returned' : !a.submission || a.submission.status === 'returned')) && (!type || type === a.kind) && searchMatch(a, query)).sort((a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')));
    root.innerHTML = `${pageHeader('Bài được giao', 'Theo dõi bài tập, hoàn thành thử thách và nhận phản hồi từ giáo viên.')}<div class='st-work-heading'><div class='tabs'><button class='tab ${tab === 'pending' ? 'active' : ''}' data-work-tab='pending'>Cần làm <span>${pending}</span></button><button class='tab ${tab === 'done' ? 'active' : ''}' data-work-tab='done'>Đã nộp <span>${work.length - pending}</span></button><button class='tab ${tab === 'all' ? 'active' : ''}' data-work-tab='all'>Tất cả</button></div><span class='st-class-pill'>${icon('users', 16)} ${esc(className(user().classId))}</span></div><div class='toolbar'><div class='search-field'>${icon('search', 18)}<input id='work-search' aria-label='Tìm bài được giao' placeholder='Tìm tên bài tập, đề thi…' value='${esc(query)}'></div><select id='work-type' aria-label='Loại bài'><option value=''>Tất cả loại bài</option><option value='assignment' ${type === 'assignment' ? 'selected' : ''}>Bài tập tự luận</option><option value='exam' ${type === 'exam' ? 'selected' : ''}>Đề thi trắc nghiệm</option></select></div><div class='st-work-list'>${items.length ? items.map(a => `<article class='card st-work-card'><div class='st-work-symbol ${a.kind === 'exam' ? 'exam' : ''}'>${icon(a.kind === 'exam' ? 'quiz' : 'file', 25)}</div><div class='st-work-body'><div class='st-inline'><span class='eyebrow'>${a.kind === 'exam' ? 'ĐỀ THI TRẮC NGHIỆM' : 'BÀI TẬP TỰ LUẬN'}</span>${statusPill(workStatus(a, a.submission))}</div><h2>${esc(a.title)}</h2><p class='muted small'>${esc((a.description || '').slice(0, 160))}${(a.description || '').length > 160 ? '…' : ''}</p><div class='st-work-meta'><span>${icon('users', 15)} ${esc(store.find('users', a.teacherId)?.name || 'Giáo viên Lịch sử')}</span><span class='${isPast(a.dueDate) && !a.submission ? 'st-late' : ''}'>${icon('calendar', 15)} ${a.dueDate ? `Hạn ${esc(formatDate(a.dueDate))}` : 'Không giới hạn thời gian'}</span>${a.kind === 'exam' ? `<span>${icon('clock', 15)} ${a.duration || 15} phút</span>` : ''}</div></div><div class='st-work-action'>${a.submission?.status === 'graded' && a.showResult !== false ? `<strong class='st-grade'>${a.submission.score ?? '—'}<small>/10</small></strong>` : ''}${a.kind === 'exam' ? `<a class='btn ${a.submission ? 'btn-soft' : 'btn-primary'}' href='student-quiz.html?exam=${encodeURIComponent(a.id)}'>${a.submission ? 'Xem bài thi' : 'Làm bài'} →</a>` : `<button class='btn ${a.submission ? 'btn-soft' : 'btn-primary'}' data-assignment='${esc(a.id)}'>${a.submission ? 'Xem bài nộp' : 'Làm bài'} →</button>`}</div></article>`).join('') : `<div class='card'>${empty(tab === 'pending' ? 'Bạn đã hoàn thành mọi bài được giao!' : 'Chưa có bài phù hợp', 'Khám phá thêm lịch sử hoặc bắt đầu một lượt ôn tập mới.', '<a class="btn btn-primary" href="student-quiz.html">Ôn tập ngay</a>')}</div>`}</div>`;
    root.querySelectorAll('[data-work-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.workTab; draw(); }));
    root.querySelector('#work-type').addEventListener('change', e => { type = e.target.value; draw(); });
    root.querySelector('#work-search').addEventListener('input', e => { const pos = e.target.selectionStart; query = e.target.value; draw(); const input = root.querySelector('#work-search'); input.focus(); input.setSelectionRange(pos, pos); });
    root.querySelectorAll('[data-assignment]').forEach(b => b.addEventListener('click', () => detail(store.find('assignments', b.dataset.assignment))));
  }
  function detail(a) {
    if (!a || a.status !== 'published' || !visible(a)) return;
    const submission = submissionFor(a.id), tooEarly = a.startDate && !isPast(a.startDate), tooLate = isPast(a.dueDate) && !a.allowLate;
    const editable = !tooEarly && !tooLate && submission?.status !== 'graded';
    const key = `timeline.draft.${user().id}.${a.id}`;
    let draft = ''; try { draft = localStorage.getItem(key) || ''; } catch {}
    openModal({ title: a.title, wide: true, body: `<div class='st-submission-layout'><div><div class='st-inline'>${statusPill(workStatus(a, submission))}<span class='muted small'>${esc(periodName(a.periodId))}</span></div><p class='st-prose'>${prose(a.description)}</p>${a.attachments?.length ? `<div class='st-attached-block'><strong>Tài liệu bài tập</strong><div class='st-file-list'>${attachmentHtml(a.attachments)}</div></div>` : ''}${submission && a.showResult !== false && (submission.score != null || submission.feedback) ? `<div class='st-feedback'><div class='st-inline'>${icon('check', 19)}<strong>Phản hồi từ giáo viên</strong>${submission.score != null ? `<span class='st-feedback-score'>${esc(submission.score)}/10</span>` : ''}</div><p>${prose(submission.feedback || 'Giáo viên đã chấm bài.')}</p></div>` : submission?.status === 'graded' ? '<div class="st-insight">Kết quả đang chờ giáo viên công bố.</div>' : ''}${editable ? `<form id='submission-form'><label class='field'>Bài làm của bạn <span class='muted small'>Tối thiểu 20 ký tự</span><textarea name='content' rows='8' minlength='20' maxlength='20000' required placeholder='Trình bày câu trả lời, lập luận và dẫn chứng lịch sử…'>${esc(draft || submission?.content || '')}</textarea></label><label class='st-upload-box'>${icon('upload', 23)}<strong>Đính kèm bài làm</strong><span>PDF, ảnh, TXT, DOCX · 3 tệp, tổng tối đa 1,5 MB</span><input type='file' name='attachments' multiple accept='.pdf,.png,.jpg,.jpeg,.webp,.txt,.docx' aria-label='Tệp bài làm'></label><div id='st-submit-files' class='st-file-list'>${attachmentHtml(submission?.attachments)}</div><div class='form-actions'><button class='btn btn-soft' type='button' id='save-draft'>${icon('save', 17)} Lưu bản nháp</button><button class='btn btn-primary' type='submit'>${icon('upload', 17)} ${submission ? 'Cập nhật bài nộp' : 'Nộp bài'}</button></div></form>` : `<section class='st-submitted-content'><h3>${submission ? 'Nội dung đã nộp' : 'Thông tin nhận bài'}</h3>${submission ? `<p class='st-prose'>${prose(submission.content)}</p><div class='st-file-list'>${attachmentHtml(submission.attachments)}</div>` : `<div class='st-warning'>${tooEarly ? 'Chưa đến thời gian mở bài tập.' : 'Đã hết hạn nhận bài. Liên hệ giáo viên nếu cần nộp bổ sung.'}</div>`}</section>`}</div><aside class='st-assignment-info'><h3>Thông tin bài tập</h3><dl><dt>Giáo viên</dt><dd>${esc(store.find('users', a.teacherId)?.name || 'Giáo viên')}</dd><dt>Lớp học</dt><dd>${esc(className(user().classId))}</dd><dt>Hạn nộp</dt><dd>${a.dueDate ? esc(formatDate(a.dueDate)) : 'Không giới hạn'}</dd>${submission ? `<dt>Đã nộp lúc</dt><dd>${esc(formatDate(submission.submittedAt || submission.createdAt))}</dd>` : ''}<dt>Nộp muộn</dt><dd>${a.allowLate ? 'Có nhận bài nộp muộn' : 'Không nhận sau hạn nộp'}</dd></dl><div class='st-study-tip'>${icon('book', 22)}<p>Dùng dẫn chứng cụ thể, phân tích nguyên nhân và kết quả thay vì chỉ liệt kê mốc thời gian.</p></div></aside></div>`, onMount(dialog) {
      const form = dialog.querySelector('#submission-form'); if (!form) return;
      form.elements.attachments.addEventListener('change', e => { dialog.querySelector('#st-submit-files').innerHTML = Array.from(e.target.files).map(f => `<span class='st-file-chip'>${icon('file', 15)} ${esc(f.name)}</span>`).join(''); });
      dialog.querySelector('#save-draft').addEventListener('click', () => { try { localStorage.setItem(key, form.elements.content.value); toast('Đã lưu bản nháp trên trình duyệt'); } catch { toast('Không thể lưu bản nháp. Bộ nhớ đã đầy.', 'error'); } });
      form.addEventListener('submit', async e => {
        e.preventDefault(); if (!form.reportValidity()) return;
        const content = form.elements.content.value.trim();
        if (content.length < 20) { toast('Bài làm cần ít nhất 20 ký tự có nội dung.', 'error'); return; }
        if ((a.startDate && !isPast(a.startDate)) || (isPast(a.dueDate) && !a.allowLate)) { toast('Bài tập hiện không nhận bài nộp.', 'error'); return; }
        const button = form.querySelector('button[type=submit]'); button.disabled = true; button.textContent = 'Đang lưu bài…';
        try {
          const selectedFiles = Array.from(form.elements.attachments.files);
          const attachments = selectedFiles.length ? await readFiles(selectedFiles) : submission?.attachments || [];
          const record = { assignmentId: a.id, userId: user().id, content, attachments, status: 'submitted', score: null, feedback: '', submittedAt: new Date().toISOString() };
          submission ? store.update('submissions', submission.id, record) : store.add('submissions', record);
          localStorage.removeItem(key);
          if (a.teacherId) store.notify(a.teacherId, 'Có bài nộp mới', `${user().name} đã nộp bài ${a.title}.`, 'teacher-assignment.html');
          closeModal(); toast('Nộp bài thành công. Bài làm đã được lưu.'); tab = 'done'; draw();
        } catch (error) { toast(error.message, 'error'); button.disabled = false; button.textContent = 'Thử nộp lại'; }
      });
    } });
  }
  draw();
  const target = qp().get('id') || qp().get('assignment');
  if (target) detail(assignments().find(a => eq(a.id, target)));
}

function quiz(root) {
  if (requireStudent(root)) return;
  const examId = qp().get('exam');
  const exam = examId ? store.find('exams', examId) : null;
  const key = `timeline.quiz.${user().id}.${examId || 'practice'}`;
  let period = qp().get('period') || '', count = 5, attempt = null, result = qp().get('result') ? store.find('quizResults', qp().get('result')) : null;
  let scope = qp().get('scope') || (period ? scopeOf(store.find('periods',period)) : ''), grade = qp().get('grade') || '';
  const syncFilters = () => { const p=new URLSearchParams(); if(scope) p.set('scope',scope); if(grade) p.set('grade',grade); if(period) p.set('period',period); history.replaceState(null,'','student-quiz.html' + (p.size ? '?' + p : '')); };
  if (result && !eq(result.userId, user().id)) result = null;
  try { attempt = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { sessionStorage.removeItem(key); }
  if (attempt && (!Array.isArray(attempt.ids) || !attempt.ids.length || !attempt.ids.every(id => store.find('quizQuestions', id)))) attempt = null;
  const save = () => sessionStorage.setItem(key, JSON.stringify(attempt));
  const questions = () => (attempt?.ids || []).map(id => store.find('quizQuestions', id));
  function blocked() {
    if (!examId) return '';
    if (!exam || exam.archived || exam.status !== 'published' || !visible(exam)) return 'Đề thi này chưa được công bố hoặc chưa được giao cho lớp của bạn.';
    if (exam.startDate && !isPast(exam.startDate)) return 'Đề thi chưa đến thời gian mở.';
    if (isPast(exam.dueDate) && !attempt) return 'Đề thi đã hết thời gian nhận bài.';
    return '';
  }
  function start() {
    if (blocked()) { toast(blocked(), 'error'); return; }
    let selected = exam ? (exam.questionIds || []).map(id => store.find('quizQuestions', id)).filter(q => q && !q.archived) : rows('quizQuestions').filter(q => matchesHistory(q,scope,grade) && (!period || eq(q.periodId, period)));
    if (!exam) selected = [...selected].sort(() => Math.random() - .5).slice(0, count === 'all' ? selected.length : Number(count));
    if (!selected.length) { toast('Giai đoạn này chưa có câu hỏi. Hãy chọn giai đoạn khác.', 'error'); return; }
    attempt = { ids: selected.map(q => q.id), answers: {}, index: 0, startedAt: Date.now(), duration: exam ? Number(exam.duration || 15) * 60 : 0 };
    save(); result = null; drawAttempt();
  }
  function finish(force = false) {
    if (!attempt) return;
    const qs = questions(), missing = qs.findIndex(q => !Number.isInteger(attempt.answers[String(q.id)]));
    if (!force && missing >= 0) { attempt.index = missing; save(); drawAttempt(); toast('Hãy trả lời đầy đủ các câu hỏi trước khi nộp bài.', 'error'); return; }
    try {
      const answers = qs.map(q => Number.isInteger(attempt.answers[String(q.id)]) ? attempt.answers[String(q.id)] : -1);
      const correct = qs.filter((q, i) => Number(q.answer) === answers[i]).length;
      result = store.add('quizResults', { userId: user().id, quizId: exam?.id || 'practice', score: Number((correct / qs.length * 10).toFixed(1)), correct, total: qs.length, questionIds: qs.map(q => q.id), answers, startedAt: new Date(attempt.startedAt).toISOString(), submittedAt: new Date().toISOString() });
      qs.forEach((q, i) => { if (Number(q.answer) === answers[i] && q.eventId) markLearned(q.eventId); });
      if (exam?.teacherId) store.notify(exam.teacherId, 'Có bài thi mới', `${user().name} đã hoàn thành ${exam.title}.`, 'teacher-exams.html');
      clearInterval(quizTimer); sessionStorage.removeItem(key); attempt = null;
      toast(force ? 'Hết giờ. Bài làm của bạn đã được lưu.' : 'Đã lưu kết quả ôn tập'); drawResult();
    } catch (error) { toast(error.message, 'error'); }
  }
  function landing() {
    clearInterval(quizTimer);
    const available = rows('quizQuestions').filter(q => matchesHistory(q,scope,grade) && (!period || eq(q.periodId, period))).length;
    const history = mine('quizResults').sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    root.innerHTML = `${pageHeader(exam?.title || 'Trắc nghiệm ôn tập', exam?.description || 'Một chút thử thách mỗi ngày. Hiểu sâu hơn, ghi nhớ lâu hơn.', '<a class="btn btn-soft" href="student-submission.html">Bài được giao</a>')}<div class='st-quiz-intro-layout'><section class='card st-quiz-intro'><span class='st-quiz-emblem'>${icon('quiz', 38)}</span><span class='eyebrow'>${exam ? 'ĐỀ THI ĐƯỢC GIAO' : 'TỰ HỌC THEO CÁCH CỦA BẠN'}</span><h2>${exam ? 'Sẵn sàng để bắt đầu?' : 'Bạn nhớ được bao nhiêu dấu mốc?'}</h2><p class='muted'>${exam ? `Bài thi gồm ${exam.questionIds?.length || 0} câu. Thời gian làm bài ${exam.duration || 15} phút.` : 'Chọn một giai đoạn, trả lời trắc nghiệm và khám phá lời giải thích cho từng câu hỏi.'}</p>${exam ? `<div class='st-exam-facts'><span>${icon('clock', 17)} ${exam.duration || 15} phút</span><span>${icon('quiz', 17)} ${exam.questionIds?.length || 0} câu hỏi</span><span>${icon('calendar', 17)} ${exam.dueDate ? `Hạn ${esc(formatDate(exam.dueDate))}` : 'Không giới hạn ngày'}</span></div>` : `<div class='form-grid'><label class='field'>Phạm vi lịch sử<select id='quiz-scope'>${historyScopeOptions(scope)}</select></label><label class='field'>Khối lớp<select id='quiz-grade'>${historyGradeOptions(grade)}</select></label><label class='field'>Giai đoạn lịch sử<select id='quiz-period'>${options(period,scope,grade)}</select></label><label class='field'>Số câu hỏi<select id='quiz-count'>${[5,3].filter(n=>n<available).map(n=>`<option value='${n}' ${String(count)===String(n)?'selected':''}>${n} câu hỏi</option>`).join('')}<option value='all' ${count==='all' || Number(count)>=available?'selected':''}>Tất cả (${available} câu)</option></select></label></div>`}${blocked() ? `<div class='st-warning'>${esc(blocked())}</div>` : `<button class='btn btn-primary st-start-quiz' id='start-quiz' ${!exam && !attempt && !available ? 'disabled' : ''}>${icon('play', 18)} ${attempt ? 'Tiếp tục bài đang làm' : 'Bắt đầu làm bài'}</button>`}${attempt && !exam ? '<button class="btn btn-soft" id="restart-quiz">Bắt đầu lại</button>' : ''}<p class='st-quiz-note'>${exam ? 'Bài làm được lưu trong phiên trình duyệt. Hết giờ, hệ thống tự nộp.' : 'Giải thích từng đáp án · Lưu kết quả tự động · Theo dõi tiến bộ'}</p></section><aside class='st-quiz-benefits'><div class='card'><span class='st-feature-icon purple'>${icon('book', 25)}</span><h3>Hiểu bối cảnh</h3><p class='muted'>Mỗi đáp án đều gắn với diễn biến và ý nghĩa lịch sử.</p></div><div class='card'><span class='st-feature-icon amber'>${icon('timeline', 25)}</span><h3>Kết nối sự kiện</h3><p class='muted'>Quay lại trục thời gian để nhìn thấy toàn cảnh.</p><a class='st-text-link' href='student-timeline.html'>Khám phá ngay →</a></div></aside></div>${!exam && exams().length ? `<section class='st-section'><div class='st-section-head'><h2>Đề thi được giao</h2></div><div class='grid-3'>${exams().map(e => `<a class='card st-assignment-mini' href='student-quiz.html?exam=${encodeURIComponent(e.id)}'><span class='st-task-icon'>${icon('file', 23)}</span><h3>${esc(e.title)}</h3><p class='muted small'>${e.questionIds?.length || 0} câu · ${e.duration || 15} phút</p><span class='st-text-link'>${isPast(e.dueDate) ? 'Xem thông tin' : 'Làm bài thi'} ${icon('arrow', 15)}</span></a>`).join('')}</div></section>` : ''}<section class='card st-result-history'><div class='card-head'><h2>Lịch sử ôn tập</h2><span class='muted small'>${history.length} lượt làm bài</span></div>${history.length ? `<div class='table-wrap'><table class='data-table'><thead><tr><th>Bài ôn tập</th><th>Thời gian</th><th>Kết quả</th><th></th></tr></thead><tbody>${history.slice(0, 10).map(r => { const ex = store.find('exams', r.quizId); return `<tr><td>${esc(ex?.title || 'Tự luyện Lịch sử')}</td><td>${esc(formatDate(r.createdAt))}</td><td>${ex?.showResult === false ? '<span class="muted">Chờ công bố</span>' : `<strong class='st-score'>${Number(r.score).toFixed(1)}/10</strong> · ${r.correct}/${r.total} đúng`}</td><td><button class='btn btn-sm btn-soft' data-result='${esc(r.id)}'>Xem lại</button></td></tr>`; }).join('')}</tbody></table></div>` : empty('Chưa có lượt ôn tập', 'Kết quả của bạn sẽ xuất hiện sau khi hoàn thành quiz.')}</section>`;
    root.querySelector('#quiz-scope')?.addEventListener('change',e => { scope=e.target.value; period=''; syncFilters(); landing(); });
    root.querySelector('#quiz-grade')?.addEventListener('change',e => { grade=e.target.value; period=''; syncFilters(); landing(); });
    root.querySelector('#quiz-period')?.addEventListener('change', e => { period=e.target.value; syncFilters(); landing(); });
    root.querySelector('#quiz-count')?.addEventListener('change', e => { count = e.target.value; });
    root.querySelector('#start-quiz')?.addEventListener('click', () => attempt ? drawAttempt() : start());
    root.querySelector('#restart-quiz')?.addEventListener('click', () => { attempt = null; sessionStorage.removeItem(key); start(); });
    root.querySelectorAll('[data-result]').forEach(b => b.addEventListener('click', () => { result = store.find('quizResults', b.dataset.result); drawResult(); }));
  }
  function drawAttempt() {
    clearInterval(quizTimer);
    const qs = questions();
    if (!qs.length) { attempt = null; landing(); return; }
    attempt.index = Math.max(0, Math.min(qs.length - 1, Number(attempt.index) || 0));
    const q = qs[attempt.index], answered = qs.filter(x => Number.isInteger(attempt.answers[String(x.id)])).length;
    root.innerHTML = `${pageHeader(exam?.title || 'Luyện tập Lịch sử', 'Bình tĩnh suy nghĩ, mỗi câu hỏi là một cơ hội để hiểu thêm.')}<div class='st-quiz-attempt'><section class='card st-question-card'><div class='st-question-meta'><span class='pill'>Câu ${attempt.index + 1} / ${qs.length}</span><span class='muted small'>${badge(q.difficulty || 'medium')} · ${esc(periodName(q.periodId))}</span></div><div class='st-question-progress'><span style='width:${(attempt.index + 1) / qs.length * 100}%'></span></div><h2>${esc(q.question)}</h2><fieldset class='st-answer-list'><legend class='sr-only'>Chọn một đáp án đúng</legend>${q.options.map((text, i) => `<label class='st-answer ${attempt.answers[String(q.id)] === i ? 'selected' : ''}'><input type='radio' name='quiz-answer' value='${i}' ${attempt.answers[String(q.id)] === i ? 'checked' : ''}><span class='st-option-letter'>${'ABCD'[i]}</span><span>${esc(text)}</span><i>${icon('check', 15)}</i></label>`).join('')}</fieldset><div class='st-question-navigation'><button class='btn btn-soft' id='prev-q' ${attempt.index ? '' : 'disabled'}>← Câu trước</button><span class='muted small'>Đã trả lời ${answered}/${qs.length}</span><button class='btn btn-primary' id='next-q'>${attempt.index === qs.length - 1 ? 'Kiểm tra & nộp bài' : 'Câu tiếp theo →'}</button></div></section><aside class='card st-quiz-sidebar'><div class='st-quiz-clock'>${icon('clock', 21)}<div><span>${attempt.duration ? 'Thời gian còn lại' : 'Thời gian đã làm'}</span><strong id='quiz-clock'>00:00</strong></div></div><h3>Danh sách câu hỏi</h3><div class='st-question-dots'>${qs.map((x, i) => `<button class='${i === attempt.index ? 'current' : ''} ${Number.isInteger(attempt.answers[String(x.id)]) ? 'answered' : ''}' data-q='${i}' aria-label='Câu ${i + 1}'>${i + 1}</button>`).join('')}</div><div class='st-quiz-legend'><span><i></i> Đã trả lời</span><span><i class='blank'></i> Chưa trả lời</span></div><button class='btn btn-primary' id='submit-quiz'>${icon('check', 17)} Nộp bài</button><p class='muted small'>Câu trả lời được lưu tự động trong phiên hiện tại.</p><button class='btn btn-sm' id='quiz-instructions'>Quay lại hướng dẫn</button></aside></div>`;
    root.querySelectorAll('input[name=quiz-answer]').forEach(input => input.addEventListener('change', () => { attempt.answers[String(q.id)] = Number(input.value); save(); drawAttempt(); }));
    root.querySelector('#prev-q').addEventListener('click', () => { attempt.index--; save(); drawAttempt(); });
    root.querySelector('#next-q').addEventListener('click', () => { if (attempt.index === qs.length - 1) finish(); else { attempt.index++; save(); drawAttempt(); } });
    root.querySelector('#submit-quiz').addEventListener('click', () => finish());
    root.querySelector('#quiz-instructions').addEventListener('click', landing);
    root.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { attempt.index = Number(b.dataset.q); save(); drawAttempt(); }));
    const tick = () => { if (!attempt) return; const elapsed = Math.floor((Date.now() - attempt.startedAt) / 1000); let seconds = attempt.duration ? Math.max(0, attempt.duration - elapsed) : elapsed; if (exam?.dueDate) seconds = Math.min(seconds, Math.max(0, Math.floor((new Date(exam.dueDate).getTime() - Date.now()) / 1000))); const clock = root.querySelector('#quiz-clock'); if (clock) { clock.textContent = `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`; clock.classList.toggle('urgent', !!attempt.duration && seconds < 60); } if ((attempt.duration && elapsed >= attempt.duration) || (exam?.dueDate && isPast(exam.dueDate))) finish(true); };
    tick(); if (attempt) quizTimer = setInterval(tick, 1000);
  }
  function drawResult() {
    clearInterval(quizTimer);
    if (!result || !eq(result.userId, user().id)) { landing(); return; }
    const ex = store.find('exams', result.quizId), hidden = ex?.showResult === false;
    const score = Number(result.score), qs = (result.questionIds || []).map(id => store.find('quizQuestions', id));
    root.innerHTML = `${pageHeader('Kết quả bài làm', ex?.title || 'Mỗi lần ôn tập là một bước tiến mới.')}<section class='card st-quiz-result'><div class='st-result-medal'>${icon(hidden ? 'check' : 'flag', 35)}</div><div><span class='eyebrow'>${hidden ? 'ĐÃ NỘP BÀI THÀNH CÔNG' : 'HOÀN THÀNH ÔN TẬP'}</span><h2>${hidden ? 'Bài làm đã được ghi nhận' : score >= 8 ? 'Tuyệt vời! Tiếp tục phát huy nhé.' : 'Cùng ôn lại để nắm chắc hơn nhé.'}</h2><p class='muted'>${hidden ? 'Giáo viên sẽ công bố kết quả sau. Bạn có thể xem lại trong lịch sử bài làm.' : `Bạn đã trả lời đúng ${result.correct}/${result.total} câu hỏi. Đọc giải thích bên dưới để ghi nhớ lâu hơn.`}</p></div>${hidden ? '' : `<div class='st-result-score'><strong>${score.toFixed(1)}</strong><span>/ 10 điểm</span></div>`}</section><div class='st-result-actions'><button class='btn btn-primary' id='again-quiz'>${icon('quiz', 17)} Ôn tập tiếp</button><a class='btn btn-soft' href='student-timeline.html'>${icon('timeline', 17)} Khám phá trục thời gian</a><button class='btn' id='history-quiz'>Lịch sử ôn tập</button></div>${hidden ? '' : `<section class='st-explanations'><div class='st-section-head'><h2>Cùng xem lại từng câu hỏi</h2></div>${qs.map((q, i) => { if (!q) return ''; const answer = Array.isArray(result.answers) ? result.answers[i] : result.answers?.[String(q.id)]; const right = Number(answer) === Number(q.answer); return `<article class='card st-explanation ${right ? 'correct' : 'incorrect'}'><div class='st-explanation-head'><span class='st-answer-state'>${icon(right ? 'check' : 'x', 17)} Câu ${i + 1} · ${right ? 'Chính xác' : 'Cần ôn lại'}</span><span class='muted small'>${badge(q.difficulty || 'medium')}</span></div><h3>${esc(q.question)}</h3><div class='st-explanation-answers'>${q.options.map((text, j) => `<div class='${j === Number(q.answer) ? 'is-correct' : j === Number(answer) ? 'is-incorrect' : ''}'><span>${'ABCD'[j]}</span>${esc(text)}${j === Number(q.answer) ? icon('check', 16) : j === Number(answer) ? icon('x', 16) : ''}</div>`).join('')}</div><div class='st-answer-explanation'>${icon('book', 18)}<p><strong>Vì sao đáp án này đúng?</strong><br>${esc(q.explanation)}</p></div>${q.eventId ? `<a class='st-text-link' href='student-timeline.html?event=${encodeURIComponent(q.eventId)}'>Xem sự kiện trên trục thời gian →</a>` : ''}</article>`; }).join('')}</section>`}`;
    root.querySelector('#again-quiz').addEventListener('click', () => { result = null; landing(); });
    root.querySelector('#history-quiz').addEventListener('click', () => { result = null; landing(); root.querySelector('.st-result-history').scrollIntoView({ behavior: 'smooth' }); });
  }
  result ? drawResult() : landing();
}

function timeline(root, visitor = false) {
  const params = qp(), openingEvent = params.get('event');
  let period = params.get('period') || '';
  let timelineId = params.get('id') || params.get('timeline') || '';
  const initialRecord = openingEvent ? store.find('events', openingEvent) : timelineId ? store.find('timelines', timelineId) : period ? store.find('periods', period) : null;
  let scope = params.has('scope') ? params.get('scope') : scopeOf(initialRecord);
  let grade = params.get('grade') || '', query = '', view = params.get('view') === 'gallery' ? 'gallery' : 'timeline', zoom = 1;
  if (openingEvent && initialRecord) period = String(initialRecord.periodId);
  const year = eventDate;
  function resizeTimeline(next) {
    const rail = root.querySelector('.st-timeline-scroll');
    if (!rail) return;
    const center = rail.scrollLeft ? (rail.scrollLeft + rail.clientWidth / 2 - 136) / Math.round(275 * zoom) : null;
    zoom = Math.min(1.8, Math.max(.7, Math.round(next * 10) / 10));
    draw(center);
  }
  function sync() {
    const next = new URLSearchParams(); next.set('scope', scope);
    if (grade) next.set('grade', grade);
    if (period) next.set('period', period);
    if (timelineId) next.set('id', timelineId);
    if (view !== 'timeline') next.set('view', view);
    history.replaceState(null, '', location.pathname + '?' + next);
  }
  function draw(center = null) {
    const timelines = rows('timelines').filter(t => t.status !== 'draft' && matchesHistory(t, scope, grade));
    const selected = timelines.find(t => eq(t.id, timelineId));
    const items = events().filter(e => matchesHistory(e, scope, grade) && (!period || eq(e.periodId, period)) && (!selected || selected.eventIds?.some(id => eq(id, e.id))) && searchMatch(e, query)).sort(chronological);
    // Uniform spacing keeps a gap of centuries from hiding the next card.
    const step = Math.round(275 * zoom);
    const positions = items.map((_, i) => 136 + i * step);
    const width = (positions.at(-1) || 136) + 136;
    const canvas = `<div class='st-timeline-scroll' tabindex='0' aria-label='Trục thời gian, kéo ngang hoặc dùng phím mũi tên'><div class='st-timeline-track' style='width:${width}px'><div class='st-timeline-axis'></div>${items.map((e, i) => `<div class='st-timeline-item ${i % 2 ? 'bottom' : 'top'}' style='left:${positions[i]}px'><span class='st-node-year'>${esc(year(e))}</span><span class='st-timeline-node ${learned(e.id) ? 'learned' : ''}'>${learned(e.id) ? icon('check', 12) : ''}</span><span class='st-timeline-stem'></span><button class='st-event-card' data-event='${esc(e.id)}'>${historyArt(e, '', i)}<div><span class='small muted'>${esc(e.location || (scopeOf(e) === 'world' ? 'Thế giới' : 'Việt Nam'))}</span><h3>${esc(e.name)}</h3><span class='st-card-read'>Khám phá câu chuyện ${icon('arrow', 14)}</span></div></button></div>`).join('')}</div></div><p class='st-drag-hint'>${icon('arrow', 15)} Kéo ngang để xem tiếp. Khoảng cách giữa các thẻ không biểu thị số năm.</p>`;
    const gallery = `<div class='st-gallery'>${items.map((e, i) => `<button class='st-gallery-card' data-event='${esc(e.id)}'>${historyArt(e, '', i)}<div><span class='st-gallery-year'>${esc(year(e))}</span>${learned(e.id) && !visitor ? '<span class=st-learned-label>✓ Đã học</span>' : ''}<h3>${esc(e.name)}</h3><p>${esc(e.location || periodName(e.periodId))}</p></div></button>`).join('')}</div>`;
    const scopeLabel = scope === 'world' ? 'Lịch sử thế giới' : scope === 'vietnam' ? 'Lịch sử Việt Nam' : 'Lịch sử Việt Nam & thế giới';
    root.innerHTML = `${pageHeader(visitor ? 'Khám phá dòng chảy lịch sử' : 'Trục thời gian', 'Từ Việt Nam đến thế giới: tìm hiểu bối cảnh, diễn biến và ý nghĩa từng dấu mốc.', `<a class='btn btn-soft' href='${visitor ? 'login.html' : 'student-causality.html?scope=' + encodeURIComponent(scope)}'>${icon(visitor ? 'users' : 'network', 17)} ${visitor ? 'Đăng nhập học tập' : 'Xem sơ đồ nhân quả'}</a>`)}<div class='history-scope-tabs' role='group' aria-label='Phạm vi lịch sử'>${[['vietnam','Việt Nam'],['world','Thế giới'],['','Tất cả']].map(([value,label]) => `<button class='btn ${scope === value ? 'btn-primary' : 'btn-soft'}' data-history-scope='${value}' aria-pressed='${scope === value}'>${icon(value === 'world' ? 'globe' : value === 'vietnam' ? 'flag' : 'layers',17)} ${label}<span>${events().filter(e => matchesHistory(e,value,grade)).length}</span></button>`).join('')}</div>${visitor ? '<div class=st-visitor-note><span class=pill>Khám phá miễn phí</span> Chọn phạm vi, khối lớp hoặc chủ đề để tìm một hành trình phù hợp.</div>' : ''}<div class='toolbar st-timeline-toolbar'><div class='search-field'>${icon('search',18)}<input id='event-search' aria-label='Tìm sự kiện' placeholder='Tìm sự kiện, địa điểm…' value='${esc(query)}'></div><select id='history-grade' aria-label='Lọc khối lớp'>${historyGradeOptions(grade)}</select><select id='period-filter' aria-label='Lọc giai đoạn'>${options(period,scope,grade)}</select><select id='timeline-filter' aria-label='Chọn trục thời gian'><option value=''>Tất cả trục thời gian</option>${timelines.map(t => `<option value='${esc(t.id)}' ${eq(t.id,timelineId) ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select><div class='st-view-toggle'><button class='btn btn-icon ${view === 'timeline' ? 'active' : ''}' data-view='timeline' aria-label='Dạng trục thời gian' aria-pressed='${view === 'timeline'}'>${icon('timeline',19)}</button><button class='btn btn-icon ${view === 'gallery' ? 'active' : ''}' data-view='gallery' aria-label='Dạng thư viện ảnh' aria-pressed='${view === 'gallery'}'>${icon('grid',18)}</button></div></div><section class='card st-timeline-card'><div class='st-canvas-heading'><div><span class='eyebrow'>${esc(period ? periodName(period) : scopeLabel)}${grade ? ' · LỚP ' + esc(grade) : ''}</span><h2>${esc(selected?.title || scopeLabel)}</h2><p class='muted small'>${esc(selected?.description || (items.length ? year(items[0]) + ' — ' + year(items.at(-1)) : 'Chọn một chủ đề để bắt đầu'))}</p></div><span class='st-count-label'>${items.length} sự kiện${visitor ? '' : ` · ${items.filter(e => learned(e.id)).length} đã học`}</span></div>${items.length ? view === 'timeline' ? canvas : gallery : empty('Chưa tìm thấy dấu mốc phù hợp','Thử một từ khóa khác hoặc bỏ bớt bộ lọc.',`<button class='btn btn-primary' id='reset-events'>Xóa bộ lọc</button>`)}<div class='st-timeline-foot'><span>${icon('eye',16)} Chọn sự kiện để đọc bối cảnh và nguồn tư liệu</span>${view === 'timeline' ? `<div class='st-zoom-controls'><button class='btn btn-icon btn-sm' id='zoom-out' aria-label='Thu nhỏ trục thời gian' ${zoom <= .7 ? 'disabled' : ''}>−</button><span>${Math.round(zoom * 100)}%</span><button class='btn btn-icon btn-sm' id='zoom-in' aria-label='Phóng to trục thời gian' ${zoom >= 1.8 ? 'disabled' : ''}>+</button><button class='btn btn-sm' id='zoom-reset'>Đặt lại</button></div>` : '<span>Thẻ kiến thức theo trình tự thời gian</span>'}</div></section><div class='st-context-note'>${icon('book',19)}<div><strong>Học để hiểu, không chỉ để nhớ</strong><p>Trục thời gian cho thấy trình tự diễn biến. Mỗi chủ đề có sự kiện, diễn giải và nguồn tham khảo; các quan hệ nhân quả cần được xem trong bối cảnh.</p></div></div>`;
    root.querySelector('#event-search').addEventListener('input',e => { const pos=e.target.selectionStart; query=e.target.value; draw(); const input=root.querySelector('#event-search'); input.focus(); input.setSelectionRange(pos,pos); });
    root.querySelectorAll('[data-history-scope]').forEach(button => button.addEventListener('click',() => { scope=button.dataset.historyScope; period=''; timelineId=''; sync(); draw(); }));
    root.querySelector('#history-grade').addEventListener('change',e => { grade=e.target.value; period=''; timelineId=''; sync(); draw(); });
    root.querySelector('#period-filter').addEventListener('change',e => { period=e.target.value; timelineId=''; sync(); draw(); });
    root.querySelector('#timeline-filter').addEventListener('change',e => { timelineId=e.target.value; period=''; sync(); draw(); });
    root.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click',() => { view=button.dataset.view; sync(); draw(); }));
    root.querySelectorAll('[data-event]').forEach(button => button.addEventListener('click',() => {
      const left = root.querySelector('.st-timeline-scroll')?.scrollLeft || 0;
      showEvent(store.find('events',button.dataset.event), visitor, () => {
        draw();
        const rail = root.querySelector('.st-timeline-scroll');
        if (rail) rail.scrollLeft = left;
      });
    }));
    root.querySelector('#reset-events')?.addEventListener('click',() => { period=''; timelineId=''; grade=''; query=''; sync(); draw(); });
    root.querySelector('#zoom-in')?.addEventListener('click',() => { resizeTimeline(zoom+.2); });
    root.querySelector('#zoom-out')?.addEventListener('click',() => { resizeTimeline(zoom-.2); });
    root.querySelector('#zoom-reset')?.addEventListener('click',() => { resizeTimeline(1); });
    const rail = root.querySelector('.st-timeline-scroll');
    if (rail) {
      enablePan(rail);
      if (center !== null) rail.scrollLeft = 136 + center * step - rail.clientWidth / 2;
    }
  }
  draw();
  if(openingEvent) showEvent(events().find(e => eq(e.id,openingEvent)),visitor,draw);
}

// Native scrolling handles touch and trackpads. Mouse drags start on the canvas.
function enablePan(rail) {
  let drag = null;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button,a')) return;
    drag = { x: e.clientX, y: e.clientY, left: rail.scrollLeft, top: rail.scrollTop };
    rail.setPointerCapture(e.pointerId);
    rail.classList.add('dragging');
  });
  rail.addEventListener('pointermove', e => {
    if (!drag) return;
    rail.scrollLeft = drag.left + drag.x - e.clientX;
    rail.scrollTop = drag.top + drag.y - e.clientY;
  });
  rail.addEventListener('lostpointercapture', () => { drag = null; rail.classList.remove('dragging'); });
  rail.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const dx = { ArrowLeft:-250, ArrowRight:250, Home:-rail.scrollWidth, End:rail.scrollWidth };
    rail.scrollBy({ left:dx[e.key], behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}

function causality(root) {
  let period = qp().get('period') || '', focused = qp().get('event') || '', zoom = 1;
  let scope=qp().get('scope') || (period ? scopeOf(store.find('periods',period)) : ''), grade=qp().get('grade') || '';
  function draw({ center = false, reset = false, scale = zoom } = {}) {
    const old = root.querySelector('.st-causal-scroll');
    const left = reset || !old ? 0 : old.scrollLeft;
    const top = reset || !old ? 0 : old.scrollTop;
    const ratio = scale / zoom;
    zoom = scale;
    const map = new Map(events().filter(e => matchesHistory(e,scope,grade)).map(e => [String(e.id), e]));
    const links = rows('causalityLinks').filter(l => map.has(String(l.fromEventId)) && map.has(String(l.toEventId)) && (!period || eq(l.periodId, period) || eq(map.get(String(l.fromEventId)).periodId, period) || eq(map.get(String(l.toEventId)).periodId, period)));
    const ids = new Set(links.flatMap(l => [String(l.fromEventId), String(l.toEventId)]));
    const nodes = events().filter(e => ids.has(String(e.id))).sort(chronological);
    if (!ids.has(String(focused))) focused = '';
    const trace = new Set(), connected = new Set(focused ? [String(focused)] : []);
    if (focused) for (const direction of ['up', 'down']) {
      const queue = [String(focused)], seen = new Set(queue);
      while (queue.length) { const current = queue.shift(); links.forEach(l => { const from = String(direction === 'up' ? l.toEventId : l.fromEventId), to = String(direction === 'up' ? l.fromEventId : l.toEventId); if (from !== current) return; trace.add(String(l.id)); connected.add(to); if (!seen.has(to)) { seen.add(to); queue.push(to); } }); }
    }
    const positions = new Map(nodes.map((e, i) => [String(e.id), { x: 45 + i * 260, y: i % 2 ? 240 : 70 }]));
    const width = Math.max(900, nodes.length * 260 + 40);
    const chosen = map.get(String(focused));
    const graph = `<div class='st-causal-scroll' tabindex='0' aria-label='Sơ đồ nhân quả, kéo để di chuyển hoặc dùng phím mũi tên'><div class='st-causal-canvas' style='width:${width * zoom}px;height:${450 * zoom}px'><div class='st-causal-inner' style='width:${width}px;transform:scale(${zoom})'><svg class='st-causal-edges' width='${width}' height='450' aria-hidden='true'><defs><marker id='st-causal-arrow' markerWidth='8' markerHeight='8' refX='6' refY='3' orient='auto'><path d='M0,0 L0,6 L7,3 z' fill='#8991c8'/></marker></defs>${links.map(l => { const a = positions.get(String(l.fromEventId)), b = positions.get(String(l.toEventId)); return `<path d='M${a.x + 196} ${a.y + 58} C${a.x + 250} ${a.y + 58} ${b.x - 70} ${b.y + 58} ${b.x - 8} ${b.y + 58}' fill='none' stroke='${trace.has(String(l.id)) ? '#5861cf' : '#c5c9db'}' stroke-width='${trace.has(String(l.id)) ? 3 : 2}' opacity='${focused && !trace.has(String(l.id)) ? '.3' : '1'}' marker-end='url(#st-causal-arrow)'/>`; }).join('')}</svg>${nodes.map(e => { const p = positions.get(String(e.id)); return `<button class='st-causal-node ${eq(focused, e.id) ? 'selected' : ''} ${focused && !connected.has(String(e.id)) ? 'dimmed' : ''}' style='left:${p.x}px;top:${p.y}px' aria-pressed='${eq(focused,e.id)}' data-focus='${esc(e.id)}'><span>${esc(eventDate(e))}</span><strong>${esc(e.name)}</strong><small>${eq(focused, e.id) ? 'Đang truy vết' : 'Chọn để truy vết'} ${icon('arrow', 12)}</small></button>`; }).join('')}</div></div></div>`;
    root.innerHTML = `${pageHeader('Sơ đồ nhân quả', 'Từ một dấu mốc, khám phá những nguyên nhân và hệ quả liên quan.', '<a class="btn btn-soft" href="student-timeline.html">Trục thời gian →</a>')}<div class='toolbar'><select id='causal-scope' aria-label='Phạm vi sơ đồ'>${historyScopeOptions(scope)}</select><select id='causal-grade' aria-label='Khối lớp sơ đồ'>${historyGradeOptions(grade)}</select><select id='causal-period' aria-label='Giai đoạn sơ đồ'>${options(period,scope,grade)}</select><select id='causal-event' aria-label='Sự kiện truy vết'><option value=''>Tất cả sự kiện</option>${nodes.map(e => `<option value='${esc(e.id)}' ${eq(e.id, focused) ? 'selected' : ''}>${esc(eventDate(e))} · ${esc(e.name)}</option>`).join('')}</select><button class='btn btn-soft' id='clear-trace'>Toàn bộ sơ đồ</button></div><div class='st-causality-layout'><section class='card st-diagram-card'><div class='st-canvas-heading'><div><span class='eyebrow'>KẾT NỐI ĐỂ THẤU HIỂU</span><h2>Mỗi sự kiện đều có một câu chuyện phía sau</h2></div><span class='st-count-label'>${nodes.length} sự kiện · ${links.length} liên hệ</span></div>${links.length ? graph : empty('Chưa có quan hệ trong giai đoạn này', 'Chọn giai đoạn khác để khám phá.')}<div class='st-timeline-foot'><span>Kéo nền sơ đồ hoặc dùng phím ← → để di chuyển.</span><div class='st-zoom-controls'><button class='btn btn-icon btn-sm' id='causal-minus' aria-label='Thu nhỏ sơ đồ' ${zoom <= .6 ? 'disabled' : ''}>−</button><span>${Math.round(zoom * 100)}%</span><button class='btn btn-icon btn-sm' id='causal-plus' aria-label='Phóng to sơ đồ' ${zoom >= 1.5 ? 'disabled' : ''}>+</button><button class='btn btn-sm' id='causal-reset'>Đặt lại</button></div></div></section><aside class='card st-trace-aside'><span class='st-feature-icon purple'>${icon('network', 25)}</span><h2>${chosen ? esc(chosen.name) : 'Tìm hiểu vì sao'}</h2><p class='muted'>${chosen ? `${esc(eventDate(chosen))} · ${esc(chosen.location || (scopeOf(chosen) === 'world' ? 'Thế giới' : 'Việt Nam'))}` : 'Chọn một sự kiện trên sơ đồ để truy vết chuỗi nguyên nhân và hệ quả.'}</p>${chosen ? `<div class='st-trace-count'><strong>${Math.max(0, connected.size - 1)}</strong><span>sự kiện trong chuỗi liên quan</span></div><p class='st-prose small'>${esc(chosen.significance || chosen.desc)}</p><button class='btn btn-primary' id='causal-detail'>Chi tiết sự kiện</button>` : '<div class="st-trace-guide"><p>1. Chọn một dấu mốc</p><p>2. Theo các mũi tên liên kết</p><p>3. Đọc giải thích bên dưới</p></div>'}</aside></div><section class='card st-relations'><div class='card-head'><h2>Đọc các mối liên hệ</h2><span class='muted small'>${focused ? 'Chuỗi đang được chọn' : 'Toàn bộ quan hệ'}</span></div><div class='st-relation-list'>${links.filter(l => !focused || trace.has(String(l.id))).map(l => `<div class='st-relation-row'><span class='st-relation-line'>${icon('arrow', 19)}</span><div><div><strong>${esc(map.get(String(l.fromEventId)).name)}</strong><span class='st-relation-label'> ${esc(l.label)} </span><strong>${esc(map.get(String(l.toEventId)).name)}</strong></div><p class='muted small'>${esc(l.description || 'Mối liên hệ giải thích bối cảnh và diễn biến, không có nghĩa đây là nguyên nhân duy nhất.')}</p></div></div>`).join('') || '<p class="muted">Chưa có quan hệ phù hợp.</p>'}</div></section>`;
    const rail = root.querySelector('.st-causal-scroll');
    if (rail) {
      enablePan(rail);
      const target = positions.get(String(focused));
      if (target && (center || !old)) {
        rail.scrollLeft = (target.x + 98) * zoom - rail.clientWidth / 2;
        rail.scrollTop = (target.y + 62) * zoom - rail.clientHeight / 2;
      } else {
        rail.scrollLeft = left * ratio + (left ? (ratio - 1) * rail.clientWidth / 2 : 0);
        rail.scrollTop = top * ratio + (top ? (ratio - 1) * rail.clientHeight / 2 : 0);
      }
    }
    const p = new URLSearchParams();
    for (const [key, value] of Object.entries({ scope, grade, period, event: focused })) if (value) p.set(key, value);
    history.replaceState(null, '', location.pathname + (p.size ? '?' + p : ''));
    for (const field of ['scope', 'grade', 'period']) {
      root.querySelector('#causal-' + field).onchange = e => {
        period = field === 'period' ? e.target.value : '';
        if (field === 'scope') scope = e.target.value;
        if (field === 'grade') grade = e.target.value;
        focused = '';
        draw({ reset: true });
        root.querySelector('#causal-' + field).focus({preventScroll:true});
      };
    }
    root.querySelector('#causal-event').onchange = e => { focused = e.target.value; draw({ center: true }); root.querySelector('#causal-event').focus({preventScroll:true}); };
    root.querySelector('#clear-trace').onclick = () => { focused = ''; draw({ reset: true, scale: 1 }); };
    root.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => {
      focused = eq(focused, b.dataset.focus) ? '' : b.dataset.focus;
      draw();
      Array.from(root.querySelectorAll('[data-focus]')).find(node => node.dataset.focus === b.dataset.focus)?.focus({preventScroll:true});
    });
    for (const [id, step] of [['minus', -.15], ['plus', .15], ['reset', 0]]) {
      const selector = '#causal-' + id;
      root.querySelector(selector).onclick = () => {
        draw({ scale: step ? Math.min(1.5, Math.max(.6, Math.round((zoom + step) * 100) / 100)) : 1, center: Boolean(focused), reset: !step });
        root.querySelector(selector).focus({ preventScroll:true });
      };
    }
    root.querySelector('#causal-detail')?.addEventListener('click', () => showEvent(chosen));
  }
  draw();
}

function requireStudent(root) {
  if (user()?.role === 'student') return false;
  root.innerHTML = empty('Không gian học sinh', 'Đăng nhập để lưu bài làm và tiến độ học tập.', '<a class="btn btn-primary" href="login.html">Đăng nhập học sinh</a>');
  return true;
}
function learned(eventId) { return mine('progress').some(p => eq(p.eventId, eventId)); }
function markLearned(eventId) {
  if (user()?.role === 'student' && !learned(eventId)) store.add('progress', { userId: user().id, eventId });
}
function showEvent(event, visitor = false, after) {
  if (!event) return;
  const known = learned(event.id);
  const source = ['https://', 'http://'].some(prefix => String(event.source || '').startsWith(prefix)) ? event.source : null;
  openModal({ title: event.name, wide: true, body: `<div class='st-event-modal'>${eventMedia(event)}<div class='st-event-content'><div class='st-inline'><span class='st-year-badge'>${esc(eventDate(event))}</span><span class='muted small'>${esc(periodName(event.periodId))}</span></div><p class='st-prose'>${prose(event.desc)}</p>${event.significance ? `<div class='st-insight'>${icon('flag')}<div><strong>Ý nghĩa lịch sử</strong><p>${prose(event.significance)}</p></div></div>` : ''}<p class='muted small'>${esc(event.location || 'Địa điểm chưa xác định')} ${'· ' + esc(scopeOf(event) === 'world' ? 'Lịch sử thế giới' : 'Lịch sử Việt Nam')}</p>${source ? `<a class='st-text-link' href='${esc(source)}' target='_blank' rel='noopener noreferrer'>Đọc nguồn tư liệu ${icon('arrow', 16)}</a>` : ''}</div></div>`, footer: visitor || user()?.role !== 'student' ? '<a class="btn btn-primary" href="login.html">Đăng nhập để lưu tiến độ</a>' : `<button class='btn btn-primary' id='st-mark-event' ${known ? 'disabled' : ''}>${icon('check', 17)} ${known ? 'Đã học sự kiện này' : 'Đánh dấu đã học'}</button><a class='btn btn-soft' href='student-quiz.html?period=${encodeURIComponent(event.periodId)}'>Ôn tập giai đoạn</a>`, onMount(dialog) { dialog.querySelector('#st-mark-event')?.addEventListener('click', e => { try { markLearned(event.id); e.currentTarget.disabled = true; e.currentTarget.textContent = 'Đã học sự kiện này'; toast('Đã lưu tiến độ học tập'); after?.(); } catch (error) { toast(error.message, 'error'); } }); } });
}
function courseCard(course, i = 0) {
  const percent = progress(course);
  return `<a class='card st-course-card' href='student-courses.html?id=${encodeURIComponent(course.id)}'><div class='st-course-art'>${historyArt(course, '', i)}<span class='st-art-pill'>Lịch sử ${esc(course.grade || course.grades?.join(' / ') || 'THPT')}</span></div><div class='st-course-body'><div class='eyebrow'>${esc(periodName(course.periodId))}</div><h3>${esc(course.title)}</h3><p class='muted small'>${course.lessons?.length || 0} bài học · ${course.sequential ? 'Học tuần tự' : 'Học theo nhịp của bạn'}</p><div class='st-progress-label'><span>Tiến độ học tập</span><strong>${percent}%</strong></div><div class='progress-bar'><span style='width:${percent}%'></span></div><div class='st-course-go'>${percent ? 'Tiếp tục học' : 'Khám phá khóa học'} ${icon('arrow', 17)}</div></div></a>`;
}
function dashboard(root) {
  if (requireStudent(root)) return;
  const pending = assignments().filter(a => !submissionFor(a.id) || submissionFor(a.id).status === 'returned');
  const courses = rows('courses').filter(c => c.status === 'published' && !c.ownerId && visible(c));
  const results = mine('quizResults').filter(result => store.find('exams', result.quizId)?.showResult !== false);
  const avg = results.length ? (results.reduce((sum, r) => sum + Number(r.score), 0) / results.length).toFixed(1) : '—';
  const count = mine('progress').length;
  const percent = Math.min(100, Math.round(count / Math.max(1, events().length) * 100));
  const date = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  root.innerHTML = `<div class='st-dashboard'><div class='st-greeting'><div><div class='eyebrow'>KHÔNG GIAN HỌC TẬP · LỊCH SỬ</div><h1>Chào ${esc(user().name.split(' ').filter(Boolean).slice(-2).join(' '))}, sẵn sàng khám phá?</h1><p class='muted'>${esc(date)} · Mỗi dấu mốc, một câu chuyện đáng nhớ.</p></div><span class='st-class-pill'>${icon('users', 17)} ${esc(className(user().classId))}<span>2026 – 2027</span></span></div>
    <div class='st-dashboard-top'><section class='card st-today'><div class='card-head'><h2>Hôm nay cần làm <span class='st-count'>${pending.length}</span></h2><a class='st-text-link' href='student-submission.html'>Tất cả ${icon('chevron', 15)}</a></div><div class='st-today-list'>${pending.length ? pending.slice(0, 3).map((a, i) => `<a class='st-task-row' href='student-submission.html?id=${encodeURIComponent(a.id)}'><span class='st-task-icon st-task-icon-${i}'>${icon('file', 20)}</span><div><strong>${esc(a.title)}</strong><span>${a.dueDate ? `Hạn ${esc(formatDate(a.dueDate))}` : 'Không giới hạn thời gian'}</span></div>${icon('chevron', 15)}</a>`).join('') : '<div class="st-all-done"><strong>Bạn đã hoàn thành mọi bài tập!</strong><span>Thêm một chút tự học để nhớ lâu hơn nhé.</span></div>'}</div><a class='st-today-footer' href='student-submission.html?status=done'>${icon('check', 17)} Xem bài đã nộp ${icon('arrow', 16)}</a></section>
    <section class='st-study-hero'><span class='st-study-orbit orbit-one'></span><span class='st-study-orbit orbit-two'></span><span class='st-study-icon'>${icon('timeline', 31)}</span><div class='st-hero-overline'>NGƯỢC DÒNG THỜI GIAN</div><h2>Chạm vào quá khứ.<br>Hiểu hơn hôm nay.</h2><p>Kết nối những dấu mốc và khám phá câu chuyện phía sau mỗi sự kiện.</p><a class='btn st-btn-white' href='student-timeline.html'>Khám phá trục thời gian ${icon('arrow', 17)}</a><div class='st-mini-dates'><span>1858</span><i></i><span>1945</span><i></i><span>1975</span></div></section>
    <div class='st-side-widgets'><section class='card st-week-card'><div class='st-inline'><span class='st-widget-icon'>${icon('chart', 20)}</span><h3>Hành trình của bạn</h3></div><div class='st-learning-numbers'><div><strong>${count}</strong><span>Sự kiện đã học</span></div><div><strong>${avg}<small>/10</small></strong><span>Điểm ôn tập TB</span></div></div><div class='st-mini-progress'><div><span>Khám phá lịch sử</span><strong>${percent}%</strong></div><div class='progress-bar'><span style='width:${percent}%'></span></div></div></section><a class='st-quiz-promo' href='student-quiz.html'><span>${icon('quiz', 27)}</span><div><strong>5 phút, thêm kiến thức!</strong><p>Thử sức với quiz Lịch sử</p></div>${icon('arrow', 19)}</a></div></div>
    <section class='st-section'><div class='st-section-head'><div><h2>Tiếp tục hành trình</h2><p class='muted small'>Những bài học đang chờ bạn khám phá.</p></div><a class='st-text-link' href='student-courses.html'>Tất cả khóa học ${icon('arrow', 16)}</a></div><div class='st-course-grid'>${courses.length ? courses.slice(0, 3).map(courseCard).join('') : empty('Chưa có khóa học được giao', 'Bắt đầu một bộ tự ôn riêng của bạn.', '<a class="btn btn-primary" href="student-courses.html?tab=self">Bắt đầu tự học</a>')}</div></section><div class='st-bottom-row'><a class='card st-learning-link' href='student-causality.html'><span class='st-feature-icon purple'>${icon('network', 26)}</span><div><h3>Điều gì đã dẫn đến điều đó?</h3><p class='muted'>Hiểu sự kiện qua những mối liên hệ nhân – quả.</p></div>${icon('arrow', 20)}</a><a class='card st-learning-link' href='student-feed.html'><span class='st-feature-icon amber'>${icon('bell', 25)}</span><div><h3>Kết nối cùng lớp học</h3><p class='muted'>Thông báo và chia sẻ mới nhất từ giáo viên.</p></div>${icon('arrow', 20)}</a></div></div>`;
}

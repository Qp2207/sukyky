import { appPath } from './paths.js';

// Frontend mock repository. All roles share one dataset on this browser origin.
export const DATA_KEY = 'timeline:data:v1';
export const USER_KEY = 'timeline:user:v1';
export const RECOVERY_KEY = 'timeline:data:recovery';

const CORE = ['users', 'periods', 'events', 'timelines', 'causalityLinks', 'quizQuestions', 'quizResults', 'assignments', 'submissions'];
const EXTRA = ['classes', 'courses', 'enrollments', 'exams', 'posts', 'materials', 'notifications', 'progress'];
const COLLECTIONS = [...CORE, ...EXTRA];
const CATALOG_COLLECTIONS = ['periods', 'events', 'timelines', 'causalityLinks', 'quizQuestions', 'courses', 'materials'];
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const subscribers = new Set();
let data = null;
let initialData = null;
let initialization = null;
let currentUserId = null;

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function assertSafe(value) {
  if (!value || typeof value !== 'object') return;
  for (const key of Object.keys(value)) {
    if (FORBIDDEN.has(key)) throw new Error('Dữ liệu chứa tên thuộc tính không được phép.');
    assertSafe(value[key]);
  }
}

function storage() {
  if (!globalThis.localStorage) throw new Error('Trình duyệt không hỗ trợ lưu dữ liệu. Hãy cho phép LocalStorage.');
  return globalThis.localStorage;
}

function collection(name, snapshot = data) {
  if (!snapshot) throw new Error('Dữ liệu chưa sẵn sàng. Hãy tải lại trang.');
  if (!COLLECTIONS.includes(name) || !Array.isArray(snapshot[name])) throw new Error('Không tìm thấy nhóm dữ liệu: ' + name);
  return snapshot[name];
}

function same(a, b) { return String(a) === String(b); }
function exists(snapshot, name, id) { return collection(name, snapshot).some(row => same(row.id, id)); }
function nonempty(value) { return typeof value === 'string' && value.trim().length > 0; }
function validId(value) { return (typeof value === 'number' && Number.isFinite(value) && value > 0) || (typeof value === 'string' && value.length > 0 && value.length <= 120); }
function validYear(value) { return (typeof value === 'number' || nonempty(value)) && Number.isInteger(Number(value)) && Number(value) >= -5000 && Number(value) <= 2100; }
function hasDate(value) { return value !== null && value !== undefined && value !== ''; }
function dateValid(value) {
  if (!hasDate(value)) return true;
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(value);
  if (!match) return false;
  const day = new Date(value.slice(0, 10) + 'T00:00:00Z');
  return day.getUTCFullYear() === Number(match[1]) && day.getUTCMonth() + 1 === Number(match[2]) && day.getUTCDate() === Number(match[3]) && (match[4] === undefined || (Number(match[4]) < 24 && Number(match[5]) < 60 && Number(match[6] || 0) < 60));
}

const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ATTACHMENT_MIMES = new Set([...IMAGE_MIMES, 'application/pdf', 'text/plain', 'text/csv', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'video/mp4', 'video/webm']);

function dataUrl(value, allowed, expectedType) {
  const match = /^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/]*={0,2})$/.exec(value);
  if (!match || !allowed.has(match[1].toLowerCase()) || (expectedType && expectedType.toLowerCase() !== match[1].toLowerCase())) throw new Error('Loại tệp nhúng không được hỗ trợ. Chỉ dùng tệp hình ảnh, tài liệu, âm thanh hoặc video an toàn.');
  if (value.length > 4000000) throw new Error('Tệp nhúng quá lớn. Vui lòng dùng tệp dưới 3 MB.');
  return value;
}

function resource(value, allowImage = false) {
  if (value === undefined || value === null || value === '') return value;
  if (typeof value !== 'string' || value.length > 4000000 || /[\u0000-\u001f\u007f\\]/.test(value)) throw new Error('Đường dẫn tài liệu hoặc hình ảnh không hợp lệ.');
  const normalized = value.trim();
  if (allowImage && normalized.startsWith('data:')) return dataUrl(normalized, IMAGE_MIMES);
  if (/^https?:\/\//i.test(normalized)) {
    let parsed;
    try { parsed = new URL(normalized); } catch { throw new Error('Đường dẫn web không hợp lệ.'); }
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) throw new Error('Đường dẫn web phải dùng HTTP hoặc HTTPS và không chứa thông tin đăng nhập.');
    return normalized;
  }
  if (normalized.startsWith('/') && !normalized.startsWith('//')) return appPath(normalized);
  if (/^assets\/[a-zA-Z0-9_./-]+(?:[?#][^\s]*)?$/.test(normalized)) return appPath(normalized);
  // Keep imported page basenames within this deployment's base path.
  if (/^[a-zA-Z0-9_-]+\.html(?:[?#][^\s]*)?$/.test(normalized)) return appPath(normalized);
  throw new Error('Đường dẫn chỉ được dùng HTTP, HTTPS hoặc đường dẫn nội bộ bắt đầu bằng /.');
}

function requireText(row, key, label) {
  if (!nonempty(row[key])) throw new Error('Vui lòng nhập ' + label + '.');
  if (row[key].length > 100000) throw new Error(label + ' quá dài.');
}

function ref(snapshot, name, id, label, optional = false) {
  if (optional && (id === '' || id === null || id === undefined)) return;
  if (!exists(snapshot, name, id)) throw new Error(label + ' không còn tồn tại. Hãy chọn lại.');
}

function refArray(snapshot, name, ids, label) {
  if (ids === undefined) return;
  if (!Array.isArray(ids)) throw new Error(label + ' phải là một danh sách.');
  if (new Set(ids.map(String)).size !== ids.length) throw new Error(label + ' có phần tử trùng lặp.');
  ids.forEach(id => ref(snapshot, name, id, label));
}

function validateRow(name, row, snapshot) {
  if (!row || typeof row !== 'object' || Array.isArray(row) || !validId(row.id)) throw new Error('Bản ghi ' + name + ' thiếu mã id hợp lệ.');
  for (const key of ['source', 'url', 'href']) if (row[key] !== undefined) row[key] = resource(row[key]);
  if (row.image !== undefined) row.image = resource(row.image, true);
  ['createdAt', 'updatedAt', 'startDate', 'dueDate', 'submittedAt', 'date'].forEach(key => {
    if (!dateValid(row[key])) throw new Error('Ngày tháng không hợp lệ: ' + key + '.');
  });
  if (hasDate(row.startDate) && hasDate(row.dueDate) && Date.parse(row.startDate) > Date.parse(row.dueDate)) throw new Error('Hạn nộp phải sau thời gian bắt đầu.');
  if (row.score !== undefined && row.score !== null && (!Number.isFinite(Number(row.score)) || Number(row.score) < 0 || Number(row.score) > 10)) throw new Error('Điểm phải nằm trong khoảng 0 đến 10.');
  if (row.periodId !== undefined) ref(snapshot, 'periods', row.periodId, 'Giai đoạn', true);
  if (row.teacherId !== undefined) {
    ref(snapshot, 'users', row.teacherId, 'Giáo viên', true);
    const teacher = snapshot.users.find(user => same(user.id, row.teacherId));
    if (teacher && !['teacher', 'admin'].includes(teacher.role)) throw new Error('Người phụ trách phải là giáo viên hoặc quản trị viên.');
  }
  if (row.classIds !== undefined) refArray(snapshot, 'classes', row.classIds, 'Lớp học');
  if (row.eventIds !== undefined) refArray(snapshot, 'events', row.eventIds, 'Sự kiện');
  if (row.questionIds !== undefined) refArray(snapshot, 'quizQuestions', row.questionIds, 'Câu hỏi');

  switch (name) {
    case 'users': {
      requireText(row, 'name', 'họ tên');
      if (!nonempty(row.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) throw new Error('Email không hợp lệ.');
      if (!['student', 'teacher', 'admin'].includes(row.role)) throw new Error('Vai trò không hợp lệ.');
      if (snapshot.users.some(other => !same(other.id, row.id) && other.email.toLowerCase() === row.email.toLowerCase())) throw new Error('Email này đã được sử dụng.');
      if (row.password !== undefined && (typeof row.password !== 'string' || row.password.length < 6)) throw new Error('Mật khẩu phải có ít nhất 6 ký tự.');
      ref(snapshot, 'classes', row.classId, 'Lớp học', true);
      break;
    }
    case 'periods':
      requireText(row, 'name', 'tên giai đoạn');
      if (!validYear(row.startYear) || !validYear(row.endYear) || Number(row.startYear) > Number(row.endYear)) throw new Error('Năm bắt đầu phải nhỏ hơn hoặc bằng năm kết thúc và nằm trong khoảng -5000 đến 2100.');
      break;
    case 'events':
      requireText(row, 'name', 'tên sự kiện');
      if (!validYear(row.year)) throw new Error('Năm sự kiện phải là số nguyên hợp lệ.');
      if (row.datePrecision !== undefined && !['day', 'year', 'century'].includes(row.datePrecision)) throw new Error('Độ chính xác của mốc thời gian không hợp lệ.');
      break;
    case 'timelines': requireText(row, 'title', 'tên trục thời gian'); break;
    case 'causalityLinks':
      ref(snapshot, 'events', row.fromEventId, 'Sự kiện nguyên nhân');
      ref(snapshot, 'events', row.toEventId, 'Sự kiện hệ quả');
      if (same(row.fromEventId, row.toEventId)) throw new Error('Hai đầu quan hệ phải là hai sự kiện khác nhau.');
      requireText(row, 'label', 'nhãn quan hệ');
      break;
    case 'quizQuestions':
      requireText(row, 'question', 'nội dung câu hỏi');
      if (!Array.isArray(row.options) || row.options.length !== 4 || row.options.some(option => !nonempty(option))) throw new Error('Câu hỏi cần đủ bốn phương án trả lời.');
      if (!Number.isInteger(Number(row.answer)) || Number(row.answer) < 0 || Number(row.answer) > 3) throw new Error('Hãy chọn một đáp án đúng.');
      ref(snapshot, 'events', row.eventId, 'Sự kiện', true);
      break;
    case 'quizResults':
      ref(snapshot, 'users', row.userId, 'Học sinh');
      if (row.quizId !== 'practice' && row.quizId !== undefined && row.quizId !== null && row.quizId !== '') ref(snapshot, 'exams', row.quizId, 'Đề thi');
      if (!Number.isInteger(Number(row.total)) || Number(row.total) < 1 || !Number.isInteger(Number(row.correct)) || Number(row.correct) < 0 || Number(row.correct) > Number(row.total)) throw new Error('Số câu đúng và tổng số câu không hợp lệ.');
      break;
    case 'assignments': requireText(row, 'title', 'tên bài tập'); break;
    case 'submissions':
      ref(snapshot, 'assignments', row.assignmentId, 'Bài tập');
      ref(snapshot, 'users', row.userId, 'Học sinh');
      if (!nonempty(row.content) && (!Array.isArray(row.attachments) || !row.attachments.length)) throw new Error('Hãy nhập nội dung hoặc đính kèm bài làm.');
      break;
    case 'classes':
      requireText(row, 'name', 'tên lớp');
      break;
    case 'courses':
      requireText(row, 'title', 'tên khóa học');
      if (row.lessons !== undefined && !Array.isArray(row.lessons)) throw new Error('Danh sách bài học không hợp lệ.');
      if (row.lessons) {
        const ids = new Set();
        row.lessons.forEach(lesson => {
          if (!validId(lesson.id) || ids.has(String(lesson.id))) throw new Error('Mã bài học không hợp lệ hoặc bị trùng.');
          ids.add(String(lesson.id));
          requireText(lesson, 'title', 'tên bài học');
          refArray(snapshot, 'events', lesson.eventIds, 'Sự kiện trong bài học');
          ref(snapshot, 'timelines', lesson.timelineId, 'Trục thời gian', true);
        });
      }
      break;
    case 'enrollments': {
      ref(snapshot, 'users', row.userId, 'Học sinh');
      ref(snapshot, 'courses', row.courseId, 'Khóa học');
      const course = snapshot.courses.find(courseRow => same(courseRow.id, row.courseId));
      if (row.completedLessonIds !== undefined && (!Array.isArray(row.completedLessonIds) || row.completedLessonIds.some(id => !course.lessons?.some(lesson => same(lesson.id, id))))) throw new Error('Tiến độ chứa bài học không có trong khóa học.');
      break;
    }
    case 'exams':
      requireText(row, 'title', 'tên đề thi');
      if (row.duration !== undefined && (!Number.isFinite(Number(row.duration)) || Number(row.duration) < 1 || Number(row.duration) > 600)) throw new Error('Thời lượng phải từ 1 đến 600 phút.');
      break;
    case 'posts': requireText(row, 'title', 'tiêu đề bảng tin'); requireText(row, 'content', 'nội dung bảng tin'); break;
    case 'materials': requireText(row, 'title', 'tên học liệu'); break;
    case 'notifications': ref(snapshot, 'users', row.userId, 'Người nhận'); requireText(row, 'title', 'tiêu đề thông báo'); break;
    case 'progress': ref(snapshot, 'users', row.userId, 'Học sinh'); ref(snapshot, 'events', row.eventId, 'Sự kiện'); break;
    default: break;
  }
  if (row.attachments !== undefined) {
    if (!Array.isArray(row.attachments)) throw new Error('Danh sách tệp đính kèm không hợp lệ.');
    row.attachments.forEach(attachment => {
      if (!attachment || typeof attachment !== 'object' || !nonempty(attachment.name)) throw new Error('Tệp đính kèm cần có tên hợp lệ.');
      if (attachment.dataUrl !== undefined) {
        if (typeof attachment.dataUrl !== 'string') throw new Error('Dữ liệu tệp nhúng không hợp lệ.');
        dataUrl(attachment.dataUrl, ATTACHMENT_MIMES, attachment.type);
      }
      if (attachment.url !== undefined) attachment.url = resource(attachment.url);
    });
  }
}

function normalize(raw) {
  assertSafe(raw);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Tệp dữ liệu phải là một đối tượng JSON.');
  const next = clone(raw);
  CORE.forEach(name => { if (!Array.isArray(next[name])) throw new Error('Tệp dữ liệu thiếu danh sách ' + name + '.'); });
  EXTRA.forEach(name => { if (next[name] === undefined) next[name] = []; });
  if (next.settings === undefined) next.settings = { appName: 'Sử Ký Ngày Nay', subject: 'Lịch sử', dark: false };
  if (!next.settings || typeof next.settings !== 'object' || Array.isArray(next.settings)) throw new Error('Cấu hình không hợp lệ.');
  if (!next.settings.appName || next.settings.appName === 'TimeLine') next.settings.appName = 'Sử Ký Ngày Nay';
  next.settings.subject = 'Lịch sử';
  if (next.seedCatalogs !== undefined && (!Array.isArray(next.seedCatalogs) || next.seedCatalogs.length > 100 || next.seedCatalogs.some(version => typeof version !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/.test(version)))) throw new Error('Danh sách phiên bản học liệu không hợp lệ.');
  if (next.seedCatalogs) next.seedCatalogs = [...new Set(next.seedCatalogs)];
  next.schemaVersion = 1;
  for (const name of COLLECTIONS) {
    const rows = collection(name, next);
    if (rows.length > 20000) throw new Error('Nhóm ' + name + ' vượt quá giới hạn dữ liệu mô phỏng.');
    const ids = new Set();
    rows.forEach(row => {
      if (!validId(row?.id) || ids.has(String(row.id))) throw new Error('Mã id trong ' + name + ' bị thiếu hoặc trùng.');
      ids.add(String(row.id));
    });
  }
  for (const name of COLLECTIONS) next[name].forEach(row => {
    // Migrate only bundled illustrations; retain uploaded photos and user content.
    if (typeof row.image === 'string') {
      row.image = row.image.replace(/^\/?assets\/history-([1-6])\.svg$/, '/assets/photos/history-$1.jpg')
        .replace(/^\/?assets\/study-illustration\.svg$/, '/assets/photos/history-3.jpg');
    }
    validateRow(name, row, next);
  });
  return next;
}

function catalogVersions(snapshot) {
  return [...new Set(CATALOG_COLLECTIONS.flatMap(name => snapshot[name].map(row => row.catalog).filter(version => typeof version === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/.test(version))))];
}

function catalogReferences(row) {
  const refs = [];
  const add = (name, id) => { if (id !== undefined && id !== null && id !== '') refs.push([name, id]); };
  add('periods', row.periodId);
  add('users', row.teacherId);
  add('events', row.eventId);
  add('events', row.fromEventId);
  add('events', row.toEventId);
  for (const id of row.classIds || []) add('classes', id);
  for (const id of row.eventIds || []) add('events', id);
  for (const id of row.questionIds || []) add('quizQuestions', id);
  for (const lesson of row.lessons || []) {
    add('timelines', lesson.timelineId);
    for (const id of lesson.eventIds || []) add('events', id);
  }
  return refs;
}

// Enrich only the original, unchanged lessons from before the THPT release.
// Local edits, archived records and independently supplied media take priority.
function refreshHistoryMetadata(next, template) {
  const metadata = new Set(['grades', 'locator', 'image', 'imageAlt', 'source', 'previousSource', 'previousImage']);
  for (const name of CATALOG_COLLECTIONS) {
    const originals = new Map(template[name].map(row => [row.id, row]));
    for (const row of next[name]) {
      const source = originals.get(row.id);
      if (!source || row.archived || row.catalog !== source.catalog || source.catalog === 'thpt-vn-v1') continue;
      if (Object.keys(source).some(field => !metadata.has(field) && JSON.stringify(row[field]) !== JSON.stringify(source[field]))) continue;
      if (!row.grades && source.grades) row.grades = clone(source.grades);
      if (!row.locator && source.locator) row.locator = clone(source.locator);
      if (source.previousSource && row.source === source.previousSource) row.source = source.source;
      const previous = source.previousImage ? appPath(source.previousImage) : '';
      if ((source.image || source.previousImage) && (row.image === source.image || row.image === previous)) {
        row.image = source.image;
        if (!row.imageAlt && source.imageAlt) row.imageAlt = source.imageAlt;
      }
    }
  }
}

function upgradeCatalogs(snapshot, template) {
  const pending = catalogVersions(template).filter(version => !(snapshot.seedCatalogs || []).includes(version));
  const preview = snapshot.contentVersion === 'thpt-vn-v1' && template.contentVersion === 'thpt-vn-v1.1';
  if (!pending.length && !preview) return null;
  const next = clone(snapshot), additions = [], blocked = new Set();
  if (pending.includes('thpt-vn-v1') || preview) refreshHistoryMetadata(next, template);
  const key = (name, id) => name + ':' + String(id);
  for (const name of CATALOG_COLLECTIONS) for (const source of template[name].filter(row => pending.includes(row.catalog))) {
    const existing = next[name].find(row => same(row.id, source.id));
    if (existing) {
      // An archived or edited catalog row is still the user's chosen copy.
      if (existing.catalog !== source.catalog) blocked.add(key(name, source.id));
      continue;
    }
    if (next[name].length >= 20000) { blocked.add(key(name, source.id)); continue; }
    const row = clone(source);
    next[name].push(row);
    additions.push({ name, row });
  }
  // Imported datasets can have different teachers or conflicting ids. Skip only
  // affected new rows and their dependants, without changing existing records.
  let removed;
  do {
    removed = false;
    for (let index = additions.length - 1; index >= 0; index--) {
      const { name, row } = additions[index];
      try {
        if (catalogReferences(row).some(([target, id]) => blocked.has(key(target, id)))) throw new Error('Catalog reference conflict');
        validateRow(name, row, next);
      } catch {
        next[name] = next[name].filter(item => item !== row);
        blocked.add(key(name, row.id));
        additions.splice(index, 1);
        removed = true;
      }
    }
  } while (removed);
  next.seedCatalogs = [...new Set([...(snapshot.seedCatalogs || []), ...pending])];
  if (template.contentVersion) next.contentVersion = template.contentVersion;
  return { snapshot: normalize(next), skipped: blocked.size };
}

function publish() {
  subscribers.forEach(callback => {
    try { callback(); } catch (error) { console.error('Sử Ký Ngày Nay subscriber:', error); }
  });
}

function persist(next) {
  assertSafe(next);
  const serialized = JSON.stringify(next);
  try { storage().setItem(DATA_KEY, serialized); }
  catch { throw new Error('Không thể lưu dữ liệu. Bộ nhớ trình duyệt có thể đã đầy; hãy giảm dung lượng tệp đính kèm hoặc xuất bản sao lưu.'); }
  data = next;
  publish();
}

export const store = {
  recoveryMessage: '',
  async init() {
    if (data) return clone(data);
    if (initialization) return initialization;
    initialization = (async () => {
      const response = await fetch(new URL('../db.json', import.meta.url), { cache: 'no-cache' });
      if (!response.ok) throw new Error('Không tải được dữ liệu mẫu. Hãy kiểm tra server và thử lại.');
      initialData = normalize(await response.json());
      initialData.seedCatalogs = [...new Set([...(initialData.seedCatalogs || []), ...catalogVersions(initialData)])];
      const saved = storage().getItem(DATA_KEY);
      let next = clone(initialData);
      let validSaved = false;
      if (saved) {
        try { next = normalize(JSON.parse(saved)); validSaved = true; }
        catch {
          this.recoveryMessage = 'Dữ liệu lưu trước đó không hợp lệ. Đã mở dữ liệu mẫu và giữ bản gốc tại khóa khôi phục.';
          try { storage().setItem(RECOVERY_KEY, saved); } catch { /* Keep the original key until the next explicit save. */ }
        }
      }
      data = next;
      if (!saved) persist(next);
      else if (validSaved) {
        const upgrade = upgradeCatalogs(next, initialData);
        if (upgrade) {
          try {
            persist(upgrade.snapshot);
            next = upgrade.snapshot;
            if (upgrade.skipped) this.recoveryMessage = 'Một số học liệu mới chưa được thêm do trùng mã hoặc tham chiếu đã thay đổi. Nội dung bạn đã lưu được giữ nguyên.';
          } catch {
            this.recoveryMessage = 'Chưa thể lưu phần học liệu mới vì bộ nhớ trình duyệt đã đầy. Dữ liệu và phiên đăng nhập cũ vẫn được giữ nguyên; hãy xuất bản sao lưu hoặc giải phóng dung lượng rồi tải lại.';
          }
        }
      }
      const storedId = storage().getItem(USER_KEY);
      currentUserId = storedId && next.users.some(row => same(row.id, storedId) && !row.archived && row.active !== false) ? storedId : null;
      return clone(data);
    })();
    try { return await initialization; }
    finally { initialization = null; }
  },
  all(name) { return clone(collection(name)); },
  list(name) { return clone(collection(name).filter(row => !row.archived)); },
  find(name, id) { return clone(collection(name).find(row => same(row.id, id))); },
  add(name, values) {
    assertSafe(values);
    if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('Dữ liệu nhập không hợp lệ.');
    const next = clone(data);
    const rows = collection(name, next);
    const numericIds = rows.map(row => Number(row.id)).filter(Number.isFinite);
    const now = new Date().toISOString();
    const row = { ...clone(values), id: Math.max(0, ...numericIds) + 1, createdAt: now, updatedAt: now, archived: false };
    rows.push(row);
    validateRow(name, row, next);
    persist(next);
    return clone(row);
  },
  update(name, id, patch) {
    assertSafe(patch);
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('Nội dung cập nhật không hợp lệ.');
    const next = clone(data);
    const rows = collection(name, next);
    const index = rows.findIndex(row => same(row.id, id));
    if (index < 0) throw new Error('Không tìm thấy bản ghi để cập nhật.');
    rows[index] = { ...rows[index], ...clone(patch), id: rows[index].id, createdAt: rows[index].createdAt, updatedAt: new Date().toISOString() };
    validateRow(name, rows[index], next);
    persist(next);
    return clone(rows[index]);
  },
  archive(name, id) { return this.update(name, id, { archived: true }); },
  restore(name, id) { return this.update(name, id, { archived: false }); },
  user() {
    if (!data || currentUserId === null) return null;
    const user = data.users.find(row => same(row.id, currentUserId) && !row.archived && row.active !== false);
    if (!user) return null;
    const safeUser = clone(user);
    delete safeUser.password;
    return safeUser;
  },
  setUser(id) {
    const user = collection('users').find(row => same(row.id, id));
    if (!user || user.archived || user.active === false) throw new Error('Tài khoản không tồn tại hoặc đã bị vô hiệu hóa.');
    try { storage().setItem(USER_KEY, String(user.id)); }
    catch { throw new Error('Không thể lưu phiên đăng nhập trên trình duyệt này.'); }
    currentUserId = user.id;
    publish();
    return this.user();
  },
  logout() {
    try { storage().removeItem(USER_KEY); } catch { throw new Error('Không thể kết thúc phiên. Hãy thử lại.'); }
    currentUserId = null;
    publish();
    return null;
  },
  async login(email, password) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = collection('users').find(row => String(row.email).toLowerCase() === normalizedEmail);
    if (!user || user.password !== String(password || '')) throw new Error('Email hoặc mật khẩu chưa đúng.');
    if (user.archived || user.active === false) throw new Error('Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.');
    return this.setUser(user.id);
  },
  async register(values) {
    assertSafe(values);
    const email = String(values.email || '').trim().toLowerCase();
    if (String(values.password || '').length < 8) throw new Error('Mật khẩu đăng ký cần ít nhất 8 ký tự.');
    if (!nonempty(values.name)) throw new Error('Vui lòng nhập họ tên.');
    const role = values.role === 'teacher' ? 'teacher' : 'student';
    const user = this.add('users', { name: values.name.trim(), email, password: String(values.password), role, classId: values.classId || null, active: true, color: '#6473bd', avatar: values.name.trim().split(/\s+/).map(part => part[0]).slice(-2).join('').toUpperCase() });
    return this.setUser(user.id);
  },
  exportData() { return JSON.stringify(data, null, 2); },
  importData(serialized) {
    if (typeof serialized !== 'string' || serialized.length > 12000000) throw new Error('Tệp JSON không hợp lệ hoặc vượt quá 12 MB.');
    let raw;
    try { raw = JSON.parse(serialized); } catch { throw new Error('Không đọc được JSON. Hãy kiểm tra định dạng tệp.'); }
    const next = normalize(raw);
    // Explicit imports choose their own content. Do not silently refill omitted
    // rows on reload; genuinely newer catalog versions can still be installed.
    next.seedCatalogs = [...new Set([...(next.seedCatalogs || []), ...catalogVersions(initialData)])];
    persist(next);
    if (!this.user()) currentUserId = null;
    return clone(data);
  },
  subscribe(callback) {
    if (typeof callback !== 'function') throw new Error('Listener không hợp lệ.');
    subscribers.add(callback);
    return () => subscribers.delete(callback);
  },
  notify(userId, title, message, href = 'notifications.html') {
    return this.add('notifications', { userId, title, message, href, read: false });
  },
  settings() { return clone(data?.settings || {}); },
  updateSettings(patch) {
    assertSafe(patch);
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('Cấu hình không hợp lệ.');
    const next = clone(data);
    next.settings = { ...next.settings, ...clone(patch), subject: 'Lịch sử' };
    persist(next);
    return clone(next.settings);
  },
  reset() {
    if (!initialData) throw new Error('Dữ liệu mẫu chưa sẵn sàng.');
    persist(clone(initialData));
    if (!this.user()) currentUserId = null;
    this.recoveryMessage = '';
    return clone(data);
  }
};

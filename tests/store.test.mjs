import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const seed = JSON.parse(await fs.readFile(new URL('../db.json', import.meta.url), 'utf8'));
let serial = 0;

function memoryStorage() {
  const values = new Map();
  return {
    fail: false,
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (this.fail) throw new Error('QuotaExceededError'); values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

async function fresh(storage = memoryStorage(), template = seed) {
  globalThis.localStorage = storage;
  globalThis.fetch = async () => ({ ok: true, json: async () => structuredClone(template) });
  const module = await import(new URL('../js/store.js?test=' + ++serial, import.meta.url));
  await module.store.init();
  return { ...module, storage };
}

test('seed keeps operational samples and validates the expanded educational catalog', async () => {
  const { store } = await fresh();
  for (const name of ['users', 'periods', 'events', 'timelines', 'causalityLinks', 'quizQuestions', 'quizResults', 'assignments', 'submissions']) {
    assert.ok(store.list(name).length >= 5, name);
    if (['users', 'quizResults', 'assignments', 'submissions'].includes(name)) assert.ok(store.list(name).length <= 8, name);
    store.all(name).forEach(row => assert.ok(row.id && row.createdAt && row.updatedAt));
  }
  assert.equal(store.user(), null);
});

test('writes persist across module reloads and consumers cannot mutate stored values', async () => {
  const { store, storage } = await fresh();
  const input = { name: 'Lớp kiểm thử', grade: 12, schoolYear: '2026 - 2027', teacherId: 2 };
  const added = store.add('classes', input);
  input.name = 'Changed input';
  added.name = 'Changed result';
  assert.equal(store.find('classes', added.id).name, 'Lớp kiểm thử');
  const rows = store.all('classes');
  rows[0].name = 'External mutation';
  assert.notEqual(store.find('classes', 1).name, 'External mutation');
  store.setUser(2);
  const second = await fresh(storage);
  assert.equal(second.store.find('classes', added.id).name, 'Lớp kiểm thử');
  assert.equal(second.store.user().id, 2);
  assert.equal(second.store.user().password, undefined);
});

test('archive retains a recoverable record and restore returns it to active lists', async () => {
  const { store } = await fresh();
  store.archive('events', 1);
  assert.equal(store.list('events').some(row => row.id === 1), false);
  assert.equal(store.all('events').find(row => row.id === 1).archived, true);
  store.restore('events', 1);
  assert.equal(store.list('events').some(row => row.id === 1), true);
});

test('invalid dates, grades, references and self-links fail without altering data', async () => {
  const { store } = await fresh();
  const before = store.exportData();
  assert.throws(() => store.update('submissions', 1, { score: 11 }), /0 đến 10/);
  assert.throws(() => store.update('submissions', 1, { score: -1 }), /0 đến 10/);
  assert.throws(() => store.add('causalityLinks', { fromEventId: 3, toEventId: 3, label: 'test' }), /khác nhau/);
  assert.throws(() => store.add('causalityLinks', { fromEventId: 3, toEventId: 999, label: 'test' }), /không còn tồn tại/);
  assert.throws(() => store.update('assignments', 1, { startDate: '2027-02-01', dueDate: '2027-01-01' }), /Hạn nộp/);
  assert.throws(() => store.update('assignments', 1, { dueDate: 'not-a-date' }), /Ngày tháng/);
  assert.throws(() => store.update('assignments', 1, { dueDate: '2027-02-30T12:00:00Z' }), /Ngày tháng/);
  assert.throws(() => store.update('quizQuestions', 1, { options: ['only one'] }), /bốn phương án/);
  for (const year of ['', null, true, Infinity, 2101, -5001]) assert.throws(() => store.update('events', 1, { year }), /Năm/);
  assert.throws(() => store.update('periods', 1, { startYear: '' }), /Năm/);
  assert.equal(store.exportData(), before);
});

test('failed persistence rolls back writes and does not notify subscribers', async () => {
  const { store, storage } = await fresh();
  const before = store.exportData();
  let notifications = 0;
  const unsubscribe = store.subscribe(() => notifications++);
  storage.fail = true;
  assert.throws(() => store.update('events', 1, { name: 'Không được lưu' }), /Không thể lưu/);
  assert.equal(store.exportData(), before);
  assert.equal(notifications, 0);
  storage.fail = false;
  store.update('events', 1, { name: 'Đã lưu' });
  assert.equal(notifications, 1);
  unsubscribe();
});

test('safe import validates duplicate ids, foreign keys and dangerous keys atomically', async () => {
  const { store } = await fresh();
  const before = store.exportData();
  const duplicate = structuredClone(seed);
  duplicate.events.push(duplicate.events[0]);
  assert.throws(() => store.importData(JSON.stringify(duplicate)), /trùng/);
  const dangling = structuredClone(seed);
  dangling.causalityLinks[0].fromEventId = 9999;
  assert.throws(() => store.importData(JSON.stringify(dangling)), /không còn tồn tại/);
  assert.throws(() => store.importData('{"__proto__":{"polluted":true}}'), /không được phép/);
  assert.throws(() => store.importData('not JSON'), /JSON/);
  assert.equal(store.exportData(), before);
  store.importData(before);
  assert.equal(store.all('events').length, seed.events.length);
});

test('login rejects disabled accounts; register cannot elevate to admin', async () => {
  const { store } = await fresh();
  await assert.rejects(store.login('student@timeline.vn', 'wrong'), /chưa đúng/);
  await assert.rejects(store.login('haphuong@example.test', 'Timeline@123'), /vô hiệu/);
  const teacher = await store.login('TEACHER@timeline.vn', 'Timeline@123');
  assert.equal(teacher.role, 'teacher');
  store.logout();
  const registered = await store.register({ name: 'Người mới', email: 'new@example.test', password: 'Password123', role: 'admin', classId: 1 });
  assert.equal(registered.role, 'student');
  assert.equal(store.user().id, registered.id);
  await assert.rejects(store.register({ name: 'Người trùng', email: 'NEW@example.test', password: 'Password123' }), /đã được sử dụng/);
});

test('import and reset preserve single-subject configuration and recovery copy', async () => {
  const storage = memoryStorage();
  storage.setItem('timeline:data:v1', '{broken JSON');
  const { store, RECOVERY_KEY } = await fresh(storage);
  assert.ok(store.recoveryMessage);
  assert.equal(storage.getItem(RECOVERY_KEY), '{broken JSON');
  store.updateSettings({ subject: 'Toán', dark: true });
  assert.equal(store.settings().subject, 'Lịch sử');
  store.reset();
  assert.equal(store.settings().dark, false);
  assert.equal(store.recoveryMessage, '');
});

test('resource protocols reject executable URLs and normalize safe internal routes', async () => {
  const { store } = await fresh();
  const before = store.exportData();
  for (const source of ['javascript:alert(1)', 'data:text/html;base64,PHNjcmlwdD4=', '//outside.example/image.png', 'blob:https://example.test/abc']) {
    assert.throws(() => store.update('events', 1, { source }), /Đường dẫn/);
  }
  assert.equal(store.exportData(), before);
  const notice = store.notify(1, 'An toàn', 'Nội dung', 'student-dashboard.html');
  assert.equal(notice.href, '/student-dashboard.html');
  const image = 'data:image/png;base64,iVBORw0KGgo=';
  store.update('events', 1, { image });
  assert.equal(store.find('events', 1).image, image);
  assert.throws(() => store.update('events', 1, { image: 'data:image/svg+xml;base64,PHN2Zz4=' }), /Loại tệp/);
  const imported = JSON.parse(store.exportData());
  imported.materials[0].url = 'javascript:alert(1)';
  assert.throws(() => store.importData(JSON.stringify(imported)), /Đường dẫn/);
});

test('attachment MIME allowlist blocks HTML/SVG and permits safe document data URLs', async () => {
  const { store } = await fresh();
  const pdf = { name: 'bai-lam.pdf', type: 'application/pdf', dataUrl: 'data:application/pdf;base64,JVBERi0=' };
  store.update('submissions', 1, { attachments: [pdf] });
  assert.equal(store.find('submissions', 1).attachments[0].name, pdf.name);
  assert.throws(() => store.update('submissions', 1, { attachments: [{ name: 'x.html', type: 'text/html', dataUrl: 'data:text/html;base64,PHNjcmlwdD4=' }] }), /Loại tệp/);
  assert.throws(() => store.update('submissions', 1, { attachments: [{ name: 'x.pdf', type: 'application/pdf', dataUrl: 'data:image/png;base64,aGVsbG8=' }] }), /Loại tệp/);
});

test('legacy browser data migrates stock illustrations while preserving content and session', async () => {
  const storage = memoryStorage();
  const saved = structuredClone(seed);
  saved.seedCatalogs = [...new Set(Object.values(seed).filter(Array.isArray).flatMap(rows => rows.map(row => row.catalog).filter(Boolean)))];
  saved.settings = { ...saved.settings, appName: 'TimeLine', dark: true };
  saved.events.slice(0, 6).forEach((event, i) => { event.image = `${i % 2 ? '' : '/'}assets/history-${i + 1}.svg`; });
  saved.events[0].desc = 'Nội dung giáo viên đã chỉnh sửa và lưu trước khi đổi giao diện.';
  saved.events[6].image = 'https://example.test/teacher-upload.jpg';
  saved.events[7].image = 'data:image/png;base64,iVBORw0KGgo=';
  saved.periods[0].image = 'assets/history-1.svg';
  saved.courses[0].image = '/assets/study-illustration.svg';
  saved.materials[0].image = '/assets/history-6.svg';
  saved.submissions[0].content = 'Bài làm riêng của học sinh cần được giữ nguyên.';
  const original = JSON.stringify(saved);
  storage.setItem('timeline:data:v1', original);
  storage.setItem('timeline:user:v1', String(saved.users[0].id));

  const { store, DATA_KEY, USER_KEY } = await fresh(storage);
  saved.events.slice(0, 6).forEach((event, i) => {
    assert.equal(store.find('events', event.id).image, `/assets/photos/history-${i + 1}.jpg`);
  });
  assert.equal(store.find('periods', saved.periods[0].id).image, '/assets/photos/history-1.jpg');
  assert.equal(store.find('courses', saved.courses[0].id).image, '/assets/photos/history-3.jpg');
  assert.equal(store.find('materials', saved.materials[0].id).image, '/assets/photos/history-6.jpg');
  assert.deepEqual(store.find('events', saved.events[6].id), saved.events[6]);
  assert.deepEqual(store.find('events', saved.events[7].id), saved.events[7]);
  assert.equal(store.find('events', saved.events[0].id).desc, saved.events[0].desc);
  assert.deepEqual(store.find('submissions', saved.submissions[0].id), saved.submissions[0]);
  assert.equal(store.settings().appName, 'Sử Ký Ngày Nay');
  assert.equal(store.settings().dark, true);
  assert.equal(store.user().id, saved.users[0].id);
  assert.equal(storage.getItem(USER_KEY), String(saved.users[0].id));
  assert.equal(storage.getItem(DATA_KEY), original, 'opening a saved dataset does not overwrite the stored original');
  assert.equal(store.recoveryMessage, '');

  store.updateSettings({ dark: false });
  const second = await fresh(storage);
  assert.equal(second.store.find('events', saved.events[0].id).image, '/assets/photos/history-1.jpg');
  assert.equal(second.store.find('submissions', saved.submissions[0].id).content, saved.submissions[0].content);
  assert.equal(second.store.user().id, saved.users[0].id);
});

test('legacy imports fill missing branding and preserve custom app names and images', async () => {
  const { store } = await fresh();
  const imported = structuredClone(seed);
  delete imported.settings.appName;
  imported.events[0].image = '/assets/study-illustration.svg';
  imported.events[1].image = '/assets/custom-history.jpg';
  store.importData(JSON.stringify(imported));
  assert.equal(store.settings().appName, 'Sử Ký Ngày Nay');
  assert.equal(store.find('events', imported.events[0].id).image, '/assets/photos/history-3.jpg');
  assert.equal(store.find('events', imported.events[1].id).image, '/assets/custom-history.jpg');

  imported.settings.appName = 'Không gian của lớp 12A1';
  store.importData(JSON.stringify(imported));
  assert.equal(store.settings().appName, 'Không gian của lớp 12A1');
});

function catalogFixture() {
  const legacy = structuredClone(seed);
  for (const value of Object.values(legacy)) if (Array.isArray(value)) {
    for (let index = value.length - 1; index >= 0; index--) if (value[index]?.catalog) value.splice(index, 1);
  }
  delete legacy.seedCatalogs;
  delete legacy.contentVersion;
  const template = structuredClone(legacy);
  const meta = { catalog: 'world-history-v1', scope: 'world', grades: [12], createdAt: '2026-12-30T00:00:00Z', updatedAt: '2026-12-30T00:00:00Z', archived: false };
  template.periods.push({ ...meta, id: 'world-test-period', name: 'Giai đoạn kiểm thử', startYear: 1945, endYear: 1946 });
  template.events.push(
    { ...meta, id: 'world-test-event-a', periodId: 'world-test-period', name: 'Mốc kiểm thử A', year: 1945, datePrecision: 'year', desc: 'Nội dung kiểm thử cơ chế nâng cấp thư viện.' },
    { ...meta, id: 'world-test-event-b', periodId: 'world-test-period', name: 'Mốc kiểm thử B', year: 1946, datePrecision: 'year', desc: 'Nội dung kiểm thử tham chiếu giữa các học liệu.' }
  );
  template.timelines.push({ ...meta, id: 'world-test-timeline', periodId: 'world-test-period', title: 'Trục kiểm thử', eventIds: ['world-test-event-a', 'world-test-event-b'], teacherId: 2, status: 'published' });
  template.causalityLinks.push({ ...meta, id: 'world-test-link', periodId: 'world-test-period', fromEventId: 'world-test-event-a', toEventId: 'world-test-event-b', label: 'Quan hệ kiểm thử', teacherId: 2 });
  template.quizQuestions.push({ ...meta, id: 'world-test-question', periodId: 'world-test-period', eventId: 'world-test-event-a', question: 'Câu hỏi kiểm thử?', options: ['A', 'B', 'C', 'D'], answer: 0, explanation: 'Giải thích kiểm thử.', teacherId: 2 });
  template.courses.push({ ...meta, id: 'world-test-course', periodId: 'world-test-period', title: 'Khóa kiểm thử', grade: 12, classIds: [], teacherId: 2, status: 'published', lessons: [{ id: 'world-test-lesson', title: 'Bài học kiểm thử', timelineId: 'world-test-timeline', eventIds: ['world-test-event-a'] }] });
  template.contentVersion = 'world-history-v1';
  return { legacy, template };
}

test('catalog upgrade adds referenced content once while preserving saved work, archives and session', async () => {
  const { legacy, template } = catalogFixture();
  legacy.periods.push(structuredClone(template.periods.at(-1)));
  legacy.events.push({ ...template.events.at(-1), name: 'Mốc thế giới đã được chỉnh sửa và lưu trữ', archived: true });
  legacy.events[0].desc = 'Phần giáo viên tự biên soạn cần giữ lại.';
  legacy.events[1].archived = true;
  legacy.timelines[0].title = 'Trục thời gian do lớp chỉnh sửa';
  legacy.submissions[0].content = 'Bài làm riêng của học sinh.';
  legacy.settings.appName = 'Lớp học của tôi';
  const storage = memoryStorage();
  storage.setItem('timeline:data:v1', JSON.stringify(legacy));
  storage.setItem('timeline:user:v1', '2');
  const { store } = await fresh(storage, template);
  assert.deepEqual(store.find('events', legacy.events[0].id), legacy.events[0]);
  assert.equal(store.find('events', legacy.events[1].id).archived, true);
  assert.deepEqual(store.find('submissions', legacy.submissions[0].id), legacy.submissions[0]);
  assert.deepEqual(store.all('progress'), legacy.progress);
  assert.equal(store.find('timelines', legacy.timelines[0].id).title, legacy.timelines[0].title);
  assert.equal(store.settings().appName, 'Lớp học của tôi');
  assert.equal(store.user().id, 2);
  assert.ok(store.find('events', 'world-test-event-a'));
  assert.equal(store.find('events', 'world-test-event-b').name, 'Mốc thế giới đã được chỉnh sửa và lưu trữ');
  assert.equal(store.find('events', 'world-test-event-b').archived, true);
  assert.equal(store.find('courses', 'world-test-course').lessons[0].timelineId, 'world-test-timeline');
  assert.deepEqual(JSON.parse(storage.getItem('timeline:data:v1')).seedCatalogs, ['world-history-v1']);
  store.update('events', 'world-test-event-a', { name: 'Học liệu mới đã được sửa' });
  store.archive('events', 'world-test-event-b');
  const saved = JSON.parse(storage.getItem('timeline:data:v1'));
  saved.quizQuestions = saved.quizQuestions.filter(row => row.id !== 'world-test-question');
  storage.setItem('timeline:data:v1', JSON.stringify(saved));
  const reloaded = await fresh(storage, template);
  assert.equal(reloaded.store.find('events', 'world-test-event-a').name, 'Học liệu mới đã được sửa');
  assert.equal(reloaded.store.find('events', 'world-test-event-b').archived, true);
  assert.equal(reloaded.store.find('quizQuestions', 'world-test-question'), undefined, 'an intentionally omitted catalog row is not resurrected');
  assert.equal(reloaded.store.all('events').length, legacy.events.length + 1);
  assert.equal(reloaded.store.user().id, 2);
});

test('catalog collisions preserve user rows and skip dependent new lessons without dangling references', async () => {
  const { legacy, template } = catalogFixture();
  const custom = { ...legacy.events[0], id: 'world-test-event-a', name: 'Sự kiện riêng trùng mã' };
  legacy.events.push(custom);
  const storage = memoryStorage();
  storage.setItem('timeline:data:v1', JSON.stringify(legacy));
  const { store } = await fresh(storage, template);
  assert.deepEqual(store.find('events', custom.id), custom);
  assert.ok(store.find('events', 'world-test-event-b'), 'unaffected content is added');
  assert.equal(store.find('timelines', 'world-test-timeline'), undefined);
  assert.equal(store.find('courses', 'world-test-course'), undefined);
  assert.equal(store.find('quizQuestions', 'world-test-question'), undefined);
  assert.ok(store.recoveryMessage.includes('trùng mã'));
  const second = await fresh(storage, template);
  assert.equal(second.store.all('events').length, store.all('events').length);
});

test('failed catalog persistence keeps the exact saved copy and usable session, then retries safely', async () => {
  const { legacy, template } = catalogFixture();
  const storage = memoryStorage();
  const original = JSON.stringify(legacy);
  storage.setItem('timeline:data:v1', original);
  storage.setItem('timeline:user:v1', '1');
  storage.fail = true;
  const { store } = await fresh(storage, template);
  assert.equal(storage.getItem('timeline:data:v1'), original);
  assert.equal(storage.getItem('timeline:user:v1'), '1');
  assert.equal(store.find('events', 'world-test-event-a'), undefined);
  assert.equal(store.user().id, 1);
  assert.ok(store.recoveryMessage.includes('Chưa thể lưu'));
  storage.fail = false;
  const retried = await fresh(storage, template);
  assert.ok(retried.store.find('events', 'world-test-event-a'));
  assert.equal(retried.store.user().id, 1);
});

test('THPT refresh adds maps, photos and corrected links without replacing saved work', async () => {
  const legacy = structuredClone(seed);
  for (const [name, rows] of Object.entries(legacy)) if (Array.isArray(rows)) {
    legacy[name] = rows.filter(row => row.catalog !== 'thpt-vn-v1');
    for (const row of legacy[name]) {
      if (!row.catalog) delete row.grades;
      if (row.previousImage) row.image = row.previousImage;
      if (row.previousSource) row.source = row.previousSource;
      if (row.scope === 'world' && ['events', 'courses'].includes(name)) row.image = '';
      for (const key of ['imageAlt', 'previousImage', 'previousSource', 'locator']) delete row[key];
    }
  }
  legacy.seedCatalogs = ['world-history-v1'];
  legacy.contentVersion = 'world-history-v1';
  legacy.events[3].image = '/assets/photos/teacher.jpg';
  legacy.events[4].archived = true;
  legacy.events[5].desc = 'Nội dung đã chỉnh sửa';
  legacy.events[6].updatedAt = '2026-12-29T07:01:00Z';
  const storage = memoryStorage();
  storage.setItem('timeline:data:v1', JSON.stringify(legacy));
  storage.setItem('timeline:user:v1', '2');
  const { store } = await fresh(storage);
  assert.equal(store.all('events').length, seed.events.length);
  assert.equal(store.user().id, 2);
  assert.deepEqual(store.all('progress'), legacy.progress);
  assert.deepEqual(store.all('quizResults'), legacy.quizResults);
  assert.deepEqual(store.find('events', 1).grades, [11]);
  assert.equal(store.find('events', 2).image, '');
  assert.equal(store.find('events', 3).image, seed.events[2].image);
  assert.equal(store.find('events', 4).image, legacy.events[3].image);
  for (const i of [4, 5, 6]) assert.deepEqual(store.find('events', i + 1), legacy.events[i]);
  for (const event of worldRows(seed.events)) {
    const row = store.find('events', event.id);
    assert.equal(row.source, event.source);
    assert.equal(row.image, event.image);
    assert.deepEqual(row.locator, event.locator);
  }
  for (const course of worldRows(seed.courses)) assert.equal(store.find('courses', course.id).image, course.image);
  assert.equal((await fresh(storage)).store.exportData(), store.exportData());
  function worldRows(rows) { return rows.filter(row => row.scope === 'world'); }
});

test('explicit imports retain their chosen catalog and receive only genuinely newer releases', async () => {
  const { legacy, template } = catalogFixture();
  const { store, storage } = await fresh(memoryStorage(), template);
  store.importData(JSON.stringify(legacy));
  assert.equal(store.find('events', 'world-test-event-a'), undefined);
  const second = await fresh(storage, template);
  assert.equal(second.store.find('events', 'world-test-event-a'), undefined);
  const updated = structuredClone(template);
  updated.events.push({ ...template.events.at(-1), id: 'world-release-two', catalog: 'world-history-v2', periodId: 1 });
  updated.contentVersion = 'world-history-v2';
  const third = await fresh(storage, updated);
  assert.ok(third.store.find('events', 'world-release-two'));
  assert.equal(third.store.find('events', 'world-test-event-a'), undefined);
  assert.deepEqual(JSON.parse(third.store.exportData()).seedCatalogs, ['world-history-v1', 'world-history-v2']);
});

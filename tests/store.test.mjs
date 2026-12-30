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

async function fresh(storage = memoryStorage()) {
  globalThis.localStorage = storage;
  globalThis.fetch = async () => ({ ok: true, json: async () => structuredClone(seed) });
  const module = await import(new URL('../js/store.js?test=' + ++serial, import.meta.url));
  await module.store.init();
  return { ...module, storage };
}

test('seed has 5–8 records for all nine required collections and valid references', async () => {
  const { store } = await fresh();
  for (const name of ['users', 'periods', 'events', 'timelines', 'causalityLinks', 'quizQuestions', 'quizResults', 'assignments', 'submissions']) {
    assert.ok(store.list(name).length >= 5 && store.list(name).length <= 8, name);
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
  assert.equal(store.all('events').length, 8);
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

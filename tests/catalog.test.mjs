import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chronological, eventDate, eventMedia, fold, matchesHistory } from '../js/history.js';

const seed = JSON.parse(await fs.readFile(new URL('../db.json', import.meta.url), 'utf8'));
const world = name => seed[name].filter(row => row.catalog === 'world-history-v1');

test('THPT catalog has navigable events, sourced media and review questions for all grades', async () => {
  const credits = JSON.parse(await fs.readFile(new URL('../assets/photos/credits.json', import.meta.url), 'utf8'));
  const images = new Set(credits.map(row => row.file));
  const timelineEvents = new Set(seed.timelines.flatMap(row => row.eventIds));
  for (const grade of [10, 11, 12]) for (const scope of ['vietnam', 'world']) {
    for (const name of ['events', 'quizQuestions', 'courses', 'timelines']) {
      assert.ok(seed[name].some(row => matchesHistory({ scope: 'vietnam', ...row }, scope, grade)), [grade, scope, name].join(' '));
    }
  }
  for (const row of seed.events) {
    assert.ok(timelineEvents.has(row.id), row.name);
    assert.ok(row.grades.length && row.grades.every(g => [10, 11, 12].includes(g)), row.name);
    assert.equal(new URL(row.source).protocol, 'https:');
    assert.ok(row.locator.place);
    assert.match(eventMedia(row), /class="locator-map/);
    await fs.access(new URL('../assets/maps/' + row.locator.region + '.webp', import.meta.url));
    if (row.image) {
      assert.ok(row.imageAlt && images.has(row.image.split('/').at(-1)), row.name);
      await fs.access(new URL('..' + row.image, import.meta.url));
    }
    if (row.date) assert.equal(Number(row.date.slice(0, 4)), row.year, row.name);
  }
  for (const q of seed.quizQuestions.filter(row => row.catalog === 'thpt-vn-v1')) {
    assert.ok(seed.events.some(row => row.id === q.eventId && row.grades.includes(q.grades[0])));
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options[q.answer] && q.explanation.trim());
  }
});

test('Vietnamese dates keep their precision, same-year order and accent-free search', () => {
  assert.equal(eventDate({ year: 1945, date: '1945-09-02' }), '02/09/1945');
  assert.equal(eventDate({ year: -250, dateLabel: 'Khoảng thế kỉ III TCN' }), 'Khoảng thế kỉ III TCN');
  assert.equal(eventDate({ year: -250 }), '250 TCN');
  assert.ok(chronological({ year: 1945, date: '1945-08-19' }, { year: 1945, date: '1945-09-02' }) < 0);
  assert.equal(fold('Đống Đa và Cổ Loa'), 'dong da va co loa');
});

test('world catalog covers all three THPT grades with sourced, correctly dated events', () => {
  const events = world('events');
  assert.ok(events.length >= 40, 'the expanded catalog contains at least forty world history events');
  assert.deepEqual([...new Set(events.flatMap(event => event.grades))].sort(), [10, 11, 12]);
  for (const event of events) {
    assert.ok(event.id.startsWith('world-'), event.id);
    assert.equal(event.scope, 'world', event.id);
    assert.ok(Number.isInteger(event.year) && event.year >= -5000 && event.year <= 2100, event.id);
    assert.ok(event.desc.trim().length >= 30, event.id + ': context');
    assert.ok(event.significance.trim().length >= 20, event.id + ': significance');
    assert.equal(new URL(event.source).protocol, 'https:', event.id + ': source');
    assert.ok(['day', 'year', 'century'].includes(event.datePrecision), event.id);
    if (event.datePrecision === 'day') {
      assert.match(event.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(new Date(event.date + 'T00:00:00Z').getUTCFullYear(), event.year, event.id);
    } else {
      assert.ok(!event.date, event.id + ': approximate dates must not invent a day');
      if (event.datePrecision === 'century') assert.ok(event.dateLabel, event.id + ': explain the approximate date');
    }
  }
  for (const id of [1, 2, 3, 4, 5, 6, 7, 8]) assert.ok(seed.events.some(event => event.id === id), 'retain existing Vietnamese event ' + id);
});

test('world timelines expose every new event and courses connect to usable lessons and quizzes', () => {
  const periods = world('periods'), events = world('events'), timelines = world('timelines'), courses = world('courses'), questions = world('quizQuestions');
  assert.ok(periods.length >= 8);
  assert.ok(timelines.length >= 8);
  assert.ok(courses.length >= 8);
  assert.ok(questions.length >= 24);
  const eventIds = new Set(events.map(event => event.id));
  const timelineIds = new Set(timelines.map(timeline => timeline.id));
  const shownEvents = new Set();
  for (const timeline of timelines) {
    assert.equal(timeline.status, 'published', timeline.id);
    assert.equal(timeline.scope, 'world', timeline.id);
    assert.ok(timeline.eventIds.length >= 4, timeline.id);
    for (const id of timeline.eventIds) {
      assert.ok(eventIds.has(id), timeline.id + ': event ' + id);
      shownEvents.add(id);
    }
  }
  for (const event of events) assert.ok(shownEvents.has(event.id), 'event is discoverable in a timeline: ' + event.id);
  for (const course of courses) {
    assert.equal(course.status, 'published', course.id);
    assert.deepEqual(course.classIds, [], 'world course is available across classes: ' + course.id);
    assert.ok(course.lessons.length >= 2, course.id);
    for (const lesson of course.lessons) {
      assert.ok(lesson.description.trim().length >= 20, lesson.id);
      assert.ok(lesson.eventIds.length, lesson.id);
      for (const id of lesson.eventIds) assert.ok(eventIds.has(id), lesson.id + ': event ' + id);
      if (lesson.timelineId) assert.ok(timelineIds.has(lesson.timelineId), lesson.id + ': timeline');
    }
  }
  for (const question of questions) {
    assert.ok(eventIds.has(question.eventId), question.id);
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options).size, 4);
    assert.ok(question.explanation.trim().length >= 20, question.id);
  }
});

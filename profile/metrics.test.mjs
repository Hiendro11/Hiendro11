import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { activityInsights, hourlyActivity, languageShares, monthlyMomentum, pullRequestInsights, streaks, weekdayRhythm } from './metrics.mjs';

const empty = { count: 0, start: null, end: null };
const day = (date, count = 1) => ({ date, count });

test('empty calendars and inactive years have no streak dates', () => {
  for (const calendar of [[], [day('2025-01-01', 0)]]) {
    assert.deepEqual(streaks(calendar), { total: 0, current: empty, longest: empty });
  }
});

test('streaks span leap days, stop at gaps, and count days rather than events', () => {
  const days = [
    day('2024-03-01', 8), day('2024-02-28'), day('2024-02-29'),
    day('2024-03-04'), day('2024-03-05', 0),
  ];
  const longest = { count: 3, start: '2024-02-28', end: '2024-03-01' };
  assert.deepEqual(streaks(days), {
    total: 11, longest, current: { count: 1, start: '2024-03-04', end: '2024-03-04' },
  });
  assert.deepEqual(streaks([...days, day('2024-03-06', 0)]), { total: 11, longest, current: empty });
});

test('language rounding is stable and small languages share an Other cell group', () => {
  assert.deepEqual(languageShares({ CSS: 0 }), []);
  assert.deepEqual(languageShares({ C: 1, B: 1, A: 1 }), [
    { name: 'A', percent: 34 }, { name: 'B', percent: 33 }, { name: 'C', percent: 33 },
  ]);
  assert.deepEqual(languageShares({ JS: 70, CSS: 20, Go: 6, Ruby: 4 }, 3), [
    { name: 'JS', percent: 70 }, { name: 'CSS', percent: 20 }, { name: 'Other', percent: 10 },
  ]);
  assert.deepEqual(languageShares({ CSS: 1, JS: 999 }), [{ name: 'JS', percent: 100 }]);
});

test('public snapshot covers a full contiguous year and fills the 100-cell grid', async () => {
  const sample = JSON.parse(await readFile(new URL('./snapshot.json', import.meta.url), 'utf8'));
  assert.ok(sample.days.length >= 365 && sample.days.length <= 372);
  const start=Date.parse(sample.days[0].date);
  assert.equal(sample.totalContributions,sample.days.reduce((sum,day)=>sum+day.count,0));
  sample.days.forEach(({ date, level, count }, i) => {
    assert.equal(Date.parse(date), start+i*86_400_000);
    assert.ok(Number.isInteger(level) && level >= 0 && level <= 4);
    assert.equal(level === 0, count === 0);
  });
  assert.equal(languageShares(sample.languages).reduce((sum, s) => sum + s.percent, 0), 100);
});

test('weekday rhythm and monthly momentum summarize contribution calendars accurately', () => {
  const days = [
    { date: '2026-01-05', count: 3 }, // Monday
    { date: '2026-01-12', count: 2 }, // Monday
    { date: '2026-02-01', count: 7 }, // Sunday
    { date: '2026-02-02', count: 0 }, // Monday
  ];
  const week = weekdayRhythm(days);
  assert.equal(week.length, 7);
  assert.deepEqual(week[0], { label: 'Mon', count: 5 });
  assert.deepEqual(week[6], { label: 'Sun', count: 7 });
  const mom = monthlyMomentum(days, 12);
  assert.equal(mom.total, 12);
  assert.equal(mom.activeDays, 3);
  assert.equal(mom.totalDays, 4);
  assert.equal(mom.avgPerActive, 4);
  assert.deepEqual(mom.peak, { key: '2026-02', label: 'Feb', count: 7 });
});

test('activity insights use the configured timezone and rank repository focus', () => {
  const commits = [
    { repo: 'Meow/neyuki', date: '2026-01-01T16:30:00Z' },
    { repo: 'Meow/neyuki', date: '2026-01-02T16:45:00Z' },
    { repo: 'Meow/dots', date: '2026-01-02T04:30:00Z' },
  ];
  assert.deepEqual(activityInsights(commits, 'Asia/Ho_Chi_Minh'), {
    total: 3, night: 2, nightShare: 67, peakHour: { hour: 23, count: 2 },
    focus: { name: 'neyuki', count: 2 },
  });
});

test('hourly activity bins timestamps in UTC+7 and always returns 24 buckets', () => {
  const hours = hourlyActivity([{ date: '2026-01-01T16:30:00Z' }, { date: '2026-01-01T17:10:00Z' }, { date: 'invalid' }], 'Asia/Ho_Chi_Minh');
  assert.equal(hours.length, 24);
  assert.equal(hours[23], 1);
  assert.equal(hours[0], 1);
  assert.equal(hours.reduce((sum, count) => sum + count, 0), 2);
});

test('pull request spotlight counts real items and unique upstream repositories', () => {
  assert.deepEqual(pullRequestInsights([{ repo: 'neyuki-lang/neyuki' }, { repo: 'neyuki-lang/neyuki' }, { repo: 'owner/tool' }]),
    { count: 3, repos: ['neyuki-lang/neyuki', 'owner/tool'] });
});

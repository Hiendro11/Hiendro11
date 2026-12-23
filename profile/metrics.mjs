const dayMs = 86_400_000;
const emptyRun = () => ({ count: 0, start: null, end: null });

// Use the calendar's last date as "today" so cached snapshots stay reproducible.
export function streaks(days) {
  const calendar = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let total = 0;
  let current = emptyRun();
  let longest = emptyRun();
  for (const { date, count } of calendar) {
    total += count;
    if (!count) continue;
    const consecutive = current.end && Date.parse(date) - Date.parse(current.end) === dayMs;
    current = {
      count: consecutive ? current.count + 1 : 1,
      start: consecutive ? current.start : date,
      end: date,
    };
    if (current.count > longest.count) longest = current;
  }
  // Keep yesterday's run alive until the end of the current day.
  if (current.end && Date.parse(calendar.at(-1).date) - Date.parse(current.end) > dayMs) {
    current = emptyRun();
  }
  return { total, current, longest };
}

// Allocate exactly 100 cells, assigning the leftover cells to the largest fractions.
export function languageShares(languages, limit = 6) {
  const sizes = Object.entries(languages)
    .filter(([, bytes]) => Number.isFinite(bytes) && bytes > 0)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b, 'en'));
  if (!sizes.length) return [];
  if (sizes.length > limit) {
    const tail = sizes.splice(limit - 1);
    sizes.push(['Other', tail.reduce((sum, [, bytes]) => sum + bytes, 0)]);
  }
  const total = sizes.reduce((sum, [, bytes]) => sum + bytes, 0);
  const shares = sizes.map(([name, bytes]) => {
    const exact = 100 * bytes / total;
    const percent = Math.floor(exact);
    return { name, percent, remainder: exact - percent };
  });
  const spare = 100 - shares.reduce((sum, share) => sum + share.percent, 0);
  const ranked = [...shares].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < spare; i++) ranked[i].percent++;
  return shares.filter(s => s.percent > 0).map(({ name, percent }) => ({ name, percent }));
}

const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function weekdayRhythm(days) {
  const totals = Array(7).fill(0);
  for (const { date, count } of days) {
    const utcDay = new Date(date).getUTCDay();
    totals[(utcDay + 6) % 7] += count;
  }
  return weekdayLabels.map((label, i) => ({ label, count: totals[i] }));
}

export function monthlyMomentum(days, limit = 12) {
  const calendar = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const buckets = new Map();
  let total = 0;
  let activeDays = 0;
  for (const { date, count } of calendar) {
    const key = date.slice(0, 7);
    buckets.set(key, (buckets.get(key) ?? 0) + count);
    total += count;
    if (count > 0) activeDays++;
  }
  const months = [...buckets.entries()]
    .slice(-limit)
    .map(([key, count]) => ({
      key,
      label: new Date(key + '-01T00:00:00Z').toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      count,
    }));
  const peak = months.reduce((best, item) => item.count > best.count ? item : best, { key: null, label: '-', count: 0 });
  return {
    months,
    peak,
    activeDays,
    totalDays: calendar.length,
    total,
    avgPerActive: activeDays ? +(total / activeDays).toFixed(1) : 0,
  };
}

export function activityInsights(commits, timeZone = 'UTC') {
  const hours = hourlyActivity(commits, timeZone);
  const repos = new Map();
  for (const commit of commits ?? []) {
    const repo = commit.repo?.split('/').at(-1);
    if (repo) repos.set(repo, (repos.get(repo) ?? 0) + 1);
  }
  const total = hours.reduce((sum, count) => sum + count, 0);
  const night = hours.reduce((sum, count, hour) => sum + (hour >= 22 || hour < 6 ? count : 0), 0);
  const peakHour = hours.reduce((best, count, hour) => count > best.count ? { hour, count } : best, { hour: 0, count: 0 });
  const focus = [...repos.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  return { total, night, nightShare: total ? Math.round(night / total * 100) : 0, peakHour, focus: focus ? { name: focus[0], count: focus[1] } : null };
}

export function hourlyActivity(commits, timeZone = 'UTC') {
  const formatter = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hourCycle: 'h23' });
  const hours = Array(24).fill(0);
  for (const commit of commits ?? []) {
    const date = new Date(commit.date);
    if (Number.isNaN(date.valueOf())) continue;
    const hour = Number(formatter.formatToParts(date).find(part => part.type === 'hour')?.value);
    if (Number.isInteger(hour) && hour >= 0 && hour < 24) hours[hour]++;
  }
  return hours;
}

export function pullRequestInsights(pulls, totalCount = pulls?.length ?? 0) {
  const repos = new Set((pulls ?? []).map(pull => pull.repo).filter(Boolean));
  return { count: totalCount, repos: [...repos].sort((a, b) => a.localeCompare(b, 'en')) };
}

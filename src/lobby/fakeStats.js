const DAY_MS = 86400000;

const dayKey = (time) => new Date(time).toISOString().slice(0, 10);

export function fakeStats() {
  const now = Date.now();
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const days = [];
  for (let index = 59; index >= 0; index -= 1) {
    const time = now - index * DAY_MS;
    const weekday = new Date(time).getDay();
    const weekend = weekday === 0 || weekday === 6 ? 1.35 : 1;
    const trend = 14 + (59 - index) * 0.75;
    const active = Math.round(trend * weekend * (0.8 + rand() * 0.4));
    const fresh = Math.round(
      active * (0.55 - (59 - index) * 0.004) * (0.8 + rand() * 0.4),
    );
    const matches = Math.round(active * (0.25 + rand() * 0.2));
    days.push({
      day: dayKey(time),
      active,
      fresh: Math.min(active, fresh),
      matches,
      challenges: Math.round(matches * (0.5 + rand() * 0.4)),
      peak: Math.max(2, Math.round(active * (0.18 + rand() * 0.1))),
    });
  }
  const players = days.reduce((total, row) => total + row.fresh, 0) + 37;
  const last = (count) => days.slice(-count);
  const sumFresh = (count) =>
    last(count).reduce((total, row) => total + row.fresh, 0);
  const today = days[days.length - 1];
  return {
    today: today.day,
    since: now - 59 * DAY_MS,
    online: 9,
    players,
    accounts: Math.round(players * 0.31),
    returned: Math.round(players * 0.38),
    regulars: Math.round(players * 0.11),
    dau: today.active,
    wau: Math.round(
      last(7).reduce((total, row) => total + row.active, 0) * 0.62,
    ),
    mau: Math.round(
      last(30).reduce((total, row) => total + row.active, 0) * 0.41,
    ),
    new1: today.fresh,
    new7: sumFresh(7),
    new30: sumFresh(30),
    buckets: [
      { bucket: "1", n: Math.round(players * 0.62) },
      { bucket: "2-3", n: Math.round(players * 0.2) },
      { bucket: "4-7", n: Math.round(players * 0.09) },
      { bucket: "8-15", n: Math.round(players * 0.06) },
      { bucket: "16+", n: Math.round(players * 0.03) },
    ],
    days,
  };
}

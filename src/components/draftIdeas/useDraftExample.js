import { computed } from "vue";
import { useDraftState } from "../../composables/useDraftState";

const MINE = ["Doctor Strange", "T-Rex", "She-Hulk"];
const FOES = ["Sun Wukong", "Luke Cage", "Medusa"];

export const toneOf = (wr) =>
  wr >= 55 ? "is-win" : wr <= 45 ? "is-lose" : "is-even";

const average = (list) =>
  list.length
    ? Math.round(list.reduce((sum, wr) => sum + wr, 0) / list.length)
    : 50;

export function useDraftExample() {
  const { characters, maps, getWinrate } = useDraftState();

  const byName = (name) =>
    characters.value.find((hero) => hero.name === name && hero.image);
  const pick = (names) => names.map(byName).filter(Boolean);

  const mine = computed(() => pick(MINE));
  const foes = computed(() => pick(FOES));

  const score = (hero, list) => {
    const rates = list.map((foe) => ({
      foe,
      wr: getWinrate(hero.name, foe.name),
    }));
    if (rates.some((item) => item.wr === null || item.wr === undefined)) {
      return null;
    }
    const rounded = rates.map((item) => ({
      ...item,
      wr: Math.round(item.wr),
      tone: toneOf(item.wr),
    }));
    const avg = average(rates.map((item) => item.wr));
    return { hero, rates: rounded, avg, tone: toneOf(avg) };
  };

  const rank = (list, used) =>
    characters.value
      .filter((hero) => hero.image && !used.includes(hero))
      .map((hero) => score(hero, list))
      .filter(Boolean)
      .sort((a, b) => b.avg - a.avg);

  const rows = computed(() =>
    mine.value.map((hero) => score(hero, foes.value)).filter(Boolean),
  );
  const total = computed(() => average(rows.value.map((row) => row.avg)));
  const duels = computed(() =>
    rows.value
      .flatMap((row) => row.rates.map((rate) => ({ hero: row.hero, ...rate })))
      .sort((a, b) => b.wr - a.wr),
  );

  const opened = computed(() => foes.value.slice(0, 2));
  const answers = computed(() => rank(opened.value, opened.value));
  const threats = computed(() =>
    rank(mine.value, [...mine.value, ...foes.value]).slice(0, 3),
  );

  const bestMap = computed(() => {
    const rated = maps.value
      .map((map) => {
        const liked = map.favoredBy || [];
        const hated = map.disfavoredBy || [];
        const helps = mine.value.filter((hero) => liked.includes(hero.name));
        const hurts = foes.value.filter((hero) => hated.includes(hero.name));
        const against =
          mine.value.filter((hero) => hated.includes(hero.name)).length +
          foes.value.filter((hero) => liked.includes(hero.name)).length;
        return {
          map,
          helps,
          hurts,
          value: helps.length + hurts.length - against,
        };
      })
      .sort((a, b) => b.value - a.value);
    return rated[0] || null;
  });

  const ready = computed(
    () =>
      rows.value.length === MINE.length &&
      foes.value.length === FOES.length &&
      answers.value.length > 3 &&
      threats.value.length === 3 &&
      Boolean(bestMap.value),
  );

  return {
    ready,
    mine,
    foes,
    rows,
    total,
    duels,
    opened,
    answers,
    threats,
    bestMap,
  };
}

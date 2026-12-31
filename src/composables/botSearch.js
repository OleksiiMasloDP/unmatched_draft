import { BOT_STYLES } from "../botStyles.js";
import { archetypeWeight } from "../botArchetypes.js";
import { getCard } from "../gameDecks.js";

const other = (seat) => (seat === "p1" ? "p2" : "p1");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const validReply = (prompt, value) => {
  if (prompt.kind === "space") {
    if (value && typeof value === "object") {
      if (value.door) {
        return (prompt.doors || []).some((item) => item.id === value.door);
      }
      return (prompt.boostOptions || []).includes(value.boost);
    }
    return value === null || prompt.options.includes(value);
  }
  if (prompt.kind === "cards") {
    return (
      Array.isArray(value) &&
      value.length >= (prompt.min ?? 0) &&
      value.length <= (prompt.max ?? 99) &&
      value.every((id) => prompt.options.includes(id))
    );
  }
  if (prompt.kind === "confirm") return typeof value === "boolean";
  if (prompt.kind === "choice") {
    return prompt.choices.some((item) => item.value === value);
  }
  return true;
};

export const DEFAULT_WEIGHTS = {
  guide: false,
  hp: 2,
  kidHp: 0.6,
  kidCount: 4,
  card: 3,
  lowHand: 0,
  noDefense: 4,
  noAttack: 3,
  deck: 0,
  fatigue: 2,
  fatiguePass: 1.5,
  reach: 0,
  beatGuard: 2,
  position: 0.7,
  drain: 0,
  threat: 1,
  prior: 1,
  contest: true,
  deals: 24,
  contestWide: 20,
  honest: true,
  taught: true,
  handPlan: 6,
  dig: 2,
  schemeStrict: true,
  schemeMin: 2,
  dodge: true,
  commit: true,
  riderRules: true,
  guardMin: 1,
  rounds: 1,
  archetypes: false,
  tempoAct: 2,
  tempoMove: 1,
  tempoCover: 2,
  tempoTrap: 4,
};

const ACTION_PICKS = [
  "promptSchemeCard",
  "promptAttackCard",
  "promptAttackTarget",
];

const seededRandom = (seed) => {
  let a = (seed + 1) * 0x9e3779b1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const withSeed = (seed, run) => {
  const real = Math.random;
  Math.random = seededRandom(seed);
  try {
    return run();
  } finally {
    Math.random = real;
  }
};

const shuffled = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export const playouts = { count: 0, steps: 0 };

export function createSearch(api) {
  const { engine, game } = api;
  const BUDGET = (bot) => api.weightsOf(bot).budget ?? 1500;
  const SAMPLES = (bot) => api.weightsOf(bot).samples ?? 3;
  const DEPTH = 7;

  const guardLike = (id, seat) => {
    const card = getCard(id);
    return Boolean(card) && card.type !== "attack" && card.type !== "scheme";
  };

  const keptSince = (seat) => {
    const skip = game.skips?.[seat];
    const state = game.players[seat];
    if (!skip || !state) return 0;
    const drawn = Math.max(0, skip.deck - (state.deck || []).length);
    return Math.max(0, Math.min(skip.hand, (state.hand || []).length - drawn));
  };

  const redeal = (bot, order = shuffled) => {
    if ([false, "all"].includes(api.weightsOf(bot).honest)) return;
    const seat = other(bot);
    const state = game.players[seat];
    if (!state) return;
    const size = (state.hand || []).length;
    const pool = order([...(state.hand || []), ...(state.deck || [])].sort());
    const weight = api.weightsOf(bot).skipRead ?? 0;
    const old = weight ? keptSince(seat) : 0;
    if (old) {
      const hand = [];
      for (let i = 0; i < old && pool.length; i++) {
        const marks = pool.map((id) => (guardLike(id, seat) ? weight : 1));
        let roll = Math.random() * marks.reduce((sum, mark) => sum + mark, 0);
        let at = 0;
        while (at < pool.length - 1 && roll >= marks[at]) roll -= marks[at++];
        hand.push(...pool.splice(at, 1));
      }
      hand.push(...pool.splice(0, size - hand.length));
      state.hand = hand;
      state.deck = pool;
      return;
    }
    state.hand = pool.slice(0, size);
    state.deck = pool.slice(size);
  };

  const guardValue = (id) => {
    const card = getCard(id);
    if (!card) return 0;
    const cancel = /cancel/i.test(card.text?.en || "") ? 3 : 0;
    const guard = card.type === "attack" ? 0 : (card.value ?? 0);
    return guard + (card.boost ?? 0) * 0.5 + cancel;
  };
  const worstCase = (list) =>
    [...list].sort((a, b) => guardValue(b) - guardValue(a));

  const features = (bot) => {
    const foe = other(bot);
    const me = game.players[bot];
    const them = game.players[foe];
    const style = api.styleOf(bot);
    const profile = api.profileOf(bot);
    const kidHp = (state) =>
      (state.sidekicks || [])
        .filter((kid) => !kid.down)
        .reduce((sum, kid) => sum + kid.hp, 0);
    const kidCount = (state) =>
      (state.sidekicks || []).filter((kid) => !kid.down).length;
    const aggro = Math.min(2.5, Math.max(0.4, profile.aggro ?? 1));
    const dmgWeight =
      (style === BOT_STYLES.PRESSURE ? 1.25 : 1) * Math.pow(aggro, 0.6);
    const cardWeight = style === BOT_STYLES.PASS ? 1.3 : 1;
    const hand = api.handOf(bot);
    const foeHand = api.handOf(foe);
    const worth = (cards) =>
      cards
        .slice(0, 7)
        .reduce((sum, card) => sum + 0.6 + 0.08 * api.importanceOf(card), 0);
    const floor = Math.min(5, Math.max(3, profile.boostHand ?? 4));
    const edge = api.fatigueEdge(bot) * (profile.fatigue ?? 1);
    const out = {
      hp: me.hp - them.hp * dmgWeight,
      kidHp: kidHp(me) - kidHp(them) * dmgWeight,
      kidCount:
        (kidCount(me) - kidCount(them)) * (1 + 0.25 * (profile.kidFear ?? 0)),
      card: (worth(hand) - worth(foeHand)) * cardWeight,
      lowHand: -Math.max(0, floor - hand.length),
      noDefense: hand.some(api.isDefenseCard) ? 0 : -1,
      noAttack: hand.some(api.isAttackCard) ? 0 : -1,
      deck: me.deck.length - them.deck.length,
      fatigue: style === BOT_STYLES.PASS ? 0 : edge,
      fatiguePass: style === BOT_STYLES.PASS ? edge : 0,
      reach: 0,
      beatGuard: 0,
      position: 0,
      drain: -Math.min(4, foeHand.filter(api.isDefenseCard).length),
    };
    const hero = api.fightersOf(bot).find((item) => item.isHero);
    const foeHero = api.fightersOf(foe).find((item) => item.isHero);
    if (hero && foeHero) {
      const best = hand
        .filter(api.isAttackCard)
        .reduce((top, card) => Math.max(top, card.value ?? 0), 0);
      const reach = api
        .fightersOf(bot)
        .some((fighter) => api.canHit(fighter, fighter.space, foeHero.space));
      if (reach && best) out.reach = best;
      const guard = foeHand
        .filter(api.isDefenseCard)
        .reduce((top, card) => Math.max(top, card.value ?? 0), 0);
      if (reach && best > guard) out.beatGuard = best - guard;
      out.position = api.positionScore(hero, hero.space, bot);
    }
    return out;
  };

  const exposure = (bot) => {
    if (!api.threatOn || !api.weightsOf(bot).threat) return 0;
    const hero = api.fightersOf(bot).find((item) => item.isHero);
    if (!hero) return 0;
    const count = api.threatOn(bot);
    return count ? -(1 + 4 / Math.max(1, hero.hp)) * count : 0;
  };

  const evaluate = (bot) => {
    if (game.phase === "over") return game.winner === bot ? 1000 : -1000;
    const w = api.weightsOf(bot);
    const f = features(bot);
    const kind = w.archetypeEval === false ? null : api.archetype(bot);
    let score = 0;
    for (const name of Object.keys(f)) {
      score += f[name] * (w[name] ?? 0) * archetypeWeight(kind, name);
    }
    return score;
  };

  const brief = (prompt) => ({
    title: prompt.title,
    kind: prompt.kind,
    options: prompt.options ? [...prompt.options] : undefined,
    choices: prompt.choices ? prompt.choices.map((item) => ({ ...item })) : [],
    boostOptions: prompt.boostOptions ? [...prompt.boostOptions] : undefined,
    doors: prompt.doors ? prompt.doors.map((item) => ({ ...item })) : undefined,
    min: prompt.min,
    max: prompt.max,
    fighter: prompt.fighter,
  });

  const alternatives = (prompt, reply, bot) => {
    const out = [];
    const add = (value) => {
      if (!validReply(prompt, value)) return;
      if (same(value, reply) || out.some((item) => same(item, value))) return;
      out.push(value);
    };
    if (api.ruled(prompt, bot)) return out;
    if (prompt.kind === "confirm") add(!reply);
    else if (prompt.kind === "choice") {
      for (const item of prompt.choices) add(item.value);
    } else if (prompt.kind === "cards") {
      const ids = prompt.options
        .filter((id) => api.cardAllowed(prompt, id, bot))
        .sort((a, b) => (getCard(b)?.value ?? 0) - (getCard(a)?.value ?? 0));
      if ((prompt.max ?? 0) === 1) for (const id of ids.slice(0, 5)) add([id]);
      if (!prompt.min && !ACTION_PICKS.includes(prompt.title)) add([]);
    } else if (prompt.kind === "space") {
      if (!ACTION_PICKS.includes(prompt.title)) add(null);
      const ordered = [...prompt.options].sort(
        (a, b) => api.nearestFoe(a, bot) - api.nearestFoe(b, bot),
      );
      for (const id of ordered.slice(0, 3)) add(id);
      if (prompt.boostOptions?.length) add({ boost: prompt.boostOptions[0] });
    }
    return out.slice(0, 5);
  };

  const drive = (ctx, root) => {
    let guard = 0;
    let key = "";
    let repeats = 0;
    const seen = new Map();
    while (game.prompt && game.phase === "play" && guard++ < 300) {
      const prompt = game.prompt;
      if (!prompt.player) {
        engine.answerPrompt();
        continue;
      }
      const seat = prompt.player;
      const same_ = JSON.stringify([
        prompt.title,
        prompt.options,
        prompt.params?.left,
      ]);
      repeats = same_ === key ? repeats + 1 : 0;
      key = same_;
      const times = (seen.get(prompt.title) || 0) + 1;
      seen.set(prompt.title, times);
      let reply;
      if (prompt.kind === "confirm" && times > 4) reply = false;
      else if (repeats >= 2) reply = api.fallback(prompt, repeats);
      else if (root && seat === ctx.bot) {
        const index = ctx.index++;
        const forced = ctx.overrides.get(index);
        if (
          forced &&
          forced.title === prompt.title &&
          validReply(prompt, forced.value)
        ) {
          reply = forced.value;
        } else {
          reply = api.decide(prompt, seat);
          if (ctx.trace) {
            ctx.trace.push({ index, prompt: brief(prompt), reply });
          }
        }
      } else {
        reply = api.decide(prompt, seat);
      }
      engine.answerPrompt(reply);
    }
  };

  const hide = (bot) => {
    engine.shuffleDecks();
    redeal(bot);
  };

  const schemeGains = (bot) => {
    const saved = engine.snapshot();
    const out = new Map();
    if (!saved) return out;
    engine.simulate(() => {
      const keep = game.bot;
      try {
        engine.restore(saved);
        const salt = Math.floor(Math.random() * 1e6);
        const before = game.actions;
        const spare = api.weightsOf(bot).actionValue ?? 2.5;
        engine.doScheme();
        const first = game.prompt;
        const ids =
          first?.title === "promptSchemeCard"
            ? [...new Set(first.options)]
            : [];
        for (const id of ids.slice(0, 6)) {
          const gains = [];
          for (let i = 0; i < 3; i++) {
            withSeed(salt + i, () => {
              engine.restore(saved);
              hide(bot);
              const from = evaluate(bot);
              engine.doScheme();
              if (game.prompt?.title !== "promptSchemeCard") return;
              engine.answerPrompt([id]);
              drive({ bot, overrides: new Map(), index: 0 }, false);
              const extra =
                game.turn === bot ? Math.max(0, game.actions - before + 1) : 0;
              gains.push(evaluate(bot) - from + extra * spare);
            });
          }
          if (gains.length) out.set(id, mean(gains));
        }
      } finally {
        engine.restore(saved);
        game.bot = keep;
      }
    });
    return out;
  };

  const attackGains = (bot) => {
    const saved = engine.snapshot();
    const out = new Map();
    if (!saved) return out;
    const reach = () => {
      let guard = 0;
      while (game.prompt && game.phase === "play" && guard++ < 40) {
        const prompt = game.prompt;
        if (prompt.player === bot && prompt.title === "promptAttackCard") {
          return prompt;
        }
        if (!prompt.player) engine.answerPrompt();
        else engine.answerPrompt(api.decide(prompt, prompt.player));
      }
      return null;
    };
    engine.simulate(() => {
      const keep = game.bot;
      try {
        engine.restore(saved);
        hide(bot);
        const root = engine.snapshot();
        const base = evaluate(bot);
        engine.doAttack();
        const first = reach();
        const seen = new Set();
        const ids = (first?.options || []).filter((id) => {
          const key = getCard(id)?.key || id;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        for (const id of ids.slice(0, 7)) {
          engine.restore(root);
          engine.doAttack();
          const prompt = reach();
          if (!prompt || !prompt.options.includes(id)) continue;
          engine.answerPrompt([id]);
          drive({ bot, overrides: new Map(), index: 0 }, false);
          out.set(id, evaluate(bot) - base);
        }
      } finally {
        engine.restore(saved);
        game.bot = keep;
      }
    });
    return out;
  };

  const playout = (bot, saved, action, overrides, trace) => {
    engine.restore(saved);
    if (api.weightsOf(bot).honest !== "all") engine.shuffleDecks();
    redeal(bot);
    const ctx = { bot, overrides, trace, index: 0 };
    api.startSim(action);
    if (action === "attack") engine.doAttack();
    else if (action === "scheme") engine.doScheme();
    else engine.doManeuver();
    drive(ctx, true);
    let guard = 0;
    let away = false;
    let danger = 0;
    let rounds = Math.max(1, api.weightsOf(bot).rounds ?? 1);
    let left = api.weightsOf(bot).horizon || Infinity;
    playouts.count += 1;
    while (game.phase === "play" && guard++ < DEPTH * 6 * rounds) {
      if (game.prompt) {
        drive(ctx, false);
        continue;
      }
      const seat = game.turn;
      if (seat !== bot && !away) danger = exposure(bot);
      if (seat !== bot) away = true;
      else if (away) {
        rounds -= 1;
        if (rounds <= 0) break;
        away = false;
      }
      if (left <= 0) break;
      left -= 1;
      playouts.steps += 1;
      const before = JSON.stringify([game.actions, game.turnNo]);
      api.step(seat);
      drive(ctx, false);
      if (
        !game.prompt &&
        game.turn === seat &&
        JSON.stringify([game.actions, game.turnNo]) === before
      ) {
        break;
      }
    }
    const score = evaluate(bot);
    if (game.phase !== "play") return score;
    return score + danger * (api.weightsOf(bot).threat ?? 0);
  };

  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

  function* explore(bot, saved, options, prior, over) {
    const shared = api.weightsOf(bot).sharedDeals;
    const salt = shared ? Math.floor(Math.random() * 1e6) : 0;
    const deal = (at, run) => (shared ? withSeed(salt + at, run) : run());
    const rows = options.map((action) => ({
      action,
      scores: [],
      trace: [],
    }));
    for (let round = 0; round < SAMPLES(bot); round++) {
      for (const row of rows) {
        if (round && over()) continue;
        row.scores.push(
          deal(round, () =>
            playout(
              bot,
              saved,
              row.action,
              new Map(),
              round === 0 ? row.trace : null,
            ),
          ),
        );
        yield;
      }
    }
    const total = (row) =>
      mean(row.scores) + (prior[row.action] ?? 0) * api.weightsOf(bot).prior;
    rows.sort((a, b) => total(b) - total(a));
    const best = rows[0];
    let base = mean(shared ? best.scores.slice(0, 2) : best.scores);
    const overrides = new Map();
    let trace = best.trace;
    for (let at = 0; at < 6 && !over(); at++) {
      const entry = trace.find((item) => item.index === at);
      if (!entry) break;
      const alts = alternatives(entry.prompt, entry.reply, bot);
      let picked = false;
      let pickValue = null;
      for (const value of alts) {
        if (over()) break;
        const trial = new Map(overrides);
        trial.set(at, { title: entry.prompt.title, value });
        const scores = [];
        for (let i = 0; i < 2; i++) {
          scores.push(
            deal(i, () => playout(bot, saved, best.action, trial, null)),
          );
          yield;
        }
        const gain = mean(scores);
        if (gain > base + 1.5) {
          base = gain;
          picked = true;
          pickValue = value;
        }
      }
      if (picked) {
        overrides.set(at, { title: entry.prompt.title, value: pickValue });
      }
      const next = [];
      deal(0, () => playout(bot, saved, best.action, overrides, next));
      trace = next;
      yield;
    }
    return {
      action: best.action,
      overrides,
      scores: rows.map((row) => [row.action, total(row)]),
    };
  }

  const entrants = (bot, parent) => {
    const list = [];
    for (const entry of parent.trace) {
      if (entry.index >= 6 || parent.overrides.has(entry.index)) continue;
      for (const value of alternatives(entry.prompt, entry.reply, bot)) {
        const overrides = new Map(parent.overrides);
        for (const item of parent.trace) {
          if (item.index < entry.index && !overrides.has(item.index)) {
            overrides.set(item.index, {
              title: item.prompt.title,
              value: item.reply,
            });
          }
        }
        overrides.set(entry.index, { title: entry.prompt.title, value });
        list.push({
          action: parent.action,
          overrides,
          scores: [],
          trace: null,
          depth: entry.index,
        });
      }
    }
    return list.sort((a, b) => a.depth - b.depth);
  };

  function* contest(bot, saved, options, prior, over) {
    const knobs = api.weightsOf(bot);
    const deals = knobs.deals ?? 12;
    const salt = Math.floor(Math.random() * 1e6);
    const bonus = (row) => (prior[row.action] ?? 0) * knobs.prior;
    const run = (row) => {
      if (!row.scores.length) seen.push(row);
      const at = row.scores.length;
      const trace = row.trace ? null : [];
      row.scores.push(
        withSeed(salt + (at % deals), () =>
          playout(bot, saved, row.action, row.overrides, trace),
        ),
      );
      if (trace) row.trace = trace;
    };
    const value = (row) => mean(row.scores) + bonus(row);
    const seen = [];
    const order = (rows) => rows.sort((a, b) => value(b) - value(a));
    function* round(rows, count) {
      for (let i = 0; i < count; i++) {
        for (const row of rows) {
          if (row.scores.length >= deals || (i && over())) continue;
          if (over() && row.scores.length) continue;
          run(row);
          yield;
        }
      }
      order(rows);
    }
    const scale = knobs.knockScale ?? 1;
    function* knockout(rows) {
      yield* round(rows, 2 * scale);
      let field = rows.slice(0, 6);
      yield* round(field, 2 * scale);
      field = field.slice(0, 3);
      yield* round(field, 4 * scale);
      field = field.slice(0, 2);
      yield* round(field, deals);
      return field[0];
    }
    const starts = options.map((action) => ({
      action,
      overrides: new Map(),
      scores: [],
      trace: null,
    }));
    yield* round(starts, 3);
    const gap = knobs.contestGap ?? 12;
    const alive = starts.filter(
      (row, at) => !at || value(row) > value(starts[0]) - gap,
    );
    let best = starts[0];
    const field = [...alive];
    for (const row of alive) {
      field.push(...entrants(bot, row).slice(0, knobs.contestWide ?? 10));
    }
    if (!over()) best = yield* knockout(field);
    for (let step = 0; step < 3 && !over(); step++) {
      const next = entrants(bot, best).filter(
        (row) => row.depth > (best.depth ?? -1),
      );
      if (!next.length) break;
      const winner = yield* knockout([best, ...next.slice(0, 10)]);
      if (winner === best) break;
      const shared = Math.min(winner.scores.length, best.scores.length);
      const lead =
        mean(winner.scores.slice(0, shared)) -
        mean(best.scores.slice(0, shared));
      if (lead < (knobs.contestLead ?? 0.5)) break;
      best = winner;
    }
    return {
      action: best.action,
      overrides: best.overrides,
      scores: starts.map((row) => [row.action, value(row)]),
      field: seen.map((row) => [
        row.action,
        [...row.overrides],
        value(row),
        row.scores.length,
      ]),
    };
  }

  const begin = (bot, available, prior = {}) => {
    const saved = engine.snapshot();
    if (!saved) return null;
    const options = ["attack", "scheme", "maneuver"].filter(
      (name) => available[name],
    );
    if (!options.length) return null;
    let spent = 0;
    let since = performance.now();
    const trials = api.weightsOf(bot).trials || 0;
    const first = playouts.count;
    const over = () =>
      trials
        ? playouts.count - first >= trials
        : spent + performance.now() - since > BUDGET(bot);
    const search = api.weightsOf(bot).contest ? contest : explore;
    const run = search(bot, saved, options, prior, over);
    const job = { done: false, result: null };
    job.advance = (slice = Infinity) => {
      since = performance.now();
      engine.simulate(() => {
        const keep = game.bot;
        try {
          while (!job.done && performance.now() - since < slice) {
            const { done, value } = run.next();
            job.done = done;
            if (done) job.result = value;
          }
        } finally {
          game.bot = keep;
          api.endSim();
          engine.restore(saved);
        }
      });
      spent += performance.now() - since;
      return job.done;
    };
    job.fits = () => engine.snapshot() === saved;
    return job;
  };

  const choose = (bot, available, prior = {}) => {
    const job = begin(bot, available, prior);
    if (!job) return null;
    job.advance();
    return job.result;
  };

  const won = (bot) => game.phase === "over" && game.winner === bot;

  const runLine = (bot, start, action, forced) => {
    engine.restore(start);
    if (action.type === "attack") engine.doAttack();
    else engine.doScheme();
    const open = [];
    const seen = new Map();
    let index = 0;
    let guard = 0;
    let key = "";
    let repeats = 0;
    while (game.prompt && game.phase === "play" && guard++ < 200) {
      const prompt = game.prompt;
      if (!prompt.player) {
        engine.answerPrompt();
        continue;
      }
      const sig = JSON.stringify([
        prompt.title,
        prompt.options,
        prompt.params?.left,
      ]);
      repeats = sig === key ? repeats + 1 : 0;
      key = sig;
      const times = (seen.get(prompt.title) || 0) + 1;
      seen.set(prompt.title, times);
      let reply;
      if (prompt.kind === "confirm" && times > 4) reply = false;
      else if (repeats >= 2) reply = api.fallback(prompt, repeats);
      else if (prompt.player === bot) {
        const at = index++;
        const fixed = forced.get(at);
        if (prompt.title === "promptSchemeSource") reply = "card";
        else if (prompt.title === "promptSchemeCard" && action.card) {
          reply = prompt.options.includes(action.card) ? [action.card] : [];
        } else if (
          fixed &&
          fixed.title === prompt.title &&
          validReply(prompt, fixed.value)
        ) {
          reply = fixed.value;
        } else reply = api.decide(prompt, bot);
        open.push({ index: at, prompt: brief(prompt), reply });
      } else reply = api.decide(prompt, prompt.player);
      engine.answerPrompt(reply);
    }
    return open;
  };

  const variants = (prompt, reply, bot) => {
    const out = [];
    const add = (value) => {
      if (!validReply(prompt, value)) return;
      if (same(value, reply) || out.some((item) => same(item, value))) return;
      out.push(value);
    };
    if (prompt.title === "promptSchemeCard") return out;
    if (prompt.kind === "space") {
      const foeHero = api.fightersOf(other(bot)).find((item) => item.isHero);
      if (!foeHero) return out;
      const ordered = [...prompt.options].sort(
        (a, b) =>
          api.distance(a, foeHero.space) - api.distance(b, foeHero.space),
      );
      for (const id of ordered.slice(0, 3)) add(id);
    } else if (prompt.kind === "cards" && (prompt.max ?? 0) === 1) {
      const ids = prompt.options
        .filter((id) => api.cardAllowed(prompt, id, bot))
        .sort((a, b) => (getCard(b)?.value ?? 0) - (getCard(a)?.value ?? 0));
      for (const id of ids.slice(0, 2)) add([id]);
    } else if (prompt.kind === "choice") {
      for (const item of prompt.choices) add(item.value);
    } else if (prompt.kind === "confirm") add(!reply);
    return out.slice(0, 3);
  };

  const reachable = (bot) => {
    const foeHero = api.fightersOf(other(bot)).find((item) => item.isHero);
    if (!foeHero) return false;
    const hand = api.handOf(bot);
    let total = 0;
    for (const card of hand) {
      if (card.type !== "scheme") continue;
      for (const found of (card.text?.en || "").matchAll(/(\d+) damage/gi)) {
        total += Number(found[1]);
      }
    }
    const attacks = hand.filter(api.isAttackCard);
    if (attacks.length) {
      const top = attacks.reduce(
        (best, card) => Math.max(best, card.value ?? 0),
        0,
      );
      const boost = hand.reduce(
        (best, card) => Math.max(best, card.boost ?? 0),
        0,
      );
      total += (top + boost + 3) * Math.min(2, attacks.length);
    }
    return foeHero.hp <= total;
  };

  const lethal = (bot) => {
    if (!reachable(bot)) return null;
    const saved = engine.snapshot();
    if (!saved) return null;
    const started = performance.now();
    const limit = api.weightsOf(bot).lethalBudget ?? 450;
    const over = () => performance.now() - started > limit;
    const search = (start, depth) => {
      engine.restore(start);
      const available = engine.availableActions(true);
      const actions = [];
      if (available.scheme) {
        const keys = new Set();
        for (const card of api.handOf(bot)) {
          if (card.type !== "scheme" || keys.has(card.key)) continue;
          keys.add(card.key);
          actions.push({ type: "scheme", card: card.id });
        }
      }
      if (available.attack) actions.push({ type: "attack" });
      for (const action of actions) {
        const queue = [new Map()];
        let tries = 0;
        while (queue.length && tries++ < 14 && !over()) {
          const forced = queue.shift();
          const open = runLine(bot, start, action, forced);
          const line = new Map(
            open.map((entry) => [
              entry.index,
              { title: entry.prompt.title, value: entry.reply },
            ]),
          );
          const idle = open.some(
            (entry) =>
              entry.prompt.title === "promptSchemeCard" && !entry.reply?.length,
          );
          if (idle) continue;
          if (won(bot)) return { action: action.type, overrides: line };
          if (
            depth > 1 &&
            game.phase === "play" &&
            game.turn === bot &&
            !game.prompt
          ) {
            const next = engine.snapshot();
            if (next && search(next, depth - 1)) {
              return { action: action.type, overrides: line };
            }
          }
          const last = Math.max(-1, ...forced.keys());
          for (const entry of open) {
            if (entry.index <= last) continue;
            for (const value of variants(entry.prompt, entry.reply, bot)) {
              const next = new Map();
              for (const item of open) {
                if (item.index < entry.index) {
                  next.set(item.index, line.get(item.index));
                }
              }
              next.set(entry.index, { title: entry.prompt.title, value });
              queue.push(next);
            }
          }
        }
      }
      return null;
    };
    let result = null;
    engine.simulate(() => {
      const keep = game.bot;
      api.startSim("lethal");
      try {
        engine.restore(saved);
        engine.shuffleDecks();
        redeal(
          bot,
          api.weightsOf(bot).lethalSafe === false ? shuffled : worstCase,
        );
        const root = engine.snapshot();
        if (root) result = search(root, 3);
      } finally {
        game.bot = keep;
        api.endSim();
      }
    });
    engine.restore(saved);
    return result;
  };

  return {
    begin,
    redeal,
    choose,
    evaluate,
    features,
    lethal,
    schemeGains,
    attackGains,
  };
}

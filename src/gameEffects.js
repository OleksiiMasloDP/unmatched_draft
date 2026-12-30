const noSharedZones = (c) => !c.g.shared(c.me, c.foe);
const redRoomOn = (c) => c.g.redRoomOn(c.me);

const SECRETS_KEY = "a-magician-never-reveals-his-secrets";

// Ефект дозволяє c.me переглянути руку c.foe. Якщо в суперника є карта
// A Magician Never Reveals His Secrets, він може розкрити її й скасувати ефект.
// Повертає true, якщо ефект діє далі.
export function* lookAtFoeHand(c) {
  if (c.g.holmesLocked(c.me, c.card)) return true;
  const secret = c.g
    .handOf(c.foe)
    .find((id) => c.g.cardKey(id) === SECRETS_KEY);
  if (!secret) return true;
  const reveal = yield c.g.askConfirm(c.foe, "promptSecretsReveal");
  if (!reveal) return true;
  c.g.log("logSecretsCancel", {
    player: c.foe,
    card: "A Magician Never Reveals His Secrets",
    cardId: secret,
  });
  return false;
}

const voyageCount = (c) =>
  c.g.discardOf(c.me).filter((id) => c.g.cardKey(id).startsWith("voyage"))
    .length;

const voyageValue = (c, value) => value + voyageCount(c);

function* sinbadMove(c, steps) {
  yield* c.g.walk(c.me, c.me, steps, "promptMoveSpace", { fighter: "hero" });
}

function* aliceMove(c, steps) {
  const who = yield* c.g.actor(c);
  yield* c.g.walk(c.me, c.me, steps, "promptMoveSpace", { fighter: who });
}

function* goldenBatMove(c, steps) {
  const who = yield* c.g.actor(c);
  yield* c.g.walk(c.me, c.me, steps, "promptMoveSpace", { fighter: who });
}

function* zoneStrike(c, amount, drawCard) {
  const who = c.combat.fighters[c.me];
  const target = c.combat.fighters[c.foe];
  if (c.g.fighterDefeated(c.foe, target)) return;
  if (c.g.fighterDefeated(c.me, who)) return;
  if (c.g.zonesOf(c.foe, target) >= c.g.zonesOf(c.me, who)) return;
  c.g.damage(c.foe, amount, target);
  if (drawCard) c.g.draw(c.me, 1);
}

function* spendAny(c, title, have) {
  const choices = Array.from({ length: have + 1 }, (_, n) => ({
    value: String(n),
    label: String(n),
  }));
  const pick = Number((yield c.g.askChoice(c.me, title, choices)) || 0);
  const n = Math.max(0, Math.min(have, pick));
  if (n && !c.g.spendHellfire(c.me, n)) return 0;
  return n;
}

function* discharge(c) {
  const have = c.g.coilsOf(c.me);
  const labels = ["gameCoilNone", "gameCoilOne", "gameCoilTwo"];
  const choices = labels
    .slice(0, have + 1)
    .map((label, n) => ({ value: String(n), label }));
  if (choices.length === 1) return 0;
  const prompt = c.g.askChoice(c.me, "promptDischarge", choices);
  prompt.cardKey = c.card?.key || null;
  const n = Math.min(have, Number((yield prompt) || 0));
  if (!n) c.g.logCoilKeep(c.me);
  if (n && !c.g.dischargeCoils(c.me, n)) return 0;
  return n;
}

const pairNative = (c) => c.g.hero(c.me).id === "cloak-dagger";

function playedBy(c, name) {
  if (pairNative(c)) return c.combat.memberAtPlay?.[c.me] === name;
  return c.combat.fighters[c.me] === "hero";
}

function pairMember(c, name) {
  if (pairNative(c)) return c.g.memberFighter(c.me, name);
  return c.g.fightersOf(c.me).includes("hero") ? "hero" : null;
}

function formIs(c, name) {
  if (c.g.hero(c.me).id !== "jekyll-hyde") return true;
  return c.g.formOf(c.me) === name;
}

function* formMove(c, steps) {
  if (c.g.fighterDefeated(c.me, "hero")) return;
  const previous = c.g.fighterNow(c.me);
  c.g.setFighter(c.me, "hero");
  yield* c.g.walk(c.me, c.me, steps, "promptMoveSpace", { fighter: "hero" });
  c.g.setFighter(c.me, previous);
}

function adjacentTargets(c, foesOnly) {
  const mine = c.combat?.fighters?.[c.me] || c.g.fighterNow(c.me);
  if (c.g.fighterDefeated(c.me, mine)) return [];
  const previous = c.g.fighterNow(c.me);
  c.g.setFighter(c.me, mine);
  const near = c.g.adjacentFightersTo(c.me);
  c.g.setFighter(c.me, previous);
  return near.filter(
    (item) =>
      (!foesOnly || item.owner === c.foe) &&
      !c.g.fighterDefeated(item.owner, item.fighter),
  );
}

function* pickAdjacent(c, foesOnly, optional, title = "promptDamageTarget") {
  const near = adjacentTargets(c, foesOnly);
  if (!near.length) return null;
  if (near.length === 1 && !optional) return near[0];
  const space = yield c.g.askSpace(
    c.me,
    title,
    near.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
  );
  if (!space) return optional ? null : near[0];
  return (
    near.find((item) => c.g.fighterSpace(item.owner, item.fighter) === space) ||
    near[0]
  );
}

function* discardTwo(c, title) {
  const hand = c.g.handOf(c.me);
  if (hand.length < 2) return false;
  const ids = yield c.g.askCards(c.me, title, hand, {
    min: 0,
    max: 2,
    skip: "gameSkip",
  });
  if (ids.length < 2) return false;
  for (const id of ids) c.g.discardFromHand(c.me, id);
  return true;
}

function* heroMove(c, steps) {
  const mine = c.combat?.fighters?.[c.me] || "hero";
  if (c.g.fighterDefeated(c.me, mine)) return;
  const previous = c.g.fighterNow(c.me);
  c.g.setFighter(c.me, mine);
  yield* c.g.walk(c.me, c.me, steps, "promptMoveSpace", { fighter: mine });
  c.g.setFighter(c.me, previous);
}

function* foeMayDiscard(c, title) {
  const hand = c.g.handOf(c.foe);
  if (!hand.length) return false;
  const [id] = yield c.g.askCards(c.foe, title, hand, {
    min: 0,
    max: 1,
    skip: "gameSkip",
  });
  if (!id) return false;
  c.g.discardChosen(c.foe, id);
  return true;
}

function* moveCombatFighter(c, steps) {
  const options = [];
  for (const owner of [c.me, c.foe]) {
    const fighter = c.combat.fighters[owner];
    if (fighter && !c.g.fighterDefeated(owner, fighter)) {
      options.push({ owner, fighter });
    }
  }
  if (!options.length) return;
  let pick = options[0];
  if (options.length > 1) {
    const space = yield c.g.askSpace(
      c.me,
      "promptSkirmishPick",
      options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
    );
    pick =
      options.find(
        (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
      ) || pick;
  }
  if (pick.owner === c.me) {
    const previous = c.g.fighterNow(c.me);
    c.g.setFighter(c.me, pick.fighter);
    yield* c.g.walk(c.me, c.me, steps, "promptMoveSpace", {
      fighter: pick.fighter,
    });
    c.g.setFighter(c.me, previous);
  } else {
    yield* c.g.walk(c.me, c.foe, steps, "promptMoveFoe", {
      fighter: pick.fighter,
    });
  }
}

function* acquireMission(c) {
  yield* c.g.revealUntil(c.me, (id) => cardEffects[c.g.cardKey(id)]?.mission);
}

function widowSpace(c) {
  if (c.g.fighterDefeated(c.me, "hero")) return null;
  if (!c.g.friends(c.me).includes("hero")) return null;
  return c.g.fighterSpace(c.me, "hero");
}

function* pickRider(c, title, optional) {
  const riders = c.g.livingKids(c.me);
  if (!riders.length) return null;
  const prompt = c.g.askSpace(
    c.me,
    title,
    riders.map((id) => c.g.fighterSpace(c.me, id)),
  );
  if (optional) prompt.skip = "gameSkip";
  const space = yield prompt;
  if (!space) return null;
  return riders.find((id) => c.g.fighterSpace(c.me, id) === space) || null;
}

function* toggleUpgrade(c) {
  const count = c.g.upgradeCount(c.me);
  const canOn = !c.g.allUpgradesActive(c.me);
  const canOff = count > 0;
  if (!canOn && !canOff) return;
  let pick = canOn ? "on" : "off";
  if (canOn && canOff) {
    pick = yield c.g.askChoice(c.me, "promptUpgradeToggle", [
      { value: "on", label: "gameUpgradeOn" },
      { value: "off", label: "gameUpgradeOff" },
    ]);
  }
  if (pick === "off") c.g.deactivateUpgrade(c.me);
  else c.g.activateUpgrade(c.me);
}

function sourceTier(c, levels) {
  const count = c.g.sourceCount(c.me);
  return [...levels].sort((a, b) => b - a).find((n) => count >= n) || 0;
}

function othersInZone(c) {
  if (c.g.fighterDefeated(c.me, "hero")) return [];
  const zones = c.g.zoneIdsOf(c.me, "hero");
  const list = [];
  for (const owner of [c.me, c.foe]) {
    for (const fighter of c.g.fightersOf(owner)) {
      if (owner === c.me && fighter === "hero") continue;
      if (c.g.fighterDefeated(owner, fighter)) continue;
      if (c.g.zoneIdsOf(owner, fighter).some((zone) => zones.includes(zone))) {
        list.push({ owner, fighter });
      }
    }
  }
  return list;
}

function wolvesOf(c) {
  return c.g.friends(c.me).filter((fighter) => fighter !== "hero");
}

function* moveWolves(c, steps) {
  for (const wolf of wolvesOf(c)) {
    if (c.g.fighterDefeated(c.me, wolf)) continue;
    const previous = c.g.fighterNow(c.me);
    c.g.setFighter(c.me, wolf);
    yield* c.g.walk(c.me, c.me, steps, "promptMoveSidekick", {
      fighter: wolf,
    });
    c.g.setFighter(c.me, previous);
  }
}

function* summonWolf(c) {
  if (!c.g.friends(c.me).includes("hero")) return;
  if (c.g.hasDefeatedKid(c.me)) {
    const free = c.g.reviveSpaces(c.me);
    if (!free.length) return;
    const space = yield c.g.askSpace(c.me, "promptSummonWolf", free);
    c.g.reviveKid(c.me, free.includes(space) ? space : free[0]);
    return;
  }
  const options = c.g.summonSpaces(c.me, true);
  if (options.length) {
    const space = yield c.g.askSpace(c.me, "promptSummonWolf", options);
    c.g.summon(c.me, options.includes(space) ? space : options[0]);
    return;
  }
  const wolves = wolvesOf(c);
  const spaces = c.g.reviveSpaces(c.me);
  if (!wolves.length || !spaces.length) return;
  let wolf = wolves[0];
  if (wolves.length > 1) {
    const picked = yield c.g.askSpace(
      c.me,
      "promptWolfPick",
      wolves.map((item) => c.g.fighterSpace(c.me, item)),
    );
    wolf =
      wolves.find((item) => c.g.fighterSpace(c.me, item) === picked) || wolf;
  }
  const space = yield c.g.askSpace(c.me, "promptSummonWolf", spaces);
  c.g.placeFighter(c.me, wolf, spaces.includes(space) ? space : spaces[0]);
}

function foesNearCombat(c) {
  const theirs = c.combat.fighters[c.foe];
  if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return 0;
  const links = c.g.linksOf(c.foe, theirs);
  return c.g
    .friends(c.me)
    .filter((fighter) => c.g.standsIn(links, c.me, fighter)).length;
}

function* throughMove(c, fighter, steps) {
  if (!fighter || c.g.fighterDefeated(c.me, fighter)) return;
  const previous = c.g.fighterNow(c.me);
  c.g.setFighter(c.me, fighter);
  yield* c.g.walk(
    c.me,
    c.me,
    steps,
    fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
    { fighter, through: true },
  );
  c.g.setFighter(c.me, previous);
}

function* takeJeetKuneDo(c) {
  const pile = c.g
    .discardOf(c.me)
    .filter((id) => c.g.cardKey(id).startsWith("jeet-kune-do"));
  if (!pile.length) return;
  const [id] = yield c.g.askCards(c.me, "promptJeetKuneDo", pile, {
    min: 1,
    max: 1,
  });
  c.g.takeFromDiscard(c.me, id || pile[0]);
}

function spikeShadowed(c) {
  const theirs = c.combat.fighters[c.foe];
  const spikeHere =
    c.g.hero(c.me).id === "spike" &&
    !c.g.fighterDefeated(c.me, "hero") &&
    c.g.shadowUnder(c.me, c.me, "hero");
  const foeHere =
    theirs &&
    !c.g.fighterDefeated(c.foe, theirs) &&
    c.g.shadowUnder(c.me, c.foe, theirs);
  return Boolean(spikeHere || foeHere);
}

const darkOn = (c) => c.g.hero(c.me).id === "willow" && c.g.isDark(c.me);

function* blindBoostSelf(c) {
  const top = c.g.peekTop(c.me);
  if (!top) return;
  c.g.burnTopCard(c.me);
  c.combat.blind = {
    ...(c.combat.blind || {}),
    [c.me]:
      (c.combat.blind?.[c.me] || 0) + ((yield* c.g.rollBoost(c.me, top)) || 0),
  };
}

function cancelOpponentCard(c) {
  const target = c.foe;
  const targetCard = c.combat.cards[target];
  if (!targetCard) return false;
  if (
    c.g.hero(target).id === "winter-soldier" ||
    c.g.ciriLocked(target) ||
    c.g.holmesLocked(target, targetCard) ||
    cardEffects[targetCard.key]?.uncancelable
  ) {
    c.g.log("logCantCancel", {
      card: targetCard.name,
      cardId: targetCard.id,
    });
    return false;
  }
  c.combat.canceled[target] = true;
  c.g.log("logCancel", { card: targetCard.name, cardId: targetCard.id });
  return true;
}

function* placeInZone(c) {
  const options = c.g.zoneSpaces(c.me);
  if (!options.length) return;
  const space = yield c.g.askSpace(c.me, "promptPlaceZone", options);
  if (space) c.g.place(c.me, space);
}

const secret = (prompt) => ({ ...prompt, secret: true });

function* arrangeCards(c, ids, where = "top", hidden = false) {
  if (ids.length <= 1) return [...ids];
  const prompt = c.g.askCards(
    c.me,
    where === "top" ? "promptOrderTop" : "promptOrderBottom",
    ids,
    { min: ids.length, max: ids.length, ordered: where },
  );
  const picked = yield hidden ? secret(prompt) : prompt;
  const valid =
    Array.isArray(picked) &&
    picked.length === ids.length &&
    ids.every((id) => picked.includes(id));
  return valid ? [...picked] : [...ids];
}

function* pickFoeFighter(c, targets, title = "promptAttackTarget") {
  if (!targets.length) return null;
  if (targets.length === 1) return targets[0];
  const spaces = targets.map((f) => c.g.fighterSpace(c.foe, f));
  const space = yield { ...c.g.askSpace(c.me, title, spaces), required: true };
  return (yield* c.g.whichAt(c.me, c.foe, targets, space)) || targets[0];
}

function* summonOrRevive(c, zoneOnly) {
  const options = c.g.summonSpaces(c.me, zoneOnly);
  if (options.length) {
    const space = yield c.g.askSpace(c.me, "promptSummonWolf", options);
    if (space) c.g.summon(c.me, space);
    return;
  }
  if (c.g.hasDefeatedKid(c.me)) {
    const spaces = zoneOnly ? c.g.reviveSpaces(c.me) : c.g.freeSpaces();
    if (!spaces.length) return;
    const space = yield c.g.askSpace(c.me, "promptReviveKid", spaces);
    c.g.reviveKid(c.me, space || spaces[0]);
    return;
  }
  const kids = c.g.tokenKids(c.me);
  const targets = c.g.reviveSpaces(c.me);
  if (!kids.length || !targets.length) return;
  const from =
    kids.length === 1
      ? kids[0].space
      : yield c.g.askSpace(
          c.me,
          "promptRelocateKid",
          kids.map((kid) => kid.space),
        );
  const kid = kids.find((item) => item.space === from) || kids[0];
  const to = yield c.g.askSpace(c.me, "promptReviveKid", targets);
  c.g.placeFighter(c.me, kid.fighter, to || targets[0]);
}

function* pickFriendly(c, prompt) {
  const fighters = c.g.fightersOf(c.me);
  if (fighters.length < 2) return fighters[0] || "hero";
  const spaces = fighters.map((f) => c.g.fighterSpace(c.me, f));
  const space = yield c.g.askSpace(c.me, prompt, spaces);
  return (yield* c.g.whichAt(c.me, c.me, fighters, space)) || fighters[0];
}

function* bottomForAction(c) {
  const hand = c.g.handOf(c.me);
  if (!hand.length) return false;
  const ids = yield c.g.askCards(c.me, "promptPizzaBottom", hand, {
    min: 0,
    max: 1,
    skip: "gameSkip",
  });
  if (!ids.length) return false;
  c.g.putOnDeckBottom(c.me, ids[0]);
  return true;
}

function shuffleRandomDiscard(c, count) {
  const pile = [...c.g.discardOf(c.me)].sort(() => c.g.random() - 0.5);
  const ids = pile.slice(0, count);
  if (ids.length) c.g.shuffleIntoDeck(c.me, ids);
}

function* breachRevive(c, limit) {
  let left = limit;
  while (left > 0 && c.g.fallenKids(c.me).length) {
    if (!c.g.friends(c.me).includes("hero")) return;
    const options = c.g.reviveSpaces(c.me);
    if (!options.length) return;
    const space = yield c.g.askSpace(c.me, "promptBreach", options);
    c.g.resurrectKid(c.me, options.includes(space) ? space : options[0], 1);
    left -= 1;
  }
}

function* spentBack(c) {
  const pile = c.g.spentOf(c.me);
  if (!pile.length) return;
  const [id] = yield c.g.askCards(c.me, "promptFireBurn", pile, {
    min: 1,
    max: 1,
  });
  c.g.spentToCauldron(c.me, pile.includes(id) ? id : pile[0]);
}

function* blindPick(c, owner) {
  const hand = c.g.handOf(owner);
  if (!hand.length) return null;
  const order = [...hand].sort(() => c.g.random() - 0.5);
  const pick = yield c.g.askChoice(
    c.me,
    "promptBlindPick",
    order.map((id) => ({
      value: id,
      label: "gameCardBack",
      image: c.g.coverOf(id),
      small: true,
    })),
  );
  const id = hand.includes(pick) ? pick : order[0];
  c.g.logRevealHand(owner, id);
  yield c.g.askCards(c.me, "promptBlindShown", [id], {
    min: 0,
    max: 0,
    skip: "gameLookDone",
  });
  return id;
}

function foeCardBoost(c) {
  const card = c.combat.cards[c.foe];
  if (!card) return 0;
  return (card.boostDie ? c.g.cardBoost(card.id) : card.boost) || 0;
}

const readsFoeCard = (goal) => (c) => [c.foe, c.combat.cards[c.foe]?.id, goal];

const letterCount = (id, g) => g.cardName(id).replace(/[^a-z0-9]/gi, "").length;

const doomValue = (c, value) => value + (c.combat.doom?.[c.me] || 0);

function* rollIntoValue(c) {
  const n = yield* c.g.rollDoom(c.me, "combat");
  c.combat.doom = { ...(c.combat.doom || {}), [c.me]: n };
}

function* portalFighter(c) {
  const options = [c.me, c.foe]
    .map((owner) => ({ owner, fighter: c.combat.fighters[owner] }))
    .filter(
      (item) => item.fighter && !c.g.fighterDefeated(item.owner, item.fighter),
    );
  const spaces = c.g.freeSpaces();
  if (!options.length || !spaces.length) return;
  let pick = options[0];
  if (options.length > 1) {
    const prompt = c.g.askSpace(
      c.me,
      "promptPortalWho",
      options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
    );
    prompt.required = true;
    const from = yield prompt;
    pick =
      options.find(
        (item) => c.g.fighterSpace(item.owner, item.fighter) === from,
      ) || pick;
  }
  const prompt = c.g.askSpace(c.me, "promptPortalWhere", spaces);
  prompt.owner = pick.owner;
  prompt.fighter = pick.fighter;
  prompt.required = true;
  const space = yield prompt;
  c.g.placeFighter(
    pick.owner,
    pick.fighter,
    spaces.includes(space) ? space : spaces[0],
  );
  if (!c.g.fighterDefeated(pick.owner, pick.fighter)) {
    c.g.pin(pick.owner, pick.fighter);
  }
}

export const cardEffects = {
  thrash: {
    canBoost: () => true,
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const who = c.combat.fighters[c.me];
      if (!c.g.friends(c.me).includes(who)) return;
      for (const item of c.g.fightersInHeroZone(c.me, who)) {
        if (item.owner !== c.foe) continue;
        if (c.g.fighterDefeated(c.foe, item.fighter)) continue;
        c.g.damage(c.foe, 1, item.fighter);
      }
    },
  },

  "reckless-lunge": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (theirs && !c.g.fighterDefeated(c.foe, theirs)) {
        c.g.damage(c.foe, 3, theirs);
      }
      c.g.damage(c.me, 3, c.combat.fighters[c.me]);
    },
  },

  "when-dinosaurs-ruled-the-earth": {
    canBoost: () => true,
    *after(c) {
      if (!c.combat.won[c.me]) return;
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
      c.g.damage(c.me, 2, c.combat.fighters[c.me]);
    },
  },

  "65-million-years-of-gut-instinct": {
    *scheme(c) {
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardKey(id) !== "65-million-years-of-gut-instinct");
      if (!pile.length) return;
      const ids = yield c.g.askCards(c.me, "promptReturnDiscard", pile, {
        min: 1,
        max: 1,
      });
      c.g.takeFromDiscard(c.me, pile.includes(ids[0]) ? ids[0] : pile[0]);
    },
  },

  "15-000-pounds-of-muscle": {
    ignoreFoeValue: () => true,
    *after(c) {
      c.g.damage(c.me, 2, c.combat.fighters[c.me]);
    },
  },

  "ripples-in-the-water": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      if (c.g.fighterDefeated(c.me, who)) return;
      const own = c.g.spacesOfFighter(c.me, who);
      const options = [
        ...own,
        ...c.g.zoneSpacesFor(c.me, who).filter((id) => !own.includes(id)),
      ];
      const prompt = c.g.askSpace(c.me, "promptPlaceZone", options);
      prompt.fighter = who;
      prompt.skip = "gameSkip";
      const space = yield prompt;
      if (space && options.includes(space)) {
        c.g.placeFighter(c.me, who, space);
        yield* c.g.settleTails();
      }
      const near = c.g
        .fightersOf(c.foe)
        .some((fighter) =>
          c.g.standsIn(c.g.linksOf(c.me, who), c.foe, fighter),
        );
      if (near) c.g.discardRandom(c.foe, 1);
    },
  },

  "you-re-just-making-her-angry": {
    canBoost: () => true,
    *after(c) {
      if (c.combat.won[c.me]) c.combat.returnToHand[c.me] = true;
    },
  },

  "android-arms-wings": {
    *scheme(c) {
      const n = yield* c.g.rollDoom(c.me, "move");
      if (n && !c.g.fighterDefeated(c.me, "hero")) {
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, "hero");
        const trail = [];
        yield* c.g.walk(c.me, c.me, n, "promptMoveSpace", {
          through: true,
          fighter: "hero",
          trail,
        });
        c.g.setFighter(c.me, previous);
        const end = c.g.fighterSpace(c.me, "hero");
        const hit = c.g.fightersOf(c.foe).filter((fighter) => {
          return c.g.standsIn(
            trail.filter((id) => id !== end),
            c.foe,
            fighter,
          );
        });
        for (const fighter of hit) {
          if (!c.g.fighterDefeated(c.foe, fighter)) {
            c.g.damage(c.foe, 1, fighter);
          }
        }
      }
      c.g.gainAction(1);
    },
  },

  "iq-of-968": {
    *scheme(c) {
      while (c.g.activateMachine(c.me));
      const cards = yield* c.g.rollDoom(c.me, "draw");
      if (cards) c.g.draw(c.me, cards);
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const health = yield* c.g.rollDoom(c.me, "heal");
      if (health) c.g.heal(c.me, health, "hero");
    },
  },

  minimizer: {
    endsTurn: true,
    *immediate(c) {
      if (!c.combat.cards[c.foe]) return;
      c.combat.shrink = {
        ...(c.combat.shrink || {}),
        [c.foe]: (c.combat.shrink?.[c.foe] || 0) + 4,
      };
    },
    *after(c) {
      c.g.endTurnNow();
    },
  },

  "welcome-to-the-technodrome": {
    *immediate(c) {
      const canCancel = Boolean(c.combat.cards[c.foe]);
      const canActivate = c.g.canActivateMachine(c.me);
      if (!canCancel && !canActivate) return;
      let pick = canCancel ? "cancel" : "machine";
      if (canCancel && canActivate) {
        pick = yield c.g.askChoice(c.me, "promptTechnodrome", [
          { value: "cancel", label: "gameTechnodromeCancel" },
          { value: "machine", label: "gameTechnodromeMachine" },
        ]);
      }
      if (pick === "machine") c.g.activateMachine(c.me);
      else cancelOpponentCard(c);
    },
  },

  "molecular-amplification-unit": {
    expected: 3,
    *immediate(c) {
      c.g.activateMachine(c.me);
    },
    during: rollIntoValue,
    value: doomValue,
  },

  "pan-dimensional-portal": {
    *after(c) {
      yield* portalFighter(c);
      const n = yield* c.g.rollDoom(c.me, "swap");
      const order = c.g.isTurnOf(c.me) ? [c.me, c.foe] : [c.foe, c.me];
      if (n) for (const player of order) c.g.handToBottom(player, n);
      for (const player of order) c.g.draw(player, 2);
    },
  },

  "warlord-of-dimension-x": {
    *after(c) {
      const mine = c.g.topOfDeck(c.me);
      const theirs = c.g.topOfDeck(c.foe);
      if (mine) c.g.logRevealOwn(c.me, mine);
      if (theirs) c.g.logRevealOwn(c.foe, theirs);
      if (!mine) return;
      if (!theirs || letterCount(mine, c.g) > letterCount(theirs, c.g)) {
        c.g.draw(c.me, 1);
      }
    },
  },

  "android-arms-missiles": {
    expected: 3,
    during: rollIntoValue,
    value: doomValue,
  },

  "android-arms-chain-flail": {
    *after(c) {
      const card = c.combat.cards[c.foe];
      if (card) {
        const n = yield* c.g.rollDoom(c.me, "beat", card.value ?? 0);
        if ((card.value ?? 0) >= n) return;
      }
      const hand = c.g.handOf(c.foe);
      const count = Math.min(2, hand.length);
      if (!count) return;
      const ids = yield c.g.askCards(c.foe, "promptDiscardTwo", hand, {
        min: count,
        max: count,
      });
      for (const id of ids) c.g.discardFromHand(c.foe, id);
    },
  },

  "android-arms-powerbomb": {
    canBoost: () => true,
    *after(c) {
      const steps = c.combat.taken?.[c.foe] || 0;
      const target = c.combat.fighters[c.foe];
      if (!steps || c.g.fighterDefeated(c.foe, target)) return;
      yield* c.g.walk(c.me, c.foe, steps, "promptMoveFoe", { fighter: target });
    },
  },

  "back-to-work": {
    *scheme(c) {
      const kid = c.g.shredderKid(c.me);
      if (!kid) return;
      if (!kid.down && kid.hp > 0 && c.g.sidekicksOf(c.me).includes(kid.id)) {
        c.g.heal(c.me, 3, kid.id);
        return;
      }
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const options = c.g.spacesNearest(c.me, c.g.fighterSpace(c.me, "hero"));
      if (!options.length) return;
      const space =
        options.length > 1
          ? yield c.g.askSpace(c.me, "promptBackToWork", options)
          : options[0];
      c.g.reviveKidAt(
        c.me,
        kid.id,
        options.includes(space) ? space : options[0],
        3,
      );
    },
  },

  "obedient-subjects": {
    *scheme(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const count = c.g.footNear(c.me, "hero", c.me);
      if (count) c.g.gainAction(count);
    },
  },

  "masterful-defense": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const count = c.g.footNear(c.me, "hero", c.me);
      if (count) c.g.heal(c.me, count, "hero");
    },
  },

  "all-according-to-plan": {
    *after(c) {
      c.g.gainAction(1);
      c.g.planDiscardNext(c.foe);
    },
  },

  "perplexing-tactics": {
    immediateValue: true,
    *immediate(c) {
      cancelOpponentCard(c);
    },
    ignoreFoeValue: (c) => c.g.footDeployed(c.me) >= 10,
  },

  "master-of-the-foot": {
    *after(c) {
      const spots = new Set(c.g.footSpaces(c.me));
      for (const fighter of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        if (c.g.standsIn([...spots], c.foe, fighter))
          c.g.damage(c.foe, 1, fighter);
      }
    },
  },

  "think-hard": {
    *after(c) {
      const target = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, target)) return;
      const count = c.g.footNear(c.foe, target, c.me);
      if (count) c.g.draw(c.me, count);
    },
  },

  "disrupting-strike": {
    immediateValue: true,
    lockFoeValue: () => true,
  },

  "gang-up": {
    value: (c, value) => {
      const target = c.combat?.fighters?.[c.foe];
      if (!target) return value;
      return c.g.footNear(c.foe, target, c.me) >= 2 ? 6 : value;
    },
  },

  "gruff-escort": {
    *after(c) {
      yield* c.g.deployFoot(c.me, 2, true);
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", { fighter: "hero" });
      c.g.setFighter(c.me, previous);
    },
  },

  "swarming-strike": {
    value: (c, value) =>
      c.g.fighterDefeated(c.me, "hero")
        ? value
        : value + c.g.footNear(c.me, "hero", c.me),
  },
  "analyze-and-adjust": {
    *after(c) {
      c.g.storeInSuit(c.me, c.foe, 1);
    },
  },

  "ancestral-insight": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.storeInSuit(c.me, c.foe, 1);
    },
  },

  "anti-metal-claws": {
    dieRead: readsFoeCard("min"),
    value: (c, value) => value + foeCardBoost(c),
    canBoost: () => true,
  },

  "cat-like-reflexes": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const choice = yield c.g.askChoice(c.me, "promptMoveWho", [
        { value: "mine", label: "gameMoveMine" },
        { value: "foe", label: "gameMoveFoe" },
      ]);
      if (choice === "foe") {
        yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe");
        return;
      }
      const fighter = c.g.fighterOf(c.me);
      yield* c.g.walk(
        c.me,
        c.me,
        3,
        fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter },
      );
    },
  },

  evade: {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "microweave-mesh": {
    canBoost: () => true,
  },

  "nanotriage-processor": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const shuri = who === "hero" ? c.g.fighterOf(c.me) : who;
      c.g.heal(c.me, 1, shuri);
      if (shuri !== "hero" && c.g.sameZone(c.me, "hero", shuri)) {
        c.g.heal(c.me, 1, "hero");
      }
    },
  },

  regroup: {
    *after(c) {
      c.g.draw(c.me, c.combat.won[c.me] ? 2 : 1);
    },
  },

  "stalking-panther": {
    *scheme(c) {
      yield* c.g.moveAll(c.me, 3, true);
      c.g.gainAction(1);
    },
  },

  "tactical-remote-scanning": {
    *scheme(c) {
      c.g.storeInSuit(c.me, c.foe, 2);
    },
  },

  "vibranium-shockwave": {
    canBoost: () => true,
  },

  "wakanda-forever": {
    canBoost: () => true,
    maxBoosts: () => 2,
  },

  "big-wind-up": {
    canBoost: noSharedZones,
  },

  "easy-peasy": {
    *after(c) {
      c.g.draw(c.me, 1);
      if (c.g.handSize(c.me) >= 4 && c.g.adjacent(c.me, c.foe)) {
        c.g.damage(c.foe, 1);
      }
    },
  },

  embiggen: {
    value: (c, value) =>
      c.g.zoneCount(c.me) > c.g.zoneCount(c.foe) ? 6 : value,
  },

  "friends-and-family": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      if (c.g.actionsLeft() >= 1) {
        const ok = yield c.g.askConfirm(c.me, "promptDrawUp");
        if (ok) {
          c.g.spendAction();
          c.g.drawUntil(c.me, 7);
        }
      }
    },
  },

  "gyro-and-fries": {
    *scheme(c) {
      c.g.heal(c.me, 2);
      if (c.g.handSize(c.me) >= 4) c.g.gainAction(1);
    },
  },

  "i-m-not-touching-you": {
    *after(c) {
      if (noSharedZones(c)) c.g.draw(c.me, 2);
    },
  },

  "shrink-shrink-shrink": {
    *after(c) {
      let discard = true;
      let move = true;
      if (!noSharedZones(c)) {
        const choice = yield c.g.askChoice(c.me, "promptShrinkChoice", [
          { value: "discard", label: "gameShrinkDiscard" },
          { value: "move", label: "gameShrinkMove" },
        ]);
        discard = choice === "discard";
        move = choice === "move";
      }
      if (discard && c.g.handSize(c.foe)) {
        const ids = yield c.g.askCards(
          c.foe,
          "promptDiscardOne",
          c.g.handOf(c.foe),
          { min: 1, max: 1 },
        );
        c.g.discardFromHand(c.foe, ids[0]);
      }
      if (move) yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe");
    },
  },

  slingshot: {
    *after(c) {
      const options = c.g.zoneSpaces(c.me);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceZone", options);
      if (space) c.g.place(c.me, space);
    },
  },

  fangirl: {
    value: (c) => c.g.handSize(c.me),
  },

  feint: {
    *immediate(c) {
      if (cancelOpponentCard(c)) c.show();
    },
  },

  "momentous-shift": {
    value: (c, value) =>
      c.g.movedThisTurn(c.me, c.combat.fighters[c.me]) ? 5 : value,
  },

  "a-boy-named-bucky": {
    *scheme(c) {
      c.g.ignoreRedRoom(c.me);
      c.g.gainAction(1);
    },
  },

  "bionic-arm": {
    value: (c, value) => (c.g.adjacent(c.me, c.foe) ? 6 : value),
    *after(c) {
      if (!redRoomOn(c)) return;
      const keep = c.combat.fighters[c.foe];
      for (const fighter of [...c.g.fightersOf(c.foe)]) {
        if (!c.g.fightersOf(c.foe).includes(fighter)) continue;
        c.g.setFighter(c.foe, fighter);
        yield* c.g.walk(c.foe, c.foe, 5, "promptRedRoomMove", { fighter });
      }
      if (c.g.fightersOf(c.foe).includes(keep)) c.g.setFighter(c.foe, keep);
    },
  },

  "scare-tactics": {
    *after(c) {
      const ok = yield c.g.askConfirm(c.me, "promptScareTactics");
      if (!ok) return;
      c.g.damage(c.me, 2);
      c.g.discardRandom(c.foe, 1);
    },
  },

  savage: {
    *after(c) {
      const who = yield* c.g.actor(c);
      const ok = yield c.g.askConfirm(c.me, "promptSavage");
      if (!ok) return;
      c.g.damage(c.me, 2);
      yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", { fighter: who });
    },
  },

  "good-enough-for-us": {
    *after(c) {
      const ok = yield c.g.askConfirm(c.me, "promptGoodEnough");
      if (!ok) return;
      c.g.draw(c.me, 2);
      c.g.damage(c.me, 2);
    },
  },

  "multi-gun": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const all = [
        { value: "move", label: "gameVenomMove" },
        { value: "damage", label: "gameVenomDamage" },
        { value: "draw", label: "gameVenomDraw" },
      ];
      const first = yield c.g.askChoice(c.me, "promptVenomFirst", all);
      const second = yield c.g.askChoice(
        c.me,
        "promptVenomSecond",
        all.filter((item) => item.value !== first),
      );
      const picked = [first, second];
      if (picked.includes("move")) {
        yield* c.g.walk(c.me, c.me, 1, "promptMoveSpace", { fighter: who });
      }
      if (picked.includes("damage") && c.g.adjacent(c.me, c.foe)) {
        c.g.damage(c.foe, 1);
      }
      if (picked.includes("draw")) c.g.draw(c.me, 1);
    },
  },

  "spider-sense-tingling": {
    *after(c) {
      if ((c.combat.values[c.foe] ?? 0) >= 4) c.g.draw(c.me, 2);
    },
  },

  "a-totally-sane-thing-to-do": {
    *after(c) {
      const ok = yield c.g.askConfirm(c.me, "promptTotallySane");
      if (!ok) return;
      c.g.damage(c.me, 2);
      c.g.damage(c.foe, 2);
    },
  },

  "grasping-tendrils": {
    *immediate(c) {
      c.g.pin(c.foe);
    },
    *after(c) {
      if (c.g.isTurnOf(c.me)) c.g.gainAction(1);
    },
  },

  "locked-and-loaded": {
    *after(c) {
      const deck = c.g.deckOf(c.me);
      if (!deck.length) return;
      const ids = yield c.g.askCards(c.me, "promptSearchDeck", deck, {
        min: 0,
        max: 1,
      });
      if (ids.length) c.g.searchDeck(c.me, ids[0]);
      else c.g.shuffleDeck(c.me);
    },
  },

  "lethal-protector": {
    *after(c) {
      if ((c.combat.taken[c.me] ?? 0) >= 2) c.g.discardTop(c.foe, 2);
    },
  },

  "improvise-to-neutralise": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      const count = Math.min(2, hand.length);
      if (count) {
        const ids = yield c.g.askCards(c.foe, "promptDiscardTwo", hand, {
          min: count,
          max: count,
        });
        for (const id of ids) c.g.discardFromHand(c.foe, id);
      }
      const pile = c.g.discardOf(c.foe);
      const back = Math.min(2, pile.length);
      if (back) {
        const ids = yield c.g.askCards(c.me, "promptShuffleBack", pile, {
          min: back,
          max: back,
        });
        c.g.shuffleIntoDeck(c.foe, ids);
      }
      if (c.g.handSize(c.foe) >= 2) c.g.gainAction(1);
    },
  },

  "complete-the-mission": {
    canBoost: () => true,
    *after(c) {
      const taken = c.combat.taken[c.me];
      if (taken > 0) c.g.damage(c.foe, taken);
    },
  },

  manipulation: {
    *scheme(c) {
      c.g.drawUntil(c.me, 5);
      if (!redRoomOn(c)) return;
      const ok = yield c.g.askConfirm(c.foe, "promptMayDraw5");
      if (ok) c.g.drawUntil(c.foe, 5);
    },
  },

  marksman: {
    value: (c, value) => value + Math.max(0, c.g.distance(c.me, c.foe) - 1),
  },

  "programmed-to-kill": {
    *after(c) {
      if (redRoomOn(c) && c.combat.won[c.me]) c.g.damage(c.me, 2);
    },
  },

  "reflex-memories": {
    *after(c) {
      if (!redRoomOn(c)) return;
      c.g.discardRandom(c.me, 2);
      c.g.draw(c.me, 2);
    },
  },

  reprogram: {
    *after(c) {
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const count = Math.min(3, pile.length);
      const ids = yield c.g.askCards(c.me, "promptReprogram", pile, {
        min: count,
        max: count,
      });
      c.g.shuffleIntoDeck(c.me, ids);
    },
  },

  "wily-fighting": {
    *after(c) {
      for (const { owner, fighter } of c.g.adjacentFightersOf(c.me)) {
        if (owner === c.foe) c.g.damage(owner, 1, fighter);
      }
    },
  },

  "without-remorse": {
    *after(c) {
      if (!redRoomOn(c)) return;
      const ok = yield c.g.askConfirm(c.foe, "promptMayDraw1");
      if (ok) c.g.draw(c.foe, 1);
    },
  },

  "born-in-the-barracks": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.heal(c.me, 2);
    },
  },

  "friendly-neighborhood-spider-man": {
    *scheme(c) {
      c.g.heal(c.me, 3);
      yield* placeInZone(c);
    },
  },

  "counter-attack": {
    *after(c) {
      if (c.combat.values[c.foe] >= 4) c.g.damage(c.foe, 2);
    },
  },

  "disarming-shot": {
    *after(c) {
      const dealt = c.combat.taken[c.foe];
      if (dealt > 0) c.g.draw(c.me, dealt);
    },
  },

  "web-shooters": {
    damageCap: () => 2,
  },

  "right-in-the-face": {
    *immediate(c) {
      c.g.blockDraw(c.foe);
    },
  },

  "spider-sense-tingling": {
    *after(c) {
      if (c.combat.values[c.foe] >= 4) c.g.draw(c.me, 2);
    },
  },

  "swinging-kick": {
    *after(c) {
      const dealt = c.combat.taken[c.foe];
      if (dealt <= 0) return;
      yield* c.g.walk(c.me, c.foe, dealt, "promptMoveFoe");
    },
  },

  thwip: {
    *after(c) {
      if (c.combat.won[c.me]) yield* placeInZone(c);
    },
  },

  "wall-crawler": {
    *after(c) {
      yield* placeInZone(c);
    },
  },

  "with-great-power": {
    *scheme(c) {
      c.g.addAttackBonus(c.me, 1, c.card.id);
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  snark: {
    *after(c) {
      if (c.g.adjacent(c.me, c.foe)) c.g.draw(c.me, 1);
    },
  },

  "fearsome-strength": {
    *immediate(c) {
      if (!c.g.adjacent(c.me, c.foe)) return;
      const ok = yield c.g.askConfirm(c.me, "promptSwap");
      if (ok) c.g.swapPlaces();
    },
    *after(c) {
      if (c.g.adjacent(c.me, c.foe)) c.g.damage(c.foe, 1);
    },
  },

  "witness-my-last-battle": {
    faceUp: true,
    canAttack: (c) => c.g.adjacent(c.me, c.foe),
    *after(c) {
      c.g.endTurnNow();
    },
  },

  "five-against-thousands": {
    *after(c) {
      if (!c.g.adjacent(c.me, c.foe) || !c.g.handSize(c.me)) return;
      const ok = yield c.g.askConfirm(c.me, "promptFiveAgainst");
      if (!ok) return;
      const ids = yield c.g.askCards(
        c.me,
        "promptDiscardOne",
        c.g.handOf(c.me),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.me, ids[0]);
      c.combat.returnToHand[c.me] = true;
    },
  },

  "a-warrior-s-way": {
    *after(c) {
      yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe");
      const near = c.g.isHeroFighter(c.foe, c.combat.fighters[c.foe])
        ? c.g.adjacentSpaces(c.me)
        : [];
      if (near.length) {
        const space = yield c.g.askSpace(c.me, "promptPlaceAdjacent", near);
        if (space) c.g.place(c.me, space);
      }
    },
  },

  "piercing-shot": {
    *after(c) {
      c.g.draw(c.me, 2);
    },
  },

  "looking-glass": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const all = [
        { value: "draw", label: "gameLookingDraw" },
        { value: "heal", label: "gameLookingHeal" },
        { value: "place", label: "gameLookingPlace" },
      ];
      const first =
        (yield c.g.askChoice(c.me, "promptLookingGlass", all)) || "draw";
      const rest = all.filter((item) => item.value !== first);
      const second =
        (yield c.g.askChoice(c.me, "promptLookingGlass", rest)) ||
        rest[0].value;
      for (const pick of [first, second]) {
        if (pick === "draw") {
          c.g.draw(c.me, 2);
          c.show({ gift: "draw", targets: [] });
        } else if (pick === "heal") c.g.heal(c.me, 3, who);
        else {
          const options = c.g.freeSpaces();
          if (!options.length) continue;
          const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
          if (space) c.g.placeFighter(c.me, who, space);
        }
      }
    },
  },

  "drink-me": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      c.g.changeSize(c.me);
    },
  },

  "eat-me": {
    *scheme(c) {
      yield* aliceMove(c, 3);
      c.g.changeSize(c.me);
    },
  },

  "manxome-foe": {
    *immediate(c) {
      const id = c.g.discardTopId(c.me);
      c.combat.manxome ??= {};
      c.combat.manxome[c.me] = id;
    },
    dieRead: (c) => [c.me, c.combat.manxome?.[c.me]],
    value: (c, value) => {
      const id = c.combat.manxome?.[c.me];
      return id ? value + c.g.cardBoost(id) : value;
    },
  },

  "i-m-late-i-m-late": {
    *after(c) {
      yield* aliceMove(c, 5);
      c.g.changeSize(c.me);
    },
  },

  "snicker-snack": {
    *after(c) {
      if (
        !c.combat.won[c.me] ||
        !c.g.handSize(c.foe) ||
        !(yield* lookAtFoeHand(c))
      )
        return;
      const ids = yield c.g.askCards(
        c.me,
        "promptConfrontPick",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  "mad-as-a-hatter": {
    *after(c) {
      yield* c.g.moveAll(c.me, 2, false);
      c.g.changeSize(c.me);
    },
  },

  "jaws-that-bite": {
    *after(c) {
      const targets = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => !c.g.fighterDefeated(item.owner, item.fighter));
      if (!targets.length) return;
      let pick = targets[0];
      if (targets.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptAttackTarget",
          targets.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        pick =
          targets.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || pick;
      }
      c.g.damage(pick.owner, 2, pick.fighter);
    },
  },

  "o-frabjous-day": {
    *after(c) {
      c.g.changeSize(c.me);
    },
  },

  "the-other-side-of-the-mushroom": {
    *after(c) {
      yield* aliceMove(c, 3);
      c.g.changeSize(c.me);
    },
  },

  "let-your-insanity-guide-you": {
    *after(c) {
      const id = c.g.discardTopId(c.me);
      if (id) c.g.draw(c.me, yield* c.g.rollBoost(c.me, id));
    },
  },

  "we-re-all-in-this-together": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.draw(c.me, 1);
    },
  },

  "travelers-of-the-night": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      yield* c.g.walk(c.me, c.me, 4, "promptMoveSpace", {
        through: true,
        fighter: who,
      });
      c.g.gainAction(1);
    },
  },

  "madness-will-keep-you-alive": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.heal(c.me, 2, who);
      if (c.g.movedThisTurn(c.me, who)) c.g.gainAction(1);
    },
  },

  "fist-of-khonshu": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      yield* c.g.walk(c.me, c.foe, 4, "promptMoveFoe");
    },
  },

  "past-and-present-intermingle": {
    dieRead: (c) => [c.me, c.g.discardOf(c.me).at(-1)],
    value: (c, value) => {
      const pile = c.g.discardOf(c.me);
      return pile.length ? value + c.g.cardBoost(pile[pile.length - 1]) : value;
    },
  },

  "i-m-not-real": {
    *after(c) {
      const ok = yield c.g.askConfirm(c.me, "promptChangeIdentity");
      if (ok) c.g.changeIdentity(c.me);
    },
  },

  "that-s-why-i-always-win": {
    canBoost: () => true,
  },

  "that-s-the-part-i-like": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const top = c.g.topCards(c.foe, 3);
      if (!top.length) return;
      const ok = yield c.g.askConfirm(c.me, "promptPartILike");
      if (!ok) return;
      c.g.logLookFoeTop(c.me, top.length);
      const [dropped] = yield c.g.askCardsSecret(
        c.me,
        "promptPartILikeDiscard",
        top,
        {
          min: 1,
          max: 1,
        },
      );
      c.g.discardDeckCard(c.foe, dropped);
      const rest = top.filter((id) => id !== dropped);
      const order = yield* arrangeCards(c, rest, "top", true);
      c.g.reorderTop(c.foe, order.length, null, order);
    },
  },

  "hi-yaaaaah": {
    *after(c) {
      const targets = c.g
        .adjacentFightersTo(c.me)
        .filter(
          (item) =>
            item.owner === c.foe &&
            !c.g.fighterDefeated(item.owner, item.fighter),
        );
      if (targets.length) {
        let pick = targets[0];
        if (targets.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptAttackTarget",
            targets.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
          );
          pick =
            targets.find(
              (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
            ) || pick;
        }
        c.g.damage(c.foe, 1, pick.fighter);
      }
      if (yield* bottomForAction(c)) c.g.gainAction(1);
    },
  },

  "turtle-power": {
    canBoost: () => true,
  },

  "boisterous-beatdown": {
    *after(c) {
      c.g.gainAction(c.combat.won[c.me] ? 2 : 1);
    },
  },

  "hard-hitting-investigation": {
    *after(c) {
      c.g.damage(c.foe, 1, c.combat.fighters[c.foe]);
      c.g.gainAction(1);
    },
  },

  "let-s-go": {
    *after(c) {
      const who = yield* pickFriendly(c, "promptFriendlyFighter");
      yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", { fighter: who });
    },
  },

  cowabunga: {
    countsPlayed: true,
    value: (c, value) => value + Math.max(0, c.g.cardsPlayed(c.me) - 1),
  },

  "guaranteed-delivery": {
    *immediate(c) {
      if (yield* bottomForAction(c)) cancelOpponentCard(c);
    },
    *after(c) {
      if (!c.g.handSize(c.me)) c.g.draw(c.me, 2);
    },
  },

  "back-for-seconds": {
    *after(c) {
      shuffleRandomDiscard(c, 2);
    },
  },

  "michelangelo-is-a-party-dude": {
    *scheme(c) {
      for (const fighter of [...c.g.fightersOf(c.me)]) {
        c.g.heal(c.me, 1, fighter);
      }
    },
  },

  nunchaku: {
    *scheme(c) {
      c.g.addHeroAttackBonus(c.me, 1, c.card.id);
      c.g.gainAction(1);
    },
  },

  "shell-insertion": {
    *scheme(c) {
      const all = [
        { value: "discard", label: "gamePizzaDiscard" },
        { value: "move", label: "gamePizzaMove" },
        { value: "bottom", label: "gamePizzaBottom" },
        { value: "shuffle", label: "gamePizzaShuffle" },
      ];
      const first = yield c.g.askChoice(c.me, "promptPizzaChoice", all);
      const second = yield c.g.askChoice(
        c.me,
        "promptPizzaChoice",
        all.filter((item) => item.value !== first),
      );
      for (const pick of [first, second]) {
        if (pick === "discard") {
          if (c.g.handSize(c.foe)) {
            const ids = yield c.g.askCards(
              c.foe,
              "promptDiscardOne",
              c.g.handOf(c.foe),
              { min: 1, max: 1 },
            );
            c.g.discardFromHand(c.foe, ids[0]);
          }
        } else if (pick === "move") {
          const who = yield* pickFriendly(c, "promptFriendlyFighter");
          yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", { fighter: who });
        } else if (pick === "bottom") {
          if (yield* bottomForAction(c)) c.g.gainAction(1);
        } else {
          shuffleRandomDiscard(c, 2);
        }
      }
    },
  },

  "arrive-just-in-time": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const options = c.g.freeSpaces();
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      if (space) c.g.placeFighter(c.me, who, space);
    },
  },

  "alpine-fortress": {
    *scheme(c) {
      const pile = c.g.discardOf(c.me);
      if (pile.length) {
        const ids = yield c.g.askCards(c.me, "promptAlpineShuffle", pile, {
          min: 1,
          max: 1,
        });
        if (ids.length) c.g.shuffleIntoDeck(c.me, ids);
      }
      c.g.draw(c.me, 2);
      yield* goldenBatMove(c, 4);
    },
  },

  "imposing-presence": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
  },

  "sight-beyond-sight": {
    *after(c) {
      const top = c.g.topCards(c.foe, 3);
      if (!top.length) return;
      c.g.logLookFoeTop(c.me, top.length);
      const rest = [...top];
      const order = yield* arrangeCards(c, rest, "top", true);
      c.g.reorderTop(c.foe, top.length, null, order);
    },
  },

  "like-a-flash-of-golden-light": {
    value: (c, value) =>
      c.g.sharesStartZone(c.me, c.combat.fighters[c.me]) ? value : 4,
    *after(c) {
      yield* goldenBatMove(c, 5);
    },
  },

  "insight-of-the-ancients": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      c.g.returnFromDiscard(c.me, pile[Math.floor(c.g.random() * pile.length)]);
    },
  },

  "terrifying-roar": {
    *immediate(c) {
      c.g.pin(c.me);
      c.g.pin(c.foe);
    },
  },

  "a-punch-to-shake-the-earth": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const n = c.combat.won[c.me] ? 2 : 1;
      const targets = c.g
        .fightersInHeroZone(c.me, who)
        .filter(
          (item) =>
            item.owner === c.foe &&
            !c.g.fighterDefeated(item.owner, item.fighter),
        );
      for (const item of targets) {
        if (c.g.fighterDefeated(c.foe, item.fighter)) continue;
        c.g.damage(c.foe, n, item.fighter);
      }
    },
  },

  "vaporizing-eyebeams": {
    *after(c) {
      if (c.g.handSize(c.foe)) c.g.discardRandom(c.foe, 1);
    },
  },

  "leonardo-leads": {
    *scheme(c) {
      yield* c.g.moveAll(c.me, 3);
      c.g.draw(c.me, 1);
    },
  },

  "protective-father": {
    *scheme(c) {
      const who = c.g.sidekicksOf(c.me)[0];
      const friends = who
        ? c.g
            .fightersOf(c.me)
            .filter((f) => f !== who && c.g.canSwap(c.me, who, c.me, f))
        : [];
      if (friends.length && (yield c.g.askConfirm(c.me, "promptFatherSwap"))) {
        let friend = friends[0];
        if (friends.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptFatherPick",
            friends.map((f) => c.g.fighterSpace(c.me, f)),
          );
          friend =
            friends.find((f) => c.g.fighterSpace(c.me, f) === space) || friend;
        }
        c.g.swapFighters(c.me, who, friend);
        c.g.heal(c.me, 2, who);
        c.g.heal(c.me, 2, friend);
      }
      c.g.gainAction(1);
    },
  },

  "i-have-a-plan": {
    *immediate(c) {
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      const ids = yield c.g.askCards(c.me, "promptPlanDiscard", hand, {
        min: 0,
        max: 1,
        skip: "gameSkip",
      });
      if (!ids.length) return;
      c.g.discardFromHand(c.me, ids[0]);
      c.combat.plan = { ...(c.combat.plan || {}), [c.me]: true };
      cancelOpponentCard(c);
    },
    ignoreFoeValue: (c) => Boolean(c.combat.plan?.[c.me]),
  },

  "wise-beyond-his-years": {
    *after(c) {
      yield* zoneStrike(c, 2, false);
    },
  },

  "spatial-awareness": {
    *after(c) {
      yield* zoneStrike(c, 1, true);
    },
  },

  "eat-sleep-and-breathe-ninjutsu": {
    *after(c) {
      const near = c.g.adjacentFightersTo(c.me);
      for (const item of near) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        const options = c.g.zoneSpacesFor(item.owner, item.fighter);
        if (!options.length) continue;
        const prompt = c.g.askSpace(c.me, "promptNinjutsuPlace", options);
        prompt.fighter = item.fighter;
        const space = (yield prompt) || options[0];
        c.g.placeFighter(item.owner, item.fighter, space);
      }
    },
  },

  "quick-strike": {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "fearless-leader": {
    value: (c, value) => {
      const mine = c.combat.fighters[c.me];
      const links = c.g.linksOf(c.foe, c.combat.fighters[c.foe]);
      const near = c.g
        .fightersOf(c.me)
        .filter((f) => f !== mine && c.g.standsIn(links, c.me, f)).length;
      return value + near * 2;
    },
  },

  "for-sensei": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (!c.g.fighterDefeated(c.me, mine)) {
        yield* c.g.walk(c.me, c.me, 1, "promptMoveSpace", { fighter: mine });
      }
      const theirs = c.combat.fighters[c.foe];
      if (!c.g.fighterDefeated(c.foe, theirs)) {
        yield* c.g.walk(c.me, c.foe, 1, "promptMoveFoe", { fighter: theirs });
      }
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      const ids = yield c.g.askCards(c.me, "promptSenseiDiscard", hand, {
        min: 0,
        max: 1,
        skip: "gameSkip",
      });
      if (!ids.length) return;
      c.g.discardFromHand(c.me, ids[0]);
      c.g.gainAction(1);
    },
  },

  "hell-rides-with-me": {
    *scheme(c) {
      const near = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => !c.g.fighterDefeated(item.owner, item.fighter));
      let partner = null;
      if (near.length) {
        const space = yield c.g.askSpace(
          c.me,
          "promptHellRidesPick",
          near.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        partner =
          near.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || null;
      }
      yield* c.g.walk(c.me, c.me, 4, "promptMoveSpace", { fighter: "hero" });
      if (partner && !c.g.fighterDefeated(partner.owner, partner.fighter)) {
        const previous = c.g.fighterNow(partner.owner);
        c.g.setFighter(partner.owner, partner.fighter);
        yield* c.g.walk(
          c.me,
          partner.owner,
          4,
          partner.owner === c.me ? "promptMoveSidekick" : "promptMoveFoe",
          { fighter: partner.fighter },
        );
        c.g.setFighter(partner.owner, previous);
      }
      c.g.gainHellfire(c.me, 2);
      c.g.gainAction(1);
    },
  },

  "chains-of-hellfire": {
    *scheme(c) {
      c.g.setHellfire(c.me, 5);
    },
  },

  "deal-with-the-devil": {
    *during(c) {
      const have = c.g.hellfireOf(c.me);
      if (!have) return;
      const n = yield* spendAny(c, "promptDevilSpend", have);
      c.combat.devil = { ...(c.combat.devil || {}), [c.me]: n };
    },
    value: (c, value) => value + (c.combat.devil?.[c.me] || 0),
  },

  "stoke-the-flames": {
    *after(c) {
      if (c.combat.won[c.me]) return;
      const taken = c.combat.taken?.[c.me] || 0;
      if (taken > 0) c.g.gainHellfire(c.me, taken);
    },
  },

  "control-the-demon": {
    value: (c, value) => value + c.g.hellfireOf(c.me),
  },

  "the-wicked-will-burn": {
    *after(c) {
      if (c.g.movedThisTurn(c.me, "hero")) c.g.gainHellfire(c.me, 2);
    },
  },

  "i-finally-escaped-hell": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero") || c.g.hellfireOf(c.me) < 1) return;
      if (!(yield c.g.askConfirm(c.me, "promptEscapedHell"))) return;
      if (!c.g.spendHellfire(c.me, 1)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", { fighter: "hero" });
      c.g.setFighter(c.me, previous);
    },
  },

  "penance-stare": {
    dieRead: readsFoeCard("min"),
    *during(c) {
      const foeCard = c.combat.cards[c.foe];
      if (!foeCard?.boost || c.g.hellfireOf(c.me) < 2) return;
      if (!(yield c.g.askConfirm(c.me, "promptPenanceSpend"))) return;
      if (c.g.spendHellfire(c.me, 2)) {
        c.combat.penance = { ...(c.combat.penance || {}), [c.me]: true };
      }
    },
    value: (c, value) => {
      const boost = foeCardBoost(c);
      return value + boost * (c.combat.penance?.[c.me] ? 2 : 1);
    },
  },

  "blaze-of-glory": {
    *after(c) {
      const have = c.g.hellfireOf(c.me);
      if (!have || c.g.fighterDefeated(c.me, "hero")) return;
      const n = yield* spendAny(c, "promptBlazeSpend", have);
      if (!n) return;
      const targets = c.g.fightersInHeroZone(c.me, "hero");
      for (const item of targets) {
        if (!c.g.fighterDefeated(item.owner, item.fighter)) {
          c.g.damage(item.owner, n, item.fighter);
        }
      }
      c.g.damage(c.me, n, "hero");
    },
  },

  "i-brought-the-devil-with-me": {
    *after(c) {
      if (c.g.hellfireOf(c.me) < 2) return;
      if (!(yield c.g.askConfirm(c.me, "promptDevilAction"))) return;
      if (c.g.spendHellfire(c.me, 2)) c.g.gainAction(1);
    },
  },

  "spirit-of-vengeance": {
    *after(c) {
      if (c.g.hellfireOf(c.me) < 1) return;
      if (!(yield c.g.askConfirm(c.me, "promptVengeanceDraw"))) return;
      if (c.g.spendHellfire(c.me, 1)) c.g.draw(c.me, 2);
    },
  },

  "the-alternating-current": {
    *after(c) {
      const pick = yield c.g.askChoice(c.me, "promptAlternating", [
        { value: "charge", label: "gameCoilChargeBoth" },
        { value: "heal", label: "gameCoilHeal" },
      ]);
      if (pick === "heal") {
        if (c.g.dischargeCoils(c.me, 2)) c.g.heal(c.me, 2, "hero");
      } else {
        c.g.chargeCoils(c.me, 2);
      }
    },
  },

  "7-hertz": {
    *after(c) {
      const n = yield* discharge(c);
      if (n >= 1) c.g.gainAction(1);
      if (n >= 2) c.g.draw(c.me, 1);
    },
  },

  "death-ray": {
    *during(c) {
      const n = yield* discharge(c);
      c.combat.ray = { ...(c.combat.ray || {}), [c.me]: n };
    },
    value: (c, value) => {
      const n = c.combat.ray?.[c.me] || 0;
      return n >= 2 ? 7 : n === 1 ? 5 : value;
    },
  },

  "x-ray-radiation": {
    *during(c) {
      const top = c.g.peekTop(c.foe);
      if (!top) return;
      c.g.logRevealTop(c.foe, top);
      const n = yield* discharge(c);
      if (n >= 1) c.g.burnTopCard(c.foe);
      if (n >= 2) {
        c.combat.xray = {
          ...(c.combat.xray || {}),
          [c.me]: yield* c.g.rollBoost(c.foe, top, "min"),
        };
      }
    },
    value: (c, value) => value + (c.combat.xray?.[c.me] || 0),
  },

  "lightning-storm": {
    *after(c) {
      const n = yield* discharge(c);
      if (!n) return;
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      const targets = c.g
        .fightersInHeroZone(c.me, mine)
        .filter(
          (item) =>
            item.owner === c.foe &&
            !c.g.fighterDefeated(item.owner, item.fighter),
        );
      for (const item of targets) {
        if (c.g.fighterDefeated(c.foe, item.fighter)) continue;
        c.g.damage(c.foe, n, item.fighter);
      }
    },
  },

  "polyphase-coils": {
    *immediate(c) {
      const n = yield* discharge(c);
      if (n >= 1) cancelOpponentCard(c);
      if (n >= 2) c.combat.poly = { ...(c.combat.poly || {}), [c.me]: true };
    },
    ignoreFoeValue: (c) => Boolean(c.combat.poly?.[c.me]),
  },

  "repulsion-blast": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (!c.g.fighterDefeated(c.foe, theirs)) {
        const previous = c.g.fighterNow(c.foe);
        c.g.setFighter(c.foe, theirs);
        yield* c.g.walk(c.me, c.foe, 2, "promptMoveFoe", { fighter: theirs });
        c.g.setFighter(c.foe, previous);
      }
      const n = yield* discharge(c);
      if (n >= 1) {
        const mine = c.combat.fighters[c.me];
        if (!c.g.fighterDefeated(c.me, mine)) {
          const previous = c.g.fighterNow(c.me);
          c.g.setFighter(c.me, mine);
          yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", { fighter: mine });
          c.g.setFighter(c.me, previous);
        }
      }
      if (n >= 2 && c.g.handSize(c.foe)) c.g.discardRandom(c.foe, 1);
    },
  },

  "kinetic-induction": {
    *after(c) {
      c.g.chargeCoils(c.me, c.combat.won[c.me] ? 2 : 1);
    },
  },

  "intense-experimentation": {
    *after(c) {
      c.g.draw(c.me, 1);
      const n = yield* discharge(c);
      if (n === 1) c.g.draw(c.me, 1);
      if (n >= 2) {
        c.g.draw(c.me, 2);
        c.g.heal(c.me, 1, "hero");
      }
    },
  },

  "fully-charged": {
    *scheme(c) {
      c.g.chargeCoils(c.me, 2);
      c.g.gainAction(1);
    },
  },

  "remote-control": {
    *scheme(c) {
      for (const fighter of c.g.foeFighterIds(c.me)) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        const previous = c.g.fighterNow(c.foe);
        c.g.setFighter(c.foe, fighter);
        yield* c.g.walk(c.me, c.foe, 2, "promptMoveFoe", { fighter });
        c.g.setFighter(c.foe, previous);
      }
      c.g.gainAction(1);
    },
  },

  "chosen-fate": {
    *scheme(c) {
      const mine = c.g.fightersOf(c.me);
      if (mine.length) {
        let target = mine[0];
        if (mine.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptChosenFateTarget",
            mine.map((f) => c.g.fighterSpace(c.me, f)),
          );
          target =
            mine.find((f) => c.g.fighterSpace(c.me, f) === space) || target;
        }
        const pick = yield c.g.askChoice(
          c.me,
          "promptChosenFateAmount",
          [0, 1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) })),
        );
        const n = Math.max(0, Math.min(4, Number(pick || 0)));
        if (n) {
          const partner = mine.find((f) => f !== target);
          if (partner) c.g.heal(c.me, n, partner);
          c.g.damage(c.me, n, target);
        }
      }
      if (c.g.fightersOf(c.me).length) c.g.draw(c.me, 2);
    },
  },

  "living-shadow": {
    *during(c) {
      if (!playedBy(c, "Dagger")) return;
      c.combat.shadow = { ...(c.combat.shadow || {}), [c.me]: true };
      const cloak = pairMember(c, "Cloak");
      if (cloak && cloak !== c.combat.fighters[c.me]) {
        c.g.swapDefender(c.me, c.combat, cloak);
      }
    },
    value: (c, value) => (c.combat.shadow?.[c.me] ? 4 : value),
  },

  "traverse-the-darkforce": {
    *after(c) {
      yield* c.g.moveAll(c.me, 2);
    },
  },

  "into-darkness": {
    *after(c) {
      const pick = yield c.g.askChoice(c.me, "promptIntoDarknessWho", [
        { value: "me", label: "gameSkirmishMe" },
        { value: "foe", label: "gameSkirmishFoe" },
      ]);
      const owner = pick === "foe" ? c.foe : c.me;
      const fighter = c.combat.fighters[owner];
      if (c.g.fighterDefeated(owner, fighter)) return;
      const previous = c.g.fighterNow(owner);
      c.g.setFighter(owner, fighter);
      yield* c.g.walk(
        c.me,
        owner,
        3,
        owner === c.me ? "promptMoveSpace" : "promptMoveFoe",
        { fighter },
      );
      c.g.setFighter(owner, previous);
    },
  },

  "the-living-light": {
    *after(c) {
      const attacking = c.g.isTurnOf(c.me);
      if (playedBy(c, "Cloak") && !attacking) {
        const dagger = pairMember(c, "Dagger");
        if (dagger) c.g.heal(c.me, 2, dagger);
      } else if (playedBy(c, "Dagger") && attacking) {
        const cloak = pairMember(c, "Cloak");
        if (cloak) c.g.heal(c.me, 2, cloak);
      }
    },
  },

  "perfect-balance": {
    value: (c, value) => {
      const cloak = pairMember(c, "Cloak");
      const dagger = pairMember(c, "Dagger");
      if (!cloak || !dagger) return value;
      const links = c.g.linksOf(c.foe, c.combat.fighters[c.foe]);
      return c.g.standsIn(links, c.me, cloak) &&
        c.g.standsIn(links, c.me, dagger)
        ? 6
        : value;
    },
  },

  "into-the-void": {
    canBoost: () => true,
  },

  "channel-the-dark": {
    *after(c) {
      if (!playedBy(c, "Cloak")) return;
      const dagger = pairMember(c, "Dagger");
      const theirs = c.combat.fighters[c.foe];
      if (dagger && !c.g.fighterDefeated(c.foe, theirs)) {
        const busy = c.g.occupiedSpaces();
        const options = c.g
          .linksOf(c.me, dagger)
          .filter((id) => !busy.includes(id));
        if (options.length) {
          const space = yield c.g.askSpace(c.me, "promptPlaceFoe", options);
          c.g.placeFighter(c.foe, theirs, space || options[0]);
        }
      }
      c.g.gainAction(1);
    },
  },

  "darkforce-dimension": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (!c.g.fighterDefeated(c.foe, theirs)) {
        const options = c.g.freeSpaces();
        if (options.length) {
          const space = yield c.g.askSpace(c.me, "promptPlaceFoe", options);
          if (space) c.g.placeFighter(c.foe, theirs, space);
        }
      }
      if (c.g.handSize(c.foe)) {
        const ids = yield c.g.askCards(
          c.foe,
          "promptDiscardOne",
          c.g.handOf(c.foe),
          { min: 1, max: 1 },
        );
        if (ids[0]) c.g.discardFromHand(c.foe, ids[0]);
      }
    },
  },

  "lightforce-barrage": {
    uncancelable: true,
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const dealt = c.combat.taken?.[c.foe] || 0;
      const mine = c.combat.fighters[c.me];
      if (dealt > 0 && !c.g.fighterDefeated(c.me, mine)) {
        c.g.damage(c.me, dealt, mine);
      }
    },
  },

  "they-should-all-be-destroyed": {
    value: (c, value) => {
      const links = c.g.linksOf(c.foe, c.combat.fighters[c.foe]);
      return (
        value + c.g.trapsOf(c.me).filter((id) => links.includes(id)).length
      );
    },
  },

  "shoot-her": {
    value: (c, value) =>
      c.g.isTurnOf(c.me) && c.g.actionsTaken(c.me) === 1 ? 5 : value,
  },

  "rending-shot": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      const previous = c.g.fighterNow(c.foe);
      c.g.setFighter(c.foe, theirs);
      yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", { fighter: theirs });
      c.g.setFighter(c.foe, previous);
    },
  },

  "tactical-advance": {
    *after(c) {
      for (const fighter of c.g.sidekicksOf(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(c.me, c.me, 2, "promptMoveSidekick", { fighter });
        c.g.setFighter(c.me, previous);
      }
    },
  },

  "i-ve-hunted-most-things-that-can-hunt-you": {
    *after(c) {
      yield* c.g.moveAll(c.me, 5, true);
    },
  },

  "call-for-backup": {
    *scheme(c) {
      const all = [
        { value: "traps", label: "gameBackupTraps" },
        { value: "workers", label: "gameBackupWorkers" },
        { value: "draw", label: "gameBackupDraw" },
      ];
      const first =
        (yield c.g.askChoice(c.me, "promptBackupChoice", all)) || "draw";
      const rest = all.filter((item) => item.value !== first);
      const second =
        (yield c.g.askChoice(c.me, "promptBackupChoice", rest)) ||
        rest[0].value;
      for (const pick of [first, second]) {
        if (pick === "traps") {
          for (let i = 0; i < 3; i++) {
            if (!(yield* c.g.offerTrap(c.me))) break;
          }
        } else if (pick === "workers") {
          while (c.g.hasDefeatedKid(c.me)) {
            const options = c.g.reviveSpaces(c.me);
            if (!options.length) break;
            const space =
              (yield c.g.askSpace(c.me, "promptPlaceWorker", options)) ||
              options[0];
            c.g.reviveKid(c.me, space);
          }
        } else {
          c.g.draw(c.me, 2);
        }
      }
    },
  },

  "remote-detonation": {
    *scheme(c) {
      const workers = c.g
        .sidekicksOf(c.me)
        .filter((f) => !c.g.fighterDefeated(c.me, f));
      const zones = new Set(workers.flatMap((f) => c.g.zoneSpaceIds(c.me, f)));
      const options = c.g.trapsOf(c.me).filter((id) => zones.has(id));
      if (!options.length) return;
      const space =
        options.length > 1
          ? (yield c.g.askSpace(c.me, "promptDetonateTrap", options)) ||
            options[0]
          : options[0];
      const links = c.g.spaceLinks(space);
      const targets = c.g
        .foeFighterIds(c.me)
        .filter((fighter) => c.g.standsIn(links, c.foe, fighter));
      for (const fighter of targets) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        c.g.damage(c.foe, 1, fighter);
      }
      c.g.detonateTrap(space);
    },
  },

  "calming-research": {
    *scheme(c) {
      c.g.heal(c.me, 2, "hero");
      const max = Math.min(3, c.g.deckOf(c.me).length);
      if (!max) return;
      const pick = yield c.g.askChoice(
        c.me,
        "promptResearchCount",
        Array.from({ length: max + 1 }, (_, n) => ({
          value: String(n),
          label: String(n),
        })),
      );
      const n = Math.max(0, Math.min(max, Number(pick || 0)));
      if (!n) return;
      const top = c.g.topCards(c.me, n);
      const [keep] = yield c.g.askCardsSecret(c.me, "promptResearchKeep", top, {
        min: 1,
        max: 1,
      });
      const rest = top.filter((id) => id !== keep);
      const order = yield* arrangeCards(c, rest, "bottom", true);
      c.g.arrangeTop(c.me, n, keep || top[0], [...order].reverse());
    },
  },

  "strange-case": {
    *scheme(c) {
      const top = c.g.peekTop(c.me);
      if (!top) return;
      c.g.logRevealTop(c.me, top);
      const amount = yield* c.g.rollBoost(c.me, top);
      const near = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => !c.g.fighterDefeated(item.owner, item.fighter));
      if (amount > 0 && near.length) {
        let target = near[0];
        if (near.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptAttackTarget",
            near.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
          );
          target =
            near.find(
              (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
            ) || target;
        }
        c.g.damage(target.owner, amount, target.fighter);
      }
      if (c.g.peekTop(c.me) === top) c.g.takeTop(c.me);
    },
  },

  "pure-evil": {
    *scheme(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const options = c.g.zoneSpacesFor(c.me, "hero");
      if (options.length) {
        const space =
          (yield c.g.askSpace(c.me, "promptPlaceAny", options)) || null;
        if (space) c.g.placeFighter(c.me, "hero", space);
      }
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      const near = c.g.adjacentFightersTo(c.me);
      c.g.setFighter(c.me, previous);
      for (const item of near) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        c.g.damage(item.owner, 2, item.fighter);
      }
    },
  },

  "scientific-method": {
    *after(c) {
      const taken = c.combat.taken?.[c.me] || 0;
      if (taken > 0) c.g.draw(c.me, taken);
    },
  },

  "with-haste": {
    *after(c) {
      yield* formMove(c, 4);
    },
  },

  "succumb-to-compulsion": {
    *after(c) {
      yield* formMove(c, 2);
      c.g.transformTo(c.me, "Mr. Hyde");
    },
  },

  "duality-of-man": {
    value: (c, value) => {
      const attacking = c.g.isTurnOf(c.me);
      if (!attacking && formIs(c, "Dr. Jekyll")) return 6;
      if (attacking && formIs(c, "Mr. Hyde")) return 6;
      return value;
    },
  },

  "distracted-triage": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.heal(c.me, 2, "hero");
    },
  },

  "madness-relents": {
    *after(c) {
      c.g.transformTo(c.me, "Dr. Jekyll");
    },
  },

  "recoiling-blow": {
    *after(c) {
      if (!c.g.fighterDefeated(c.me, "hero")) {
        const options = c.g.zoneSpacesFor(c.me, "hero");
        if (options.length) {
          const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
          if (space) c.g.placeFighter(c.me, "hero", space);
        }
      }
      c.g.transformTo(c.me, "Dr. Jekyll");
    },
  },

  "forever-hyde": {
    *during(c) {
      const jekyll = c.g
        .handOf(c.me)
        .filter((id) => c.g.cardMember(id) === "Dr. Jekyll");
      if (!jekyll.length) return;
      const ids = yield c.g.askCards(c.me, "promptForeverHyde", jekyll, {
        min: 0,
        max: jekyll.length,
        skip: "gameSkip",
      });
      for (const id of ids) c.g.discardFromHand(c.me, id);
      c.combat.foreverHyde = {
        ...(c.combat.foreverHyde || {}),
        [c.me]: ids.length,
      };
    },
    value: (c, value) => value + 2 * (c.combat.foreverHyde?.[c.me] || 0),
  },

  "three-wishes": {
    *scheme(c) {
      c.g.gainAction(1);
      const pick = yield c.g.askChoice(c.me, "promptThreeWishes", [
        { value: "draw", label: "gameWishDraw" },
        { value: "four", label: "gameWishFour" },
        { value: "discard", label: "gameWishDiscard" },
      ]);
      if (pick === "four") {
        c.g.wishFour(c.me);
      } else if (pick === "discard") {
        const hand = c.g.handOf(c.foe);
        const n = Math.min(2, hand.length);
        if (n) {
          const ids = yield c.g.askCards(c.foe, "promptDiscardTwo", hand, {
            min: n,
            max: n,
          });
          for (const id of ids) c.g.discardFromHand(c.foe, id);
        }
      } else {
        c.g.draw(c.me, 5);
      }
    },
  },

  "back-in-the-lamp": {
    *immediate(c) {
      c.g.heal(c.me, 4, "hero");
    },
  },

  "prisoner-s-torment": {
    *after(c) {
      const taken = c.combat.taken?.[c.me] || 0;
      if (taken > 0) c.g.draw(c.me, taken);
    },
  },

  "this-is-no-parlor-trick": {
    dieRead: readsFoeCard("max"),
    foeValue: (c) => foeCardBoost(c),
  },

  "i-grant-you-death": {
    *after(c) {
      const target = yield* pickAdjacent(c, false, true);
      if (target) c.g.damage(target.owner, 1, target.fighter);
    },
  },

  "i-ve-made-sultans-out-of-less": {
    *after(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const [id] = yield c.g.askCards(c.me, "promptSultansPick", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, id || hand[0]);
    },
  },

  "wishing-for-more-wishes": {
    *after(c) {
      c.g.draw(c.foe, 1);
      c.g.draw(c.me, 3);
    },
  },

  "your-wish-is-my-command": {
    *after(c) {
      if (!c.combat.won[c.me] || c.g.handSize(c.me) < 2) return;
      if (yield* discardTwo(c, "promptWishAction")) c.g.gainAction(1);
    },
  },

  "imprisoned-wrath": {
    *after(c) {
      if (c.g.handSize(c.me) < 2) return;
      const near = adjacentTargets(c, true);
      if (!near.length) return;
      if (!(yield* discardTwo(c, "promptWrathDiscard"))) return;
      const target = yield* pickAdjacent(c, true, false);
      if (target) c.g.damage(target.owner, 2, target.fighter);
    },
  },

  "i-am-freed": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      const options = c.g.freeSpaces();
      if (options.length) {
        const space =
          (yield c.g.askSpace(c.me, "promptPlaceAny", options)) || options[0];
        c.g.placeFighter(c.me, mine, space);
      }
      for (const item of adjacentTargets(c, false)) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        c.g.damage(item.owner, 1, item.fighter);
      }
    },
  },

  "careful-what-you-wish-for": {
    *after(c) {
      if (c.combat.won[c.me]) return;
      const target = yield* pickAdjacent(c, true, false);
      if (target) c.g.damage(target.owner, 1, target.fighter);
    },
  },

  "world-s-greatest-assassin": {
    *immediate(c) {
      if (c.g.wonCombatThisTurn(c.me)) {
        c.combat.assassin = { ...(c.combat.assassin || {}), [c.me]: true };
      }
    },
    ignoreFoeValue: (c) => Boolean(c.combat.assassin?.[c.me]),
  },

  "i-never-miss": {
    canBoost: () => true,
    *during(c) {
      if (!c.g.boostedNow(c.me)) c.g.draw(c.me, 1);
    },
  },

  "i-planned-to-be-here": {
    value: (c, value) =>
      c.g.movedThisTurn(c.me, c.combat.fighters[c.me]) ? value : 5,
  },

  ricochet: {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      const zone = c.g.zoneSpaceIds(c.foe, theirs);
      const targets = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (c.g.standsIn(zone, owner, fighter)) {
            targets.push({ owner, fighter });
          }
        }
      }
      if (!targets.length) return;
      let target = targets.find(
        (item) => item.owner === c.foe && item.fighter === theirs,
      );
      if (targets.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptDamageTarget",
          targets.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        target =
          targets.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) ||
          target ||
          targets[0];
      }
      if (target) c.g.damage(target.owner, 1, target.fighter);
    },
  },

  "master-strategist": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      yield* c.g.walkExact(c.me, mine, 4, "promptMoveExact");
    },
  },

  "right-between-the-eyes": {
    *immediate(c) {
      if (!c.g.wonCombatThisTurn(c.me) || !c.g.handSize(c.foe)) return;
      const [id] = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      if (id) c.g.discardFromHand(c.foe, id);
    },
  },

  "i-m-better-and-i-ll-prove-it": {
    value: (c, value) => (c.g.wonCombatThisTurn(c.me) ? 6 : value),
  },

  "arrogant-but-effective": {
    *after(c) {
      c.g.claimWin(c.me, c.combat);
      yield* heroMove(c, 2);
    },
  },

  "tactical-retreat": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      const zone = c.g.zoneSpaceIds(c.me, mine);
      const options = c.g.freeSpaces().filter((id) => !zone.includes(id));
      if (!options.length) return;
      const space =
        (yield c.g.askSpace(c.me, "promptPlaceAny", options)) || options[0];
      c.g.placeFighter(c.me, mine, space);
    },
  },

  "study-the-target": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      if (c.g.wonCombatThisTurn(c.me)) {
        c.g.draw(c.me, 1);
        c.g.gainAction(1);
      }
    },
  },

  "haunted-by-the-faces": {
    *after(c) {
      if (c.combat.won[c.me]) return;
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      const options = c.g.zoneSpacesFor(c.me, mine);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceZone", options);
      if (space) c.g.placeFighter(c.me, mine, space);
    },
  },

  "killer-of-the-dead": {
    *scheme(c) {
      const faith = c.g.sidekicksOf(c.me)[0];
      if (!faith || c.g.fighterDefeated(c.me, faith)) return;
      const links = c.g.linksOf(c.me, faith);
      const near = c.g
        .foeFighterIds(c.me)
        .filter((f) => c.g.standsIn(links, c.foe, f));
      if (!near.length) return;
      let target = near[0];
      if (near.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptDamageTarget",
          near.map((f) => c.g.fighterSpace(c.foe, f)),
        );
        target =
          near.find((f) => c.g.fighterSpace(c.foe, f) === space) || target;
      }
      c.g.damage(c.foe, 2, target);
    },
  },

  "the-rogue-slayer": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      const faith = mine !== "hero" ? mine : c.g.sidekicksOf(c.me)[0];
      if (!faith || c.g.fighterDefeated(c.me, faith)) return;
      const links = c.g.linksOf(c.me, faith);
      const near = c.g
        .foeFighterIds(c.me)
        .filter((f) => c.g.standsIn(links, c.foe, f));
      for (const fighter of near) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        c.g.damage(c.foe, 1, fighter);
      }
    },
  },

  brooding: {
    *after(c) {
      if (c.combat.won[c.me]) return;
      const theirs = c.combat.fighters[c.foe];
      if (!c.g.fighterDefeated(c.foe, theirs)) c.g.damage(c.foe, 1, theirs);
    },
  },

  "wisdom-of-ages": {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "cursed-with-a-soul": {
    *after(c) {
      if (c.combat.won[c.me]) return;
      const mine = c.combat.fighters[c.me];
      if (!c.g.fighterDefeated(c.me, mine)) c.g.heal(c.me, 1, mine);
    },
  },

  "five-by-five": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, mine);
      yield* c.g.walk(c.me, c.me, 5, "promptMoveSpace", {
        fighter: mine,
        through: true,
      });
      c.g.setFighter(c.me, previous);
    },
  },

  "vigor-and-courage": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const id = hand[Math.floor(c.g.random() * hand.length)];
      c.g.discardFromHand(c.foe, id);
      const boost = yield* c.g.rollBoost(c.foe, id, "min");
      if (boost > 0) c.g.gainRage(c.me, boost);
    },
  },

  "golden-drinking-horn": {
    *scheme(c) {
      const have = Math.min(3, c.g.rageOf(c.me));
      if (!have) return;
      const amount = Number(
        (yield c.g.askChoice(
          c.me,
          "promptHornSpend",
          Array.from({ length: have + 1 }, (_, n) => ({
            value: String(n),
            label: String(n),
          })),
        )) || 0,
      );
      const n = Math.max(0, Math.min(have, amount));
      if (!n) return;
      let options = [
        { value: "draw", label: "gameHornDraw" },
        { value: "move", label: "gameHornMove" },
        { value: "heal", label: "gameHornHeal" },
      ];
      const picks = [];
      for (let i = 0; i < n; i++) {
        const pick =
          (yield c.g.askChoice(c.me, "promptHornEffect", options)) ||
          options[0].value;
        picks.push(pick);
        options = options.filter((item) => item.value !== pick);
      }
      if (!c.g.spendRage(c.me, n)) return;
      for (const pick of picks) {
        if (pick === "draw") c.g.draw(c.me, 2);
        else if (pick === "heal") c.g.heal(c.me, 2, "hero");
        else yield* formMove(c, 4);
      }
    },
  },

  "remnant-of-valor": {
    *scheme(c) {
      const wiglaf = c.g.sidekicksOf(c.me)[0];
      if (!wiglaf || c.g.fighterDefeated(c.me, wiglaf)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, wiglaf);
      const near = c.g.adjacentFightersTo(c.me);
      c.g.setFighter(c.me, previous);
      let hitHero = false;
      for (const item of near) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        if (item.owner === c.me && item.fighter === "hero") hitHero = true;
        c.g.damage(item.owner, 1, item.fighter);
      }
      if (hitHero) c.g.gainAction(1);
    },
  },

  "the-equal-of-grendel": {
    *immediate(c) {
      if (c.g.rageOf(c.me) < 2) return;
      const theirs = c.combat.fighters[c.foe];
      const printed = c.combat.cards[c.foe]?.value || 0;
      if (!printed || c.g.fighterDefeated(c.foe, theirs)) return;
      if (!(yield c.g.askConfirm(c.me, "promptGrendel"))) return;
      if (c.g.spendRage(c.me, 2)) c.g.damage(c.foe, printed, theirs);
    },
  },

  "the-war-king": {
    *during(c) {
      const have = c.g.rageOf(c.me);
      if (!have) return;
      const amount = Number(
        (yield c.g.askChoice(
          c.me,
          "promptWarKing",
          Array.from({ length: have + 1 }, (_, n) => ({
            value: String(n),
            label: String(n),
          })),
        )) || 0,
      );
      const n = Math.max(0, Math.min(have, amount));
      if (n && c.g.spendRage(c.me, n)) {
        c.combat.warKing = { ...(c.combat.warKing || {}), [c.me]: n };
      }
    },
    value: (c, value) => value + 2 * (c.combat.warKing?.[c.me] || 0),
  },

  "epic-poem": {
    *immediate(c) {
      c.g.gainRage(c.me, 1);
    },
    value: (c, value) => value + c.g.rageOf(c.me),
  },

  "no-contest-expecteth": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (theirs === "hero" || !c.combat.won[c.me]) return;
      if (c.g.fighterDefeated(c.foe, theirs) || c.g.rageOf(c.me) < 3) return;
      if (!(yield c.g.askConfirm(c.me, "promptNoContest"))) return;
      if (c.g.spendRage(c.me, 3)) c.g.damage(c.foe, 99, theirs);
    },
  },

  "hot-for-the-battle": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (mine === "hero" || c.g.fighterDefeated(c.me, mine)) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      if (!c.g.canSwap(c.me, mine, c.me, "hero")) return;
      if (!(yield c.g.askConfirm(c.me, "promptHotSwap"))) return;
      c.g.swapFighters(c.me, mine, "hero");
    },
  },

  "the-ancient-heirloom": {
    uncancelable: true,
    canBoost: (c) => c.g.rageOf(c.me) >= 1,
    onBoost: (c) => {
      c.g.spendRage(c.me, 1);
    },
    *during(c) {
      if (c.g.rageOf(c.me) < 2) return;
      if (!(yield c.g.askConfirm(c.me, "promptHeirloom"))) return;
      if (c.g.spendRage(c.me, 2)) {
        c.combat.heirloom = { ...(c.combat.heirloom || {}), [c.me]: true };
      }
    },
    value: (c, value) => (c.combat.heirloom?.[c.me] ? 5 : value),
  },

  "fatal-struggle": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.draw(c.me, 2);
      else c.g.draw(c.foe, 2);
    },
  },

  "crash-through-the-trees": {
    *scheme(c) {
      yield* throughMove(c, "hero", 5);
    },
  },

  "jackalope-horns": {
    *scheme(c) {
      const jackalope = c.g.sidekicksOf(c.me)[0];
      if (!jackalope || c.g.fighterDefeated(c.me, jackalope)) return;
      yield* throughMove(c, jackalope, 5);
      if (c.g.fighterDefeated(c.me, jackalope)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, jackalope);
      const near = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => !c.g.fighterDefeated(item.owner, item.fighter));
      c.g.setFighter(c.me, previous);
      if (!near.length) return;
      const space =
        near.length > 1
          ? yield c.g.askSpace(
              c.me,
              "promptDamageTarget",
              near.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
            )
          : null;
      const target =
        near.find(
          (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
        ) || near[0];
      c.g.damage(target.owner, 2, target.fighter);
    },
  },

  "it-s-just-your-imagination": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
  },

  hoax: {
    *after(c) {
      yield* throughMove(c, c.combat.fighters[c.me], 5);
    },
  },

  savagery: {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, mine);
      const near = c.g.adjacentFightersTo(c.me);
      c.g.setFighter(c.me, previous);
      for (const item of near) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        c.g.damage(item.owner, 1, item.fighter);
      }
    },
  },

  "administer-aid": {
    *scheme(c) {
      const watson = c.g.sidekicksOf(c.me)[0];
      if (
        watson &&
        !c.g.fighterDefeated(c.me, watson) &&
        !c.g.fighterDefeated(c.me, "hero")
      ) {
        const busy = c.g.occupiedSpaces();
        const options = c.g
          .linksOf(c.me, "hero")
          .filter((id) => !busy.includes(id));
        if (options.length) {
          const space =
            (yield c.g.askSpace(c.me, "promptPlaceAny", options)) || options[0];
          c.g.placeFighter(c.me, watson, space);
        }
      }
      c.g.heal(c.me, 1, "hero");
      c.g.draw(c.me, 1);
    },
  },

  "master-of-disguise": {
    *scheme(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const targets = c.g
        .fightersOf(c.foe)
        .filter(
          (fighter) =>
            c.g.isHeroFighter(c.foe, fighter) &&
            !c.g.fighterDefeated(c.foe, fighter),
        );
      const target = yield* pickFoeFighter(c, targets, "promptSwapFoeHero");
      if (!target) return;
      c.g.swapWith(c.me, "hero", target);
      c.g.damage(c.foe, 1, target);
    },
  },

  "confirm-suspicion": {
    *scheme(c) {
      const pick = yield c.g.askChoice(
        c.me,
        "promptNameValue",
        Array.from({ length: 10 }, (_, n) => ({
          value: String(n),
          label: String(n),
        })),
      );
      const named = Number(pick ?? 0);
      c.g.log("logNameValue", { player: c.me, n: named });
      const hand = c.g.handOf(c.foe);
      const matching = hand.filter((id) => c.g.cardValue(id) === named);
      if (matching.length) {
        const [id] = yield c.g.askCards(
          c.foe,
          "promptSuspicionDiscard",
          matching,
          {
            min: 1,
            max: 1,
          },
        );
        const chosen = id || matching[0];
        const boost = yield* c.g.rollBoost(c.foe, chosen, "min");
        c.g.discardFromHand(c.foe, chosen);
        if (boost > 0) c.g.damage(c.foe, boost, "hero");
        return;
      }
      if (!hand.length) return;
      c.g.log("logRevealHandAll", { player: c.foe });
      yield c.g.askCards(c.me, "promptLookHand", hand, {
        min: 0,
        max: 0,
        skip: "gameLookDone",
      });
    },
  },

  "eliminate-the-impossible": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const [id] = yield c.g.askCards(c.me, "promptSultansPick", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, id || hand[0]);
    },
  },

  elementary: {
    predict: true,
    *during(c) {
      const foeCard = c.combat.cards[c.foe];
      const guess = c.combat.predicted?.[c.me];
      if (!foeCard || guess === null || guess === undefined) return;
      if ((foeCard.value ?? -1) !== guess) {
        c.g.log("logPredictMiss", { player: c.me });
        return;
      }
      c.g.log("logPredictHit", { player: c.me });
      cancelOpponentCard(c);
      c.combat.elementary = { ...(c.combat.elementary || {}), [c.me]: true };
    },
    ignoreFoeValue: (c) => Boolean(c.combat.elementary?.[c.me]),
  },

  "study-methods": {
    *after(c) {
      if (!c.combat.won[c.me] || !c.g.handSize(c.foe)) return;
      if (!(yield* lookAtFoeHand(c))) return;
      yield c.g.askCards(c.me, "promptLookHand", c.g.handOf(c.foe), {
        min: 0,
        max: 0,
        skip: "gameLookDone",
      });
    },
  },

  "deduce-strategy": {
    dieRead: (c) => (c.combat.deduce?.[c.me] ? readsFoeCard("max")(c) : null),
    *during(c) {
      if (!c.combat.cards[c.foe]) return;
      if (!(yield c.g.askConfirm(c.me, "promptDeduce"))) return;
      c.combat.deduce = { ...(c.combat.deduce || {}), [c.me]: true };
    },
    foeBase: (c, card) =>
      c.combat.deduce?.[c.me] && !c.g.isTurnOf(c.me) ? foeCardBoost(c) : null,
    foeValue: (c, card, value) =>
      c.combat.deduce?.[c.me] && c.g.isTurnOf(c.me) ? foeCardBoost(c) : value,
  },

  "education-never-ends": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.draw(c.foe, 1);
      else c.g.draw(c.me, 2);
    },
  },

  "fixed-point-in-a-changing-age": {
    *after(c) {
      const watson = c.g.sidekicksOf(c.me)[0];
      if (!watson || c.g.fighterDefeated(c.me, watson)) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const links = c.g.linksOf(c.me, "hero");
      if (!c.g.standsIn(links, c.me, watson)) return;
      c.g.heal(c.me, 1, "hero");
      c.g.heal(c.me, 1, watson);
    },
  },

  counterpunch: {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const theirs = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      const links = c.g.linksOf(c.me, "hero");
      if (c.g.standsIn(links, c.foe, theirs)) {
        c.g.damage(c.foe, 2, theirs);
      }
    },
  },

  "the-game-is-afoot": {
    *after(c) {
      yield* formMove(c, 3);
    },
  },

  "bring-it-on": {
    *scheme(c) {
      if (!c.g.fighterDefeated(c.me, "hero")) {
        const zone = c.g.zoneSpaceIds(c.me, "hero");
        const foes = c.g
          .foeFighterIds(c.me)
          .filter((f) => c.g.standsIn(zone, c.foe, f));
        if (foes.length) {
          let target = foes[0];
          if (foes.length > 1) {
            const space = yield c.g.askSpace(
              c.me,
              "promptBringItOn",
              foes.map((f) => c.g.fighterSpace(c.foe, f)),
            );
            target =
              foes.find((f) => c.g.fighterSpace(c.foe, f) === space) || target;
          }
          const busy = c.g.occupiedSpaces();
          const options = c.g
            .linksOf(c.me, "hero")
            .filter((id) => !busy.includes(id));
          if (options.length) {
            const space =
              (yield c.g.askSpace(c.me, "promptPlaceFoe", options)) ||
              options[0];
            c.g.placeFighter(c.foe, target, space);
          }
        }
      }
      c.g.gainAction(1);
    },
  },

  "hoo-whaaaaa": {
    *scheme(c) {
      yield* takeJeetKuneDo(c);
      c.g.gainAction(1);
    },
  },

  "one-inch-punch": {
    *scheme(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      const near = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => !c.g.fighterDefeated(item.owner, item.fighter));
      c.g.setFighter(c.me, previous);
      if (!near.length) return;
      let target = near[0];
      if (near.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptDamageTarget",
          near.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        target =
          near.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || target;
      }
      c.g.damage(target.owner, 2, target.fighter);
      if (c.g.fighterDefeated(target.owner, target.fighter)) c.g.keepScheme();
    },
  },

  "taste-of-blood": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      if (c.g.heroHp(c.me) <= 5) c.g.draw(c.me, 3);
    },
  },

  "be-like-water": {
    *after(c) {
      yield* takeJeetKuneDo(c);
    },
  },

  "little-dragon": {
    value: (c, value) => (c.g.handSize(c.me) === 0 ? 6 : value),
    *after(c) {
      c.g.draw(c.me, 2);
    },
  },

  "jeet-kune-do-short-lead-hook": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      const theirs = c.combat.fighters[c.foe];
      if (
        !c.g.fighterDefeated(c.me, mine) &&
        !c.g.fighterDefeated(c.foe, theirs) &&
        c.g.canSwap(c.me, mine, c.foe, theirs) &&
        (yield c.g.askConfirm(c.me, "promptShortLeadSwap"))
      ) {
        c.g.swapWith(c.me, mine, theirs);
      }
      c.g.gainAction(1);
    },
  },

  "jeet-kune-do-high-straight-lead": {
    value: (c, value) =>
      c.g.movedThisTurn(c.me, c.combat.fighters[c.me]) ||
      c.g.movedThisTurn(c.foe, c.combat.fighters[c.foe])
        ? 5
        : value,
    *after(c) {
      c.g.gainAction(1);
    },
  },

  "jeet-kune-do-wrist-lock": {
    *after(c) {
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  "jeet-kune-do-intercepting-fist": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      c.g.gainAction(1);
    },
  },

  "jeet-kune-do-downward-side-kick": {
    *after(c) {
      if (c.g.handSize(c.foe)) c.g.discardRandom(c.foe, 1);
      c.g.gainAction(1);
    },
  },

  "jeet-kune-do-corkscrew-finger-jab": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (!c.g.fighterDefeated(c.foe, theirs)) c.g.damage(c.foe, 1, theirs);
      c.g.gainAction(1);
    },
  },

  "into-the-woods": {
    *scheme(c) {
      yield* formMove(c, 3);
      c.g.gainAction(1);
    },
  },

  "a-grimm-tale": {
    *scheme(c) {
      c.g.heal(c.me, c.g.basketHas(c.me, "wolf") ? 4 : 2, "hero");
    },
  },

  "never-leave-the-path": {
    *scheme(c) {
      const options = [
        { value: "wolf", label: "gamePathPlace" },
        { value: "knife", label: "gamePathDamage" },
        { value: "rose", label: "gamePathDraw" },
      ].filter((item) => c.g.basketHas(c.me, item.value));
      if (!options.length) return;
      const pick =
        options.length > 1
          ? (yield c.g.askChoice(c.me, "promptPathEffect", options)) ||
            options[0].value
          : options[0].value;
      if (pick === "wolf") {
        if (!c.g.fighterDefeated(c.me, "hero")) {
          const spaces = c.g.freeSpaces();
          if (spaces.length) {
            const space = yield c.g.askSpace(c.me, "promptPlaceAny", spaces);
            if (space) c.g.placeFighter(c.me, "hero", space);
          }
        }
        c.g.gainAction(1);
      } else if (pick === "knife") {
        if (c.g.fighterDefeated(c.me, "hero")) return;
        const zone = c.g.zoneSpaceIds(c.me, "hero");
        const targets = c.g
          .foeFighterIds(c.me)
          .filter((f) => c.g.standsIn(zone, c.foe, f));
        for (const fighter of targets) {
          if (!c.g.fighterDefeated(c.foe, fighter)) {
            c.g.damage(c.foe, 2, fighter);
          }
        }
      } else {
        c.g.draw(c.me, 3);
      }
    },
  },

  "what-a-terrible-big-mouth-you-have": {
    *after(c) {
      if (!c.g.basketHas(c.me, "wolf")) return;
      const theirs = c.combat.fighters[c.foe];
      const printed = c.combat.cards[c.foe]?.value || 0;
      if (printed > 0 && !c.g.fighterDefeated(c.foe, theirs)) {
        c.g.damage(c.foe, printed, theirs);
      }
    },
  },

  "the-wolf-s-skin": {
    *after(c) {
      if (c.g.basketHas(c.me, "wolf")) c.g.draw(c.me, 2);
    },
  },

  "stones-in-the-belly": {
    *during(c) {
      if (!c.g.basketHas(c.me, "knife")) return;
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const id = hand[Math.floor(c.g.random() * hand.length)];
      const boost = (yield* c.g.rollBoost(c.foe, id, "min")) || 0;
      c.g.discardFromHand(c.foe, id);
      c.combat.stones = { ...(c.combat.stones || {}), [c.me]: boost };
    },
    value: (c, value) => value + (c.combat.stones?.[c.me] || 0),
  },

  "what-big-eyes-you-have": {
    *immediate(c) {
      cancelOpponentCard(c);
      if (c.g.basketHas(c.me, "rose")) {
        c.combat.bigEyes = { ...(c.combat.bigEyes || {}), [c.me]: true };
      }
    },
    ignoreFoeValue: (c) => Boolean(c.combat.bigEyes?.[c.me]),
  },

  "once-upon-a-time": {
    *after(c) {
      if (!c.g.basketHas(c.me, "knife")) return;
      const theirs = c.combat.fighters[c.foe];
      if (!c.g.fighterDefeated(c.foe, theirs)) c.g.damage(c.foe, 3, theirs);
    },
  },

  "what-large-hands-you-have": {
    *after(c) {
      const pile = c.g.discardOf(c.me);
      const top = pile[pile.length - 1];
      const choices = [{ value: "self", label: "gameHandsSelf" }];
      if (top && c.g.basketHas(c.me, "rose")) {
        choices.push({ value: "top", label: "gameHandsTop" });
      }
      choices.push({ value: "none", label: "gameSkip" });
      const pick = yield c.g.askChoice(c.me, "promptLargeHands", choices);
      if (pick === "self") c.combat.returnToHand[c.me] = true;
      else if (pick === "top" && top) c.g.takeFromDiscard(c.me, top);
    },
  },

  "long-have-i-sought-you": {
    value: (c, value) => {
      const huntsman = c.g.sidekicksOf(c.me)[0];
      if (!huntsman || c.g.fighterDefeated(c.me, huntsman)) return value;
      const links = c.g.linksOf(c.foe, c.combat.fighters[c.foe]);
      return c.g.standsIn(links, c.me, huntsman) ? 6 : value;
    },
  },

  "seek-the-shadows": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const spots = [
        ...c.g.spacesOfFighter(c.me, "hero"),
        ...c.g.linksOf(c.me, "hero"),
      ];
      for (const id of spots) c.g.placeShadow(c.me, id, spots);
    },
  },

  "the-sight": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const shadowed = c.g
        .foeFighterIds(c.me)
        .some((f) => c.g.shadowUnder(c.me, c.foe, f));
      const n = Math.min(shadowed ? 2 : 1, hand.length);
      const ids = yield c.g.askCards(c.me, "promptSightPick", hand, {
        min: n,
        max: n,
      });
      const picks = ids.length ? ids : hand.slice(0, n);
      for (const id of picks) c.g.discardFromHand(c.foe, id);
    },
  },

  "always-surprising": {
    *during(c) {
      const top = c.g.peekTop(c.me);
      if (!top) return;
      c.g.burnTopCard(c.me);
      let boost = (yield* c.g.rollBoost(c.me, top)) || 0;
      const mine = c.combat.fighters[c.me];
      if (
        c.g.memberName(c.me, mine) === "Drusilla" &&
        c.g.shadowUnder(c.me, c.me, mine)
      ) {
        boost *= 2;
      }
      c.combat.surprise = { ...(c.combat.surprise || {}), [c.me]: boost };
    },
    value: (c, value) => value + (c.combat.surprise?.[c.me] || 0),
  },

  empathy: {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      const shadowed =
        !c.g.fighterDefeated(c.foe, theirs) &&
        c.g.shadowUnder(c.me, c.foe, theirs);
      c.g.draw(c.me, shadowed ? 3 : 1);
    },
  },

  "bloody-hell": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      c.g.damage(c.foe, 1, theirs);
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      const extra = c.g
        .linksOf(c.foe, theirs)
        .filter((id) => c.g.shadowAt(c.me, id)).length;
      if (extra) c.g.damage(c.foe, extra, theirs);
    },
  },

  "let-s-dance": {
    canBoost: (c) => spikeShadowed(c),
  },

  "the-rush": {
    value: (c, value) => (spikeShadowed(c) ? 5 : value),
  },

  arrogance: {
    *during(c) {
      if (!(yield c.g.askConfirm(c.me, "promptArrogance"))) return;
      for (const id of [...c.g.handOf(c.me)]) c.g.discardFromHand(c.me, id);
      c.combat.arrogance = { ...(c.combat.arrogance || {}), [c.me]: true };
    },
    value: (c, value) => (c.combat.arrogance?.[c.me] ? 6 : value),
  },

  "raphael-is-cool-but-rude": {
    *scheme(c) {
      const friends = c.g
        .fightersOf(c.me)
        .flatMap((f) => c.g.spacesOfFighter(c.me, f));
      const targets = c.g.foeFighterIds(c.me).filter((f) => {
        const links = c.g.linksOf(c.foe, f);
        return friends.some((id) => links.includes(id));
      });
      for (const fighter of targets) {
        if (!c.g.fighterDefeated(c.foe, fighter)) c.g.damage(c.foe, 1, fighter);
      }
      c.g.draw(c.me, 1);
    },
  },

  slapshot: {
    value: (c, value) => {
      const casey = c.g.sidekicksOf(c.me)[0];
      if (!casey || c.g.fighterDefeated(c.me, casey)) return value;
      const links = c.g.linksOf(c.foe, c.combat.fighters[c.foe]);
      return c.g.standsIn(links, c.me, casey) ? 6 : value;
    },
  },

  "payback-time": {
    value: (c, value) => (c.g.lostCombatThisTurn(c.me) ? 5 : value),
  },

  "break-something": {
    *immediate(c) {
      const card = c.combat.cards[c.foe];
      const effect = card && cardEffects[card.key];
      const later =
        effect &&
        (effect.during ||
          effect.after ||
          effect.value ||
          effect.canBoost ||
          effect.foeValue ||
          effect.foeBase ||
          effect.blindBoost);
      if (!later) return;
      const before = Boolean(c.combat.canceled[c.foe]);
      cancelOpponentCard(c);
      if (!before && c.combat.canceled[c.foe]) {
        if (!c.combat.immediateDone?.[c.foe]) {
          c.combat.keepImmediate = {
            ...(c.combat.keepImmediate || {}),
            [c.foe]: true,
          };
        }
        c.combat.broke = { ...(c.combat.broke || {}), [c.me]: true };
      }
    },
    *after(c) {
      if (c.combat.broke?.[c.me]) return;
      const target = yield* pickAdjacent(c, true, false);
      if (target) c.g.damage(target.owner, 2, target.fighter);
    },
  },

  relentless: {
    *after(c) {
      c.g.recycleCombatCard(c.me, c.combat);
      c.g.draw(c.me, 1);
    },
  },

  "let-s-do-this": {
    *after(c) {
      c.g.draw(c.me, c.combat.won[c.me] ? 2 : 1);
    },
  },

  "crowd-control": {
    *after(c) {
      const near = adjacentTargets(c, true);
      if (!near.length) return;
      c.g.draw(c.me, near.length);
      for (const item of near) {
        if (!c.g.fighterDefeated(item.owner, item.fighter)) {
          c.g.damage(item.owner, 1, item.fighter);
        }
      }
    },
  },

  "unbridled-rage": {
    *during(c) {
      const pool = c.g
        .handOf(c.me)
        .filter((id) => ["defense", "versatile"].includes(c.g.cardType(id)));
      if (!pool.length) return;
      const ids = yield c.g.askCards(c.me, "promptUnbridledRage", pool, {
        min: 0,
        max: pool.length,
        skip: "gameSkip",
      });
      for (const id of ids) c.g.discardFromHand(c.me, id);
      c.combat.rage = { ...(c.combat.rage || {}), [c.me]: ids.length };
    },
    value: (c, value) => value + 2 * (c.combat.rage?.[c.me] || 0),
  },

  "batter-up": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const theirs = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      const previous = c.g.fighterNow(c.foe);
      c.g.setFighter(c.foe, theirs);
      yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", { fighter: theirs });
      c.g.setFighter(c.foe, previous);
    },
  },

  resurrect: {
    *scheme(c) {
      if (!c.g.fallenKids(c.me).length || c.g.fighterDefeated(c.me, "hero")) {
        return;
      }
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const busy = c.g.occupiedSpaces();
      const options = zone.filter((id) => !busy.includes(id));
      if (!options.length) return;
      const space =
        (yield c.g.askSpace(c.me, "promptPlaceAny", options)) || options[0];
      c.g.resurrectKid(c.me, space, 3);
    },
  },

  "love-loss": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      if (!darkOn(c)) return;
      c.g.burnTopCard(c.me);
      c.g.burnTopCard(c.me);
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const targets = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (fighter === "hero") continue;
          if (c.g.standsIn(zone, owner, fighter)) {
            targets.push({ owner, fighter });
          }
        }
      }
      if (!targets.length) return;
      let target = targets[0];
      if (targets.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptDamageTarget",
          targets.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        target =
          targets.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || target;
      }
      c.g.damage(target.owner, 3, target.fighter);
    },
  },

  meditation: {
    *after(c) {
      if (darkOn(c)) c.g.lighten(c.me);
    },
  },

  hacker: {
    *after(c) {
      const top = c.g.peekTop(c.me);
      if (!top) return;
      const keep = yield c.g.askCardsSecret(c.me, "promptHackerTop", [top], {
        min: 0,
        max: 1,
        skip: "gameHackerBottom",
      });
      if (!keep.length) c.g.arrangeTop(c.me, 1, null, [top]);
    },
  },

  revoke: {
    *immediate(c) {
      cancelOpponentCard(c);
    },
  },

  "black-magic": {
    *during(c) {
      if (darkOn(c)) yield* blindBoostSelf(c);
    },
    value: (c, value) => value + (c.combat.blind?.[c.me] || 0),
  },

  "knowledge-of-the-craft": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const [id] = yield c.g.askCards(c.me, "promptCraftPick", pile, {
        min: 1,
        max: 1,
      });
      c.g.takeFromDiscard(c.me, id || pile[pile.length - 1]);
    },
  },

  "when-good-magic-fails": {
    *after(c) {
      if (!darkOn(c)) return;
      if (!c.g.fighterDefeated(c.me, "hero")) {
        const options = c.g.zoneSpacesFor(c.me, "hero");
        if (options.length) {
          const space = yield c.g.askSpace(c.me, "promptPlaceZone", options);
          if (space) c.g.placeFighter(c.me, "hero", space);
        }
      }
      c.g.burnTopCard(c.me);
    },
  },

  "flayed-alive": {
    *during(c) {
      if (darkOn(c)) yield* blindBoostSelf(c);
    },
    value: (c, value) => value + (c.combat.blind?.[c.me] || 0),
  },

  "deadpool-merc-for-hire-llc": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return;
      if (yield c.g.askConfirm(c.me, "promptDeadpoolSet")) {
        c.show();
        c.g.damage(c.foe, 1, theirs);
      }
    },
  },

  "rob-s-pouch-shoe-emporium": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return;
      const free = c.g.freeSpaces();
      const options = c.g
        .linksOf(c.foe, theirs)
        .filter((id) => free.includes(id));
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPouchMove", options);
      const goal = options.includes(space) ? space : options[0];
      c.show({ to: goal, flyer: { owner: c.foe, fighter: theirs } });
      c.g.placeFighter(c.foe, theirs, goal);
    },
  },

  "klunkin-heads": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return;
      const links = c.g.linksOf(c.foe, theirs);
      const pals = c.g
        .fightersOf(c.foe)
        .filter(
          (fighter) =>
            fighter !== theirs &&
            !c.g.fighterDefeated(c.foe, fighter) &&
            c.g.standsIn(links, c.foe, fighter),
        );
      if (!pals.length) return;
      c.show({
        targets: [theirs, ...pals].map((fighter) => ({
          owner: c.foe,
          fighter,
          space: c.g.fighterSpace(c.foe, fighter),
        })),
      });
      for (const fighter of pals) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        c.g.damage(c.foe, 3, fighter);
      }
    },
  },

  "three-of-hearts": {
    *after(c) {
      c.show();
      c.g.draw(c.me, 1);
    },
  },

  "excuse-me-while-i-grow-some-limbs": {
    *after(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const n = Math.min(c.combat.won[c.me] ? 2 : 1, hand.length);
      c.show({ count: n });
      const ids = yield c.g.askCards(c.foe, "promptHailDiscard", hand, {
        min: n,
        max: n,
      });
      const chosen = ids.length === n ? ids : hand.slice(0, n);
      for (const id of chosen) c.g.discardFromHand(c.foe, id);
    },
  },

  "exploding-card": {
    *during(c) {
      if (yield c.g.askConfirm(c.me, "promptGambitNoise")) {
        c.show();
        c.combat.gambit = { ...(c.combat.gambit || {}), [c.me]: true };
      }
    },
    value: (c, value) => (c.combat.gambit?.[c.me] ? 4 : value),
  },

  "cha-ching": {
    canBoost: () => true,
  },

  "super-feint": {
    uncancelable: true,
    *immediate(c) {
      if (cancelOpponentCard(c)) c.show();
    },
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "non-retinal-scan-access-to-danger": {
    *after(c) {
      c.show();
      if (c.g.handSize(c.foe) && (yield* lookAtFoeHand(c))) {
        yield c.g.askCards(c.me, "promptLookHand", c.g.handOf(c.foe), {
          min: 0,
          max: 0,
          skip: "gameLookDone",
        });
      }
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 1, "hero");
    },
  },

  "gimme-gimme-chimichanga": {
    *after(c) {
      c.show();
      c.g.draw(c.me, 1);
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 1, "hero");
    },
  },

  "i-always-get-the-last-word": {
    *after(c) {
      if (c.combat.attacker !== c.me) return;
      const theirs = c.combat.fighters[c.foe];
      if (theirs && !c.g.fighterDefeated(c.foe, theirs)) {
        c.show();
        c.g.damage(c.foe, 1, theirs);
      }
    },
  },

  "call-me": {
    value: (c, value) => (c.g.callMeSigned(c.me) ? 4 : value),
    *after(c) {
      c.show();
      c.g.signCallMe(c.me);
    },
  },

  "and-for-my-next-move": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      const canHit = theirs && !c.g.fighterDefeated(c.foe, theirs);
      const pick = canHit
        ? yield c.g.askChoice(c.me, "promptNextMove", [
            { value: "hit", label: "gameNextHit" },
            { value: "move", label: "gameNextMove" },
          ])
        : "move";
      c.show({ mode: pick });
      if (pick === "hit") c.g.damage(c.foe, 2, theirs);
      else yield* heroMove(c, 3);
    },
  },

  "chimichanga-break": {
    *during(c) {
      if (yield c.g.askConfirm(c.me, "promptFoodOnTable")) {
        c.show();
        c.combat.food = { ...(c.combat.food || {}), [c.me]: true };
      }
    },
    value: (c, value) => (c.combat.food?.[c.me] ? 5 : value),
  },

  "i-m-not-wearing-pants": {
    *during(c) {
      if (yield c.g.askConfirm(c.me, "promptNotSleeved")) {
        c.show();
        c.combat.pants = { ...(c.combat.pants || {}), [c.me]: true };
      }
    },
    value: (c, value) => (c.combat.pants?.[c.me] ? 5 : value),
  },

  "push-to-teleport": {
    *after(c) {
      c.show();
      c.g.draw(c.me, 1);
    },
  },

  "time-out-time-out-time-out": {
    *immediate(c) {
      const options = c.g.timeOutCandidates(c.me, c.combat);
      if (!options.length) return;
      c.show();
      const [id] = yield c.g.askCards(c.me, "promptTimeOut", options, {
        min: 1,
        max: 1,
      });
      yield* c.g.playFromDeckInstead(
        c.me,
        c.combat,
        options.includes(id) ? id : options[0],
      );
    },
  },

  passwords: {
    *after(c) {
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      c.show();
      const [id] = yield c.g.askCards(c.foe, "promptPasswords", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardChosen(c.me, hand.includes(id) ? id : hand[0]);
    },
  },

  "they-have-an-amazing-buffet": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const full = c.g.heroHp(c.me) + 2 >= c.g.heroMaxHp(c.me);
      c.show({ count: full ? 2 : 0 });
      c.g.heal(c.me, 2, "hero");
      if (c.g.heroHp(c.me) >= c.g.heroMaxHp(c.me)) c.g.damage(c.me, 2, "hero");
    },
  },

  "transit-card": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (!mine || c.g.fighterDefeated(c.me, mine)) return;
      const zones = c.g.zoneIdsOf(c.me, mine);
      const options = c.g
        .freeSpaces()
        .filter((id) =>
          c.g.spaceZones(id).some((zone) => zones.includes(zone)),
        );
      if (!options.length) return;
      const prompt = c.g.askSpace(c.me, "promptQuickPlace", options);
      prompt.skip = "gameSkip";
      const space = yield prompt;
      if (!space || !options.includes(space)) return;
      c.show({ to: space });
      c.g.placeFighter(c.me, mine, space);
    },
  },

  sweeet: {
    *scheme(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const yellow = (exclude) =>
        c.g
          .freeSpaces()
          .filter(
            (id) => id !== exclude && c.g.spaceColors(id).includes("yellow"),
          );
      let first = yellow(null);
      if (!first.length) return;
      const a = yield c.g.askSpace(c.me, "promptSweeet", first);
      const one = first.includes(a) ? a : first[0];
      c.show({ to: one });
      c.g.placeFighter(c.me, "hero", one);
      const second = yellow(one);
      if (!second.length) return;
      const b = yield c.g.askSpace(c.me, "promptSweeetAgain", second);
      const two = second.includes(b) ? b : second[0];
      c.show({ to: two });
      c.g.placeFighter(c.me, "hero", two);
    },
  },

  "dumpster-divin-deadpool": {
    *scheme(c) {
      const pile = c.g.discardOf(c.me);
      if (pile.length) {
        const n = Math.min(5, pile.length);
        const ids = yield c.g.askCards(c.me, "promptDumpster", pile, {
          min: n,
          max: n,
        });
        c.show({ count: n });
        c.g.shuffleDiscardIntoDeck(
          c.me,
          ids.length === n ? ids : pile.slice(-n),
        );
      }
      c.g.heal(c.me, 1, "hero");
    },
  },

  faint: {
    *scheme(c) {
      c.show();
      c.g.heal(c.me, 2, "hero");
    },
  },

  mesmerize: {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length && (yield* lookAtFoeHand(c))) {
        if (c.g.resurrected(c.me)) {
          const [id] = yield c.g.askCards(c.me, "promptMesmerize", hand, {
            min: 1,
            max: 1,
          });
          c.g.discardFromHand(c.foe, hand.includes(id) ? id : hand[0]);
        } else {
          yield c.g.askCards(c.me, "promptLookHand", hand, {
            min: 0,
            max: 0,
            skip: "gameLookDone",
          });
        }
      }
      c.g.gainAction(1);
    },
  },

  "snakeroot-clan": {
    *immediate(c) {
      if (c.combat.fighters[c.me] !== "hero") return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const hands = c.g
        .friends(c.me)
        .filter(
          (fighter) =>
            fighter !== "hero" && !c.g.fighterDefeated(c.me, fighter),
        );
      if (!hands.length) return;
      const prompt = c.g.askSpace(
        c.me,
        "promptSnakeroot",
        hands.map((fighter) => c.g.fighterSpace(c.me, fighter)),
      );
      prompt.skip = "gameSkip";
      const space = yield prompt;
      const pick = hands.find(
        (fighter) => c.g.fighterSpace(c.me, fighter) === space,
      );
      if (pick) c.g.swapDefender(c.me, c.combat, pick);
    },
  },

  intercept: {
    *during(c) {
      if (!c.g.resurrected(c.me)) return;
      const sai = c.g.handOf(c.me).find((id) => c.g.cardKey(id) === "sai");
      if (!sai) return;
      if (!(yield c.g.askConfirm(c.me, "promptIntercept"))) return;
      c.g.logRevealHand(c.me, sai);
      c.combat.intercept = { ...(c.combat.intercept || {}), [c.me]: true };
    },
    value: (c, value) => (c.combat.intercept?.[c.me] ? 5 : value),
  },

  whirlwind: {
    *after(c) {
      if (!c.g.resurrected(c.me)) return;
      if (!c.g.friends(c.me).includes("hero")) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const links = c.g.linksOf(c.me, "hero");
      for (const fighter of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        if (c.g.standsIn(links, c.foe, fighter)) {
          c.g.damage(c.foe, 1, fighter);
        }
      }
    },
  },

  "cloaked-in-shadow": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      if (!c.g.resurrected(c.me)) return;
      if (!c.g.friends(c.me).includes("hero")) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", { fighter: "hero" });
    },
  },

  ninjitsu: {
    *after(c) {
      const who = c.combat.fighters[c.me];
      if (!who || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      const options = [c.g.fighterSpace(c.me, who), ...c.g.freeSpaces()];
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      if (!space || !options.includes(space)) return;
      const before = c.g.fighterSpace(c.me, who);
      c.g.placeFighter(c.me, who, space);
      c.show({ fighter: who, space, from: before });
    },
  },

  "the-fist": {
    *after(c) {
      const who = c.combat.fighters[c.me];
      if (!who || who === "hero" || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      if (!(yield c.g.askConfirm(c.me, "promptTheFist"))) return;
      c.g.damage(c.me, 1, who);
      c.combat.returnToHand[c.me] = true;
      c.g.gainAction(1);
    },
  },

  "hands-of-red": {
    *after(c) {
      if (!c.g.friends(c.me).includes("hero")) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      if (!c.g.fallenKids(c.me).length) return;
      const options = c.g.reviveSpaces(c.me);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptHandsOfRed", options);
      c.g.resurrectKid(c.me, options.includes(space) ? space : options[0], 1);
    },
  },

  "mystic-assassin": {
    *after(c) {
      if (c.g.resurrected(c.me)) return;
      if (!c.g.friends(c.me).includes("hero")) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      c.g.damage(c.me, 3, "hero");
    },
  },

  "zeus-s-mischief": {
    *scheme(c) {
      const n = c.g.revealedMiseries(c.me);
      if (n) c.g.draw(c.me, n);
      const foes = c.g
        .fightersOf(c.foe)
        .filter((fighter) => !c.g.fighterDefeated(c.foe, fighter));
      if (foes.length) {
        let who = foes[0];
        if (foes.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptZeusPick",
            foes.map((fighter) => c.g.fighterSpace(c.foe, fighter)),
          );
          who =
            foes.find(
              (fighter) => c.g.fighterSpace(c.foe, fighter) === space,
            ) || who;
        }
        yield* c.g.walk(c.me, c.foe, 1, "promptMoveFoe", { fighter: who });
      }
      c.g.gainAction(1);
    },
  },

  "forged-by-hephaestus": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const options = c.g.freeSpaces();
      if (options.length) {
        const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
        if (space && options.includes(space))
          c.g.placeFighter(c.me, who, space);
      }
      c.g.gainAction(1);
    },
  },

  "celestial-raiments": {
    ignoreFoeValue: () => true,
  },

  "offering-to-the-gods": {
    canBoost: () => true,
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return;
      c.g.damage(c.foe, 2, theirs);
    },
  },

  "guided-by-the-fates": {
    *during(c) {
      const id = c.g.topOfDeck(c.me);
      if (!id) return;
      c.g.discardTopCards(c.me, 1);
      c.g.noteDiscard(c.me, id);
      c.combat.fates = {
        ...(c.combat.fates || {}),
        [c.me]: (yield* c.g.rollBoost(c.me, id)) || 0,
      };
    },
    value: (c, value) => value + (c.combat.fates?.[c.me] || 0),
    *after(c) {
      if (!c.combat.won[c.me]) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      c.g.heal(c.me, 2, "hero");
    },
  },

  malice: {
    *after(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const [id] = yield c.g.askCards(c.foe, "promptDiscardOne", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, hand.includes(id) ? id : hand[0]);
    },
  },

  "divine-intervention": {
    *after(c) {
      if (!c.g.friends(c.me).includes("hero")) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      yield* c.g.walk(c.me, c.me, 5, "promptMoveSpace", { fighter: "hero" });
    },
  },

  "aphrodite-s-beauty": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      const n = c.g.revealedMiseries(c.me);
      if (!n || c.g.fighterDefeated(c.me, "hero")) return;
      c.g.heal(c.me, n, "hero");
    },
  },

  hindsight: {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const [id] = yield c.g.askCards(c.me, "promptHindsight", pile, {
        min: 1,
        max: 1,
      });
      c.g.discardToTop(c.me, pile.includes(id) ? id : pile[0]);
    },
  },

  spite: {
    *after(c) {
      const who = c.combat.fighters[c.me];
      if (!who || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      const links = c.g.linksOf(c.me, who);
      const hits = [];
      for (const owner of [c.foe, c.me]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === who) continue;
          if (c.g.fighterDefeated(owner, fighter)) continue;
          if (c.g.standsIn(links, owner, fighter)) {
            hits.push([owner, fighter]);
          }
        }
      }
      for (const [owner, fighter] of hits) c.g.damage(owner, 1, fighter);
    },
  },

  "hera-s-curiosity": {
    value: (c, value) => value + c.g.revealedMiseries(c.me),
    *after(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length || !(yield* lookAtFoeHand(c))) return;
      yield c.g.askCards(c.me, "promptLookHand", hand, {
        min: 0,
        max: 0,
        skip: "gameLookDone",
      });
    },
  },

  "my-kingdom-for-a-horse": {
    *complete(c) {
      c.g.gainAction(2);
    },
  },

  horror: {
    value: (c, value) =>
      value +
      c.g.lineOf(c.me).filter((id) => c.g.cardKey(id) === "horror").length,
    *complete(c) {
      const theirs = c.combat?.fighters?.[c.foe];
      const n = c.g.lineOf(c.me).length - 1;
      if (!theirs || n <= 0) return;
      if (!c.g.friends(c.foe).includes(theirs)) return;
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      c.g.damage(c.foe, n, theirs);
    },
  },

  "all-are-punished": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (!mine || !c.g.friends(c.me).includes(mine)) return;
      const zones = c.g.zoneIdsOf(c.me, mine);
      const hits = [];
      for (const owner of [c.foe, c.me]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === mine) continue;
          if (c.g.fighterDefeated(owner, fighter)) continue;
          if (
            c.g.zoneIdsOf(owner, fighter).some((zone) => zones.includes(zone))
          ) {
            hits.push([owner, fighter]);
          }
        }
      }
      for (const [owner, fighter] of hits) c.g.damage(owner, 1, fighter);
    },
    *complete(c) {
      c.g.draw(c.me, 1);
    },
  },

  "places-places": {
    *after(c) {
      for (const actor of c.g.friends(c.me)) {
        if (actor === "hero" || c.g.fighterDefeated(c.me, actor)) continue;
        yield* c.g.walk(c.me, c.me, 3, "promptMoveSidekick", {
          fighter: actor,
        });
      }
    },
    *complete(c) {
      if (!c.g.friends(c.me).includes("hero")) return;
      const actors = c.g.friends(c.me).filter((fighter) => fighter !== "hero");
      const taken = new Set(
        actors.flatMap((fighter) => c.g.zoneIdsOf(c.me, fighter)),
      );
      const options = c.g
        .freeSpaces()
        .filter(
          (space) => !c.g.spaceZones(space).some((zone) => taken.has(zone)),
        );
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlacesPlaces", options);
      c.g.placeFighter(
        c.me,
        "hero",
        options.includes(space) ? space : options[0],
      );
    },
  },

  "such-sweet-sorrow": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (!mine || !c.g.friends(c.me).includes(mine)) return;
      if (c.g.fighterDefeated(c.me, mine)) return;
      yield* c.g.walk(
        c.me,
        c.me,
        2,
        mine === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter: mine },
      );
    },
    *complete(c) {
      c.g.draw(c.me, 1);
    },
  },

  "once-more-unto-the-breach": {
    *after(c) {
      yield* breachRevive(c, 1);
    },
    *complete(c) {
      yield* breachRevive(c, 9);
    },
  },

  again: {
    *after(c) {
      const first = c.g.lineOf(c.me)[0];
      if (!first) return;
      if (!(yield c.g.askConfirm(c.me, "promptAgain"))) return;
      c.g.takeFromLine(c.me, first);
    },
    *complete(c) {
      c.g.draw(c.me, 1);
    },
  },

  "et-tu-brute": {
    value: (c, value) => {
      const theirs = c.combat?.fighters?.[c.foe];
      if (!theirs || !c.g.friends(c.foe).includes(theirs)) return value;
      const links = c.g.linksOf(c.foe, theirs);
      return (
        value +
        c.g
          .friends(c.me)
          .filter(
            (fighter) =>
              !c.g.fighterDefeated(c.me, fighter) &&
              c.g.standsIn(links, c.me, fighter),
          ).length
      );
    },
    *complete(c) {
      for (const fighter of c.g.friends(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const options = [c.g.fighterSpace(c.me, fighter), ...c.g.freeSpaces()];
        const prompt = c.g.askSpace(
          c.me,
          fighter === "hero" ? "promptEtTuHero" : "promptEtTuActor",
          options,
        );
        prompt.fighter = fighter;
        const space = yield prompt;
        if (space && options.includes(space)) {
          c.g.placeFighter(c.me, fighter, space);
        }
      }
    },
  },

  deceive: {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *complete(c) {
      c.g.takeFromLine(c.me, c.card.id);
    },
  },

  alas: {
    *after(c) {
      if (c.combat.won[c.me]) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      c.g.heal(c.me, 1, "hero");
    },
    *complete(c) {
      c.g.draw(c.me, 2);
      if (c.g.friends(c.me).includes("hero")) c.g.heal(c.me, 2, "hero");
    },
  },

  revise: {
    *after(c) {
      c.g.draw(c.me, c.combat.won[c.me] ? 2 : 1);
    },
    *complete(c) {
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.friends(owner)) {
          if (c.g.fighterDefeated(owner, fighter)) continue;
          yield* c.g.walk(
            c.me,
            owner,
            2,
            owner === c.me
              ? fighter === "hero"
                ? "promptMoveSpace"
                : "promptMoveSidekick"
              : "promptMoveFoe",
            { fighter },
          );
        }
      }
    },
  },

  "the-ides-of-march": {
    *complete(c) {
      const foes = c.g
        .friends(c.foe)
        .filter((fighter) => !c.g.fighterDefeated(c.foe, fighter));
      if (!foes.length) return;
      let who = foes[0];
      if (foes.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptIdesPick",
          foes.map((fighter) => c.g.fighterSpace(c.foe, fighter)),
        );
        who =
          foes.find((fighter) => c.g.fighterSpace(c.foe, fighter) === space) ||
          who;
      }
      c.g.damage(c.foe, 2, who);
    },
  },

  "phoenix-form": {
    *scheme(c) {
      const n = c.g
        .friends(c.me)
        .filter((fighter) => fighter !== "hero").length;
      if (n && c.g.friends(c.me).includes("hero")) c.g.heal(c.me, n, "hero");
    },
  },

  "fiery-eyes-that-see": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length && (yield* lookAtFoeHand(c))) {
        const [id] = yield c.g.askCards(c.me, "promptFieryEyes", hand, {
          min: 1,
          max: 1,
        });
        c.g.handToDeckBottom(c.foe, hand.includes(id) ? id : hand[0]);
      }
      c.g.draw(c.me, 1);
      c.g.draw(c.foe, 1);
    },
  },

  "wukong-bewilderment": {
    damageCap: () => 0,
    *after(c) {
      const who = c.combat.fighters[c.me];
      if (!who || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      const options = c.g.freeSpaces();
      if (!options.length) return;
      const prompt = c.g.askSpace(c.me, "promptPlaceAny", options);
      prompt.skip = "gameSkip";
      const space = yield prompt;
      if (space && options.includes(space)) c.g.placeFighter(c.me, who, space);
    },
  },

  "golden-chain-mail": {
    reflectDamage: true,
  },

  "tortoise-form": {
    *during(c) {
      if (c.combat.cards[c.foe]) yield* c.g.offerBoost(c.foe, c.combat);
    },
  },

  "sly-monkey": {
    *after(c) {
      if (c.combat.fighters[c.me] !== "hero") return;
      if (!c.g.friends(c.me).includes("hero")) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const from = c.g.fighterSpace(c.me, "hero");
      const zones = c.g.spaceZones(from);
      const inZone = () =>
        c.g
          .freeSpaces()
          .filter(
            (space) =>
              space !== from &&
              c.g.spaceZones(space).some((zone) => zones.includes(zone)),
          );
      if (!inZone().length) return;
      yield* c.g.summonClone(c.me, from);
      const options = inZone();
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptSlyMonkey", options);
      c.g.placeFighter(
        c.me,
        "hero",
        options.includes(space) ? space : options[0],
      );
    },
  },

  "72-transformations": {
    *after(c) {
      const forms = ["ox-form", "tortoise-form", "phoenix-form"];
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => forms.includes(c.g.cardKey(id)));
      if (!pile.length) return;
      const [id] = yield c.g.askCards(c.me, "promptTransformations", pile, {
        min: 1,
        max: 1,
      });
      c.g.takeFromDiscard(c.me, pile.includes(id) ? id : pile[0]);
    },
  },

  "ruyi-jingu-bang": {
    *after(c) {
      if (c.combat.attacker !== c.me) return;
      const card = c.combat.cards[c.foe];
      if (!card || card.type !== "defense") return;
      c.combat.relentless = {
        ...(c.combat.relentless || {}),
        [c.me]: { cardId: "sun-wukong-tricked-you" },
      };
      c.g.log("logTrickedYou", { player: c.me });
    },
  },

  "infinite-strikes": {
    value: (c, value) => {
      const theirs = c.combat?.fighters?.[c.foe];
      const mine = c.combat?.fighters?.[c.me];
      if (!theirs || !c.g.friends(c.foe).includes(theirs)) return value;
      const links = c.g.linksOf(c.foe, theirs);
      return (
        value +
        c.g
          .friends(c.me)
          .filter(
            (fighter) =>
              fighter !== mine &&
              !c.g.fighterDefeated(c.me, fighter) &&
              c.g.standsIn(links, c.me, fighter),
          ).length
      );
    },
    *after(c) {
      c.g.gainAction(1);
    },
  },

  "taunting-laughter": {
    *immediate(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length) {
        const [id] = yield c.g.askCards(c.foe, "promptTaunt", hand, {
          min: 0,
          max: 1,
          skip: "gameSkip",
        });
        if (id && hand.includes(id)) {
          c.g.discardFromHand(c.foe, id);
          return;
        }
      }
      c.combat.taunt = { ...(c.combat.taunt || {}), [c.me]: true };
      c.g.log("logTaunt", { player: c.foe });
    },
    ignoreFoeValue: (c) => Boolean(c.combat.taunt?.[c.me]),
  },

  "ox-form": {
    uncancelable: true,
    *during(c) {
      if (c.combat.cards[c.foe]) yield* c.g.offerBoost(c.foe, c.combat);
    },
  },

  "met-by-moonlight": {
    *after(c) {
      const who = c.combat.fighters[c.me];
      if (!who || who === "hero" || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      if (!c.g.friends(c.me).includes("hero")) return;
      const free = c.g.freeSpaces();
      const options = c.g
        .linksOf(c.me, "hero")
        .filter((space) => free.includes(space));
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptMoonlight", options);
      c.g.placeFighter(c.me, who, options.includes(space) ? space : options[0]);
      c.show({ fighter: who, space: c.g.fighterSpace(c.me, who) });
    },
  },

  "queen-of-the-fairies": {
    *during(c) {
      c.show({ count: c.g.glamourDiscardOf(c.me).length });
    },
    value: (c, value) => value + c.g.glamourDiscardOf(c.me).length,
  },

  "whisked-away": {
    *after(c) {
      const who = c.combat.fighters[c.me];
      if (!who || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      const start = c.g.fighterSpace(c.me, who);
      yield* c.g.walk(
        c.me,
        c.me,
        2,
        who === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter: who },
      );
      c.show({ fighter: who, space: c.g.fighterSpace(c.me, who), from: start });
      if (!c.g.hasGlamour(c.me)) return;
      if (!(yield c.g.askConfirm(c.me, "promptWhiskedAway"))) return;
      c.g.discardGlamour(c.me);
      const options = c.g.freeSpaces();
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      if (space && options.includes(space)) c.g.placeFighter(c.me, who, space);
    },
  },

  "the-moon-looks-down": {
    *after(c) {
      const pile = c.g.glamourDiscardOf(c.me);
      if (!pile.length) return;
      const [id] = yield c.g.askCards(c.me, "promptMoonLooks", pile, {
        min: 1,
        max: 1,
      });
      c.g.glamourToBottom(c.me, pile.includes(id) ? id : pile[0]);
      c.show({ glamour: pile.includes(id) ? id : pile[0] });
    },
  },

  "fairy-song": {
    *during(c) {
      if (!c.g.hasGlamour(c.me)) return;
      if (!(yield c.g.askConfirm(c.me, "promptFairySong"))) return;
      c.g.discardGlamour(c.me);
      c.combat.fairySong = { ...(c.combat.fairySong || {}), [c.me]: true };
      c.show();
    },
    value: (c, value) => (c.combat.fairySong?.[c.me] ? 5 : value),
  },

  "as-wise-as-beautiful": {
    *after(c) {
      if (
        c.g.hasGlamour(c.me) &&
        (yield c.g.askConfirm(c.me, "promptWiseBeautiful"))
      ) {
        c.g.discardGlamour(c.me);
        c.g.draw(c.me, 2);
        c.show({ count: 2 });
        return;
      }
      c.g.draw(c.me, 1);
      c.show({ count: 1 });
    },
  },

  "parting-gift": {
    *after(c) {
      const hits = [c.me, c.foe]
        .map((owner) => [owner, c.combat.fighters[owner]])
        .filter(
          ([owner, fighter]) =>
            fighter &&
            c.g.friends(owner).includes(fighter) &&
            !c.g.fighterDefeated(owner, fighter),
        );
      if (!hits.length) return;
      if (!(yield c.g.askConfirm(c.me, "promptPartingGift"))) return;
      c.show({
        targets: hits.map(([owner, fighter]) => ({
          owner,
          fighter,
          space: c.g.fighterSpace(owner, fighter),
        })),
      });
      for (const [owner, fighter] of hits) c.g.damage(owner, 2, fighter);
    },
  },

  "protection-of-the-fairy-woods": {
    *immediate(c) {
      if (!c.g.hasGlamour(c.me)) return;
      if (!(yield c.g.askConfirm(c.me, "promptFairyWoods"))) return;
      c.g.discardGlamour(c.me);
      c.show();
      cancelOpponentCard(c);
    },
  },

  "but-a-dream": {
    *immediate(c) {
      c.show();
      cancelOpponentCard(c);
      if (!c.combat.cards[c.foe]) return;
      c.combat.dream = { ...(c.combat.dream || {}), [c.me]: true };
      c.combat.returnToHand[c.foe] = true;
    },
    ignoreFoeValue: (c) => Boolean(c.combat.dream?.[c.me]),
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "what-fools-these-mortals-be": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length || !(yield* lookAtFoeHand(c))) return;
      const [id] = yield c.g.askCards(c.me, "promptWhatFools", hand, {
        min: 1,
        max: 1,
      });
      c.g.shuffleHandCardIntoDeck(c.foe, hand.includes(id) ? id : hand[0]);
      c.show({
        targets: c.g.friends(c.foe).includes("hero")
          ? [
              {
                owner: c.foe,
                fighter: "hero",
                space: c.g.fighterSpace(c.foe, "hero"),
              },
            ]
          : [],
      });
    },
  },

  "a-momentary-glance": {
    *scheme(c) {
      if (!c.g.friends(c.me).includes("hero")) return;
      const zones = c.g.zoneIdsOf(c.me, "hero");
      const targets = [];
      for (const owner of [c.foe, c.me]) {
        for (const fighter of c.g.friends(owner)) {
          if (c.g.fighterDefeated(owner, fighter)) continue;
          if (
            c.g.zoneIdsOf(owner, fighter).some((zone) => zones.includes(zone))
          ) {
            targets.push([owner, fighter, c.g.fighterSpace(owner, fighter)]);
          }
        }
      }
      if (!targets.length) return;
      const space = yield c.g.askSpace(
        c.me,
        "promptMomentaryGlance",
        targets.map((target) => target[2]),
      );
      const pick = targets.find((target) => target[2] === space) || targets[0];
      c.show({
        fighter: "hero",
        space: c.g.fighterSpace(c.me, "hero"),
        targets: [{ owner: pick[0], fighter: pick[1], space: pick[2] }],
      });
      c.g.damage(pick[0], 2, pick[1]);
    },
  },

  "gift-of-the-fair-folk": {
    *scheme(c) {
      const all = [
        { value: "heal", label: "gameFairHeal" },
        { value: "draw", label: "gameFairDraw" },
        { value: "move", label: "gameFairMove" },
      ];
      const used = [];
      for (let round = 0; round < 2; round += 1) {
        const left = all.filter((item) => !used.includes(item.value));
        const pick =
          (yield c.g.askChoice(c.me, "promptFairFolk", left)) || left[0].value;
        used.push(pick);
        if (pick === "draw") c.g.draw(c.me, 2);
        if (pick === "heal") {
          const targets = [];
          for (const owner of [c.me, c.foe]) {
            for (const fighter of c.g.friends(owner)) {
              if (c.g.fighterDefeated(owner, fighter)) continue;
              targets.push([owner, fighter, c.g.fighterSpace(owner, fighter)]);
            }
          }
          if (!targets.length) continue;
          const space = yield c.g.askSpace(
            c.me,
            "promptFairHeal",
            targets.map((target) => target[2]),
          );
          const target =
            targets.find((item) => item[2] === space) || targets[0];
          c.show({
            targets: [
              { owner: target[0], fighter: target[1], space: target[2] },
            ],
            gift: "heal",
          });
          c.g.heal(target[0], 2, target[1]);
        }
        if (pick === "move") {
          const moved = [];
          for (let n = 0; n < 2; n += 1) {
            const targets = [];
            for (const owner of [c.me, c.foe]) {
              for (const fighter of c.g.friends(owner)) {
                if (c.g.fighterDefeated(owner, fighter)) continue;
                if (moved.includes(`${owner}:${fighter}`)) continue;
                targets.push([
                  owner,
                  fighter,
                  c.g.fighterSpace(owner, fighter),
                ]);
              }
            }
            if (!targets.length) break;
            const prompt = c.g.askSpace(
              c.me,
              "promptFairMovePick",
              targets.map((target) => target[2]),
            );
            prompt.skip = "gameSkip";
            const space = yield prompt;
            const target = targets.find((item) => item[2] === space);
            if (!target) break;
            moved.push(`${target[0]}:${target[1]}`);
            yield* c.g.walk(
              c.me,
              target[0],
              2,
              target[0] === c.me
                ? target[1] === "hero"
                  ? "promptMoveSpace"
                  : "promptMoveSidekick"
                : "promptMoveFoe",
              { fighter: target[1] },
            );
          }
        }
      }
    },
  },

  "the-future-ex-mrs-malcolm": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      const who = c.g.friends(c.me).find((fighter) => fighter !== "hero");
      if (who) c.g.placeInsight(c.me, c.g.fighterSpace(c.me, who));
      c.g.gainAction(1);
    },
  },

  "lock-the-doors": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (
        theirs &&
        c.g.friends(c.foe).includes(theirs) &&
        !c.g.fighterDefeated(c.foe, theirs)
      ) {
        c.g.damage(c.foe, 2, theirs);
      }
      const who = c.combat.fighters[c.me];
      if (!who || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      yield* c.g.walk(
        c.me,
        c.me,
        2,
        who === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter: who },
      );
    },
  },

  "the-concept-of-attraction": {
    *after(c) {
      const who = c.combat.fighters[c.me];
      if (!who || !c.g.friends(c.me).includes(who)) return;
      if (c.g.fighterDefeated(c.me, who)) return;
      const free = c.g.freeSpaces();
      const options = [...new Set(c.g.insightSpaces(c.me))].filter((space) =>
        free.includes(space),
      );
      if (!options.length) return;
      const prompt = c.g.askSpace(c.me, "promptAttraction", options);
      prompt.skip = "gameSkip";
      const space = yield prompt;
      if (space && options.includes(space)) c.g.placeFighter(c.me, who, space);
    },
  },

  "i-think-we-re-back-in-business": {
    value: (c) => c.g.handOf(c.me).length,
  },

  "sexism-in-survival-situations": {
    value: (c, value) =>
      c.combat?.fighters?.[c.foe] &&
      c.g.isHeroFighter(c.foe, c.combat.fighters[c.foe])
        ? 4
        : value,
    *after(c) {
      if (!c.g.friends(c.me).includes("hero")) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      yield* c.g.walk(c.me, c.me, 1, "promptMoveSpace", { fighter: "hero" });
    },
  },

  "woman-inherits-the-earth": {
    *immediate(c) {
      c.g.draw(c.me, 1);
      const n = c.g.insightSpaces(c.me).length;
      if (n && !c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, n, "hero");
      c.g.clearInsight(c.me);
    },
  },

  "life-finds-a-way": {
    *after(c) {
      const id = c.g.topOfDeck(c.foe);
      if (!id) return;
      c.g.discardTopCards(c.foe, 1);
      c.g.noteDiscard(c.foe, id);
      const n = (yield* c.g.rollBoost(c.foe, id, "min")) || 0;
      if (!n) return;
      for (const fighter of c.g.friends(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        c.g.heal(c.me, n, fighter);
      }
    },
  },

  chaotician: {
    *after(c) {
      const options = c.g.allSpaces();
      const space = yield c.g.askSpace(c.me, "promptChaotician", options);
      c.g.placeInsight(c.me, options.includes(space) ? space : options[0]);
    },
  },

  "violently-if-necessary": {
    *after(c) {
      const marks = new Set(c.g.insightSpaces(c.me));
      if (!marks.size) return;
      const near = new Set(marks);
      for (const space of marks) {
        for (const link of c.g.spaceLinks(space)) near.add(link);
      }
      const hits = c.g
        .fightersOf(c.foe)
        .filter(
          (fighter) =>
            !c.g.fighterDefeated(c.foe, fighter) &&
            c.g.standsIn([...near], c.foe, fighter),
        );
      for (const fighter of hits) c.g.damage(c.foe, 2, fighter);
    },
  },

  "must-go-faster": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      for (const fighter of c.g.friends(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const options = c.g.freeSpaces();
        if (!options.length) continue;
        const prompt = c.g.askSpace(
          c.me,
          fighter === "hero" ? "promptFasterHero" : "promptFasterKid",
          options,
        );
        prompt.skip = "gameSkip";
        prompt.fighter = fighter;
        const space = yield prompt;
        if (space && options.includes(space)) {
          c.g.placeFighter(c.me, fighter, space);
        }
      }
    },
  },

  "hey-hey-hey": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      const other = c.g
        .friends(c.me)
        .find(
          (fighter) => fighter !== mine && !c.g.fighterDefeated(c.me, fighter),
        );
      if (!other) return;
      yield* c.g.walk(
        c.me,
        c.me,
        4,
        other === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter: other },
      );
    },
  },

  "you-never-had-control-that-s-the-illusion": {
    *during(c) {
      c.combat.illusion = {
        ...(c.combat.illusion || {}),
        [c.me]: c.g.insightSpaces(c.me).length,
      };
      c.g.clearInsight(c.me);
    },
    value: (c, value) => value + (c.combat.illusion?.[c.me] || 0),
  },

  "trick-svadilfari-s-lure": {
    *scheme(c) {
      if (!c.g.trickForeign(c.me, c.card.id)) {
        if (!c.g.friends(c.me).includes("hero")) return;
        const foes = c.g
          .friends(c.foe)
          .filter((fighter) => !c.g.fighterDefeated(c.foe, fighter));
        const free = c.g.freeSpaces();
        const spots = c.g
          .linksOf(c.me, "hero")
          .filter((space) => free.includes(space));
        if (!foes.length || !spots.length) return;
        let who = foes[0];
        if (foes.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptLurePick",
            foes.map((fighter) => c.g.fighterSpace(c.foe, fighter)),
          );
          who =
            foes.find(
              (fighter) => c.g.fighterSpace(c.foe, fighter) === space,
            ) || who;
        }
        const spot = yield c.g.askSpace(c.me, "promptLurePlace", spots);
        c.g.placeFighter(c.foe, who, spots.includes(spot) ? spot : spots[0]);
        return;
      }
      const id = yield* blindPick({ ...c, me: c.foe, foe: c.me }, c.me);
      if (id) c.g.discardFromHand(c.me, id);
    },
  },

  "trick-sindri-s-bet": {
    *during(c) {
      if (c.g.trickForeign(c.me, c.card.id)) return;
      const hand = c.g.handOf(c.foe);
      if (hand.length) {
        const [id] = yield c.g.askCards(c.foe, "promptSindri", hand, {
          min: 0,
          max: 1,
          skip: "gameSkip",
        });
        if (id && hand.includes(id)) {
          c.g.discardFromHand(c.foe, id);
          return;
        }
      }
      c.combat.sindri = { ...(c.combat.sindri || {}), [c.me]: true };
    },
    foeValue: (c, card, value) =>
      c.combat.sindri?.[c.me] ? Math.max(0, value - 3) : value,
    *after(c) {
      if (!c.g.trickForeign(c.me, c.card.id)) return;
      c.g.discardTopToHand(c.foe);
    },
  },

  laevateinn: {
    *during(c) {
      const id = yield* blindPick(c, c.foe);
      if (!id) return;
      const boost = c.g.isTrick(id)
        ? 0
        : yield* c.g.rollBoost(c.foe, id, "min");
      c.combat.laev = { ...(c.combat.laev || {}), [c.me]: boost || 0 };
      if (c.g.isTrick(id)) c.g.reclaimTrick(c.me, id);
    },
    value: (c, value) => value + (c.combat.laev?.[c.me] || 0),
  },

  "god-of-mischief": {
    *immediate(c) {
      const theirs = c.combat.cards[c.foe];
      if (!theirs) return;
      if (c.g.isTrick(theirs.id)) {
        c.combat.mischief = { ...(c.combat.mischief || {}), [c.me]: true };
        return;
      }
      cancelOpponentCard(c);
    },
    ignoreFoeValue: (c) => Boolean(c.combat.mischief?.[c.me]),
  },

  "trick-freyja-s-rescue": {
    *during(c) {
      if (c.g.trickForeign(c.me, c.card.id)) return;
      c.combat.freyja = c.me;
    },
    *after(c) {
      if (!c.g.trickForeign(c.me, c.card.id)) return;
      if (c.g.fighterDefeated(c.foe, "hero")) return;
      c.g.heal(c.foe, 3, "hero");
    },
  },

  underhanded: {
    value: (c, value) =>
      c.g.handOf(c.foe).length > c.g.handOf(c.me).length ? 6 : value,
  },

  "malicious-flyting": {
    *after(c) {
      const theirs = c.combat.cards[c.foe];
      c.g.draw(c.me, theirs && c.g.isTrick(theirs.id) ? 2 : 1);
    },
  },

  shapeshifter: {
    *during(c) {
      const pick =
        (yield c.g.askChoice(c.me, "promptShapeshifter", [
          {
            value: "value",
            label: "gameShapeValue",
            n: c.g.handOf(c.foe).length,
          },
          { value: "action", label: "gameShapeAction" },
        ])) || "value";
      if (pick === "action") c.g.gainAction(1);
      else c.combat.shape = { ...(c.combat.shape || {}), [c.me]: true };
    },
    value: (c, value) =>
      c.combat.shape?.[c.me] ? value + c.g.handOf(c.foe).length : value,
  },

  ragnarok: {
    uncancelable: true,
    value: (c, value) => value + 3 * c.g.tricksIn(c.foe),
  },

  "looking-for-trouble": {
    *immediate(c) {
      const theirs = c.combat.cards[c.foe];
      if (!theirs || theirs.virtual) return;
      const hand = c.g.handOf(c.foe);
      if (!(yield* lookAtFoeHand(c))) return;
      const options = [...c.g.playableFor(c.foe, c.combat), theirs.id];
      const unique = [...new Set(options)];
      const [id] = yield c.g.askCards(c.me, "promptLookingTrouble", unique, {
        min: 1,
        max: 1,
        shown: [...new Set([theirs.id, ...hand])],
      });
      const chosen = unique.includes(id) ? id : theirs.id;
      if (chosen === theirs.id) return;
      if (!hand.length && chosen !== theirs.id) return;
      c.g.replaceCombatCard(c.foe, c.combat, chosen);
    },
  },

  "trick-baldr-s-downfall": {
    *after(c) {
      if (c.g.trickForeign(c.me, c.card.id)) {
        if (c.g.fighterDefeated(c.me, "hero")) return;
        c.g.damage(c.me, 2, "hero");
        return;
      }
      c.g.draw(c.me, 1);
    },
  },

  "something-wicked-this-way-comes": {
    *scheme(c) {
      const icons = (...items) =>
        items.map((item) => `images/tokens/ingredient_${item}.webp`);
      const all = [
        {
          value: "brew",
          label: "gameSpell_brew",
          icons: icons("snake", "bat"),
        },
        {
          value: "stir",
          label: "gameSpell_stir",
          icons: icons("snake", "claw"),
        },
        {
          value: "curse",
          label: "gameSpell_curse",
          icons: icons("claw", "bat"),
        },
        {
          value: "haste",
          label: "gameSpell_haste",
          icons: icons("snake", "claw", "bat"),
        },
      ];
      const first =
        (yield c.g.askChoice(c.me, "promptSpellAny", all)) || "haste";
      yield* c.g.castSpell(c.me, first);
      const rest = all.filter((item) => item.value !== first);
      const second =
        (yield c.g.askChoice(c.me, "promptSpellOther", rest)) || rest[0].value;
      yield* c.g.castSpell(c.me, second);
    },
  },

  "unnatural-remedy": {
    *immediate(c) {
      const pot = c.g.cauldronOf(c.me);
      if (!pot.length) return;
      const ids = yield c.g.askCards(c.me, "promptRemedy", pot, {
        min: 0,
        max: Math.min(3, pot.length),
        skip: "gameSkip",
      });
      for (const id of ids || []) {
        if (!c.g.cauldronToSpent(c.me, id)) continue;
        const targets = [];
        for (const owner of [c.me, c.foe]) {
          for (const fighter of c.g.friends(owner)) {
            if (c.g.fighterDefeated(owner, fighter)) continue;
            targets.push([owner, fighter, c.g.fighterSpace(owner, fighter)]);
          }
        }
        if (!targets.length) continue;
        const space = yield c.g.askSpace(
          c.me,
          "promptRemedyHeal",
          targets.map((item) => item[2]),
        );
        const target = targets.find((item) => item[2] === space) || targets[0];
        c.g.heal(target[0], 1, target[1]);
      }
    },
  },

  "toil-and-trouble": {
    value: (c, value) => value + c.g.ingredientCount(c.me),
  },

  "double-double": {
    value: (c, value) => value + c.g.ingredientCount(c.me),
  },

  "pricking-of-my-thumbs": {
    *after(c) {
      const n = c.combat.lost?.[c.me] || 0;
      const theirs = c.combat.fighters[c.foe];
      if (!n || !theirs || !c.g.friends(c.foe).includes(theirs)) return;
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      c.g.damage(c.foe, n, theirs);
    },
  },

  "the-stars-align": {
    value: (c) =>
      new Set(
        c.g
          .friends(c.me)
          .filter((fighter) => !c.g.fighterDefeated(c.me, fighter))
          .flatMap((fighter) => c.g.zoneIdsOf(c.me, fighter)),
      ).size,
  },

  "curious-familiar": {
    *after(c) {
      const pot = c.g.cauldronOf(c.me);
      if (!pot.length) return;
      const [id] = yield c.g.askCards(c.me, "promptCuriousFamiliar", pot, {
        min: 1,
        max: 1,
      });
      c.g.cauldronToHand(c.me, pot.includes(id) ? id : pot[0]);
    },
  },

  ward: {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      const theirs = c.combat.fighters[c.foe];
      if (!mine || !theirs) return;
      if (!c.g.friends(c.me).includes(mine)) return;
      if (!c.g.friends(c.foe).includes(theirs)) return;
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      const zones = c.g.zoneIdsOf(c.me, mine);
      const options = c.g
        .freeSpaces()
        .filter((space) =>
          c.g.spaceZones(space).some((zone) => zones.includes(zone)),
        );
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptWard", options);
      c.g.placeFighter(
        c.foe,
        theirs,
        options.includes(space) ? space : options[0],
      );
    },
  },

  "fire-burn-and-cauldron-bubble": {
    *immediate(c) {
      yield* spentBack(c);
    },
  },

  "hurly-burly": {
    *during(c) {
      const id = c.g.topOfDeck(c.me);
      if (!id) return;
      c.g.logRevealOwn(c.me, id);
      const pick =
        (yield c.g.askChoice(c.foe, "promptHurlyBurly", [
          {
            value: "hand",
            label: "gameHurlyHand",
            image: c.g.cardImage(id),
          },
          { value: "pot", label: "gameHurlyPot" },
        ])) || "hand";
      c.g.deckTopTo(c.me, pick === "pot" ? "pot" : "hand");
      if (pick === "pot") {
        c.combat.hurly = {
          ...(c.combat.hurly || {}),
          [c.me]: (yield* c.g.rollBoost(c.me, id)) || 0,
        };
      }
    },
    value: (c, value) => value + (c.combat.hurly?.[c.me] || 0),
  },

  "all-seeing-familiar": {
    *immediate(c) {
      yield* spentBack(c);
    },
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const id = c.g.topOfDeck(c.me);
      if (!id) return;
      const pick =
        (yield secret(
          c.g.askChoice(c.me, "promptAllSeeing", [
            {
              value: "hand",
              label: "gameAllSeeingHand",
              image: c.g.cardImage(id),
            },
            { value: "pot", label: "gameAllSeeingPot" },
          ]),
        )) || "hand";
      c.g.deckTopTo(c.me, pick === "pot" ? "pot" : "hand");
    },
  },

  "holy-mackerel": {
    *scheme(c) {
      const roster = c.g.rosterOf(c.foe);
      const gone = c.g.discardOf(c.foe);
      const used = new Map();
      for (const id of gone) {
        const key = c.g.cardKey(id);
        used.set(key, (used.get(key) || 0) + 1);
      }
      const options = [];
      const seen = new Set();
      const total = new Map();
      for (const id of roster) {
        const key = c.g.cardKey(id);
        total.set(key, (total.get(key) || 0) + 1);
      }
      for (const id of roster) {
        const key = c.g.cardKey(id);
        if (seen.has(key)) continue;
        seen.add(key);
        if ((total.get(key) || 0) > (used.get(key) || 0)) options.push(id);
      }
      const goneShown = [];
      const goneKeys = new Set();
      for (const id of gone) {
        const key = c.g.cardKey(id);
        if (goneKeys.has(key)) continue;
        goneKeys.add(key);
        goneShown.push(id);
      }
      if (!options.length) return;
      const prompt = c.g.askCards(c.me, "promptHolyMackerel", options, {
        min: 1,
        max: 1,
      });
      prompt.gone = goneShown;
      const [id] = yield prompt;
      const key = c.g.cardKey(options.includes(id) ? id : options[0]);
      c.g.log("logMackerelGuess", {
        player: c.me,
        card: c.g.cardName(id || options[0]),
        cardId: id || options[0],
      });
      const hits = c.g
        .handOf(c.foe)
        .filter((item) => c.g.cardKey(item) === key);
      c.show();
      if (hits.length) {
        for (const item of hits) c.g.discardFromHand(c.foe, item);
        return;
      }
      c.g.log("logGoFish", { player: c.foe });
      c.g.flash("goFish");
      c.g.draw(c.me, 1);
    },
  },

  "the-madripoor-sanction": {
    mission: true,
    canScheme: (c) => {
      const space = widowSpace(c);
      return Boolean(space) && space === c.g.startSpaceOf(c.foe);
    },
    *scheme(c) {
      for (const fighter of c.g.fightersOf(c.foe)) {
        if (!c.g.fighterDefeated(c.foe, fighter)) c.g.damage(c.foe, 2, fighter);
      }
      yield* acquireMission(c);
    },
  },

  "the-kinshasa-directive": {
    mission: true,
    canScheme: (c) => {
      const space = widowSpace(c);
      return Boolean(space) && space === c.g.startSpaceOf(c.me);
    },
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length) {
        const n = Math.min(2, hand.length);
        const ids = yield c.g.askCards(c.foe, "promptHailDiscard", hand, {
          min: n,
          max: n,
        });
        const chosen = ids.length === n ? ids : hand.slice(0, n);
        for (const id of chosen) c.g.discardFromHand(c.foe, id);
      }
      yield* acquireMission(c);
    },
  },

  "the-firenze-agenda": {
    mission: true,
    canScheme: (c) => {
      const space = widowSpace(c);
      if (!space || !c.g.friends(c.foe).includes("hero")) return false;
      if (c.g.fighterDefeated(c.foe, "hero")) return false;
      return c.g.standsIn(c.g.linksOf(c.me, "hero"), c.foe, "hero");
    },
    *scheme(c) {
      const zones = c.g.zoneIdsOf(c.me, "hero");
      for (const fighter of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        if (
          c.g.zoneIdsOf(c.foe, fighter).some((zone) => zones.includes(zone))
        ) {
          c.g.damage(c.foe, 2, fighter);
        }
      }
      yield* acquireMission(c);
    },
  },

  "the-moscow-protocol": {
    mission: true,
    canScheme: (c) => c.g.hurtThisTurn(c.foe),
    *scheme(c) {
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
      yield* acquireMission(c);
    },
  },

  "the-budapest-gambit": {
    mission: true,
    canScheme: (c) =>
      c.g.handOf(c.me).filter((id) => id !== c.card.id).length <= 2,
    *scheme(c) {
      c.g.draw(c.me, 5);
      if (c.g.handSize(c.foe)) c.g.discardRandom(c.foe, 1);
      yield* acquireMission(c);
    },
  },

  "life-model-decoy": {
    *after(c) {
      const kid = c.combat.fighters[c.me];
      if (!kid || kid === "hero" || !c.g.fighterDefeated(c.me, kid)) return;
      const home = widowSpace(c);
      if (!home) return;
      const options = c.g
        .spaceLinks(home)
        .filter((id) => c.g.freeSpaces().includes(id));
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptDecoyPlace", options);
      c.g.reviveKidAt(
        c.me,
        kid,
        options.includes(space) ? space : options[0],
        3,
      );
    },
  },

  "double-identity": {
    *immediate(c) {
      const mine = c.combat.fighters[c.me];
      if (!mine || c.g.fighterDefeated(c.me, mine)) return;
      const other = c.g
        .friends(c.me)
        .find(
          (fighter) => fighter !== mine && !c.g.fighterDefeated(c.me, fighter),
        );
      if (!other) return;
      if (!(yield c.g.askConfirm(c.me, "promptDoubleIdentity"))) return;
      c.g.swapDefender(c.me, c.combat, other);
    },
  },

  "caught-in-a-web": {
    *during(c) {
      c.combat.noAfter = { ...(c.combat.noAfter || {}), [c.foe]: true };
    },
  },

  "widow-s-line": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return;
      yield* c.g.walk(c.me, c.foe, 2, "promptMoveFoe", { fighter: theirs });
    },
  },

  "widow-s-kiss": {
    *immediate(c) {
      const theirs = c.combat.fighters[c.foe];
      if (theirs) c.g.pin(c.foe, theirs);
    },
  },

  "acting-director-of-s-h-i-e-l-d": {
    *after(c) {
      for (const fighter of c.g.friends(c.me)) {
        yield* throughMove(c, fighter, 3);
      }
      const schemes = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardType(id) === "scheme");
      if (!schemes.length) return;
      const [id] = yield c.g.askCards(c.me, "promptDirectorScheme", schemes, {
        min: 1,
        max: 1,
      });
      c.g.shuffleDiscardIntoDeck(c.me, [
        schemes.includes(id) ? id : schemes[0],
      ]);
    },
  },

  "fake-out": {
    *after(c) {
      if (c.combat.won[c.me]) return;
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  "widow-s-bite": {
    *after(c) {
      if (!c.combat.won[c.me] || !c.g.handSize(c.foe)) return;
      const hand = c.g.handOf(c.foe);
      const [id] = yield c.g.askCards(c.foe, "promptDiscardOne", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, hand.includes(id) ? id : hand[0]);
    },
  },

  "widow-s-sting": {
    *after(c) {
      yield* heroMove(c, 3);
    },
  },

  "through-adversity": {
    *scheme(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      const trail = [];
      yield* c.g.walk(c.me, c.me, 4, "promptMoveSpace", {
        through: true,
        fighter: "hero",
        trail,
      });
      c.g.setFighter(c.me, previous);
      const end = c.g.fighterSpace(c.me, "hero");
      for (const foe of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, foe)) continue;
        const crossed = trail.filter((id) => id !== end);
        if (c.g.standsIn(crossed, c.foe, foe)) c.g.damage(c.foe, 1, foe);
      }
    },
  },

  breather: {
    *scheme(c) {
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardType(id) !== "scheme");
      if (!pile.length) return;
      const [id] = yield c.g.askCards(c.me, "promptBreather", pile, {
        min: 1,
        max: 1,
      });
      c.g.takeFromDiscard(c.me, pile.includes(id) ? id : pile[0]);
    },
  },

  "son-of-a-boxer": {
    *after(c) {
      if (c.combat.won[c.me]) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const target = yield* pickAdjacent(c, false, false);
      if (target) c.g.damage(target.owner, 2, target.fighter);
    },
  },

  "grappling-hook": {
    *after(c) {
      yield* heroMove(c, 2);
    },
  },

  "take-a-knee": {
    *after(c) {
      const top = c.g.peekTop(c.me);
      if (!top) return;
      c.g.burnTopCard(c.me);
      const n = (yield* c.g.rollBoost(c.me, top)) || 0;
      if (n && !c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, n, "hero");
    },
  },

  "man-without-fear": {
    blindBoost: () => 1,
  },

  "devil-of-hell-s-kitchen": {
    finalValue: (c, total) => (c.g.deckOf(c.me).length ? total : 8),
    *after(c) {
      const top = c.g.discardOf(c.me).slice(-4);
      c.g.recycleCombatCard(c.me, c.combat);
      c.g.shuffleDiscardIntoDeck(c.me, top);
    },
  },

  "advisor-to-the-king": {
    ongoing: true,
    *scheme(c) {
      for (const fighter of c.g.friends(c.me)) {
        if (!c.g.fighterDefeated(c.me, fighter)) c.g.heal(c.me, 1, fighter);
      }
      c.g.draw(c.me, 1);
    },
  },

  "lodge-of-sorceresses": {
    *scheme(c) {
      const shown = {};
      for (const player of [c.me, c.foe]) {
        const hand = c.g.handOf(player);
        if (!hand.length) continue;
        const [id] = yield c.g.askCards(player, "promptLodgeReveal", hand, {
          min: 1,
          max: 1,
        });
        shown[player] = hand.includes(id) ? id : hand[0];
      }
      const drawn = {};
      for (const player of [c.me, c.foe]) {
        if (!shown[player]) {
          drawn[player] = 0;
          continue;
        }
        c.g.logRevealHand(player, shown[player]);
        yield* c.g.rollBoost(player, shown[player]);
        drawn[player] = c.g.boostOf(player, shown[player]);
      }
      for (const player of [c.me, c.foe]) {
        if (drawn[player]) c.g.draw(player, drawn[player]);
      }
      const most = Math.max(drawn[c.me] || 0, drawn[c.foe] || 0);
      if (!most) return;
      for (const player of [c.me, c.foe]) {
        if ((drawn[player] || 0) === most) c.g.damage(player, most, "hero");
      }
    },
  },

  "quick-and-ready": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (mine && !c.g.fighterDefeated(c.me, mine)) {
        const zones = c.g.zoneIdsOf(c.me, mine);
        const options = c.g
          .freeSpaces()
          .filter((id) =>
            c.g.spaceZones(id).some((zone) => zones.includes(zone)),
          );
        if (options.length) {
          const space = yield c.g.askSpace(c.me, "promptQuickPlace", options);
          if (options.includes(space)) c.g.placeFighter(c.me, mine, space);
        }
      }
      c.g.draw(c.me, 1);
    },
  },

  "magical-barrier": {
    *immediate(c) {
      const mine = c.combat.fighters[c.me];
      if (mine && !c.g.fighterDefeated(c.me, mine)) c.g.heal(c.me, 1, mine);
    },
  },

  "ball-lightning": {
    *after(c) {
      const players = c.combat.won[c.me] ? [c.foe] : [c.me, c.foe];
      for (const player of players) {
        const hand = c.g.handOf(player);
        if (!hand.length) continue;
        const [id] = yield c.g.askCards(player, "promptDiscardOne", hand, {
          min: 1,
          max: 1,
        });
        const pick = hand.includes(id) ? id : hand[0];
        if (player === c.me) c.g.discardChosen(player, pick);
        else c.g.discardFromHand(player, pick);
      }
    },
  },

  telepathy: {
    *immediate(c) {
      if (yield* foeMayDiscard(c, "promptTelepathy")) return;
      cancelOpponentCard(c);
    },
  },

  "echoing-blast": {
    *after(c) {
      if (c.combat.won[c.me]) c.combat.returnToHand[c.me] = true;
    },
  },

  "portal-to-anywhere": {
    *after(c) {
      const options = [];
      for (const owner of [c.me, c.foe]) {
        const fighter = c.combat.fighters[owner];
        if (fighter && !c.g.fighterDefeated(owner, fighter)) {
          options.push({ owner, fighter });
        }
      }
      if (options.length) {
        let pick = options[0];
        if (options.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptPortalPick",
            options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
          );
          pick =
            options.find(
              (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
            ) || pick;
        }
        const free = c.g.freeSpaces();
        if (free.length) {
          const space = yield c.g.askSpace(c.me, "promptPortalPlace", free);
          if (free.includes(space)) {
            c.g.placeFighter(pick.owner, pick.fighter, space);
          }
        }
      }
      c.g.gainAction(1);
    },
  },

  "merigold-s-hailstorm": {
    *after(c) {
      const pick = yield c.g.askChoice(c.foe, "promptHailstorm", [
        { value: "discard", label: "gameHailDiscard" },
        { value: "damage", label: "gameHailDamage" },
        { value: "mill", label: "gameHailMill" },
      ]);
      if (pick === "damage") {
        c.g.damage(c.foe, 3, "hero");
      } else if (pick === "mill") {
        c.g.discardTopCards(c.foe, 4);
      } else {
        const hand = c.g.handOf(c.foe);
        if (!hand.length) return;
        const n = Math.min(2, hand.length);
        const ids = yield c.g.askCards(c.foe, "promptHailDiscard", hand, {
          min: n,
          max: n,
        });
        const chosen = ids.length === n ? ids : hand.slice(0, n);
        for (const id of chosen) c.g.discardChosen(c.foe, id);
      }
    },
  },

  incinerate: {
    uncancelable: true,
    *during(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length < 2) return;
      const ids = yield c.g.askCards(c.foe, "promptIncinerate", hand, {
        min: 0,
        max: 2,
        skip: "gameSkip",
      });
      if (ids.length < 2) return;
      for (const id of ids) c.g.discardChosen(c.foe, id);
      c.combat.incinerated = { ...(c.combat.incinerated || {}), [c.me]: true };
    },
    ignoreSelfValue: (c) => Boolean(c.combat.incinerated?.[c.me]),
  },

  "might-of-the-aen-elle": {
    ongoing: true,
    *scheme(c) {
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  "close-for-the-kill": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      for (const fighter of c.g.friends(c.me)) {
        yield* throughMove(c, fighter, 3);
      }
    },
  },

  implacable: {
    canBoost: () => true,
  },

  "portal-defense": {
    *immediate(c) {
      if (c.combat.fighters[c.me] !== "hero") return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const links = c.g.linksOf(c.me, "hero");
      const near = c.g
        .livingKids(c.me)
        .filter((id) => c.g.standsIn(links, c.me, id));
      if (!near.length) return;
      let kid = near[0];
      if (near.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptPortalSwap",
          near.map((id) => c.g.fighterSpace(c.me, id)),
        );
        kid = near.find((id) => c.g.fighterSpace(c.me, id) === space) || kid;
      }
      c.g.swapDefender(c.me, c.combat, kid);
    },
    *after(c) {
      if (c.g.enraged(c.me)) c.g.draw(c.me, 2);
    },
  },

  "icy-guile": {
    *immediate(c) {
      if (c.g.enraged(c.me)) cancelOpponentCard(c);
    },
    *during(c) {
      const rider = yield* pickRider(c, "promptIcyGuile", true);
      if (!rider) return;
      c.g.defeatOwnKid(c.me, rider);
      c.combat.icy = { ...(c.combat.icy || {}), [c.me]: true };
    },
    ignoreFoeValue: (c) => Boolean(c.combat.icy?.[c.me]),
  },

  "wild-hunt": {
    *after(c) {
      const n = c.g.enraged(c.me) ? 2 : 1;
      const mine = c.g
        .friends(c.me)
        .filter((fighter) => !c.g.fighterDefeated(c.me, fighter))
        .map((fighter) => c.g.fighterSpace(c.me, fighter));
      for (const foe of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, foe)) continue;
        const links = c.g.linksOf(c.foe, foe);
        if (mine.some((space) => links.includes(space))) {
          c.g.damage(c.foe, n, foe);
        }
      }
    },
  },

  "unyielding-hordes": {
    *immediate(c) {
      if (!c.g.hasDefeatedKid(c.me)) return;
      const free = c.g.freeSpaces();
      if (!free.length) return;
      const space = yield c.g.askSpace(c.me, "promptHordesReturn", free);
      c.g.reviveKid(c.me, free.includes(space) ? space : free[0]);
    },
    value: (c, value) => {
      const mine = c.combat.fighters[c.me];
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return value;
      const links = c.g.linksOf(c.foe, theirs);
      const n = c.g
        .friends(c.me)
        .filter(
          (fighter) =>
            fighter !== mine &&
            !c.g.fighterDefeated(c.me, fighter) &&
            c.g.standsIn(links, c.me, fighter),
        ).length;
      return value + n;
    },
  },

  "brutal-strike": {
    uncancelable: true,
    ignoreFoeValue: (c) => {
      const card = c.combat.cards[c.foe];
      return Boolean(card && cardEffects[card.key]?.immediate);
    },
  },

  "foul-purpose": {
    *after(c) {
      const rider = yield* pickRider(c, "promptFoulReturn", true);
      if (!rider) return;
      c.g.defeatOwnKid(c.me, rider);
      c.combat.returnToHand[c.me] = true;
    },
  },

  backhand: {
    *after(c) {
      const id = c.g.randomHandCard(c.foe);
      if (!id) return;
      if (c.g.enraged(c.me)) c.g.discardFromHand(c.foe, id);
      else c.g.handToDeckTop(c.foe, id);
    },
  },

  "rapid-development": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      yield* toggleUpgrade(c);
      c.g.gainAttackAction();
    },
  },

  "e-award": {
    *scheme(c) {
      yield* toggleUpgrade(c);
      for (const fighter of c.g.friends(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(
          c.me,
          c.me,
          3,
          fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
          { fighter },
        );
        c.g.setFighter(c.me, previous);
      }
    },
  },

  "hasty-repairs": {
    *after(c) {
      if (!c.g.upgradeCount(c.me)) return;
      c.g.deactivateUpgrade(c.me);
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 3, "hero");
    },
  },

  "full-metal": {
    value: (c, value) => value + c.g.upgradeCount(c.me),
  },

  "loose-lips-sink-ships": {
    *during(c) {
      const top = c.g.topOfDeck(c.foe);
      if (!top) return;
      c.g.logRevealOwn(c.foe, top);
      c.combat.lips = {
        ...(c.combat.lips || {}),
        [c.me]: (yield* c.g.rollBoost(c.foe, top, "min")) || 0,
      };
    },
    foeValue: (c, card, value) =>
      Math.max(0, value - (c.combat.lips?.[c.me] || 0)),
  },

  "technological-superiority": {
    *immediate(c) {
      if (c.g.upgradeCount(c.me) >= 3) cancelOpponentCard(c);
    },
  },

  "arc-welding": {
    *after(c) {
      const near = adjacentTargets(c, true);
      let pick = "on";
      if (near.length && !c.g.allUpgradesActive(c.me)) {
        pick = yield c.g.askChoice(c.me, "promptArcWelding", [
          { value: "on", label: "gameUpgradeOn" },
          { value: "hit", label: "gameArcHit" },
        ]);
      } else if (near.length) pick = "hit";
      if (pick === "hit") {
        for (const target of near) c.g.damage(target.owner, 1, target.fighter);
      } else c.g.activateUpgrade(c.me);
    },
  },

  "d-day": {
    *after(c) {
      c.g.gainAttackAction();
      const already = c.g.allUpgradesActive(c.me);
      while (c.g.activateUpgrade(c.me));
      if (!already) return;
      const theirs = c.combat.fighters[c.foe];
      if (theirs && !c.g.fighterDefeated(c.foe, theirs)) {
        c.g.damage(c.foe, 1, theirs);
      }
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 1, "hero");
    },
  },

  overrun: {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      const trail = [];
      yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", {
        through: true,
        fighter: "hero",
        trail,
      });
      c.g.setFighter(c.me, previous);
      const end = c.g.fighterSpace(c.me, "hero");
      for (const foe of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, foe)) continue;
        const crossed = trail.filter((id) => id !== end);
        if (c.g.standsIn(crossed, c.foe, foe)) c.g.damage(c.foe, 1, foe);
      }
    },
  },

  "we-can-do-it": {
    *immediate(c) {
      c.g.activateUpgrade(c.me);
    },
  },

  "and-upon-his-brow-is-set-a-crown-of-flame": {
    destiny: true,
    *scheme(c) {
      for (const id of [...c.g.handOf(c.me)]) c.g.discardChosen(c.me, id);
      c.g.draw(c.me, 2);
      c.g.gainAction(2);
    },
  },

  pancakes: {
    *scheme(c) {
      const all = [
        { value: "heal", label: "gamePancakeHeal" },
        { value: "bottom", label: "gamePancakeBottom" },
        { value: "draw", label: "gamePancakeDraw" },
      ];
      const first = yield c.g.askChoice(c.me, "promptPancakes", all);
      const rest = all.filter((item) => item.value !== first);
      const second = yield c.g.askChoice(c.me, "promptPancakesSecond", rest);
      for (const pick of [first, second]) {
        if (pick === "heal") c.g.heal(c.me, 2, "hero");
        else if (pick === "draw") c.g.draw(c.me, 2);
        else if (pick === "bottom") {
          const pile = c.g
            .discardOf(c.me)
            .filter((id) => c.g.cardType(id) !== "scheme");
          if (!pile.length) continue;
          const ids = yield c.g.askCards(c.me, "promptPancakeBottom", pile, {
            min: 0,
            max: Math.min(2, pile.length),
            skip: "gameSkip",
          });
          for (const id of ids) {
            if (pile.includes(id)) c.g.discardToBottom(c.me, id);
          }
        }
      }
    },
  },

  "on-earth-as-it-is-in-hell": {
    destiny: true,
    value: (c) => c.g.destinyCount(c.me),
    *after(c) {
      if (c.combat.won[c.me]) return;
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 2, "hero");
    },
  },

  "glimpse-of-hell": {
    *after(c) {
      c.g.draw(c.me, 2);
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      const [id] = yield c.g.askCards(c.me, "promptGlimpseShuffle", hand, {
        min: 1,
        max: 1,
      });
      c.g.shuffleHandCardIntoDeck(c.me, hand.includes(id) ? id : hand[0]);
    },
  },

  "posthumous-power": {
    *after(c) {
      const pick = yield c.g.askChoice(c.me, "promptPosthumous", [
        { value: "heal", label: "gamePosthumousHeal" },
        { value: "hit", label: "gamePosthumousHit" },
        { value: "move", label: "gamePosthumousMove" },
      ]);
      if (pick === "heal") {
        for (const fighter of c.g.friends(c.me)) {
          if (!c.g.fighterDefeated(c.me, fighter)) c.g.heal(c.me, 1, fighter);
        }
      } else if (pick === "hit") {
        yield* c.g.damageAny(c.me, 1);
      } else {
        const targets = [];
        for (const owner of [c.me, c.foe]) {
          for (const fighter of c.g.fightersOf(owner)) {
            if (c.g.fighterDefeated(owner, fighter)) continue;
            targets.push({ owner, fighter });
          }
        }
        if (!targets.length) return;
        const space = yield c.g.askSpace(
          c.me,
          "promptMoveAnyFighter",
          targets.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        const target =
          targets.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || targets[0];
        if (target.owner === c.me) {
          const previous = c.g.fighterNow(c.me);
          c.g.setFighter(c.me, target.fighter);
          yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", {
            fighter: target.fighter,
          });
          c.g.setFighter(c.me, previous);
        } else {
          yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", {
            fighter: target.fighter,
          });
        }
      }
    },
  },

  "b-p-r-d-training": {
    *after(c) {
      c.g.draw(c.me, 1);
      for (const fighter of c.g.friends(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(
          c.me,
          c.me,
          2,
          fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
          { fighter },
        );
        c.g.setFighter(c.me, previous);
      }
    },
  },

  "confront-any-demon-or-god": {
    destiny: true,
    *after(c) {
      c.g.draw(c.me, 1);
      if (c.combat.won[c.me] || !c.g.handSize(c.foe)) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const hand = c.g.handOf(c.foe);
      const [id] = yield c.g.askCards(c.me, "promptPlotTwist", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, hand.includes(id) ? id : hand[0]);
    },
  },

  "planned-recklessness": {
    *immediate(c) {
      c.g.setReckless(c.me);
      if (
        c.g.hellboyForm(c.me) === "detective" &&
        c.g.hero(c.me).id === "hellboy"
      ) {
        cancelOpponentCard(c);
      }
    },
  },

  "second-shot": {
    canBoost: () => true,
  },

  "horseshoes-and-hand-grenades": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (!mine || c.g.fighterDefeated(c.me, mine)) return;
      const zones = c.g.zoneIdsOf(c.me, mine);
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === mine) continue;
          if (c.g.fighterDefeated(owner, fighter)) continue;
          if (
            c.g.zoneIdsOf(owner, fighter).some((zone) => zones.includes(zone))
          ) {
            c.g.damage(owner, 1, fighter);
          }
        }
      }
    },
  },

  "right-hand-of-doom": {
    destiny: true,
    *after(c) {
      const detective = c.g.hellboyForm(c.me) === "detective";
      const target = yield* pickAdjacent(
        c,
        false,
        false,
        "promptMoveAnyFighter",
      );
      if (target) {
        if (target.owner === c.me) {
          const previous = c.g.fighterNow(c.me);
          c.g.setFighter(c.me, target.fighter);
          yield* c.g.walk(c.me, c.me, 1, "promptMoveSidekick", {
            fighter: target.fighter,
          });
          c.g.setFighter(c.me, previous);
        } else {
          yield* c.g.walk(c.me, c.foe, 1, "promptMoveFoe", {
            fighter: target.fighter,
          });
        }
      }
      if (detective) yield* heroMove(c, 1);
    },
  },

  excalibur: {
    destiny: true,
  },

  "unicorn-ally": {
    ongoing: true,
    *scheme(c) {
      c.g.heal(c.me, 2, "hero");
    },
  },

  "child-of-the-elder-blood": {
    source: true,
    *scheme(c) {
      const tier = sourceTier(c, [4, 9]);
      if (!tier) return;
      const n = tier === 9 ? 3 : 1;
      for (const target of othersInZone(c)) {
        c.g.damage(target.owner, n, target.fighter);
      }
    },
  },

  parry: {
    *immediate(c) {
      cancelOpponentCard(c);
    },
  },

  "the-lady-of-space-and-time": {
    source: true,
    *after(c) {
      const tier = sourceTier(c, [3, 8]);
      if (!tier) return;
      const pile = c.g.discardOf(c.me);
      if (pile.length) {
        const [id] = yield c.g.askCards(
          c.me,
          tier === 8 ? "promptLadyHand" : "promptLadyTop",
          pile,
          { min: 1, max: 1 },
        );
        const pick = pile.includes(id) ? id : pile[0];
        if (tier === 8) c.g.takeFromDiscard(c.me, pick);
        else c.g.discardToTop(c.me, pick);
      }
      if (tier === 8) c.g.draw(c.me, 1);
    },
  },

  zireael: {
    source: true,
    *during(c) {
      if (sourceTier(c, [3, 5]) === 5 && c.g.handSize(c.foe)) {
        c.g.discardRandom(c.foe, 1);
      }
    },
    value: (c, value) => (sourceTier(c, [3, 5]) ? 4 : value),
  },

  "searching-strike": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const options = c.g
        .deckOf(c.me)
        .filter((id) => cardEffects[c.g.cardKey(id)]?.source);
      if (!options.length) return;
      const [id] = yield c.g.askCards(c.me, "promptSearchSource", options, {
        min: 0,
        max: 1,
        skip: "gameSkip",
      });
      if (id && options.includes(id)) c.g.searchDeck(c.me, id);
    },
  },

  "pushed-to-the-brink": {
    source: true,
    *after(c) {
      const tier = sourceTier(c, [2, 7]);
      if (tier === 2) {
        const theirs = c.combat.fighters[c.foe];
        if (theirs && !c.g.fighterDefeated(c.foe, theirs)) {
          c.g.damage(c.foe, 1, theirs);
        }
      } else if (tier === 7 && !c.g.fighterDefeated(c.me, "hero")) {
        const targets = c.g
          .fightersOf(c.foe)
          .filter(
            (fighter) =>
              !c.g.fighterDefeated(c.foe, fighter) &&
              c.g.fighterGap(c.me, "hero", c.foe, fighter) <= 3,
          );
        if (!targets.length) return;
        let target = targets[0];
        if (targets.length > 1) {
          const space = yield c.g.askSpace(
            c.me,
            "promptDamageTarget",
            targets.map((fighter) => c.g.fighterSpace(c.foe, fighter)),
          );
          target =
            targets.find(
              (fighter) => c.g.fighterSpace(c.foe, fighter) === space,
            ) || target;
        }
        c.g.damage(c.foe, 2, target);
      }
    },
  },

  blink: {
    *after(c) {
      yield* throughMove(c, "hero", 3);
    },
  },

  "channel-the-source": {
    *during(c) {
      const options = c.g
        .handOf(c.me)
        .filter((id) => cardEffects[c.g.cardKey(id)]?.source);
      if (!options.length) return;
      const ids = yield c.g.askCards(c.me, "promptChannelSource", options, {
        min: 0,
        max: options.length,
        skip: "gameSkip",
      });
      let n = 0;
      for (const id of ids) {
        if (!options.includes(id)) continue;
        c.g.discardChosen(c.me, id);
        n += 1;
      }
      c.combat.channel = { ...(c.combat.channel || {}), [c.me]: n };
    },
    value: (c, value) => value + 2 * (c.combat.channel?.[c.me] || 0),
  },

  "lion-cub-of-cintra": {
    source: true,
    value: (c, value) => {
      const tier = sourceTier(c, [1, 5]);
      return tier === 5 ? 7 : tier === 1 ? 4 : value;
    },
  },

  "bane-of-the-aen-elle": {
    *after(c) {
      const kid = c.combat.fighters[c.me];
      if (!kid || kid === "hero" || c.g.fighterDefeated(c.me, kid)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, kid);
      const trail = [];
      yield* c.g.walk(c.me, c.me, 4, "promptMoveSidekick", {
        through: true,
        fighter: kid,
        trail,
      });
      c.g.setFighter(c.me, previous);
      const end = c.g.fighterSpace(c.me, kid);
      const hit = c.g.fightersOf(c.foe).filter((foe) => {
        if (c.g.fighterDefeated(c.foe, foe)) return false;
        return c.g.standsIn(
          trail.filter((id) => id !== end),
          c.foe,
          foe,
        );
      });
      if (!hit.length) return;
      let target = hit[0];
      if (hit.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptDamageTarget",
          hit.map((foe) => c.g.fighterSpace(c.foe, foe)),
        );
        target =
          hit.find((foe) => c.g.fighterSpace(c.foe, foe) === space) || target;
      }
      c.g.damage(c.foe, 1, target);
    },
  },

  "gear-tawny-owl": {
    ongoing: true,
    *scheme(c) {
      c.g.draw(c.me, 2);
      c.g.gainAction(1);
    },
  },

  "gear-blizzard": {
    ongoing: true,
    *scheme(c) {
      c.g.draw(c.me, 1);
      yield* heroMove(c, 3);
    },
  },

  "witcher-senses": {
    *scheme(c) {
      const isGear = (id) => /^gear:/i.test(c.g.cardName(id));
      const fromDeck = c.g.deckOf(c.me).filter(isGear);
      const fromDiscard = c.g.discardOf(c.me).filter(isGear);
      if (!fromDeck.length && !fromDiscard.length) return;
      let source = fromDeck.length ? "deck" : "discard";
      if (fromDeck.length && fromDiscard.length) {
        source = yield c.g.askChoice(c.me, "promptWitcherSource", [
          { value: "deck", label: "gameWitcherDeck" },
          { value: "discard", label: "gameWitcherDiscard" },
        ]);
      }
      const options = source === "discard" ? fromDiscard : fromDeck;
      const [id] = yield c.g.askCards(
        c.me,
        source === "discard" ? "promptWitcherDiscard" : "promptWitcherDeck",
        options,
        { min: 1, max: 1 },
      );
      const pick = options.includes(id) ? id : options[0];
      if (fromDeck.includes(pick)) {
        c.g.searchDeck(c.me, pick);
        c.g.schemeToDeck();
      } else c.g.takeFromDiscard(c.me, pick);
    },
  },

  "gear-armor-of-the-forgotten-wolf": {
    endsTurn: true,
    value: (c, value) => {
      const mine = c.combat.fighters[c.me];
      if (mine !== "hero" || c.g.fighterDefeated(c.me, mine)) return value;
      const links = c.g.linksOf(c.me, "hero");
      let n = 0;
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === "hero") continue;
          if (c.g.standsIn(links, owner, fighter)) n += 1;
        }
      }
      return value + n;
    },
    *after(c) {
      c.g.endTurnNow();
    },
  },

  "gear-wolf-medallion": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    ignoreFoeValue: (c) => {
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.me, "hero")) return false;
      return !c.g.standsIn(c.g.linksOf(c.me, "hero"), c.foe, theirs);
    },
  },

  yrden: {
    *immediate(c) {
      const theirs = c.combat.fighters[c.foe];
      if (theirs) c.g.pin(c.foe, theirs);
    },
    *after(c) {
      yield* heroMove(c, 2);
    },
  },

  riposte: {
    *after(c) {
      const near = adjacentTargets(c, false);
      if (!near.length) return;
      const mine = c.combat.fighters[c.me];
      const pick = yield c.g.askChoice(c.me, "promptRiposte", [
        { value: "hit", label: "gameRiposteHit" },
        ...(near.some((item) =>
          c.g.canSwap(c.me, mine, item.owner, item.fighter),
        )
          ? [{ value: "swap", label: "gameRiposteSwap" }]
          : []),
      ]);
      const target = yield* pickAdjacent(c, false, false);
      if (!target) return;
      if (pick === "swap") {
        if (target.owner === c.me) {
          c.g.swapFighterSpaces(c.me, mine, target.fighter);
        } else c.g.swapWith(c.me, mine, target.fighter);
      } else c.g.damage(target.owner, 1, target.fighter);
    },
  },

  "plot-twist": {
    *after(c) {
      if (c.g.handSize(c.foe) && (yield* lookAtFoeHand(c))) {
        const hand = c.g.handOf(c.foe);
        const [id] = yield c.g.askCards(c.me, "promptPlotTwist", hand, {
          min: 1,
          max: 1,
        });
        c.g.discardFromHand(c.foe, hand.includes(id) ? id : hand[0]);
      }
      c.g.draw(c.me, 1);
    },
  },

  rend: {
    canBoost: () => true,
  },

  "annoying-tune": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (!theirs || c.g.fighterDefeated(c.foe, theirs)) return;
      yield* c.g.walk(c.me, c.foe, 4, "promptMoveFoe", { fighter: theirs });
    },
  },

  "disciplined-duelist": {
    *after(c) {
      const printed = c.combat.cards[c.foe]?.value;
      const theirs = c.combat.fighters[c.foe];
      if (printed === 2) {
        if (yield c.g.askConfirm(c.me, "promptDuelistDraw")) c.g.draw(c.me, 1);
      } else if (printed === 3) {
        if (theirs && !c.g.fighterDefeated(c.foe, theirs)) {
          c.g.damage(c.foe, 1, theirs);
        }
      } else if (printed === 4 && c.g.handSize(c.foe)) {
        const hand = c.g.handOf(c.foe);
        const [id] = yield c.g.askCards(c.foe, "promptDiscardOne", hand, {
          min: 1,
          max: 1,
        });
        c.g.discardFromHand(c.foe, hand.includes(id) ? id : hand[0]);
      }
    },
  },

  igni: {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (theirs && !c.g.fighterDefeated(c.foe, theirs)) {
        c.g.damage(c.foe, 2, theirs);
      }
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const links = c.g.linksOf(c.me, "hero");
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === "hero") continue;
          if (owner === c.foe && fighter === theirs) continue;
          if (c.g.fighterDefeated(owner, fighter)) continue;
          if (c.g.standsIn(links, owner, fighter)) {
            c.g.damage(owner, 1, fighter);
          }
        }
      }
    },
  },

  "gear-sword-of-steel": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      const hp =
        theirs && !c.g.fighterDefeated(c.foe, theirs)
          ? c.g.fighterHp(c.foe, theirs)
          : 0;
      c.g.gainAction(hp >= 8 ? 2 : 1);
    },
  },

  "gear-sword-of-silver": {
    ignoreFoeValue: (c) => (c.combat.cards[c.foe]?.value ?? 0) >= 4,
  },

  "vanish-into-murder": {
    *scheme(c) {
      if (!c.g.friends(c.me).includes("hero")) return;
      const zones = c.g.zoneIdsOf(c.me, "hero");
      for (const fighter of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        if (
          c.g.zoneIdsOf(c.foe, fighter).some((zone) => zones.includes(zone))
        ) {
          c.g.damage(c.foe, 1, fighter);
        }
      }
      if (c.g.heroHp(c.me) > 0) c.g.vanishLeshen(c.me);
    },
  },

  "strength-of-the-pack": {
    ongoing: true,
    *scheme(c) {
      yield* summonWolf(c);
    },
  },

  "primeval-guardian": {
    *during(c) {
      const top = c.g.discardTopId(c.foe);
      if (top) {
        c.combat.guardian = {
          ...(c.combat.guardian || {}),
          [c.me]: (yield* c.g.rollBoost(c.foe, top)) || 0,
        };
      }
    },
    foeValue: (c, card, value) => value + (c.combat.guardian?.[c.me] || 0),
    *after(c) {
      yield* moveWolves(c, 3);
    },
  },

  "harrying-strike": {
    value: (c, value) => value + 2 * foesNearCombat(c),
  },

  "wily-fighting": {
    *after(c) {
      const near = adjacentTargets(c, true);
      for (const target of near) c.g.damage(target.owner, 1, target.fighter);
    },
  },

  "planted-feet": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      if (c.g.fighterDefeated(c.me, mine)) return;
      if (!c.g.movedThisTurn(c.me, mine)) c.g.draw(c.me, 1);
    },
  },

  "disturbing-howls": {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (theirs && !c.g.fighterDefeated(c.foe, theirs)) {
        yield* c.g.walk(c.me, c.foe, 2, "promptMoveFoe", { fighter: theirs });
      }
      c.g.gainAction(1);
    },
  },

  "nature-abounds": {
    *after(c) {
      const n = foesNearCombat(c);
      if (n) c.g.draw(c.me, n);
    },
  },

  "command-the-forest": {
    *after(c) {
      if (!c.combat.won[c.me] || !c.g.handSize(c.foe)) return;
      const [id] = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, id || c.g.handOf(c.foe)[0]);
    },
  },

  "primeval-slam": {
    *after(c) {
      yield* summonWolf(c);
      yield* moveWolves(c, 3);
    },
  },

  "flock-of-birds": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const options = c.g.freeSpaces();
      if (!options.length) return;
      const prompt = c.g.askSpace(c.me, "promptFlockPlace", options);
      prompt.skip = "gameSkip";
      const space = yield prompt;
      if (space && options.includes(space)) {
        c.g.placeFighter(c.me, "hero", space);
      }
    },
  },

  polymorphy: {
    ongoing: true,
    *scheme(c) {
      const options = c.g.freeSpaces();
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      c.g.placeFighter(
        c.me,
        "hero",
        options.includes(space) ? space : options[0],
      );
    },
  },

  "backup-plan": {
    *scheme(c) {
      const pick = yield c.g.askChoice(c.me, "promptBackupPlan", [
        { value: "health", label: "gameBackupHealth" },
        { value: "draw", label: "gameBackupDraw" },
      ]);
      if (pick === "health") c.g.setHeroHealth(c.me, 5);
      else c.g.draw(c.me, 3);
    },
  },

  "spymaster-s-ruse": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length) {
        let shown = hand;
        if (hand.length > 4) {
          const ids = yield c.g.askCards(c.foe, "promptSpyReveal", hand, {
            min: 4,
            max: 4,
          });
          shown = ids.length === 4 ? ids : hand.slice(0, 4);
        }
        const count = Math.min(2, shown.length);
        const picked = yield c.g.askCards(c.me, "promptSpyDiscard", shown, {
          min: count,
          max: count,
        });
        const chosen = picked.length === count ? picked : shown.slice(0, count);
        for (const id of chosen) c.g.discardFromHand(c.foe, id);
      }
      c.g.draw(c.foe, 2);
    },
  },

  "blinding-dust": {
    *after(c) {
      const hand = c.g.handOf(c.me);
      const theirs = c.combat.fighters[c.foe];
      if (!hand.length || c.g.fighterDefeated(c.foe, theirs)) return;
      const [id] = yield c.g.askCards(c.me, "promptBlindingDust", hand, {
        min: 0,
        max: 1,
        skip: "gameSkip",
      });
      if (!id) return;
      const boost = yield* c.g.rollBoost(c.me, id);
      c.g.discardChosen(c.me, id);
      if (boost > 0) c.g.damage(c.foe, boost, theirs);
    },
  },

  "paralyzing-fetters": {
    lockFoeValue: () => true,
  },

  "redanian-plot": {
    *immediate(c) {
      if (yield* foeMayDiscard(c, "promptRedanianPlot")) return;
      c.combat.plot = { ...(c.combat.plot || {}), [c.me]: true };
    },
    ignoreFoeValue: (c) => Boolean(c.combat.plot?.[c.me]),
  },

  spellbreaker: {
    endsTurn: true,
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      c.g.endTurnNow();
    },
  },

  cunning: {
    *after(c) {
      const theirs = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, theirs)) return;
      if (yield* foeMayDiscard(c, "promptCunning")) return;
      c.g.damage(c.foe, 2, theirs);
    },
  },

  "chain-lightning": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const zones = c.g.zoneIdsOf(c.me, "hero");
      const hitIn = (zone) =>
        c.g
          .fightersOf(c.foe)
          .filter(
            (fighter) =>
              !c.g.fighterDefeated(c.foe, fighter) &&
              c.g.zoneIdsOf(c.foe, fighter).includes(zone),
          );
      let zone = zones[0];
      const useful = zones.filter((item) => hitIn(item).length);
      if (useful.length > 1) {
        const spaces = c.g
          .fightersOf(c.foe)
          .filter((fighter) =>
            useful.some((item) => hitIn(item).includes(fighter)),
          );
        const space = yield c.g.askSpace(
          c.me,
          "promptChainZone",
          spaces.map((fighter) => c.g.fighterSpace(c.foe, fighter)),
        );
        const target = spaces.find(
          (fighter) => c.g.fighterSpace(c.foe, fighter) === space,
        );
        zone =
          useful.find((item) => target && hitIn(item).includes(target)) ||
          useful[0];
        if (target) {
          const best = useful
            .filter((item) => hitIn(item).includes(target))
            .sort((a, b) => hitIn(b).length - hitIn(a).length)[0];
          if (best) zone = best;
        }
      } else if (useful.length) zone = useful[0];
      for (const fighter of hitIn(zone)) c.g.damage(c.foe, 1, fighter);
    },
  },

  "lightning-bolt": {
    *after(c) {
      if (c.g.maneuveredThisTurn(c.me)) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const zones = c.g.zoneIdsOf(c.me, "hero");
      for (const fighter of c.g.fightersOf(c.foe)) {
        if (c.g.fighterDefeated(c.foe, fighter)) continue;
        if (
          c.g.zoneIdsOf(c.foe, fighter).some((zone) => zones.includes(zone))
        ) {
          c.g.damage(c.foe, 1, fighter);
        }
      }
    },
  },

  owlform: {
    *during(c) {
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      const ids = yield c.g.askCards(c.me, "promptOwlform", hand, {
        min: 0,
        max: hand.length,
        skip: "gameSkip",
      });
      for (const id of ids) c.g.discardChosen(c.me, id);
      c.combat.owl = { ...(c.combat.owl || {}), [c.me]: ids.length };
    },
    value: (c, value) => value + (c.combat.owl?.[c.me] || 0),
  },

  regicide: {
    value: (c, value) =>
      c.g.isHeroFighter(c.foe, c.combat.fighters[c.foe]) ? 6 : value,
  },

  "louisville-lip": {
    *scheme(c) {
      c.g.heal(c.me, 1, "hero");
      c.g.draw(c.me, 2);
      if (c.g.wonCombatThisTurn(c.me) && c.g.handSize(c.foe)) {
        c.g.discardRandom(c.foe, 1);
      }
    },
  },

  "answer-the-bell": {
    *scheme(c) {
      yield* heroMove(c, 3);
      c.g.heal(c.me, 2, "hero");
      c.g.gainAction(1);
    },
  },

  "rope-a-dope": {
    *after(c) {
      if (c.g.stanceOf(c.me) !== "float" || c.combat.won[c.me]) return;
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 3, "hero");
    },
  },

  "hard-to-be-humble": {
    *during(c) {
      if (c.g.stanceOf(c.me) !== "float" || !c.g.handSize(c.foe)) return;
      if (!(yield* lookAtFoeHand(c))) return;
      yield c.g.askCards(c.me, "promptLookHand", c.g.handOf(c.foe), {
        min: 0,
        max: 0,
        skip: "gameLookDone",
      });
    },
    *after(c) {
      yield* heroMove(c, 2);
    },
  },

  "fancy-footwork": {
    *immediate(c) {
      yield* heroMove(c, 1);
    },
    ignoreFoeValue: (c) =>
      !c.g.fighterDefeated(c.me, c.combat.fighters[c.me]) &&
      !c.g.sharesZoneWithFoe(
        c.me,
        c.combat.fighters[c.me],
        c.combat.fighters[c.foe],
      ),
  },

  "stick-and-move": {
    lockFoeValue: (c) => c.g.stanceOf(c.me) === "float",
    *after(c) {
      const target = yield* pickAdjacent(c, false, false);
      if (target) c.g.damage(target.owner, 1, target.fighter);
    },
  },

  "close-and-clinch": {
    *immediate(c) {
      const mine = c.combat.fighters[c.me];
      const theirs = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.me, mine)) return;
      const previous = c.g.fighterNow(c.me);
      const foePrevious = c.g.fighterNow(c.foe);
      c.g.setFighter(c.me, mine);
      c.g.setFighter(c.foe, theirs);
      const home = c.g.fighterSpace(c.me, mine);
      const near = c.g.freeSpacesNearFoe(c.me);
      const options = c.g.linksOf(c.foe, theirs).includes(home)
        ? [home, ...near.filter((id) => id !== home)]
        : near;
      if (options.length) {
        const space =
          options.length === 1
            ? options[0]
            : yield c.g.askSpace(c.me, "promptClinchPlace", options);
        const target = options.includes(space) ? space : options[0];
        if (target !== home) c.g.placeFighter(c.me, mine, target);
      }
      c.g.setFighter(c.me, previous);
      c.g.setFighter(c.foe, foePrevious);
      c.g.pin(c.me, mine);
      c.g.pin(c.foe, theirs);
    },
  },

  "champion-of-the-world": {
    *after(c) {
      const float = c.g.stanceOf(c.me) === "float";
      yield* moveCombatFighter(c, 2);
      if (float) c.g.draw(c.me, 1);
    },
  },

  jab: {
    *after(c) {
      const float = c.g.stanceOf(c.me) === "float";
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
      if (float) yield* heroMove(c, 2);
    },
  },

  "ali-shuffle": {
    canBoost: (c) => c.g.stanceOf(c.me) === "float",
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardType(id) !== "scheme");
      if (!pile.length) return;
      const [id] = yield c.g.askCards(c.me, "promptAliShuffle", pile, {
        min: 1,
        max: 1,
      });
      c.g.shuffleIntoDeck(c.me, [pile.includes(id) ? id : pile[0]]);
    },
  },

  "stronger-than-the-skill": {
    *after(c) {
      if (!c.g.handSize(c.foe)) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const hand = c.g.handOf(c.foe);
      if (!c.combat.won[c.me]) {
        yield c.g.askCards(c.me, "promptLookHand", hand, {
          min: 0,
          max: 0,
          skip: "gameLookDone",
        });
        return;
      }
      const [id] = yield c.g.askCards(c.me, "promptStrongerShuffle", hand, {
        min: 1,
        max: 1,
      });
      const pick = hand.includes(id) ? id : hand[0];
      c.g.shuffleHandCardIntoDeck(c.foe, pick);
    },
  },

  "the-greatest": {
    *after(c) {
      if (c.g.combatDealtThisTurn(c.me) >= 6) c.g.gainAction(2);
    },
  },

  "striking-fire": {
    *scheme(c) {
      yield* heroMove(c, 4);
      c.g.gainAction(1);
    },
  },

  "cool-drink-of-water": {
    *after(c) {
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 3, "hero");
      c.g.draw(c.me, 1);
    },
  },

  "bring-down-the-mountain": {
    value: (c, value) =>
      value +
      c.g.discardOf(c.me).filter((id) => /hammer/i.test(c.g.cardName(id)))
        .length,
  },

  "power-through": {
    *after(c) {
      const options = [];
      for (const owner of [c.me, c.foe]) {
        const fighter = c.combat.fighters[owner];
        if (fighter && !c.g.fighterDefeated(owner, fighter)) {
          options.push({ owner, fighter });
        }
      }
      if (!options.length) return;
      let pick = options[0];
      if (options.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptSkirmishPick",
          options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        pick =
          options.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || pick;
      }
      if (pick.owner === c.me) {
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, pick.fighter);
        yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", {
          fighter: pick.fighter,
          rails: true,
        });
        c.g.setFighter(c.me, previous);
      } else {
        yield* c.g.walk(c.me, c.foe, 2, "promptMoveFoe", {
          fighter: pick.fighter,
          rails: true,
        });
      }
    },
  },

  "knock-them-silly": {
    *immediate(c) {
      c.combat.silly = { ...(c.combat.silly || {}), [c.me]: true };
    },
  },

  "hear-that-cold-steel-ring": {
    *after(c) {
      c.g.draw(c.me, 1);
      yield* heroMove(c, 1);
      if (c.g.isTurnOf(c.me)) c.g.gainAttackAction(null);
    },
  },

  "nine-pound-hammer": {
    *after(c) {
      if (c.g.pathsUsed(c.me) < 4 || c.g.fighterDefeated(c.me, "hero")) return;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const hit = c.g
        .fightersOf(c.foe)
        .filter((fighter) => c.g.standsIn(zone, c.foe, fighter));
      for (const fighter of hit) {
        if (!c.g.fighterDefeated(c.foe, fighter)) c.g.damage(c.foe, 2, fighter);
      }
    },
  },

  "twelve-pound-hammer": {
    *after(c) {
      if (c.g.pathsUsed(c.me) < 4) return;
      const busy = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          busy.push(...c.g.spacesOfFighter(owner, fighter));
        }
      }
      const spaces = c.g.trackSpaces().filter((id) => !busy.includes(id));
      if (!spaces.length) return;
      const options = [];
      for (const owner of [c.me, c.foe]) {
        const fighter = c.combat.fighters[owner];
        if (fighter && !c.g.fighterDefeated(owner, fighter)) {
          options.push({ owner, fighter });
        }
      }
      if (!options.length) return;
      const prompt = c.g.askSpace(
        c.me,
        "promptTwelveWho",
        options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
      );
      prompt.skip = "gameSkip";
      const from = yield prompt;
      const pick = options.find(
        (item) => c.g.fighterSpace(item.owner, item.fighter) === from,
      );
      if (!pick) return;
      const where = c.g.askSpace(c.me, "promptTwelveWhere", spaces);
      where.owner = pick.owner;
      where.fighter = pick.fighter;
      const space = yield where;
      if (spaces.includes(space))
        c.g.placeFighter(pick.owner, pick.fighter, space);
    },
  },

  "eighteen-pound-hammer": {
    *immediate(c) {
      if (c.g.pathsUsed(c.me) >= 4) cancelOpponentCard(c);
    },
  },

  "fight-or-flight": {
    ongoing: true,
    ongoingEnd: "turnStart",
    *scheme(c) {
      c.g.draw(c.me, 1);
      yield* throughMove(c, "hero", 5);
    },
  },

  "searing-clarity": {
    burning: true,
    *scheme(c) {
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardType(id) !== "scheme");
      if (pile.length) {
        const [id] = yield c.g.askCards(c.me, "promptSearingClarity", pile, {
          min: 1,
          max: 1,
        });
        c.g.shuffleIntoDeck(c.me, [pile.includes(id) ? id : pile[0]]);
      }
      c.g.gainAction(1);
    },
  },

  rekindle: {
    *after(c) {
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const ids = yield c.g.askCards(c.me, "promptRekindle", pile, {
        min: 0,
        max: Math.min(3, pile.length),
        skip: "gameSkip",
      });
      const picked = (ids || []).filter((id) => pile.includes(id)).slice(0, 3);
      if (picked.length) c.g.shuffleIntoDeck(c.me, picked);
    },
  },

  "burning-barrier": {
    burning: true,
    *immediate(c) {
      const target = c.combat.fighters[c.foe];
      if (target) c.g.pin(c.foe, target);
    },
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const hit = c.g
        .fightersOf(c.foe)
        .filter((fighter) => c.g.standsIn(zone, c.foe, fighter));
      for (const fighter of hit) {
        if (!c.g.fighterDefeated(c.foe, fighter)) c.g.damage(c.foe, 1, fighter);
      }
    },
  },

  pyrotechnics: {
    burning: true,
    *after(c) {
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      const ids = yield c.g.askCards(c.me, "promptPyrotechnics", hand, {
        min: 0,
        max: Math.min(2, hand.length),
        skip: "gameSkip",
        ordered: "bottom",
      });
      const chosen = (ids || [])
        .filter((item) => hand.includes(item))
        .slice(0, 2);
      for (const id of [...chosen].reverse()) c.g.putOnDeckBottom(c.me, id);
    },
  },

  "flame-lash": {
    burning: true,
    *during(c) {
      const id = c.g.discardBottom(c.me);
      c.combat.lash = {
        ...(c.combat.lash || {}),
        [c.me]: id ? (yield* c.g.rollBoost(c.me, id)) || 0 : 0,
      };
    },
    value: (c, value) => value + (c.combat.lash?.[c.me] || 0),
    *after(c) {
      if (c.g.isTurnOf(c.me)) c.g.gainAction(1);
    },
  },

  "fleeting-moments": {
    *after(c) {
      c.g.discardRandom(c.me, 1);
      c.g.discardRandom(c.foe, 1);
      c.g.draw(c.me, 1);
      c.g.draw(c.foe, 1);
    },
  },

  fireball: {
    burning: true,
    *immediate(c) {
      const defender = c.combat.defender;
      const target = c.combat.fighters[defender];
      if (!target || defender !== c.foe) return;
      const links = c.g.linksOf(c.foe, target);
      const hit = c.g
        .fightersOf(c.foe)
        .filter(
          (fighter) =>
            fighter !== target && c.g.standsIn(links, c.foe, fighter),
        );
      for (const fighter of hit) {
        if (!c.g.fighterDefeated(c.foe, fighter)) c.g.damage(c.foe, 1, fighter);
      }
    },
  },

  incinerate: {
    burning: true,
    uncancelable: true,
    *during(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length < 2) return;
      const ids = yield c.g.askCards(c.foe, "promptIncinerate", hand, {
        min: 0,
        max: 2,
        skip: "gameSkip",
      });
      const picked = (ids || []).filter((id) => hand.includes(id));
      if (picked.length !== 2) return;
      for (const id of picked) c.g.discardChosen(c.foe, id);
      c.combat.doused = { ...(c.combat.doused || {}), [c.me]: true };
      c.g.log("logIncinerateDoused", { player: c.foe });
    },
    ignoreSelfValue: (c) => Boolean(c.combat.doused?.[c.me]),
  },

  "pact-of-time": {
    pact: true,
    ongoing: true,
    *scheme(c) {
      for (const player of [c.me, c.foe]) {
        const pile = c.g.discardOf(player);
        if (!pile.length) continue;
        const ids = yield c.g.askCards(player, "promptPactTime", pile, {
          min: 0,
          max: Math.min(2, pile.length),
          skip: "gameSkip",
        });
        const picked = (ids || [])
          .filter((id) => pile.includes(id))
          .slice(0, 2);
        if (picked.length) c.g.shuffleIntoDeck(player, picked);
      }
    },
  },

  "pact-of-freedom": {
    pact: true,
    ongoing: true,
    *scheme(c) {
      c.g.draw(c.me, 2);
      const heroes = [c.me, c.foe].filter(
        (player) => !c.g.fighterDefeated(player, "hero"),
      );
      if (!heroes.length) return;
      const pickPrompt = c.g.askSpace(
        c.me,
        "promptFreedomHero",
        heroes.map((player) => c.g.fighterSpace(player, "hero")),
      );
      pickPrompt.skip = "gameSkip";
      const from = yield pickPrompt;
      const owner = heroes.find(
        (player) => c.g.fighterSpace(player, "hero") === from,
      );
      if (!owner) return;
      const spaces = c.g.freeSpaces();
      if (!spaces.length) return;
      const prompt = c.g.askSpace(c.me, "promptFreedomPlace", spaces);
      prompt.owner = owner;
      prompt.fighter = "hero";
      const space = yield prompt;
      if (spaces.includes(space)) c.g.placeFighter(owner, "hero", space);
    },
  },

  "pact-of-mortality": {
    pact: true,
    ongoing: true,
    *scheme(c) {
      const spaces = c.g.reviveSpaces(c.me);
      if (!spaces.length) return;
      const owners = [c.me, c.foe].filter(
        (player) => c.g.fallenKids(player).length,
      );
      if (!owners.length) return;
      let owner = owners[0];
      if (owners.length > 1) {
        owner =
          (yield c.g.askChoice(c.me, "promptMortalityWhose", [
            { value: c.me, label: "gameMortalityMine" },
            { value: c.foe, label: "gameMortalityFoe" },
          ])) || c.me;
      }
      const space = yield c.g.askSpace(c.me, "promptMortalitySpace", spaces);
      c.g.resurrectKid(owner, spaces.includes(space) ? space : spaces[0], 3);
    },
  },

  "pact-of-peace": {
    pact: true,
    ongoing: true,
    *scheme(c) {
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const hits = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === "hero") continue;
          if (c.g.standsIn(zone, owner, fighter)) {
            hits.push({ owner, fighter });
          }
        }
      }
      for (const item of hits) {
        if (!c.g.fighterDefeated(item.owner, item.fighter)) {
          c.g.damage(item.owner, 1, item.fighter);
        }
      }
      c.g.gainAction(1);
    },
  },

  "pact-of-secrecy": {
    pact: true,
    ongoing: true,
    *scheme(c) {
      for (const player of [c.me, c.foe]) {
        const n = Number(
          (yield c.g.askChoice(player, "promptSecrecyDraw", [
            { value: "2", label: "gameDraw2" },
            { value: "1", label: "gameDraw1" },
            { value: "0", label: "gameDraw0" },
          ])) ?? 2,
        );
        if (n > 0) c.g.draw(player, n);
        const hand = c.g.handOf(player);
        if (hand.length <= 2) continue;
        const keep = yield c.g.askCards(player, "promptSecrecyKeep", hand, {
          min: 2,
          max: 2,
        });
        const kept = (keep || []).filter((id) => hand.includes(id)).slice(0, 2);
        while (kept.length < 2) {
          const extra = hand.find((id) => !kept.includes(id));
          if (!extra) break;
          kept.push(extra);
        }
        c.g.shuffleCardsIntoDeck(
          player,
          hand.filter((id) => !kept.includes(id)),
        );
      }
    },
  },

  "bound-in-blood": {
    *during(c) {
      const kid = c.g.koscheiNear(c.me);
      if (!kid || c.combat.fighters[c.me] !== "hero") return;
      c.combat.damageTo = { ...(c.combat.damageTo || {}), [c.me]: kid.id };
    },
  },

  "out-of-time": {
    canBoost: () => true,
    endsTurn: true,
    *after(c) {
      c.g.endTurnNow();
    },
  },

  "foul-journey": {
    *after(c) {
      const options = [];
      for (const owner of [c.me, c.foe]) {
        const fighter = c.combat.fighters[owner];
        if (fighter && !c.g.fighterDefeated(owner, fighter)) {
          options.push({ owner, fighter });
        }
      }
      if (options.length) {
        const from = yield c.g.askSpace(
          c.me,
          "promptFoulJourneyWho",
          options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        const pick =
          options.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === from,
          ) || options[0];
        const spaces = c.g.freeSpaces();
        if (spaces.length) {
          const prompt = c.g.askSpace(c.me, "promptFoulJourneyWhere", spaces);
          prompt.owner = pick.owner;
          prompt.fighter = pick.fighter;
          const space = yield prompt;
          if (spaces.includes(space)) {
            c.g.placeFighter(pick.owner, pick.fighter, space);
          }
        }
      }
      if (c.g.hasOngoing(c.me) && !c.g.fighterDefeated(c.me, "hero")) {
        c.g.heal(c.me, 1, "hero");
      }
    },
  },

  "read-the-bones": {
    *after(c) {
      const top = c.g.deckTop(c.me, 5);
      if (!top.length) return;
      const [id] = yield c.g.askCardsSecret(c.me, "promptReadBones", top, {
        min: 1,
        max: 1,
      });
      c.g.takeFromTop(c.me, top.includes(id) ? id : top[0], top.length);
    },
  },

  deathless: {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const alive = c.g.fightersOf(c.me).find((fighter) => fighter !== "hero");
      if (alive) {
        c.g.setKidHealth(c.me, alive, 3);
        return;
      }
      if (!c.g.fallenKids(c.me).length) return;
      const spaces = c.g.nearestFreeSpaces(c.me, "hero");
      if (!spaces.length) return;
      const space =
        spaces.length > 1
          ? yield c.g.askSpace(c.me, "promptSummonKoschei", spaces)
          : spaces[0];
      c.g.resurrectKid(c.me, spaces.includes(space) ? space : spaces[0], 3);
    },
  },

  "hasten-towards-death": {
    *after(c) {
      const attacker = c.combat.attacker;
      const fighter = c.combat.fighters[attacker];
      if (fighter && !c.g.fighterDefeated(attacker, fighter)) {
        c.g.damage(attacker, 1, fighter);
      }
      if (c.g.isTurnOf(attacker)) c.g.gainAction(1);
    },
  },

  "remove-a-painful-memory": {
    *after(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      if (!(yield* lookAtFoeHand(c))) return;
      if (!c.g.hasOngoing(c.me)) {
        yield c.g.askCards(c.me, "promptLookHand", hand, {
          min: 0,
          max: 0,
          skip: "gameLookDone",
        });
        return;
      }
      const [pick] = yield c.g.askCards(c.me, "promptStolenPick", hand, {
        min: 1,
        max: 1,
      });
      const id = hand.includes(pick) ? pick : hand[0];
      const prompt = c.g.askConfirm(c.foe, "promptPainfulDiscard");
      prompt.params = { card: c.g.cardName(id) };
      prompt.cardIds = [id];
      if (yield prompt) {
        c.g.discardChosen(c.foe, id);
        return;
      }
      const target = c.combat.fighters[c.foe];
      if (target && !c.g.fighterDefeated(c.foe, target)) {
        c.g.damage(c.foe, 2, target);
      }
    },
  },

  "iron-teeth": {
    *after(c) {
      if (!c.g.fighterDefeated(c.me, "hero")) {
        const links = c.g.linksOf(c.me, "hero");
        const near = [];
        for (const owner of [c.foe, c.me]) {
          for (const fighter of c.g.fightersOf(owner)) {
            if (c.g.standsIn(links, owner, fighter)) {
              near.push({ owner, fighter });
            }
          }
        }
        if (near.length) {
          let pick = near[0];
          if (near.length > 1) {
            const space = yield c.g.askSpace(
              c.me,
              "promptDamageTarget",
              near.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
            );
            pick =
              near.find(
                (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
              ) || pick;
          }
          c.g.damage(pick.owner, 1, pick.fighter);
        }
      }
      if (c.g.hasOngoing(c.me) && !c.g.fighterDefeated(c.me, "hero")) {
        c.g.heal(c.me, 2, "hero");
      }
    },
  },

  "the-time-for-deals-is-done": {
    *after(c) {
      if (!c.g.hasOngoing(c.me) || c.g.fighterDefeated(c.me, "hero")) return;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const hits = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === "hero") continue;
          if (c.g.standsIn(zone, owner, fighter)) {
            hits.push({ owner, fighter });
          }
        }
      }
      for (const item of hits) {
        if (!c.g.fighterDefeated(item.owner, item.fighter)) {
          c.g.damage(item.owner, 2, item.fighter);
        }
      }
      c.g.discardOngoing(c.me);
    },
  },

  "death-s-release": {
    *after(c) {
      const kid = c.combat.fighters[c.me];
      if (!kid || kid === "hero" || c.g.fighterDefeated(c.me, kid)) return;
      c.g.heal(c.me, 2, kid);
      const spaces = c.g.freeSpaces();
      if (!spaces.length) return;
      const prompt = c.g.askSpace(c.me, "promptDeathsRelease", spaces);
      prompt.skip = "gameSkip";
      prompt.fighter = kid;
      const space = yield prompt;
      if (spaces.includes(space)) c.g.placeFighter(c.me, kid, space);
    },
  },

  "gather-information": {
    *scheme(c) {
      c.g.draw(c.me, 3);
      for (const fighter of c.g.fightersOf(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", {
          fighter,
          through: true,
        });
        c.g.setFighter(c.me, previous);
      }
    },
  },

  "sympathetic-stain": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const foeSpaces = c.g
        .fightersOf(c.foe)
        .flatMap((fighter) => c.g.spacesOfFighter(c.foe, fighter));
      const spyNear = c.g
        .fightersOf(c.me)
        .filter((fighter) => fighter !== "hero")
        .some((fighter) =>
          c.g.linksOf(c.me, fighter).some((id) => foeSpaces.includes(id)),
        );
      if (!spyNear) return;
      const [id] = yield c.g.askCards(c.me, "promptSultansPick", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, hand.includes(id) ? id : hand[0]);
      c.g.regainRuse(c.me);
    },
  },

  "undercover-agent": {
    *during(c) {
      if (c.combat.fighters[c.me] !== "hero") return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const links = c.g.linksOf(c.me, "hero");
      const spies = c.g
        .fightersOf(c.me)
        .filter(
          (fighter) => fighter !== "hero" && c.g.standsIn(links, c.me, fighter),
        );
      if (!spies.length) return;
      const prompt = c.g.askSpace(
        c.me,
        "promptUndercover",
        spies.map((fighter) => c.g.fighterSpace(c.me, fighter)),
      );
      prompt.skip = "gameSkip";
      const space = yield prompt;
      const spy = spies.find(
        (fighter) => c.g.fighterSpace(c.me, fighter) === space,
      );
      if (spy) c.g.swapDefender(c.me, c.combat, spy);
    },
  },

  "network-of-spies": {
    value: (c, value) => {
      if (c.g.fighterDefeated(c.me, "hero")) return value;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const mine = c.combat.fighters[c.me];
      const others = c.g
        .fightersOf(c.me)
        .filter(
          (fighter) =>
            fighter !== "hero" &&
            fighter !== mine &&
            c.g.standsIn(zone, c.me, fighter),
        ).length;
      const heroOther = mine !== "hero" ? 1 : 0;
      return value + others + heroOther;
    },
  },

  "recruit-to-the-ring": {
    *after(c) {
      if (!c.g.fallenKids(c.me).length) return;
      if (c.g.fighterDefeated(c.me, "hero") && !c.combat.won[c.me]) return;
      const spaces = c.combat.won[c.me]
        ? c.g.freeSpaces()
        : c.g.freeSpacesAdjacentTo(c.me, "hero");
      if (!spaces.length) return;
      const space = yield c.g.askSpace(c.me, "promptRecruitSpy", spaces);
      c.g.resurrectKid(c.me, spaces.includes(space) ? space : spaces[0], 1);
    },
  },

  "make-a-stand": {
    value: (c, value) =>
      c.g.movedThisTurn(c.me, c.combat.fighters[c.me]) ? value : 5,
  },

  misinformation: {
    *after(c) {
      if (c.combat.won[c.me]) c.g.regainRuse(c.me);
    },
  },

  "allies-everywhere": {
    *after(c) {
      if (c.combat.ruse && c.combat.attacker === c.me) {
        if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 3, "hero");
      }
      if (c.g.isTurnOf(c.me)) c.g.gainAttackAction(null);
    },
  },

  sabotage: {
    *after(c) {
      if (!c.combat.ruse || c.combat.attacker !== c.me) return;
      if (c.combat.won[c.me]) c.g.discardRandom(c.foe, 2);
    },
  },

  circumvent: {
    ignoreFoeValue: (c) => Boolean(c.combat.ruse && c.combat.attacker === c.me),
  },

  "agent-711": {
    *after(c) {
      if (!c.combat.ruse || c.combat.attacker !== c.me) return;
      if (!c.combat.won[c.me]) return;
      const target = c.combat.fighters[c.foe];
      if (!target || c.g.fighterDefeated(c.foe, target)) return;
      c.g.damage(c.foe, 7, target);
    },
  },

  "lead-astray": {
    *after(c) {
      const options = [];
      for (const owner of [c.me, c.foe]) {
        const fighter = c.combat.fighters[owner];
        if (fighter && !c.g.fighterDefeated(owner, fighter)) {
          options.push({ owner, fighter });
        }
      }
      if (!options.length) return;
      let pick = options[0];
      if (options.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptSkirmishPick",
          options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        pick =
          options.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || pick;
      }
      if (pick.owner === c.me) {
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, pick.fighter);
        yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", {
          fighter: pick.fighter,
        });
        c.g.setFighter(c.me, previous);
      } else {
        yield* c.g.walk(c.me, c.foe, 2, "promptMoveFoe", {
          fighter: pick.fighter,
        });
      }
    },
  },

  "thinking-ahead": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const ids = yield c.g.askCards(c.me, "promptThinkingAhead", pile, {
        min: 0,
        max: 1,
        skip: "gameSkip",
      });
      if (!ids?.length || !pile.includes(ids[0])) return;
      c.g.discardToBottom(c.me, ids[0]);
    },
  },

  "electro-grenade": {
    invention: true,
    *during(c) {
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => ["attack", "versatile"].includes(c.g.cardType(id)));
      if (!pile.length) return;
      const ids = yield c.g.askCards(c.me, "promptGrenadeRemove", pile, {
        min: 0,
        max: Math.min(4, pile.length),
        skip: "gameSkip",
      });
      const n = c.g.removeFromDiscard(
        c.me,
        (ids || []).filter((id) => pile.includes(id)).slice(0, 4),
      );
      c.combat.grenade = { ...(c.combat.grenade || {}), [c.me]: n };
    },
    value: (c, value) => value + (c.combat.grenade?.[c.me] || 0),
  },

  "short-circuit": {
    *immediate(c) {
      const card = c.combat.cards[c.foe];
      const effect = card && cardEffects[card.key];
      if (!effect?.after) return;
      if (effect.uncancelable) {
        c.g.log("logCantCancel", { card: card.name, cardId: card.id });
        return;
      }
      c.combat.noAfter = { ...(c.combat.noAfter || {}), [c.foe]: true };
      c.g.log("logShortCircuit", { card: card.name, cardId: card.id });
    },
  },

  "shift-focus": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const options = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === "hero") continue;
          if (c.g.fighterDefeated(owner, fighter)) continue;
          if (c.g.standsIn(zone, owner, fighter)) {
            options.push({ owner, fighter });
          }
        }
      }
      if (!options.length) return;
      const prompt = c.g.askSpace(
        c.me,
        "promptShiftFocus",
        options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
      );
      prompt.skip = "gameSkip";
      const space = yield prompt;
      const pick = options.find(
        (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
      );
      if (!pick) return;
      if (pick.owner === c.me) {
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, pick.fighter);
        yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", {
          fighter: pick.fighter,
          through: true,
        });
        c.g.setFighter(c.me, previous);
      } else {
        yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", {
          fighter: pick.fighter,
          through: true,
        });
      }
    },
  },

  "untested-enhancements": {
    *during(c) {
      const id = c.g.discardBottom(c.me);
      c.combat.untested = {
        ...(c.combat.untested || {}),
        [c.me]: id ? (yield* c.g.rollBoost(c.me, id)) || 0 : 0,
      };
    },
    value: (c, value) => value + (c.combat.untested?.[c.me] || 0),
  },

  "bo-staff": {
    *after(c) {
      if (!c.g.fighterDefeated(c.me, "hero")) {
        const links = c.g.linksOf(c.me, "hero");
        const near = c.g
          .fightersOf(c.foe)
          .filter((fighter) => c.g.standsIn(links, c.foe, fighter));
        if (near.length) {
          let target = near[0];
          if (near.length > 1) {
            const space = yield c.g.askSpace(
              c.me,
              "promptDamageTarget",
              near.map((fighter) => c.g.fighterSpace(c.foe, fighter)),
            );
            target =
              near.find(
                (fighter) => c.g.fighterSpace(c.foe, fighter) === space,
              ) || target;
          }
          c.g.damage(c.foe, 1, target);
        }
      }
      c.g.draw(c.me, 1);
    },
  },

  "self-defense-grid": {
    invention: true,
    *after(c) {
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => ["defense", "versatile"].includes(c.g.cardType(id)));
      if (!pile.length) return;
      const ids = yield c.g.askCards(c.me, "promptGridRemove", pile, {
        min: 0,
        max: Math.min(4, pile.length),
        skip: "gameSkip",
      });
      const n = c.g.removeFromDiscard(
        c.me,
        (ids || []).filter((id) => pile.includes(id)).slice(0, 4),
      );
      if (n && !c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, n, "hero");
    },
  },

  "party-wagon": {
    *scheme(c) {
      const fighter = yield* pickFriendly(c, "promptMoveWho");
      if (!fighter || c.g.fighterDefeated(c.me, fighter)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, fighter);
      const trail = [];
      yield* c.g.walk(c.me, c.me, 5, "promptMoveSpace", {
        through: true,
        fighter,
        trail,
      });
      c.g.setFighter(c.me, previous);
      const end = c.g.fighterSpace(c.me, fighter);
      const hit = c.g.fightersOf(c.foe).filter((foe) => {
        return c.g.standsIn(
          trail.filter((id) => id !== end),
          c.foe,
          foe,
        );
      });
      if (!hit.length) return;
      let target = hit[0];
      if (hit.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptDamageTarget",
          hit.map((foe) => c.g.fighterSpace(c.foe, foe)),
        );
        target =
          hit.find((foe) => c.g.fighterSpace(c.foe, foe) === space) || target;
      }
      c.g.damage(c.foe, 2, target);
    },
  },

  "smoke-bomb": {
    invention: true,
    *scheme(c) {
      const pile = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardType(id) === "scheme");
      if (!pile.length) return;
      const ids = yield c.g.askCards(c.me, "promptSmokeRemove", pile, {
        min: 0,
        max: Math.min(4, pile.length),
        skip: "gameSkip",
      });
      const n = c.g.removeFromDiscard(
        c.me,
        (ids || []).filter((id) => pile.includes(id)).slice(0, 4),
      );
      if (n) c.g.gainAction(n);
    },
  },

  "donatello-does-machines": {
    *scheme(c) {
      const pile = c.g
        .discardOf(c.me)
        .filter((id) =>
          ["attack", "versatile", "defense"].includes(c.g.cardType(id)),
        );
      if (pile.length) {
        const ids = yield c.g.askCards(c.me, "promptMachinesReturn", pile, {
          min: 0,
          max: 1,
          skip: "gameSkip",
        });
        if (ids?.length && pile.includes(ids[0])) {
          c.g.takeFromDiscard(c.me, ids[0]);
        }
      }
      c.g.draw(c.me, 1);
    },
  },

  "the-future-of-ninjutsu": {
    *scheme(c) {
      const decks = [];
      for (const player of [c.me, c.foe]) {
        const mine = player === c.me;
        if (c.g.topOfDeck(player)) {
          decks.push({
            value: `${player}:main`,
            label: mine ? "gameNinjutsuMine" : "gameNinjutsuFoe",
          });
        }
        for (const kind of c.g.sideDecks(player)) {
          decks.push({
            value: `${player}:${kind}`,
            label: `gameDeck_${kind}_${mine ? "mine" : "foe"}`,
          });
        }
      }
      if (decks.length) {
        let pick = decks[0].value;
        if (decks.length > 1) {
          pick =
            (yield c.g.askChoice(c.me, "promptNinjutsuDeck", decks)) || pick;
        }
        const [owner, kind] = pick.split(":");
        const top =
          kind === "main" ? c.g.topOfDeck(owner) : c.g.sideTop(owner, kind);
        const ids = yield c.g.askCardsSecret(
          c.me,
          "promptNinjutsuBottom",
          [top],
          {
            min: 0,
            max: 1,
            skip: "gameNinjutsuKeep",
          },
        );
        if (ids?.length) {
          if (kind === "main") c.g.topToBottom(owner);
          else c.g.sideTopToBottom(owner, kind);
        }
      }
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  "faster-stronger": {
    *immediate(c) {
      yield* heroMove(c, 2);
    },
    *after(c) {
      if (c.g.isTurnOf(c.me)) c.g.gainAction(1);
    },
  },

  "advanced-psychometry": {
    *after(c) {
      const target = c.combat.fighters[c.foe];
      const mine = c.combat.fighters[c.me];
      if (!target || c.g.fighterDefeated(c.foe, target)) return;
      if (!mine || c.g.fighterDefeated(c.me, mine)) return;
      if (!c.g.standsIn(c.g.linksOf(c.me, mine), c.foe, target)) return;
      if (!c.g.handSize(c.foe) || !(yield* lookAtFoeHand(c))) return;
      yield c.g.askCards(c.me, "promptLookHand", c.g.handOf(c.foe), {
        min: 0,
        max: 0,
        skip: "gameLookDone",
      });
    },
  },

  "perfect-shot": {
    predictAttack: true,
    value: (c, value) => {
      const guess = c.combat.predicted?.[c.me];
      const card = c.combat.cards[c.foe];
      if (guess === null || guess === undefined || !card) return value;
      return (card.value ?? -1) === guess ? value + 2 : value;
    },
  },

  "secure-the-scene": {
    *after(c) {
      const spaces = c.g.reviveSpaces(c.me);
      if (c.g.fallenKids(c.me).length && spaces.length) {
        const space = yield c.g.askSpace(c.me, "promptSummonAgent", spaces);
        c.g.resurrectKid(c.me, spaces.includes(space) ? space : spaces[0], 1);
      }
      const fighter = yield* pickFriendly(c, "promptMoveWho");
      if (!fighter || c.g.fighterDefeated(c.me, fighter)) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, fighter);
      yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", { fighter });
      c.g.setFighter(c.me, previous);
    },
  },

  "cold-iron-and-holy-water": {
    *immediate(c) {
      c.g.blockDraw(c.foe);
      c.g.blockGain(c.foe, c.card.id);
      c.g.log("logColdIron", { player: c.foe });
    },
  },

  "b-p-r-d-training": {
    *after(c) {
      c.g.draw(c.me, 1);
      for (const fighter of c.g.fightersOf(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(c.me, c.me, 2, "promptMoveSpace", { fighter });
        c.g.setFighter(c.me, previous);
      }
    },
  },

  "arcane-dampener": {
    *immediate(c) {
      const target = c.combat.fighters[c.foe];
      const mine = c.combat.fighters[c.me];
      if (!target || !mine) return;
      if (c.g.fighterDefeated(c.me, mine) || c.g.fighterDefeated(c.foe, target))
        return;
      if (c.g.standsIn(c.g.linksOf(c.me, mine), c.foe, target)) {
        c.combat.shrink = {
          ...(c.combat.shrink || {}),
          [c.foe]: (c.combat.shrink?.[c.foe] || 0) + 3,
        };
      }
    },
  },

  "concussion-device": {
    *after(c) {
      const pick = yield* pickAdjacent(c, true);
      if (!pick) return;
      c.g.damage(pick.owner, 2, pick.fighter);
      if (c.g.fighterDefeated(pick.owner, pick.fighter)) return;
      yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", {
        fighter: pick.fighter,
      });
    },
  },

  "shock-and-awe": {
    value: (c, value) =>
      c.g.movedThisTurn(c.me, c.combat.fighters[c.me]) ? 4 : value,
    *after(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const ids = yield c.g.askCards(c.foe, "promptDiscardOne", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, ids?.[0] || hand[0]);
    },
  },

  "ward-and-prepare": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      const schemes = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardType(id) === "scheme");
      if (!schemes.length) return;
      const [id] = yield c.g.askCards(c.me, "promptWardScheme", schemes, {
        min: 1,
        max: 1,
      });
      c.g.takeFromDiscard(c.me, schemes.includes(id) ? id : schemes[0]);
    },
  },

  "every-possible-angle": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length && (yield* lookAtFoeHand(c))) {
        const [id] = yield c.g.askCards(c.me, "promptAngleTop", hand, {
          min: 1,
          max: 1,
        });
        c.g.handToDeckTop(c.foe, hand.includes(id) ? id : hand[0]);
      }
      yield* heroMove(c, 3);
    },
  },

  "counterhex-shield": {
    *scheme(c) {
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
    ongoing: true,
    ongoingEnd: "turnStart",
  },

  "b-p-r-d-utility-belt": {
    *scheme(c) {
      c.g.addNextAttack(c.me, 1, c.card.id);
      const healed = yield* pickFriendly(c, "promptHealWho");
      if (healed && !c.g.fighterDefeated(c.me, healed))
        c.g.heal(c.me, 1, healed);
      const mover = yield* pickFriendly(c, "promptMoveWho");
      if (mover && !c.g.fighterDefeated(c.me, mover)) {
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, mover);
        yield* c.g.walk(c.me, c.me, 1, "promptMoveSpace", { fighter: mover });
        c.g.setFighter(c.me, previous);
      }
      c.g.gainAction(1);
    },
  },

  "closer-than-she-appears": {
    *scheme(c) {
      yield* heroMove(c, 1);
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  "mirror-image": {
    value: (c, value) => {
      const card = c.combat.cards[c.foe];
      return card ? (card.value ?? 0) : value;
    },
  },

  "stolen-memories": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const [pick] = yield c.g.askCards(c.me, "promptStolenPick", hand, {
        min: 1,
        max: 1,
      });
      const id = hand.includes(pick) ? pick : hand[0];
      const boost = (yield* c.g.rollBoost(c.foe, id, "min")) || 0;
      const prompt = c.g.askConfirm(c.foe, "promptStolenDiscard");
      prompt.params = { n: boost, card: c.g.cardName(id) };
      prompt.cardIds = [id];
      if (yield prompt) {
        c.g.discardChosen(c.foe, id);
        return;
      }
      if (boost && !c.g.fighterDefeated(c.foe, "hero")) {
        c.g.damage(c.foe, boost, "hero");
      }
    },
  },

  "trick-of-the-light": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const target = c.combat.fighters[c.foe];
      if (!target || c.g.fighterDefeated(c.foe, target)) return;
      const busy = [...c.g.fightersOf(c.me)]
        .flatMap((fighter) => c.g.spacesOfFighter(c.me, fighter))
        .concat(
          c.g
            .fightersOf(c.foe)
            .flatMap((fighter) => c.g.spacesOfFighter(c.foe, fighter)),
        );
      const spaces = c.g
        .linksOf(c.foe, target)
        .filter((id) => !busy.includes(id));
      if (!spaces.length) return;
      const prompt = c.g.askSpace(c.me, "promptTrickOfLight", spaces);
      prompt.skip = "gameSkip";
      prompt.fighter = "hero";
      const space = yield prompt;
      if (space && spaces.includes(space)) {
        c.g.placeFighter(c.me, "hero", space);
      }
    },
  },

  "jump-scare": {
    value: (c, value) => (c.g.sharesStartZone(c.me, "hero") ? value : 6),
  },

  "broken-glass": {
    *during(c) {
      const pick = yield c.g.askChoice(c.me, "promptBrokenGlass", [
        { value: "0", label: "gameGlassKeep" },
        { value: "1", label: "gameGlassUp" },
        { value: "-1", label: "gameGlassDown" },
      ]);
      const delta = Number(pick) || 0;
      c.combat.glass = { ...(c.combat.glass || {}), [c.me]: delta };
    },
    value: (c, value) => value + (c.combat.glass?.[c.me] || 0),
    *after(c) {
      const values = c.combat.values || {};
      if (values[c.me] === undefined || values[c.me] !== values[c.foe]) return;
      c.g.draw(c.me, 1);
      const target = c.combat.fighters[c.foe];
      if (target && !c.g.fighterDefeated(c.foe, target)) {
        c.g.damage(c.foe, 2, target);
      }
    },
  },

  "infinity-mirror": {
    *after(c) {
      const options = [];
      for (const owner of [c.me, c.foe]) {
        const fighter = c.combat.fighters[owner];
        if (fighter && !c.g.fighterDefeated(owner, fighter)) {
          options.push({ owner, fighter });
        }
      }
      if (!options.length) return;
      let pick = options[0];
      if (options.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptSkirmishPick",
          options.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        pick =
          options.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || pick;
      }
      if (pick.owner === c.me) {
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, pick.fighter);
        yield* c.g.walk(c.me, c.me, 4, "promptMoveSpace", {
          fighter: pick.fighter,
        });
        c.g.setFighter(c.me, previous);
      } else {
        yield* c.g.walk(c.me, c.foe, 4, "promptMoveFoe", {
          fighter: pick.fighter,
        });
      }
    },
  },

  "bloody-requiem": {
    *after(c) {
      if (c.combat.attacker !== c.me) return;
      const card = c.combat.cards[c.foe];
      c.combat.relentless = {
        ...(c.combat.relentless || {}),
        [c.me]: {
          cardId: "bloody-mary-bloody-reprise",
          echo: card ? (card.value ?? 0) : null,
        },
      };
    },
  },

  "bloody-reprise": {
    value: (c, value) => (c.combat.echo === null ? value : c.combat.echo),
  },

  "out-of-the-mirror": {
    *during(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const id = hand[Math.floor(c.g.random() * hand.length)];
      const boost = (yield* c.g.rollBoost(c.foe, id, "min")) || 0;
      c.g.discardFromHand(c.foe, id);
      c.combat.mirror = { ...(c.combat.mirror || {}), [c.me]: boost };
    },
    value: (c, value) => value + (c.combat.mirror?.[c.me] || 0),
    *after(c) {
      if (c.g.isTurnOf(c.me) && c.g.actionsTaken(c.me) === 3) c.g.draw(c.me, 1);
    },
  },

  "ghostly-touch": {
    canBoost: () => true,
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      if (c.g.isTurnOf(c.me) && c.g.actionsTaken(c.me) === 3) {
        c.g.heal(c.me, 3, "hero");
      }
    },
  },

  "speak-three-times": {
    value: (c, value) =>
      c.g.isTurnOf(c.me) && c.g.actionsTaken(c.me) === 3 ? 7 : value,
  },

  "one-with-the-land": {
    *scheme(c) {
      for (const fighter of c.g.fightersOf(c.me)) {
        if (c.g.fighterDefeated(c.me, fighter)) continue;
        const previous = c.g.fighterNow(c.me);
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(
          c.me,
          c.me,
          2,
          fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
          { fighter },
        );
        c.g.setFighter(c.me, previous);
      }
      for (const fighter of c.g.fightersOf(c.me)) {
        if (!c.g.fighterDefeated(c.me, fighter)) c.g.heal(c.me, 1, fighter);
      }
      c.g.draw(c.me, 1);
    },
  },

  "master-of-the-hunt": {
    *scheme(c) {
      c.g.gainAction(2);
    },
  },

  "shield-formation": {
    *immediate(c) {
      const spaces = c.g.zoneSpacesFor(c.me, "hero");
      if (!c.g.fallenKids(c.me).length || !spaces.length) return;
      const hand = c.g.handOf(c.foe);
      if (hand.length) {
        const ids = yield c.g.askCards(c.foe, "promptShieldFormation", hand, {
          min: 0,
          max: 1,
        });
        if (ids?.length) {
          c.g.discardChosen(c.foe, ids[0]);
          return;
        }
      }
      const space =
        spaces.length > 1
          ? yield c.g.askSpace(c.me, "promptReturnArcher", spaces)
          : spaces[0];
      c.g.resurrectKid(c.me, spaces.includes(space) ? space : spaces[0], 2);
    },
  },

  "pin-the-prey": {
    *after(c) {
      const fighter = c.combat.fighters[c.foe];
      if (fighter && !c.g.fighterDefeated(c.foe, fighter)) {
        yield* c.g.walk(c.me, c.foe, 4, "promptMoveFoe", { fighter });
      }
      if (!c.g.handSize(c.foe)) return;
      const ids = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids?.[0] || c.g.handOf(c.foe)[0]);
    },
  },

  "point-blank": {
    *after(c) {
      const fighter = c.combat.fighters[c.foe];
      if (!fighter || c.g.fighterDefeated(c.foe, fighter)) return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      if (!c.g.standsIn(c.g.linksOf(c.me, "hero"), c.foe, fighter)) return;
      c.g.damage(c.foe, 2, fighter);
    },
  },

  "divide-and-conquer": {
    value: (c, value) => {
      const mine = c.combat.fighters[c.me];
      if (!mine || c.g.fighterDefeated(c.me, "hero")) return value;
      if (mine === "hero") return value;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      return c.g.standsIn(zone, c.me, mine) ? value : 4;
    },
  },

  "stallion-charge": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      const trail = [];
      yield* c.g.walk(c.me, c.me, 5, "promptMoveSpace", {
        through: true,
        fighter: "hero",
        trail,
      });
      c.g.setFighter(c.me, previous);
      const end = c.g.fighterSpace(c.me, "hero");
      const hit = c.g.fightersOf(c.foe).filter((fighter) => {
        return c.g.standsIn(
          trail.filter((id) => id !== end),
          c.foe,
          fighter,
        );
      });
      for (const fighter of hit) {
        if (!c.g.fighterDefeated(c.foe, fighter)) c.g.damage(c.foe, 1, fighter);
      }
    },
  },

  "surprise-volley": {
    *immediate(c) {
      const target = c.combat.fighters[c.foe];
      const spaces =
        target && !c.g.fighterDefeated(c.foe, target)
          ? c.g.zoneSpacesFor(c.foe, target)
          : [];
      if (
        c.combat.attacker === c.me &&
        c.g.fallenKids(c.me).length &&
        spaces.length
      ) {
        const prompt = c.g.askSpace(c.me, "promptSurpriseVolley", spaces);
        prompt.skip = "gameSkip";
        const space = yield prompt;
        if (space && spaces.includes(space)) {
          c.g.resurrectKid(c.me, space, 2);
          const archer = c.g
            .fightersOf(c.me)
            .find((fighter) => c.g.fighterSpace(c.me, fighter) === space);
          if (archer) {
            c.g.takeOverAttack(c.me, c.combat, archer);
            return;
          }
        }
      }
      c.g.gainAction(1);
    },
  },

  "jaws-of-the-beast": {
    value: (c, value) => {
      const fighter = c.combat.fighters[c.foe];
      if (!fighter) return value;
      return value + c.g.zonesOf(c.foe, fighter);
    },
  },

  "spear-throw": {
    *scheme(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const zone = c.g.zoneSpaceIds(c.me, "hero");
      const targets = c.g
        .fightersOf(c.foe)
        .filter((fighter) => c.g.standsIn(zone, c.foe, fighter));
      if (!targets.length) return;
      let target = targets[0];
      if (targets.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptDamageTarget",
          targets.map((fighter) => c.g.fighterSpace(c.foe, fighter)),
        );
        target =
          targets.find(
            (fighter) => c.g.fighterSpace(c.foe, fighter) === space,
          ) || target;
      }
      c.g.damage(c.foe, 2, target);
    },
  },

  "under-achilles-helm": {
    *immediate(c) {
      if (c.combat.fighters[c.me] !== "hero") return;
      const kids = c.g.fightersOf(c.me).filter((fighter) => fighter !== "hero");
      if (!kids.length) return;
      let kid = kids[0];
      if (kids.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptHelmSwap",
          kids.map((fighter) => c.g.fighterSpace(c.me, fighter)),
        );
        if (!space) return;
        kid = kids.find((fighter) => c.g.fighterSpace(c.me, fighter) === space);
        if (!kid) return;
      } else if (!(yield c.g.askConfirm(c.me, "promptHelmSwap"))) return;
      c.g.swapDefender(c.me, c.combat, kid);
    },
  },

  "achilles-heel": {
    *after(c) {
      if (!c.combat.won[c.me] && c.g.isTurnOf(c.foe)) c.g.gainAction(1);
    },
  },

  "battle-hardened": {
    *after(c) {
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const [id] = yield c.g.askCards(c.me, "promptCraftPick", pile, {
        min: 1,
        max: 1,
      });
      c.g.takeFromDiscard(c.me, id || pile[pile.length - 1]);
    },
  },

  "blessed-by-hermes": {
    *after(c) {
      for (const fighter of c.g.fightersOf(c.me)) {
        yield* throughMove(c, fighter, 3);
      }
    },
  },

  "test-for-weakness": {
    *after(c) {
      if (c.combat.attacker !== c.me) return;
      c.combat.relentless = { ...(c.combat.relentless || {}), [c.me]: true };
    },
  },

  "the-day-of-your-doom": {
    *during(c) {
      const mine = c.combat.fighters[c.me];
      if (!mine || mine === "hero" || c.g.fighterDefeated(c.me, mine)) return;
      if (!(yield c.g.askConfirm(c.me, "promptDayOfDoom"))) return;
      c.g.damage(c.me, 2, mine);
      c.combat.doom = { ...(c.combat.doom || {}), [c.me]: true };
    },
    value: (c, value) => (c.combat.doom?.[c.me] ? 5 : value),
  },

  "battle-frenzy": {
    *after(c) {
      for (const owner of [c.foe, c.me]) {
        const fighter = c.combat.fighters[owner];
        if (!fighter || c.g.fighterDefeated(owner, fighter)) continue;
        c.g.damage(owner, 2, fighter);
      }
    },
  },

  "brothers-in-arms": {
    *after(c) {
      if (c.g.fightersOf(c.me).some((fighter) => fighter !== "hero")) {
        c.g.gainAction(1);
      }
    },
  },

  training: {
    *scheme(c) {
      c.g.draw(c.me, 3);
    },
  },

  insight: {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const [id] = yield c.g.askCards(c.me, "promptSultansPick", hand, {
        min: 1,
        max: 1,
      });
      c.g.discardFromHand(c.foe, id || hand[0]);
    },
  },

  "cartwheel-kick": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const previous = c.g.fighterNow(c.me);
      c.g.setFighter(c.me, "hero");
      yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace", { fighter: "hero" });
      const near = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => item.owner === c.foe);
      c.g.setFighter(c.me, previous);
      for (const item of near) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        c.g.damage(item.owner, 1, item.fighter);
      }
    },
  },

  "right-hand-man": {
    value: (c, value) => {
      const mine = c.combat.fighters[c.me];
      if (!mine || mine === "hero") return value;
      if (c.g.fighterDefeated(c.me, "hero")) return value;
      return c.g.standsIn(c.g.linksOf(c.me, "hero"), c.me, mine) ? 6 : value;
    },
  },

  "rapid-recovery": {
    *after(c) {
      if (!c.g.fighterDefeated(c.me, "hero")) c.g.heal(c.me, 1, "hero");
    },
  },

  "slayer-s-strength": {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const links = c.g.linksOf(c.me, "hero");
      const near = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          if (owner === c.me && fighter === "hero") continue;
          if (c.g.fighterDefeated(owner, fighter)) continue;
          if (c.g.standsIn(links, owner, fighter)) {
            near.push({ owner, fighter });
          }
        }
      }
      if (!near.length) return;
      if (!(yield c.g.askConfirm(c.me, "promptSlayerStrength"))) return;
      const moved = [];
      for (const item of near) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        const options = c.g.zoneSpacesFor(item.owner, item.fighter);
        if (!options.length) continue;
        const prompt = c.g.askSpace(c.me, "promptSlayerMove", options);
        prompt.owner = item.owner;
        prompt.fighter = item.fighter;
        prompt.undo = false;
        const space = (yield prompt) || options[0];
        c.g.placeFighter(
          item.owner,
          item.fighter,
          options.includes(space) ? space : options[0],
        );
        moved.push(item);
      }
      for (const item of moved) {
        if (c.g.fighterDefeated(item.owner, item.fighter)) continue;
        c.g.damage(item.owner, 1, item.fighter);
      }
    },
  },

  "military-knowledge": {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "daring-strike": {
    *after(c) {
      if (c.combat.won[c.me]) {
        c.g.draw(c.me, 2);
        return;
      }
      const who = yield* c.g.actor(c);
      if (c.g.fighterDefeated(c.me, who)) return;
      c.g.damage(c.me, 1, who);
    },
  },

  "claws-that-catch": {
    value: (c, value) =>
      c.g.isHeroFighter(c.foe, c.combat.fighters[c.foe]) ? 5 : value,
  },

  "a-worthy-opponent": {
    value: (c, value) =>
      c.g.isHeroFighter(c.foe, c.combat.fighters[c.foe]) ? 5 : value,
  },

  "flash-of-steel": {
    *immediate(c) {
      if (c.g.isHeroFighter(c.foe, c.combat.fighters[c.foe])) {
        cancelOpponentCard(c);
      }
    },
    *after(c) {
      if (c.g.adjacent(c.me, c.foe)) c.g.damage(c.foe, 1);
    },
  },

  "commanding-impact": {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "by-fortune-and-fate": {
    *after(c) {
      c.g.draw(c.me, 2);
    },
  },

  "voyage-to-the-cannibals-with-the-root-of-madness": {
    value: voyageValue,
    *after(c) {
      yield* sinbadMove(c, 2);
    },
  },

  "voyage-to-the-creature-with-eyes-like-coals-of-fire": {
    value: voyageValue,
    *after(c) {
      c.g.discardRandom(c.foe, 1);
    },
  },

  "voyage-to-the-city-of-the-king-of-serendib": {
    value: voyageValue,
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "voyage-to-the-valley-of-the-giant-snakes": {
    value: voyageValue,
    *after(c) {
      if (!c.g.handSize(c.foe)) return;
      if (!(yield* lookAtFoeHand(c))) return;
      yield c.g.askCards(c.me, "promptLookHand", c.g.handOf(c.foe), {
        min: 0,
        max: 0,
        skip: "gameLookDone",
      });
    },
  },

  "voyage-home": {
    value: voyageValue,
    *after(c) {
      for (const id of c.g.discardOf(c.me)) {
        if (c.g.cardKey(id).startsWith("voyage")) c.g.takeFromDiscard(c.me, id);
      }
    },
  },

  "voyage-to-the-city-of-the-man-eating-apes": {
    value: voyageValue,
    *after(c) {
      c.g.damage(c.foe, 2, c.combat.fighters[c.foe]);
    },
  },

  "voyage-to-the-island-that-was-a-whale": {
    value: voyageValue,
    *after(c) {
      const who = yield* c.g.actor(c);
      c.g.heal(c.me, 2, who);
    },
  },

  "leap-away": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const who = yield c.g.askChoice(c.me, "promptSkirmishWho", [
        { value: "me", label: "gameSkirmishMe" },
        { value: "foe", label: "gameSkirmishFoe" },
      ]);
      const target = who === "me" ? c.me : c.foe;
      yield* c.g.walk(c.me, target, 4, "promptMoveFoe");
    },
  },

  "toil-and-danger": {
    *after(c) {
      yield* sinbadMove(c, 3);
    },
  },

  "riches-beyond-compare": {
    *scheme(c) {
      c.g.draw(c.me, 3);
    },
  },

  skirmish: {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const who = yield c.g.askChoice(c.me, "promptSkirmishWho", [
        { value: "me", label: "gameSkirmishMe" },
        { value: "foe", label: "gameSkirmishFoe" },
      ]);
      const target = who === "me" ? c.me : c.foe;
      yield* c.g.walk(c.me, target, 2, "promptMoveFoe");
    },
  },

  "refuse-to-retreat": {
    *immediate(c) {
      c.g.pin(c.me);
    },
    *after(c) {
      if (!c.g.adjacent(c.me, c.foe) || !c.g.handSize(c.foe)) return;
      const ids = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  "deeds-of-valor": {
    damageCap: () => 2,
  },

  "lord-kiso-s-final-stand": {
    *scheme(c) {
      yield* c.g.walk(c.me, c.me, 3, "promptMoveSpace");
      const choice = yield c.g.askChoice(c.me, "promptKisoChoice", [
        { value: "heal", label: "gameKisoHeal" },
        { value: "action", label: "gameKisoAction" },
      ]);
      if (choice === "heal") c.g.heal(c.me, 2);
      else c.g.gainAction(1);
    },
  },

  "cloak-of-levitation": {
    ignoreFoeValue: (c) => c.g.adjacent(c.me, c.foe),
  },

  "steadfast-disciple": {
    *after(c) {
      if (!c.g.adjacent(c.me, c.foe)) return;
      c.g.damage(c.foe, 1);
      c.g.draw(c.me, 1);
    },
  },

  "master-of-kamar-taj": {
    value: (c, value) => (c.g.sidekickAdjacent(c.me) ? 4 : value),
  },

  "bolts-of-balthakk": {
    blindBoost: () => 1,
    *after(c) {
      if (c.combat.won[c.me]) c.g.gainAction(1);
    },
  },

  "seven-suns-of-cinnibus": {
    blindBoost: () => 2,
    finalValue: (c, total) => (total > 7 ? 0 : total),
  },

  "the-mists-of-munnopor": {
    *immediate(c) {
      yield* c.g.mistsReplace(c.me, c.combat);
    },
  },

  "the-rings-of-raggadorr": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const dealt = c.combat.taken[c.foe];
      if (dealt > 0) c.g.healFriendly(c.me, dealt);
    },
  },

  "the-winds-of-watoomb": {
    *after(c) {
      const busy = () => c.g.occupiedSpaces();
      const mineFighter = "hero";
      const theirFighter = c.combat.fighters[c.foe] || "hero";
      if (!c.g.fighterDefeated(c.me, mineFighter)) {
        const mine = c.g.fighterSpace(c.me, mineFighter);
        const first = c.g
          .startSpaces()
          .filter((id) => !busy().includes(id) || id === mine);
        if (first.length) {
          const space = yield {
            ...c.g.askSpace(c.foe, "promptWindsStrange", first),
            required: true,
          };
          c.g.placeFighter(c.me, mineFighter, space || first[0]);
        }
      }
      if (!c.g.fighterDefeated(c.foe, theirFighter)) {
        const theirs = c.g.fighterSpace(c.foe, theirFighter);
        const taken = c.g.fighterDefeated(c.me, mineFighter)
          ? null
          : c.g.fighterSpace(c.me, mineFighter);
        const second = c.g
          .startSpaces()
          .filter(
            (id) => id !== taken && (!busy().includes(id) || id === theirs),
          );
        if (second.length) {
          const space = yield {
            ...c.g.askSpace(c.me, "promptWindsFoe", second),
            required: true,
          };
          c.g.placeFighter(c.foe, theirFighter, space || second[0]);
        }
      }
      c.g.shuffleDeck(c.me);
      c.g.shuffleDeck(c.foe);
    },
  },

  "eye-of-agamotto": {
    *scheme(c) {
      c.g.shuffleHandIntoDeck(c.me);
      c.g.draw(c.me, 5);
      c.g.gainAction(1);
    },
  },

  "no-really-i-m-a-doctor": {
    *scheme(c) {
      const actor = yield* c.g.actor(c);
      if (!c.g.handSize(c.me)) return;
      const ids = yield c.g.askCards(
        c.me,
        "promptRevealToTop",
        c.g.handOf(c.me),
        { min: 1, max: 1 },
      );
      const amount = yield* c.g.rollBoost(c.me, ids[0]);
      c.g.putOnDeckTop(c.me, ids[0]);
      const links = c.g.linksOf(c.me, actor);
      const fighters = c.g
        .fightersOf(c.me)
        .filter((f) => f === actor || c.g.standsIn(links, c.me, f));
      let who = actor;
      if (fighters.length > 1) {
        const spaces = fighters.map((f) => c.g.fighterSpace(c.me, f));
        const space = yield c.g.askSpace(c.me, "promptHealWho", spaces);
        who =
          fighters.find((f) => c.g.fighterSpace(c.me, f) === space) || actor;
      }
      c.g.heal(c.me, amount, who);
    },
  },

  "avast-ye": {
    *immediate(c) {
      const paid = yield* c.g.ransom(c.me, 1, c.combat);
      if (!paid && c.g.handSize(c.foe)) c.g.discardRandom(c.foe, 1);
    },
    *after(c) {
      const paid = yield* c.g.ransom(c.me, 1, c.combat);
      if (paid) return;
      for (const fighter of c.g.foeFightersInZone(c.me)) {
        c.g.damage(c.foe, 1, fighter);
      }
    },
  },

  "give-no-quarter": {
    value: (c, value) => (c.g.otherFriendAdjacentToFoe(c.me) ? 5 : value),
    *after(c) {
      const paid = yield* c.g.ransom(c.me, 1, c.combat);
      if (!paid) c.g.gainAction(1);
    },
  },

  "light-the-fuse": {
    *after(c) {
      yield* c.g.walk(c.me, c.me, 2, "promptMoveSidekick");
      for (const { owner, fighter } of c.g.adjacentFightersOf(c.me)) {
        c.g.damage(owner, 1, fighter);
      }
    },
  },

  "a-brace-of-primed-pistols": {
    *after(c) {
      const paid = yield* c.g.ransom(c.me, 2, c.combat);
      if (paid) return;
      const targets = c.g.foeFightersInZone(c.me);
      if (!targets.length) return;
      let target = targets[0];
      if (targets.length > 1) {
        const spaces = targets.map((f) => c.g.fighterSpace(c.foe, f));
        const space = yield c.g.askSpace(c.me, "promptAttackTarget", spaces);
        target =
          targets.find((f) => c.g.fighterSpace(c.foe, f) === space) || target;
      }
      c.g.damage(c.foe, 3, target);
    },
  },

  "queen-anne-s-revenge": {
    uncancelable: true,
    *immediate(c) {
      while (yield* c.g.ransom(c.me, 1, c.combat, "promptRansomQar")) {
        if (c.combat.ransomPaid[c.me] * 2 >= 7) break;
      }
    },
    value: (c, value) =>
      Math.max(0, value - 2 * (c.combat.ransomPaid[c.me] || 0)),
  },

  parley: {
    *immediate(c) {
      const paid = yield* c.g.ransom(c.me, 2, c.combat);
      if (!paid) cancelOpponentCard(c);
    },
  },

  "fearsome-and-calculating": {
    *immediate(c) {
      const paid = yield* c.g.ransom(c.me, 1, c.combat);
      if (paid || !c.g.handSize(c.foe)) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const ids = yield c.g.askCards(
        c.me,
        "promptChooseFoeDiscard",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  "show-a-leg": {
    *after(c) {
      yield* summonOrRevive(c, true);
    },
  },

  "no-prey-no-pay": {
    canBoost: () => true,
    *after(c) {
      if (c.combat.won[c.me]) c.g.draw(c.me, 1);
    },
  },

  "intimidating-visage": {
    *after(c) {
      const who = yield* c.g.actor(c);
      if (c.g.adjacentToFoe(c.me)) c.g.heal(c.me, 2, who);
    },
  },

  plunder: {
    *scheme(c) {
      yield* c.g.moveAll(c.me, 3, true);
      c.g.stealCoin(c.me);
    },
  },

  "scourge-of-the-seven-seas": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      if (!(yield* c.g.ransom(c.me, 1, null))) c.g.heal(c.me, 2, who);
      if (!(yield* c.g.ransom(c.me, 1, null))) {
        yield* summonOrRevive(c, false);
      }
      if (!(yield* c.g.ransom(c.me, 1, null))) c.g.gainAction(1);
    },
  },

  // ---------------------------------------------------------------- Houdini
  "vanishing-act": {
    *after(c) {
      const choice = yield c.g.askChoice(c.me, "promptMoveWho", [
        { value: "mine", label: "gameMoveMine" },
        { value: "foe", label: "gameMoveFoe" },
      ]);
      if (choice === "foe") {
        yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", { through: true });
        return;
      }
      const fighter = c.g.fighterOf(c.me);
      yield* c.g.walk(
        c.me,
        c.me,
        3,
        fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { through: true, fighter },
      );
    },
  },

  "the-big-reveal": {
    canBoost: () => true,
    maxBoosts: () => 2,
    *after(c) {
      const used = c.combat.boostLists[c.me].filter((id) =>
        c.g.discardOf(c.me).includes(id),
      );
      if (!used.length) return;
      const ids = yield c.g.askCards(c.me, "promptReturnBoosted", used, {
        min: 1,
        max: 1,
      });
      if (ids.length) c.g.returnFromDiscard(c.me, ids[0]);
    },
  },

  "smoke-and-mirrors": {
    *immediate(c) {
      if (!c.g.canSwapWithSidekick(c.me)) return;
      const ok = yield c.g.askConfirm(c.me, "promptSmokeSwap");
      if (ok) c.g.swapWithSidekick(c.me, c.combat);
    },
  },

  "sleight-of-hand": {
    *boosted(c) {
      c.g.draw(c.me, 1);
    },
    *immediate(c) {
      yield* c.g.swapPlayedCard(c.me, c.combat);
    },
  },

  "set-the-stage": {
    *scheme(c) {
      c.g.draw(c.me, 3);
      if (!c.g.handSize(c.me)) return;
      const ids = yield c.g.askCards(c.me, "promptPutOnTop", c.g.handOf(c.me), {
        min: 1,
        max: 1,
      });
      if (ids.length) c.g.putOnDeckTop(c.me, ids[0]);
    },
    *boosted(c) {
      if (!c.g.handSize(c.foe)) return;
      if (!(yield* lookAtFoeHand(c))) return;
      const ids = yield c.g.askCards(
        c.me,
        "promptChooseFoeDiscard",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      if (ids.length) c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  misdirection: {
    *boosted(c) {
      yield* c.g.damageAny(c.me, 2);
    },
    *immediate(c) {
      cancelOpponentCard(c);
    },
  },

  "grand-escape": {
    canBoost: () => true,
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const options = c.g.anySpaces();
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      if (space) c.g.place(c.me, space);
    },
  },

  flourish: {
    canBoost: () => true,
    *boosted(c) {
      c.g.draw(c.me, 1);
    },
  },

  "an-illusion-of-my-own-design": {
    canBoost: () => true,
    *immediate(c) {
      yield* c.g.offerBoost(c.foe, c.combat);
    },
  },

  "all-part-of-the-show": {
    uncancelable: true,
    rescue: true,
    *boosted(c) {
      const who = yield* c.g.actor(c);
      c.g.heal(c.me, 2, who);
    },
    *after(c) {
      if (!c.g.rescueFighter(c.me, 4)) return;
      const options = c.g.anySpaces();
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      if (space) c.g.place(c.me, space);
    },
  },

  "a-magician-never-reveals-his-secrets": {
    *scheme(c) {
      c.g.draw(c.me, 2);
      c.g.gainAction(1);
    },
  },

  "for-my-next-trick": {
    *after(c) {
      yield* c.g.moveOne(c.me, 1);
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  "and-the-beautiful-bess": {
    *boosted(c) {
      if (c.g.isTurnOf(c.me)) c.g.gainAction(1);
    },
  },
  // ------------------------------------------------------------ Wyatt Earp
  "you-just-gonna-stand-there-and-bleed": {},

  "i-have-two-guns-one-for-each-of-you": {
    *after(c) {
      const played = c.combat.cards[c.foe];
      if (!played || !played.value) return;
      const used = c.combat.fighters[c.foe];
      const targets = c.g.foeFightersInZone(c.me).filter((f) => f !== used);
      const target = yield* pickFoeFighter(c, targets);
      if (target) c.g.damage(c.foe, played.value, target);
    },
  },

  "second-shot": {
    canBoost: () => true,
  },

  "fan-the-hammer": {
    *after(c) {
      if (c.g.fighterDefeated(c.foe, c.combat.fighters[c.foe])) {
        c.combat.returnToHand[c.me] = true;
      }
    },
  },

  "you-re-a-daisy-if-you-do": {
    *after(c) {
      c.g.draw(c.me, 2);
    },
  },

  "a-marshal-and-an-outlaw": {
    *after(c) {
      if (c.combat.defender === c.me) {
        c.g.draw(c.me, 1);
        return;
      }
      if (!c.g.handSize(c.foe)) return;
      const ids = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  "i-m-your-huckleberry": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const target = yield* pickFoeFighter(c, c.g.foeFightersInZone(c.me));
      if (target) c.g.damage(c.foe, 1, target);
    },
  },

  "gunfight-at-the-o-k-corral": {
    *after(c) {
      yield* c.g.damageAny(c.me, 1, "promptDamageOne");
      yield* c.g.damageAny(c.foe, 1, "promptDamageOne");
      yield* c.g.damageAny(c.me, 1, "promptDamageOne");
      yield* c.g.damageAny(c.foe, 1, "promptDamageOne");
    },
  },

  "better-swear-me-in": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      const top = c.g.peekTop(c.foe);
      if (!top) return;
      c.g.logRevealTop(c.me, top);
      const ids = yield c.g.askCards(c.me, "promptSwearBottom", [top], {
        min: 0,
        max: 1,
        skip: "gameKeepOnTop",
      });
      if (ids.length) c.g.topToBottom(c.foe);
    },
  },

  "bring-em-to-justice": {
    *immediate(c) {
      const top = c.g.peekTop(c.foe);
      if (!top) return;
      c.g.logRevealTop(c.me, top);
      c.combat.justice = c.combat.justice || {};
      c.combat.justice[c.me] = 2 * (yield* c.g.rollBoost(c.foe, top, "min"));
    },
    value: (c, value) => value + (c.combat.justice?.[c.me] || 0),
  },

  "in-vino-veritas": {
    *scheme(c) {
      c.g.drawUntil(c.me, 4);
      c.g.gainAttackAction(null);
    },
  },

  "you-die-first": {
    *scheme(c) {
      const targets = c.g.foeFighterIds(c.me);
      const target = yield* pickFoeFighter(c, targets, "promptMoveFoeFighter");
      if (!target) return;
      c.g.setFighter(c.foe, target);
      yield* c.g.walk(c.me, c.foe, 1, "promptMoveFoe", { fighter: target });
      c.g.setFighter(c.foe, "hero");
      c.g.gainAttackAction(target);
    },
  },
  // ------------------------------------------------------------ Robin Hood
  "a-hunter-s-eye": {},

  "highway-robbery": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    ignoreFoeValue: () => true,
  },

  ambush: {
    *immediate(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length) return;
      const id = hand[Math.floor(c.g.random() * hand.length)];
      c.g.discardFromHand(c.foe, id);
      c.g.noteDiscard(c.foe, id);
      c.combat.ambush = c.combat.ambush || {};
      c.combat.ambush[c.me] = yield* c.g.rollBoost(c.foe, id, "min");
    },
    value: (c, value) => value + (c.combat.ambush?.[c.me] || 0),
  },

  disengage: {
    *after(c) {
      const fighter = c.g.fighterOf(c.me);
      if (c.g.fighterDefeated(c.me, fighter)) return;
      const options = c.g.zoneSpaces(c.me);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceZone", options);
      if (space) c.g.place(c.me, space);
    },
  },

  "pack-hunters": {
    *after(c) {
      const foeFighter = c.g.fighterOf(c.foe);
      if (!c.combat.won[c.me] || c.g.fighterDefeated(c.foe, foeFighter)) return;
      const n = c.g.packNearFoe(c.me);
      if (n > 0) c.g.damage(c.foe, n, foeFighter);
    },
  },

  "clever-girl": {
    *after(c) {
      if (c.g.packNearFoe(c.me) > 0) c.g.gainAction(1);
    },
  },

  "they-remember": {
    *after(c) {
      c.g.gainAction(1);
    },
  },

  "eaten-alive": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const targets = c.g
        .adjacentFightersOf(c.me)
        .filter(
          (item) =>
            item.owner === c.foe && !c.g.fighterDefeated(c.foe, item.fighter),
        )
        .map((item) => item.fighter);
      const target = yield* pickFoeFighter(c, targets, "promptDamageOne");
      if (target) c.g.damage(c.foe, 1, target);
    },
  },

  decoy: {
    *immediate(c) {
      const current = c.g.fighterOf(c.me);
      const others = c.g
        .friends(c.me)
        .filter(
          (fighter) =>
            fighter !== current && !c.g.fighterDefeated(c.me, fighter),
        );
      if (!others.length) return;
      let chosen = others[0];
      if (others.length > 1) {
        const picked = yield c.g.askSpace(
          c.me,
          "promptChooseRaptor",
          others.map((fighter) => c.g.fighterSpace(c.me, fighter)),
        );
        chosen =
          others.find(
            (fighter) => c.g.fighterSpace(c.me, fighter) === picked,
          ) || chosen;
      }
      const home = c.g.fighterSpace(c.me, chosen);
      const near = c.g.freeSpacesNearFoe(c.me);
      if (!near.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceRaptor", [
        home,
        ...near,
      ]);
      if (space && space !== home) c.g.placeFighter(c.me, chosen, space);
    },
  },

  "working-things-out": {
    *scheme(c) {
      yield* c.g.moveAll(c.me, 3, true);
      c.g.gainAction(1);
    },
  },

  "coordinated-attack-pattern": {
    *scheme(c) {
      const fighters = c.g.friends(c.me);
      let chosen = fighters[0];
      if (fighters.length > 1) {
        const picked = yield c.g.askSpace(
          c.me,
          "promptChooseRaptor",
          fighters.map((fighter) => c.g.fighterSpace(c.me, fighter)),
        );
        chosen =
          fighters.find(
            (fighter) => c.g.fighterSpace(c.me, fighter) === picked,
          ) || chosen;
      }
      for (const fighter of fighters) {
        if (fighter === chosen) continue;
        const home = c.g.fighterSpace(c.me, fighter);
        const options = c.g.zoneSpacesFor(c.me, chosen);
        if (!options.length) continue;
        const space = yield c.g.askSpace(c.me, "promptPlaceRaptor", [
          home,
          ...options,
        ]);
        if (space && space !== home) c.g.placeFighter(c.me, fighter, space);
      }
    },
  },

  "defenders-of-sherwood": {
    *after(c) {
      c.g.draw(c.me, 1);
      if (!c.g.hasDefeatedKid(c.me)) return;
      const options = c.g.reviveSpaces(c.me);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptReviveKid", options);
      c.g.reviveKid(c.me, space || options[0]);
    },
  },

  "steal-from-the-rich": {
    *scheme(c) {
      c.g.draw(c.me, 1);
      let paid = false;
      if (c.g.handSize(c.foe)) {
        paid = yield c.g.askConfirm(c.foe, "promptStealDiscard");
      }
      if (paid) {
        const ids = yield c.g.askCards(
          c.foe,
          "promptDiscardOne",
          c.g.handOf(c.foe),
          { min: 1, max: 1 },
        );
        c.g.discardFromHand(c.foe, ids[0]);
      } else {
        c.g.draw(c.me, 1);
      }
    },
  },
  // -------------------------------------------------------- Dr. Jill Trent
  "energizing-spray": {
    *after(c) {
      c.g.gainAction(1);
    },
  },

  "battle-of-wits": {
    *after(c) {
      const mine = c.g.peekTop(c.me);
      const theirs = c.g.peekTop(c.foe);
      if (mine) c.g.logRevealOwn(c.me, mine);
      if (theirs) c.g.logRevealTop(c.me, theirs);
      if (!mine) return;
      const foeBoost = theirs ? yield* c.g.rollBoost(c.foe, theirs) : 0;
      if ((yield* c.g.rollBoost(c.me, mine)) > foeBoost) c.g.damage(c.foe, 3);
    },
  },

  "ace-fighter": {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "gyroscopic-jetpack": {
    *after(c) {
      const fighter = c.combat.fighters[c.me];
      yield* c.g.walk(
        c.me,
        c.me,
        2,
        fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { through: true, fighter },
      );
    },
  },

  "utility-belt": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const pick = yield c.g.askChoice(c.me, "promptUtilityBelt", [
        { value: "heal", label: "gameBelt_heal" },
        { value: "move", label: "gameBelt_move" },
        { value: "draw", label: "gameBelt_draw" },
      ]);
      if (pick === "heal") c.g.heal(c.me, 1, who);
      else if (pick === "draw") c.g.draw(c.me, 1);
      else {
        const previous = c.combat.fighters[c.me];
        c.g.setFighter(c.me, who);
        yield* c.g.walk(c.me, c.me, 1, "promptMoveSpace", {
          fighter: who,
        });
        c.g.setFighter(c.me, previous);
      }
    },
  },

  "insightful-deduction": {
    *after(c) {
      const top = c.g.topCards(c.foe, 3);
      if (!top.length) return;
      for (const id of top) c.g.logRevealTop(c.me, id);
      const [bottom] = yield c.g.askCards(c.me, "promptDeductionBottom", top, {
        min: 1,
        max: 1,
      });
      const rest = top.filter((id) => id !== bottom);
      const order = yield* arrangeCards(c, rest, "top");
      c.g.reorderTop(c.foe, top.length, bottom, order);
    },
  },

  "sisters-in-arms": { uncancelable: true },

  "stasis-diffuser": {
    lockFoeValue: () => true,
  },

  "laser-pen": {
    *after(c) {
      c.g.damage(c.foe, 1);
    },
  },

  "caught-red-handed": {
    *after(c) {
      const count = Math.min(c.combat.won[c.me] ? 2 : 1, c.g.handSize(c.foe));
      for (let i = 0; i < count; i++) {
        const [id] = yield c.g.askCards(
          c.foe,
          "promptDiscardOne",
          c.g.handOf(c.foe),
          { min: 1, max: 1 },
        );
        c.g.discardFromHand(c.foe, id);
      }
    },
  },

  "indestructible-cloth": {
    *immediate(c) {
      c.g.setImmune(c.me);
    },
  },

  hypnotist: {
    *immediate(c) {
      if (c.g.gadgetOf(c.me) === "hypnoray") cancelOpponentCard(c);
    },
  },

  "helpful-assistant": {
    *scheme(c) {
      const pool = c.g
        .discardOf(c.me)
        .filter((id) => c.g.cardKind(id) === "hero");
      if (pool.length) {
        const ids = yield c.g.askCards(c.me, "promptHelpfulAssistant", pool, {
          min: 0,
          max: 3,
          skip: "gameSkip",
        });
        if (ids.length) c.g.shuffleIntoDeck(c.me, ids);
      }
      c.g.draw(c.me, 1);
    },
  },

  // --------------------------------------------------------- Invisible Man
  "surprise-attack": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      if (!c.g.heroOnFog(c.me)) return;
      const from = c.g.spaceOf(c.me);
      const others = c.g.fogSpaces().filter((id) => id !== from);
      yield* c.g.moveFog(c.me, Infinity, others);
    },
  },

  "emerge-from-mist": {
    value: (c, value) => (c.g.startedOnFog(c.me) ? 5 : value),
  },

  "slip-away": {
    *after(c) {
      const fog = c.g.fogSpaces();
      if (!fog.length) return;
      const free = c.g.freeSpaces().filter((id) => !fog.includes(id));
      if (!free.length) return;
      let from = fog[0];
      if (fog.length > 1) {
        from = (yield c.g.askSpace(c.me, "promptFogPick", fog)) || fog[0];
      }
      const to = yield c.g.askSpace(c.me, "promptFogTo", free);
      if (!to) return;
      const others = fog.filter((id) => id !== from);
      yield* c.g.moveFog(c.me, Infinity, others, to);
      c.g.place(c.me, to);
    },
  },

  confound: {
    *after(c) {
      const hand = c.g.handOf(c.foe);
      if (hand.length) {
        const ids = yield c.g.askCards(c.foe, "promptConfound", hand, {
          min: 0,
          max: 1,
          skip: "gameSkip",
        });
        if (ids.length) {
          c.g.discardFromHand(c.foe, ids[0]);
          return;
        }
      }
      for (const from of [...c.g.fogSpaces()]) {
        const free = c.g
          .allSpaces()
          .filter((id) => id !== from && !c.g.fogSpaces().includes(id));
        if (!free.length) continue;
        const to = yield c.g.askSpace(c.me, "promptFogTo", free);
        if (to) {
          const others = c.g.fogSpaces().filter((id) => id !== from);
          yield* c.g.moveFog(c.me, Infinity, others, to);
        }
      }
    },
  },

  "dreaming-of-revenge": {
    *after(c) {
      if (!c.g.heroOnFog(c.me)) return;
      for (const fighter of c.g.foeFightersOnFog(c.me)) {
        c.g.damage(c.foe, 1, fighter);
      }
    },
  },

  "impossible-to-see": {
    immediateValue: true,
    ignoreFoeValue: () => true,
  },

  "covert-preparation": {
    *after(c) {
      c.g.draw(c.me, 1);
      const moved = yield* c.g.moveFog(c.me, 2);
      yield* c.g.moveFog(c.foe, 2, moved ? [moved] : []);
    },
  },

  "into-thin-air": {
    *after(c) {
      yield* c.g.walk(c.me, c.me, 1, "promptMoveSpace");
      yield* c.g.moveFog(c.foe, 3);
    },
  },

  "coded-notes": {
    *after(c) {
      c.g.draw(c.me, 3);
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      const count = Math.min(2, hand.length);
      const ids = yield c.g.askCards(c.me, "promptCodedNotes", hand, {
        min: count,
        max: count,
        skip: "gameSkip",
        ordered: "top",
      });
      for (const id of [...(ids || [])].reverse()) c.g.putOnDeckTop(c.me, id);
    },
  },

  lurking: {
    *after(c) {
      c.g.draw(c.me, 1);
      const here = c.g.spaceOf(c.me);
      const spaces = c.g
        .fogSpaces()
        .filter((id) => id !== here && c.g.freeSpaces().includes(id));
      const choices = [];
      if (spaces.length) {
        choices.push({ value: "move", label: "gameLurkingMove" });
      }
      if (c.g.fogSpaces().length) {
        choices.push({ value: "fog", label: "gameLurkingFog" });
      }
      if (!choices.length) return;
      const pick =
        choices.length === 1
          ? choices[0].value
          : yield c.g.askChoice(c.me, "promptLurking", choices);
      if (pick === "move") {
        const to = yield c.g.askSpace(c.me, "promptMoveSpace", spaces);
        if (to) c.g.place(c.me, to);
      } else {
        yield* c.g.moveFog(c.me, 2);
      }
    },
  },

  "rolling-fog": {
    *scheme(c) {
      yield* c.g.moveFog(c.me);
      c.g.gainAction(1);
    },
  },

  "step-lightly": {
    *scheme(c) {
      const amount = c.g.heroOnFog(c.me) ? 3 : 1;
      const targets = c.g
        .adjacentFightersOf(c.me)
        .filter(
          (item) =>
            item.owner === c.foe && !c.g.fighterDefeated(c.foe, item.fighter),
        )
        .map((item) => item.fighter);
      const target = yield* pickFoeFighter(c, targets, "promptDamageOne");
      if (target) c.g.damage(c.foe, amount, target);
      yield* c.g.moveFog(c.foe, 2);
    },
  },

  vanish: {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.heal(c.me, 1, who);
      c.g.hideHero(c.me);
      if (c.g.isFirstAction()) c.g.endTurnNow();
    },
  },

  "reign-of-terror": {
    *scheme(c) {
      if (!c.g.heroOnFog(c.me)) return;
      const targets = c.g
        .foeFighterIds(c.me)
        .filter((fighter) => !c.g.fighterDefeated(c.foe, fighter));
      const target = yield* pickFoeFighter(c, targets, "promptDamageOne");
      if (target) c.g.damage(c.foe, 2, target);
    },
  },

  // ------------------------------------------------------------------ Hamlet
  "to-sleep-perchance-to-dream": {
    *after(c) {
      const who = yield* c.g.actor(c);
      if (c.combat.won[c.me]) {
        const dealt = c.combat.taken[c.foe];
        if (dealt > 0) yield* c.g.walk(c.me, c.foe, dealt, "promptMoveFoe");
      } else if (c.combat.won[c.foe]) {
        c.g.heal(c.me, 1, who);
      }
    },
  },

  "uncertain-doom": {
    ignoreFoeValue: (c) => c.combat.cards[c.foe]?.type === "versatile",
  },

  "cruel-to-be-kind": {
    canBoost: () => true,
  },

  "the-play-s-the-thing": {
    *after(c) {
      const who = yield* c.g.actor(c);
      c.g.discardRandom(c.foe, 1);
      if (c.combat.won[c.me]) c.g.heal(c.me, c.card.boost, who);
    },
  },

  "the-readiness-is-all": {
    *after(c) {
      const options = [c.me, c.foe].filter(
        (player) => !c.g.fighterDefeated(player, c.combat.fighters[player]),
      );
      if (!options.length) return;
      let target = options[0];
      if (options.length > 1) {
        const pick = yield c.g.askChoice(c.me, "promptReadiness", [
          { value: c.me, label: "gameReadinessMine" },
          { value: c.foe, label: "gameReadinessFoe" },
        ]);
        target = pick === c.foe ? c.foe : c.me;
      }
      const free = c.g.freeSpaces();
      if (!free.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", free);
      if (!space) return;
      const saved = c.g.fighterOf(target);
      c.g.setFighter(target, c.combat.fighters[target]);
      c.g.place(target, space);
      c.g.setFighter(target, saved);
      c.g.pin(target, c.combat.fighters[target]);
    },
  },

  "blood-will-have-blood": {
    *after(c) {
      if (!c.g.hurtThisTurn(c.me)) return;
      c.g.damage(c.foe, 1, c.combat.fighters[c.foe]);
    },
  },

  "outrageous-fortune": {
    *immediate(c) {
      const id = c.g.discardTopId(c.me);
      c.combat.fortune ??= {};
      c.combat.fortune[c.me] = id;
    },
    dieRead: (c) => [c.me, c.combat.fortune?.[c.me]],
    value: (c, value) => {
      const id = c.combat.fortune?.[c.me];
      return id ? value + c.g.cardBoost(id) : value;
    },
    *after(c) {
      const id = c.combat.fortune?.[c.me];
      if (id && c.combat.won[c.foe]) c.g.returnFromDiscard(c.me, id);
    },
  },

  "nothing-either-good-or-bad": {
    *after(c) {
      if (c.combat.cards[c.foe]?.type !== "versatile") return;
      c.g.damage(c.foe, 2, c.combat.fighters[c.foe]);
    },
  },

  "the-rest-is-silence": {
    endsTurn: true,
    *after(c) {
      c.g.endTurnNow();
    },
  },

  "maddening-insight": {
    value: (c) => c.g.handSize(c.me),
    *after(c) {
      if (!c.combat.won[c.me] || !c.g.handSize(c.foe)) return;
      const ids = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  "the-ghost": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const choice = yield c.g.askChoice(c.me, "promptGhost", [
        { value: "heal", label: "gameGhostHeal" },
        { value: "place", label: "gameGhostPlace" },
      ]);
      if (choice === "heal") {
        c.g.heal(c.me, 2, who);
        return;
      }
      c.g.setFighter(c.me, who);
      yield* placeInZone(c);
      c.g.gainAction(1);
    },
  },

  "method-in-the-madness": {
    *scheme(c) {
      const hand = c.g.handOf(c.me);
      if (hand.length) {
        const ids = yield c.g.askCards(c.me, "promptMethod", hand, {
          min: 0,
          max: hand.length,
          skip: "gameSkip",
        });
        for (const id of ids) c.g.putOnDeckBottom(c.me, id);
        if (ids.length) c.g.draw(c.me, ids.length);
      }
      c.g.gainAction(1);
    },
  },

  "student-of-war": {
    *after(c) {
      const dealt = c.combat.taken[c.foe];
      if (dealt > 0) c.g.draw(c.me, dealt);
    },
  },

  "lightning-and-thunder": {
    *immediate(c) {
      if (c.g.isFlanked(c.foe, c.combat.fighters[c.foe])) {
        cancelOpponentCard(c);
      }
    },
    *after(c) {
      const fighter = c.g.fighterOf(c.me);
      yield* c.g.walk(
        c.me,
        c.me,
        2,
        fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter },
      );
    },
  },

  "fire-and-flames": {
    value: (c, value) =>
      c.g.isFlanked(c.foe, c.combat.fighters[c.foe]) ? 5 : value,
  },

  "sun-and-moon": {
    ignoreFoeValue: (c) => c.g.isFlanked(c.foe, c.combat.fighters[c.foe]),
  },

  "battle-maneuvers": {
    *after(c) {
      c.g.draw(c.me, 1);
      const saved = c.g.fighterOf(c.me);
      for (const fighter of c.g.fightersOf(c.me)) {
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(
          c.me,
          c.me,
          2,
          fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
          { fighter },
        );
      }
      c.g.setFighter(c.me, saved);
    },
  },

  "patience-and-strategy": {
    *after(c) {
      if (c.g.isFlanked(c.foe, c.combat.fighters[c.foe])) {
        c.g.heal(c.me, 2, c.combat.fighters[c.me]);
      }
    },
  },

  pragmatism: {
    *immediate(c) {
      cancelOpponentCard(c);
    },
  },

  "spring-the-trap": {
    *immediate(c) {
      yield* c.g.swapWithAdjacentFriend(c.me, c.combat);
    },
    *after(c) {
      c.g.damage(c.foe, 1, c.combat.fighters[c.foe]);
    },
  },

  reinforce: {
    *scheme(c) {
      const all = [
        { value: "heal", label: "gameReinforceHeal" },
        { value: "draw", label: "gameReinforceDraw" },
        { value: "action", label: "gameReinforceAction" },
      ];
      const first = yield c.g.askChoice(c.me, "promptReinforce", all);
      const second = yield c.g.askChoice(
        c.me,
        "promptReinforce",
        all.filter((item) => item.value !== first),
      );
      for (const pick of [first, second]) {
        if (pick === "heal") {
          for (const fighter of c.g.fightersOf(c.me)) {
            c.g.heal(c.me, 1, fighter);
          }
        } else if (pick === "draw") {
          c.g.draw(c.me, 2);
        } else if (pick === "action") {
          c.g.gainAction(1);
        }
      }
    },
  },

  "demon-king-of-the-sixth-heaven": {
    *scheme(c) {
      for (const fighter of c.g.fightersOf(c.foe)) {
        if (c.g.isFlanked(c.foe, fighter)) c.g.damage(c.foe, 2, fighter);
      }
    },
  },

  beastform: {
    *immediate(c) {
      const hand = c.g.handOf(c.me);
      if (!hand.length) return;
      const ids = yield c.g.askCards(c.me, "promptBeastform", hand, {
        min: 0,
        max: hand.length,
        skip: "gameSkip",
      });
      for (const id of ids) {
        c.g.discardFromHand(c.me, id);
        c.g.noteDiscard(c.me, id);
      }
      c.combat.beast = c.combat.beast || {};
      c.combat.beast[c.me] = ids.length;
    },
    value: (c, value) => value + (c.combat.beast?.[c.me] || 0),
  },

  "thirst-for-sustenance": {
    *after(c) {
      const who = yield* c.g.actor(c);
      if (!c.combat.won[c.me]) return;
      const foeFighter = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, foeFighter)) return;
      const options = c.g.freeSpacesAdjacentTo(c.foe, foeFighter);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      if (space) c.g.placeFighter(c.me, who, space);
    },
  },

  "feeding-frenzy": {
    value: (c, value) =>
      value + c.g.sidekicksNearFighter(c.me, c.foe, c.combat.fighters[c.foe]),
  },

  exploit: {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  dash: {
    *after(c) {
      const fighter = c.g.fighterOf(c.me);
      yield* c.g.walk(
        c.me,
        c.me,
        3,
        fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter },
      );
    },
  },

  "do-my-bidding": {
    *immediate(c) {
      yield* c.g.forceFoeCard(c.me, c.combat);
    },
  },

  "look-into-my-eyes": {
    dieRead: readsFoeCard("min"),
    value: (c, value) => value + foeCardBoost(c),
  },

  "prey-upon": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      for (const target of c.g.adjacentFightersTo(c.me)) {
        if (target.owner !== c.foe) continue;
        c.g.damage(c.foe, 1, target.fighter);
        c.g.heal(c.me, 1, who);
      }
    },
  },

  mistform: {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const options = c.g.freeSpaces();
      if (options.length) {
        const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
        if (space) c.g.placeFighter(c.me, who, space);
      }
      c.g.gainAction(1);
    },
  },

  "baptism-of-blood": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.heal(c.me, 2, who);
      if (!c.g.hasDefeatedKid(c.me)) return;
      const options = c.g.reviveSpaces(c.me);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptReviveKid", options);
      c.g.reviveKid(c.me, space || options[0]);
    },
  },

  "ravening-seduction": {
    *scheme(c) {
      const all = [];
      for (const owner of [c.me, c.foe]) {
        for (const fighter of c.g.fightersOf(owner)) {
          all.push({ owner, fighter });
        }
      }
      let target = all[0];
      if (all.length > 1) {
        const space = yield c.g.askSpace(
          c.me,
          "promptMoveAnyFighter",
          all.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
        );
        target =
          all.find(
            (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
          ) || target;
      }
      const saved = c.g.fighterOf(target.owner);
      c.g.setFighter(target.owner, target.fighter);
      yield* c.g.walk(
        c.me,
        target.owner,
        2,
        target.owner === c.me
          ? target.fighter === "hero"
            ? "promptMoveSpace"
            : "promptMoveSidekick"
          : "promptMoveFoe",
        { fighter: target.fighter },
      );
      c.g.setFighter(target.owner, saved);
      const links = c.g.linksOf(target.owner, target.fighter);
      const sisters = c.g
        .sidekicksOf(c.me)
        .filter(
          (fighter) =>
            !(target.owner === c.me && fighter === target.fighter) &&
            c.g.standsIn(links, c.me, fighter),
        ).length;
      if (sisters) c.g.damage(target.owner, sisters, target.fighter);
    },
  },

  "blood-in-the-air": {
    canBoost: (c) => c.g.wonCombatThisTurn(c.me),
  },

  feeding: {
    *after(c) {
      const who = yield* c.g.actor(c);
      if (c.g.heroHp(c.me) > 7) return;
      c.g.gainAction(1);
      c.g.heal(c.me, 1, who);
    },
  },

  "the-more-they-struggle": {
    value: (c) => (c.combat.cards[c.foe]?.value || 0) * 2,
  },

  "wounded-beast": {
    value: (c, value) => (c.g.heroHp(c.me) <= 7 ? 5 : value),
  },

  "ravenous-lunge": {
    *after(c) {
      const who = yield* c.g.actor(c);
      c.g.heal(c.me, c.combat.won[c.me] ? 2 : 1, who);
    },
  },

  "tooth-and-tail": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const targets = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => !c.g.fighterDefeated(item.owner, item.fighter));
      const chosen = [];
      const pool = [...targets];
      while (chosen.length < 2 && pool.length) {
        let pick = pool[0];
        if (pool.length > 1 && targets.length > 2) {
          const space = yield c.g.askSpace(
            c.me,
            "promptTooth",
            pool.map((item) => c.g.fighterSpace(item.owner, item.fighter)),
          );
          pick =
            pool.find(
              (item) => c.g.fighterSpace(item.owner, item.fighter) === space,
            ) || pick;
        }
        pool.splice(pool.indexOf(pick), 1);
        chosen.push(pick);
      }
      let healed = 0;
      for (const item of chosen) {
        c.g.damage(item.owner, 1, item.fighter);
        healed += 1;
      }
      if (healed) c.g.heal(c.me, healed, who);
    },
  },

  "natural-toughness": {
    *after(c) {
      if (c.combat.won[c.foe]) c.combat.returnToHand[c.me] = true;
    },
  },

  "traveler-of-the-night": {
    *scheme(c) {
      yield* c.g.walk(c.me, c.me, 4, "promptMoveSpace", { through: true });
      c.g.gainAction(1);
    },
  },

  unsettle: {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      if (!c.g.foeInHeroZone(c.me)) return;
      let count = 1;
      if (c.g.heroHp(c.me) > 2 && c.g.handSize(c.foe) > 1) {
        const ok = yield c.g.askConfirm(c.me, "promptUnsettle");
        if (ok) {
          c.g.damage(c.me, 2, who);
          count = 2;
        }
      }
      for (let i = 0; i < count && c.g.handSize(c.foe); i++) {
        const ids = yield c.g.askCards(
          c.foe,
          "promptDiscardOne",
          c.g.handOf(c.foe),
          { min: 1, max: 1 },
        );
        c.g.discardFromHand(c.foe, ids[0]);
      }
    },
  },

  "sweet-christmas": {},

  "commanding-impact": {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "get-paid": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.draw(c.me, 2);
    },
  },

  "still-standing": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const count = Math.min(2, pile.length);
      const ids = yield c.g.askCards(c.me, "promptStillStanding", pile, {
        min: count,
        max: count,
      });
      c.g.shuffleIntoDeck(c.me, ids);
    },
  },

  "hero-for-hire": {
    canBoost: () => true,
  },

  pushback: {
    *after(c) {
      const fighter = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, fighter)) return;
      yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", { fighter });
    },
  },

  "daughter-of-the-dragon": {
    value: (c, value) => {
      const mine = c.combat.fighters[c.me];
      const near = c.g.standsIn(
        c.g.linksOf(c.foe, c.combat.fighters[c.foe]),
        c.me,
        mine,
      );
      return near ? 6 : value;
    },
  },

  regroup: {
    *after(c) {
      c.g.draw(c.me, c.combat.won[c.me] ? 2 : 1);
    },
  },

  "trash-talk": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    *after(c) {
      if (c.combat.won[c.me]) c.g.endTurnNow();
    },
  },

  "power-man": {
    *after(c) {
      const fighter = c.combat.fighters[c.foe];
      if (c.g.fighterDefeated(c.foe, fighter)) return;
      const trail = [];
      yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", {
        through: true,
        fighter,
        trail,
      });
      const hit = c.g
        .fightersOf(c.foe)
        .filter(
          (other) => other !== fighter && c.g.standsIn(trail, c.foe, other),
        );
      for (const other of [fighter, ...hit]) c.g.damage(c.foe, 1, other);
    },
  },

  "got-my-back": {
    *immediate(c) {
      yield* c.g.swapWithHeroFighter(c.me, c.combat);
    },
  },

  "skin-like-titanium": {
    *after(c) {
      if (!c.combat.won[c.foe]) return;
      const taken = c.combat.taken[c.me];
      if (taken > 0) c.g.damage(c.foe, taken, c.combat.fighters[c.foe]);
    },
  },

  "where-s-my-money": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const options = c.g.nearestFoeAdjacentSpaces(c.me);
      if (options.length) {
        const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
        if (space) c.g.placeFighter(c.me, who, space);
      }
      c.g.gainAction(1);
    },
  },

  "omega-level-threat": {
    *after(c) {
      if (c.combat.taken[c.foe] >= 2) c.g.discardRandom(c.foe, 2);
    },
  },

  sensational: {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const pile = c.g.discardOf(c.me);
      if (!pile.length) return;
      const ids = yield c.g.askCards(c.me, "promptSensational", pile, {
        min: 0,
        max: 1,
        skip: "gameSkip",
      });
      if (ids.length) c.g.shuffleIntoDeck(c.me, ids);
    },
  },

  "the-savage-she-hulk": {
    *immediate(c) {
      if (!c.g.hasRegularAction()) return;
      const ok = yield c.g.askConfirm(c.me, "promptSavage");
      if (!ok || !c.g.spendRegularAction()) return;
      c.combat.savage = c.combat.savage || {};
      c.combat.savage[c.me] = true;
    },
    value: (c, value) => (c.combat.savage?.[c.me] ? 9 : value),
  },

  "green-energy": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      for (const target of c.g.adjacentFightersTo(c.me)) {
        c.g.damage(target.owner, 1, target.fighter);
      }
    },
  },

  "nerve-cluster-strike": {
    *immediate(c) {
      const foeFighter = c.combat.fighters[c.foe];
      const near = c.g
        .adjacentFightersTo(c.me)
        .some((item) => item.owner === c.foe && item.fighter === foeFighter);
      if (near) c.g.pin(c.foe, foeFighter);
    },
  },

  legalese: {
    *after(c) {
      const chooser = c.combat.won[c.me] ? c.foe : c.me;
      const pick = yield c.g.askChoice(chooser, "promptLegalese", [
        { value: "draw", label: "gameLegaleseDraw" },
        { value: "discard", label: "gameLegaleseDiscard" },
      ]);
      if (pick === "discard") {
        for (const player of [c.me, c.foe]) {
          if (!c.g.handSize(player)) continue;
          const ids = yield c.g.askCards(
            player,
            "promptDiscardOne",
            c.g.handOf(player),
            { min: 1, max: 1 },
          );
          c.g.discardFromHand(player, ids[0]);
        }
      } else {
        c.g.draw(c.me, 1);
        c.g.draw(c.foe, 1);
      }
    },
  },

  "cease-and-desist": {
    *immediate(c) {
      cancelOpponentCard(c);
    },
    value: (c, value) => (c.combat.attacker === c.me ? 4 : value),
  },

  "the-defense-rests": {
    *after(c) {
      const taken = c.combat.taken[c.me];
      if (taken > 0) c.g.draw(c.me, taken);
    },
  },

  "lady-justice": {
    *immediate(c) {
      const id = c.g.discardTopId(c.foe);
      c.combat.justice = c.combat.justice || {};
      c.combat.justice[c.me] = id
        ? (yield* c.g.rollBoost(c.foe, id, "min")) * 2
        : 0;
    },
    value: (c, value) => value + (c.combat.justice?.[c.me] || 0),
  },

  "jennifer-walters-esq": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const mine = c.g.spaceOf(c.me);
      const busy = c.g.occupiedSpaces();
      const options = c.g
        .startSpaces()
        .filter((id) => id === mine || !busy.includes(id));
      if (options.length) {
        const space = yield c.g.askSpace(c.me, "promptPlaceStart", options);
        if (space) c.g.placeFighter(c.me, who, space);
      }
      c.g.draw(c.me, 1);
      c.g.gainAction(1);
    },
  },

  "leap-toward": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.setFighter(c.me, who);
      yield* c.g.walk(c.me, c.me, 4, "promptMoveSpace", { through: true });
      const near = c.g
        .adjacentFightersTo(c.me)
        .some((item) => item.owner === c.foe);
      if (near) c.g.gainAction(1);
    },
  },

  "double-jeopardy": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.draw(c.me, 2);
      c.g.heal(c.me, 2, who);
    },
  },

  lagniappe: {
    *immediate(c) {
      const who = yield* c.g.actor(c);
      const max = Math.min(2, c.g.heroHp(c.me) - 1);
      if (max < 1) return;
      const choices = [{ value: "0", label: "gameLagniappe0" }];
      for (let n = 1; n <= max; n++) {
        choices.push({ value: String(n), label: "gameLagniappe" + n });
      }
      const pick = Number(
        yield c.g.askChoice(c.me, "promptLagniappe", choices),
      );
      if (!pick) return;
      c.g.damage(c.me, pick, who);
      c.g.draw(c.me, pick);
    },
  },

  "bottom-dealing": {
    *immediate(c) {
      const id = c.g.peekBottom(c.me);
      if (!id) return;
      c.g.logRevealBottom(c.me, id);
      c.combat.dealBonus = {
        ...(c.combat.dealBonus || {}),
        [c.me]: yield* c.g.rollBoost(c.me, id),
      };
      const pick = yield c.g.askChoice(c.me, "promptBottomDealing", [
        { value: "top", label: "gameDealTop" },
        { value: "bottom", label: "gameDealBottom" },
      ]);
      if (pick === "top") c.g.bottomToTop(c.me);
    },
    value: (c, value) => value + (c.combat.dealBonus?.[c.me] || 0),
  },

  "better-together": {
    *after(c) {
      const fighter = c.combat.fighters[c.me];
      const all = c.g.fightersOf(c.me);
      if (!all.includes(fighter)) return;
      const links = c.g.linksOf(c.me, fighter);
      const mates = all.filter(
        (item) => item !== fighter && c.g.standsIn(links, c.me, item),
      );
      if (!mates.length) return;
      c.g.heal(c.me, 1, fighter);
      for (const mate of mates) c.g.heal(c.me, 1, mate);
    },
  },

  "long-shot": {
    value: (c, value) => (c.g.adjacent(c.me, c.foe) ? value : 5),
  },

  "quite-a-pair": {
    *immediate(c) {
      const hand = c.g.handOf(c.me);
      const counts = {};
      for (const id of hand) {
        const key = c.g.cardKey(id);
        counts[key] = (counts[key] || 0) + 1;
      }
      const options = hand.filter((id) => counts[c.g.cardKey(id)] > 1);
      if (!options.length) return;
      const ids = yield c.g.askCards(c.me, "promptQuitePair", options, {
        min: 0,
        max: 2,
      });
      if (ids.length !== 2 || c.g.cardKey(ids[0]) !== c.g.cardKey(ids[1])) {
        return;
      }
      c.g.log("logQuitePair", {
        player: c.me,
        card: c.g.cardName(ids[0]),
        cardId: ids[0],
      });
      cancelOpponentCard(c);
    },
  },

  "keep-your-hands-to-yourself": {
    *after(c) {
      const mine = c.combat.fighters[c.me];
      const theirs = c.combat.fighters[c.foe];
      const savedMine = c.g.fighterOf(c.me);
      const savedTheirs = c.g.fighterOf(c.foe);
      if (c.g.fightersOf(c.me).includes(mine)) {
        c.g.setFighter(c.me, mine);
        yield* c.g.walk(
          c.me,
          c.me,
          2,
          mine === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
          { fighter: mine },
        );
      }
      if (c.g.fightersOf(c.foe).includes(theirs)) {
        c.g.setFighter(c.foe, theirs);
        yield* c.g.walk(c.me, c.foe, 2, "promptMoveFoe", {
          fighter: theirs,
        });
      }
      c.g.setFighter(c.me, savedMine);
      c.g.setFighter(c.foe, savedTheirs);
    },
  },

  "the-turn-and-the-river": {
    *after(c) {
      c.g.draw(c.me, 2);
    },
  },

  "striking-beauty": {
    *after(c) {
      const fighter = c.combat.fighters[c.foe];
      if (!c.g.fightersOf(c.foe).includes(fighter)) return;
      c.g.damage(c.foe, c.combat.won[c.me] ? 2 : 1, fighter);
    },
  },

  "slick-talker": {
    *immediate(c) {
      const all = c.g.fightersOf(c.me);
      const kid = c.g.sidekicksOf(c.me)[0];
      if (!all.includes("hero") || !kid) return;
      if (!c.g.canSwap(c.me, "hero", c.me, kid)) return;
      const ok = yield c.g.askConfirm(c.me, "promptSlickTalker");
      if (!ok) return;
      c.g.swapFighterSpaces(c.me, "hero", kid);
      const next = c.combat.fighters[c.me] === "hero" ? kid : "hero";
      c.combat.fighters[c.me] = next;
      c.g.setCombatFighter(c.me, next);
    },
  },

  "mississippi-queen": {
    *immediate(c) {
      c.g.setLastStand(c.me);
    },
  },

  "captain-s-orders": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.setFighter(c.me, who);
      yield* placeInZone(c);
      const kid = c.g.sidekicksOf(c.me)[0];
      if (kid) {
        const options = c.g.zoneSpaces(c.me);
        if (options.length) {
          const space = yield c.g.askSpace(c.me, "promptPlaceFriend", options);
          if (space) c.g.placeFighter(c.me, kid, space);
        }
      }
      c.g.gainAction(1);
    },
  },

  "a-few-more-pearls": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.setFighter(c.me, who);
      for (const item of c.g.adjacentFightersTo(c.me)) {
        if (item.owner === c.foe) c.g.damage(c.foe, 2, item.fighter);
      }
    },
  },

  "crash-landing": {
    *after(c) {
      if (c.combat.free) c.g.drawUntil(c.me, 4);
    },
  },

  "strix-salvo": {
    *after(c) {
      c.g.gainHeat(c.me, 1);
    },
    ongoing: true,
    ongoingEnd: "turnStart",
  },

  "hard-sell": {
    value: (c, value) => (c.g.heatOf(c.me) === 0 ? 5 : value),
    *after(c) {
      const who = yield* c.g.actor(c);
      if (!c.combat.won[c.me]) return;
      c.g.heal(c.me, 1, who);
      c.g.draw(c.me, 1);
    },
  },

  "walking-hazard": {
    *after(c) {
      const who = yield* c.g.actor(c);
      c.g.setFighter(c.me, who);
      const amount = c.combat.free ? 2 : 1;
      const near = c.g
        .adjacentFightersTo(c.me)
        .filter((item) => item.owner === c.foe);
      c.g.damage(c.me, 1, who);
      for (const item of near) c.g.damage(c.foe, amount, item.fighter);
    },
  },

  "jettison-fuel": {
    value: (c, value) => value + c.g.heatOf(c.me),
    *after(c) {
      const who = yield* c.g.actor(c);
      c.combat.noHeat = true;
      const steps = c.g.heatOf(c.me);
      if (!steps) return;
      c.g.setFighter(c.me, who);
      yield* c.g.walk(c.me, c.me, steps, "promptMoveSpace", {
        fighter: who,
      });
    },
  },

  "rocket-jump": {
    *after(c) {
      const who = yield* c.g.actor(c);
      if (c.g.heroHp(c.me) < 2) return;
      const ok = yield c.g.askConfirm(c.me, "promptRocketJump");
      if (!ok) return;
      c.g.damage(c.me, 1, who);
      c.g.setFighter(c.me, who);
      yield* c.g.walk(c.me, c.me, 4, "promptMoveSpace", { fighter: who });
      c.g.draw(c.me, 1);
    },
  },

  "close-the-deal": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const target = c.combat.fighters[c.foe];
      if (!c.g.fightersOf(c.foe).includes(target)) return;
      const options = c.g.freeSpacesAdjacentTo(c.me, who);
      if (options.length) {
        const space = yield c.g.askSpace(c.me, "promptPlaceFoe", options);
        if (space) c.g.placeFighter(c.foe, target, space);
      }
      const attackCard = c.combat.cards[c.combat.attacker];
      const printed = attackCard?.value || 0;
      if (printed) c.g.damage(c.foe, printed, target);
    },
  },

  "the-most-painful-death-yet": {
    value: (c, value) => value - c.g.heatOf(c.me),
    *after(c) {
      const who = yield* c.g.actor(c);
      if (c.combat.won[c.me]) return;
      c.g.damage(c.me, c.combat.taken[c.me] || 0, who);
      c.g.draw(c.me, 2);
    },
  },

  "fairfax-guarantee": {
    damageCap: () => 2,
    deemedWon: true,
  },

  "warranty-void": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      c.g.setFighter(c.me, who);
      const near = c.g.adjacentFightersTo(c.me);
      for (const item of near) c.g.damage(item.owner, 2, item.fighter);
      c.g.damage(c.me, 4, who);
    },
  },

  "killer-deal": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const pick = yield c.g.askChoice(c.foe, "promptKillerDeal", [
        { value: "draw", label: "gameKillerDraw" },
        { value: "heat", label: "gameKillerHeat" },
      ]);
      if (pick === "draw") {
        c.g.draw(c.me, 1);
        c.g.draw(c.foe, 1);
        c.g.heal(c.me, 2, who);
      } else {
        c.g.draw(c.me, 1);
        c.g.gainHeat(c.me, 3);
      }
    },
  },

  "the-aid-of-morgana": {
    *after(c) {
      c.g.draw(c.me, 2);
    },
  },

  "aid-the-chosen-one": {
    *after(c) {
      if (c.combat.won[c.me]) c.g.draw(c.me, 2);
    },
  },

  "swift-strike": {
    *after(c) {
      const fighter = c.combat.fighters[c.me];
      if (!c.g.fightersOf(c.me).includes(fighter)) return;
      const saved = c.g.fighterOf(c.me);
      c.g.setFighter(c.me, fighter);
      yield* c.g.walk(
        c.me,
        c.me,
        4,
        fighter === "hero" ? "promptMoveSpace" : "promptMoveSidekick",
        { fighter },
      );
      c.g.setFighter(c.me, saved);
    },
  },

  "noble-sacrifice": {
    canBoost: () => true,
  },

  "divine-intervention": {
    *after(c) {
      const who = yield* c.g.actor(c);
      if (!c.g.fightersOf(c.me).includes("hero")) return;
      const saved = c.g.fighterOf(c.me);
      c.g.setFighter(c.me, who);
      yield* c.g.walk(c.me, c.me, 5, "promptMoveSpace", { fighter: who });
      c.g.setFighter(c.me, saved);
    },
  },

  "the-holy-grail": {
    *after(c) {
      const who = yield* c.g.actor(c);
      const hp = c.g.heroHp(c.me);
      if (hp > 0 && hp <= 4) c.g.heal(c.me, 8 - hp, who);
    },
  },

  bewilderment: {
    *immediate(c) {
      c.g.setImmune(c.me);
    },
    *after(c) {
      const kid = c.g.sidekicksOf(c.me)[0];
      if (!kid) return;
      const options = c.g.anySpaces();
      if (!options.length) return;
      const ok = yield c.g.askConfirm(c.me, "promptBewilderment");
      if (!ok) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceAny", options);
      if (space) c.g.placeFighter(c.me, kid, space);
    },
  },

  "the-lady-of-the-lake": {
    *scheme(c) {
      const inDeck = c.g
        .deckOf(c.me)
        .find((id) => c.g.cardKey(id) === "excalibur");
      if (inDeck) {
        c.g.searchDeck(c.me, inDeck);
        return;
      }
      const inDiscard = c.g
        .discardOf(c.me)
        .find((id) => c.g.cardKey(id) === "excalibur");
      if (inDiscard) c.g.takeFromDiscard(c.me, inDiscard);
    },
  },

  prophecy: {
    *scheme(c) {
      const top = c.g.topCards(c.me, 4);
      if (!top.length) return;
      c.g.logLookOwnTop(c.me, top.length);
      const take = Math.min(2, top.length);
      const picked = yield c.g.askCardsSecret(c.me, "promptProphecyTake", top, {
        min: take,
        max: take,
      });
      const rest = top.filter((id) => !picked.includes(id));
      const order = yield* arrangeCards(c, rest, "top", true);
      c.g.prophecyTake(c.me, picked, order);
    },
  },

  "command-the-storms": {
    *scheme(c) {
      yield* c.g.moveAll(c.me, 3, false);
      const saved = c.g.fighterOf(c.foe);
      for (const fighter of c.g.fightersOf(c.foe)) {
        c.g.setFighter(c.foe, fighter);
        yield* c.g.walk(c.me, c.foe, 3, "promptMoveFoe", { fighter });
      }
      c.g.setFighter(c.foe, saved);
    },
  },

  "restless-spirits": {
    *scheme(c) {
      const kid = c.g.sidekicksOf(c.me)[0];
      if (!kid) return;
      const zone = c.g.zoneSpaceIds(c.me, kid);
      const first = yield c.g.askSpace(c.me, "promptSpiritsSpace", zone);
      if (!first) return;
      const near = c.g.spaceLinks(first);
      let second = null;
      if (near.length) {
        second = yield c.g.askSpace(c.me, "promptSpiritsAdjacent", near);
      }
      const targets = c.g.foeFightersIn(c.me, [first, second].filter(Boolean));
      let defeated = false;
      for (const fighter of targets) {
        c.g.damage(c.foe, 2, fighter);
        if (c.g.fighterDefeated(c.foe, fighter)) defeated = true;
      }
      if (defeated) c.g.draw(c.me, 1);
    },
  },

  "gaze-of-stone": {
    *after(c) {
      if (!c.combat.won[c.me]) return;
      const fighter = c.combat.fighters[c.foe];
      if (!c.g.fightersOf(c.foe).includes(fighter)) return;
      c.show();
      c.g.damage(c.foe, 8, fighter);
    },
  },

  "the-hounds-of-mighty-zeus": {
    *after(c) {
      const saved = c.g.fighterOf(c.me);
      for (const fighter of c.g.sidekicksOf(c.me)) {
        c.g.setFighter(c.me, fighter);
        yield* c.g.walk(c.me, c.me, 3, "promptMoveSidekick", { fighter });
      }
      c.g.setFighter(c.me, saved);
    },
  },

  snipe: {
    *after(c) {
      c.g.draw(c.me, 1);
    },
  },

  "clutching-claws": {
    *after(c) {
      if (!c.g.handSize(c.foe)) return;
      const ids = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  "hiss-and-slither": {
    *after(c) {
      if (!c.g.handSize(c.foe)) return;
      const ids = yield c.g.askCards(
        c.foe,
        "promptDiscardOne",
        c.g.handOf(c.foe),
        { min: 1, max: 1 },
      );
      c.g.discardFromHand(c.foe, ids[0]);
    },
  },

  "a-momentary-glance": {
    *scheme(c) {
      const who = yield* c.g.actor(c);
      const targets = c.g.fightersInHeroZone(c.me, who);
      targets.push({
        owner: c.me,
        fighter: who,
        space: c.g.fighterSpace(c.me, who),
      });
      const space =
        targets.length > 1
          ? yield c.g.askSpace(
              c.me,
              "promptGlanceTarget",
              targets.map((item) => item.space),
            )
          : targets[0].space;
      const target = targets.find((item) => item.space === space) || targets[0];
      c.g.damage(target.owner, 2, target.fighter);
    },
  },

  "winged-frenzy": {
    *scheme(c) {
      yield* c.g.moveAll(c.me, 3, true);
      if (!c.g.hasDefeatedKid(c.me)) return;
      const options = c.g.reviveSpaces(c.me);
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptReviveKid", options);
      c.g.reviveKid(c.me, space || options[0]);
    },
  },

  "nutwork-of-spies": {
    *scheme(c) {
      const hand = c.g.handOf(c.foe);
      if (!hand.length || !(yield* lookAtFoeHand(c))) return;
      const swarmed = c.g
        .fightersOf(c.foe)
        .some((fighter) => c.g.squirrelsNearFighter(c.foe, fighter) >= 4);
      const n = Math.min(swarmed ? 2 : 1, hand.length);
      const ids = yield c.g.askCards(
        c.me,
        n > 1 ? "promptNutworkTwo" : "promptNutworkOne",
        hand,
        { min: n, max: n },
      );
      const picked = ids.filter((id) => hand.includes(id)).slice(0, n);
      for (const id of picked.length ? picked : hand.slice(0, n)) {
        c.g.discardFromHand(c.foe, id);
      }
    },
  },

  "horde-of-squirrels": {
    *scheme(c) {
      const targets = [c.foe, c.me].flatMap((owner) =>
        c.g
          .fightersOf(owner)
          .filter((fighter) => c.g.squirrelsNearFighter(owner, fighter) >= 4)
          .map((fighter) => ({
            owner,
            fighter,
            space: c.g.fighterSpace(owner, fighter),
          })),
      );
      if (!targets.length) return;
      const spaces = [...new Set(targets.map((item) => item.space))];
      let space = spaces[0];
      if (spaces.length > 1) {
        const picked = yield {
          ...c.g.askSpace(c.me, "promptHorde", spaces),
          required: true,
        };
        if (spaces.includes(picked)) space = picked;
      }
      const here = targets.filter((item) => item.space === space);
      const kinds = [];
      for (const item of here) {
        const tiny = c.g.isSmall(item.owner, item.fighter);
        if (tiny && kinds.some((k) => k.owner === item.owner && k.tiny)) {
          continue;
        }
        kinds.push({ ...item, tiny });
      }
      let target = kinds[0];
      if (kinds.length > 1) {
        const pick = yield c.g.askChoice(
          c.me,
          "promptWhichFighter",
          kinds.map((item) => ({
            value: item.owner + ":" + item.fighter,
            label: c.g.fighterName(item.owner, item.fighter),
            image: c.g.fighterPortrait(item.owner, item.fighter),
            foe: item.owner === c.foe,
          })),
        );
        target =
          kinds.find((item) => item.owner + ":" + item.fighter === pick) ||
          target;
      }
      c.g.damage(target.owner, 2, target.fighter);
    },
  },

  "eat-nuts": {
    *scheme(c) {
      c.g.heal(c.me, 2, "hero");
      const home = c.g.fighterSpace(c.me, "hero");
      yield* c.g.summonSquirrel(c.me, c.g.squirrelSpaces(c.me, home));
    },
  },

  squirgility: {
    *after(c) {
      if (c.combat.fighters[c.me] !== "hero") return;
      if (c.g.fighterDefeated(c.me, "hero")) return;
      yield* c.g.nimbleWalk(c.me, 3);
    },
  },

  "call-of-the-mild": {
    value: (c, value) =>
      c.g.squirrelsInFighterZone(c.me, c.combat.fighters[c.me]) >= 4
        ? 4
        : value,
    *after(c) {
      if (c.combat.won[c.me]) c.g.draw(c.me, 2);
    },
  },

  "get-em-tippy-toe": {
    *after(c) {
      for (let i = 0; i < 2; i += 1) {
        yield* c.g.summonSquirrel(
          c.me,
          c.g.squirrelSpaces(c.me),
          "promptSummonSquirrelAny",
        );
      }
    },
  },

  "unbeatable-squirrel-girl": {
    *immediate(c) {
      const theirs = c.combat.fighters[c.foe];
      if (c.g.squirrelsNearFighter(c.foe, theirs) < 4) return;
      c.combat.unbeatable = { ...(c.combat.unbeatable || {}), [c.me]: true };
      cancelOpponentCard(c);
    },
    ignoreFoeValue: (c) => Boolean(c.combat.unbeatable?.[c.me]),
  },

  squirmish: {
    *after(c) {
      if (c.g.fighterDefeated(c.me, "hero")) return;
      const home = c.g.fighterSpace(c.me, "hero");
      yield* c.g.summonSquirrel(c.me, [home]);
      const options = c.g.zoneSpacesFor(c.me, "hero");
      if (!options.length) return;
      const space = yield c.g.askSpace(c.me, "promptPlaceZone", options);
      if (space && options.includes(space)) {
        c.g.placeFighter(c.me, "hero", space);
      }
    },
  },

  "kick-butts": {
    value: (c, value) =>
      value + c.g.squirrelsNearFighter(c.foe, c.combat.fighters[c.foe]),
  },

  "bite-of-steel": {
    value: (c, value) =>
      c.g.squirrelsInFighterZone(c.foe, c.combat.fighters[c.foe]) >= 4
        ? 5
        : value,
  },

  "fuzzball-special": {
    *after(c) {
      yield* c.g.moveSquirrels(c.me, 3);
    },
  },
};

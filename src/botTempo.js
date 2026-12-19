import { ARCHETYPES, archetypeOf } from "./botArchetypes.js";

const LIKES = {
  [ARCHETYPES.FATIGUE]: -0.2,
  [ARCHETYPES.CONTROL]: -0.2,
  [ARCHETYPES.COMBO]: 0.1,
  [ARCHETYPES.FULL_SEND]: 0.2,
};

const SETUP = [ARCHETYPES.COMBO, ARCHETYPES.BURST];

const LOW_HP = 5;
const RACE_DECK = 14;
const RACE_GAP = 4;

const clamp = (value) => Math.max(-1, Math.min(1, value));

const handSide = (gap) => Math.sign(gap) * Math.max(0, Math.abs(gap) - 1) * 0.3;

const raceSide = ({ deck, foeDeck }) => {
  if (Math.min(deck, foeDeck) > RACE_DECK) return 0;
  if (foeDeck - deck >= RACE_GAP) return 0.3;
  if (deck - foeDeck >= RACE_GAP) return -0.3;
  return 0;
};

export const tempoOf = (state) => {
  const { heroId, foeId, hand, foeHand, hp, foeHp, best } = state;
  const foeWeak = foeHp <= best ? 0.5 : foeHp <= LOW_HP ? 0.3 : 0;
  const selfWeak = hp <= LOW_HP ? -0.4 : 0;
  const setup = foeHand >= 5 && SETUP.includes(archetypeOf(foeId)) ? 0.2 : 0;
  return clamp(
    handSide(hand - foeHand) +
      foeWeak +
      selfWeak +
      setup +
      raceSide(state) +
      (LIKES[archetypeOf(heroId)] ?? 0),
  );
};

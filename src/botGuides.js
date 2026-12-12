export const botGuides = {
  achilles: {
    cards: {
      "under-achilles-helm": { boostWill: 7, importance: 4 },
      "wily-fighting": { lean: 3 },
      "blessed-by-hermes": { lean: 2, importance: 5 },
      skirmish: { lean: 4, who: 8, importance: 6 },
      "test-for-weakness": { who: 9, importance: 7 },
      "battle-hardened": { lean: 3, importance: 6 },
      "brothers-in-arms": { timing: 8 },
      "the-day-of-your-doom": { timing: 6 },
      "battle-frenzy": { timing: 3 },
      "spear-throw": { importance: 7 },
    },
  },
};

export const guideCard = (card) =>
  botGuides[card?.heroId]?.cards?.[card?.key] || null;

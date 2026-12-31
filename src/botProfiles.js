import { BOT_STYLES } from "./botStyles";

export const botProfiles = {
  blackbeard: {
    aggro: 0.8,
    thrifty: true,
    keep: [
      "fearsome-and-calculating",
      "plunder",
      "intimidating-visage",
      "avast-ye",
    ],
    boostHand: 3,
  },
  "tomoe-gozen": {
    aggro: 1.2,
    heroFocus: 5,
    bait: true,
    contain: true,
    keep: [
      "witness-my-last-battle",
      "lord-kiso-s-final-stand",
      "piercing-shot",
    ],
    boostHand: 3,
  },
  "wyatt-earp": {
    aggro: 1.5,
    bait: true,
    keep: [
      "you-re-a-daisy-if-you-do",
      "you-just-gonna-stand-there-and-bleed",
      "a-marshal-and-an-outlaw",
    ],
    keepInHand: ["you-re-a-daisy-if-you-do"],
    boostHand: 2,
  },
  "harry-houdini": {
    style: BOT_STYLES.PRESSURE,
    aggro: 1.2,
    kidFear: 1,
    keep: [
      "the-big-reveal",
      "misdirection",
      "set-the-stage",
      "sleight-of-hand",
    ],
    boostHand: 3,
    keepInHand: ["set-the-stage", "and-the-beautiful-bess", "the-big-reveal"],
  },
  raptors: { style: BOT_STYLES.PRESSURE },
  "invisible-man": {
    style: BOT_STYLES.PASS,
    aggro: 0.7,
    keep: [
      "vanish",
      "impossible-to-see",
      "surprise-attack",
      "step-lightly",
      "reign-of-terror",
    ],
    boostHand: 3,
    safeMove: 1.5,
  },
  hamlet: {
    style: BOT_STYLES.PRESSURE,
    keep: ["the-ghost", "method-in-the-madness"],
    boostHand: 3,
  },
  "oda-nobunaga": {
    style: BOT_STYLES.PRESSURE,
    keep: ["reinforce", "demon-king-of-the-sixth-heaven"],
    boostHand: 3,
  },
  dracula: {
    style: BOT_STYLES.PRESSURE,
    keep: ["mistform", "prey-upon"],
    boostHand: 3,
  },
  chupacabra: {
    style: BOT_STYLES.PRESSURE,
    aggro: 1.6,
    kidFear: 0,
    keep: ["traveler-of-the-night", "ambush", "feeding", "blood-in-the-air"],
    boostHand: 3,
  },
  "luke-cage": {
    style: BOT_STYLES.PRESSURE,
    keep: ["trash-talk", "skin-like-titanium"],
    boostHand: 3,
  },
  "she-hulk": {
    style: BOT_STYLES.PRESSURE,
    keep: ["double-jeopardy", "the-defense-rests"],
    boostHand: 3,
  },
  "annie-christmas": {
    style: BOT_STYLES.PRESSURE,
    keep: ["a-few-more-pearls", "mississippi-queen"],
    boostHand: 3,
  },
  "deadman-danny": {
    style: BOT_STYLES.PRESSURE,
    keep: ["fairfax-guarantee", "feint"],
    boostHand: 3,
  },
  "king-arthur": {
    style: BOT_STYLES.PRESSURE,
    keep: ["excalibur", "the-holy-grail"],
    boostHand: 3,
  },
  medusa: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["gaze-of-stone", "hiss-and-slither"],
    boostHand: 3,
  },
  sinbad: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["commanding-impact", "voyage-home"],
    boostHand: 3,
  },
  alice: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["o-frabjous-day", "looking-glass"],
    boostHand: 3,
  },
  "squirrel-girl": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["unbeatable-squirrel-girl", "get-em-tippy-toe"],
    boostHand: 3,
  },
  "wayward-sisters": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["double-double", "toil-and-trouble"],
    boostHand: 3,
  },
  loki: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["looking-for-trouble", "god-of-mischief"],
    boostHand: 3,
  },
  "dr-sattler": {
    style: BOT_STYLES.NEUTRAL,
    keep: [
      "violently-if-necessary",
      "you-never-had-control-that-s-the-illusion",
    ],
    boostHand: 3,
  },
  titania: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["but-a-dream", "protection-of-the-fairy-woods"],
    boostHand: 3,
  },
  "sun-wukong": {
    style: BOT_STYLES.PRESSURE,
    keep: [
      "golden-chain-mail",
      "ox-form",
      "72-transformations",
      "phoenix-form",
    ],
    boostHand: 3,
  },
  shakespeare: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["deceive", "et-tu-brute"],
    boostHand: 3,
  },
  pandora: {
    style: BOT_STYLES.NEUTRAL,
    keep: [
      "hera-s-curiosity",
      "aphrodite-s-beauty",
      "celestial-raiments",
      "forged-by-hephaestus",
    ],
    boostHand: 3,
  },
  elektra: {
    style: BOT_STYLES.PASS,
    keep: ["cloaked-in-shadow", "sai"],
    boostHand: 3,
  },
  deadpool: {
    style: BOT_STYLES.PRESSURE,
    keep: ["gaze-of-stone", "underrated-super-heroes", "super-feint"],
    boostHand: 3,
  },
  "black-widow": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["the-moscow-protocol", "the-budapest-gambit", "widow-s-sting"],
    boostHand: 3,
  },
  daredevil: {
    style: BOT_STYLES.PASS,
    keep: ["devil-of-hell-s-kitchen", "man-without-fear"],
    boostHand: 2,
    retreat: true,
    deckRun: true,
  },
  "yennefer-triss": {
    style: BOT_STYLES.NEUTRAL,
    kid: "Yennefer",
    keep: ["incinerate", "merigold-s-hailstorm"],
    boostHand: 3,
  },
  eredin: {
    style: BOT_STYLES.PRESSURE,
    keep: ["brutal-strike", "backhand", "foul-purpose"],
    boostHand: 3,
  },
  "t-rex": {
    style: BOT_STYLES.PRESSURE,
    keep: [
      "when-dinosaurs-ruled-the-earth",
      "commanding-impact",
      "closer-than-she-appears",
    ],
    boostHand: 3,
  },
  krang: {
    style: BOT_STYLES.PRESSURE,
    keep: ["iq-of-968", "molecular-amplification-unit", "minimizer"],
    boostHand: 3,
  },
  "rosie-the-riveter": {
    style: BOT_STYLES.PRESSURE,
    keep: ["we-can-do-it", "d-day"],
    boostHand: 3,
  },
  hellboy: {
    style: BOT_STYLES.PRESSURE,
    keep: ["excalibur", "service-pistol", "right-hand-of-doom"],
    boostHand: 3,
  },
  ciri: {
    style: BOT_STYLES.PRESSURE,
    keep: ["lion-cub-of-cintra", "bane-of-the-aen-elle"],
    boostHand: 3,
  },
  "geralt-of-rivia": {
    style: BOT_STYLES.PRESSURE,
    keep: ["damn-you-re-ugly", "gear-sword-of-steel", "gear-sword-of-silver"],
    gear: ["gear-tawny-owl", "gear-wolf-medallion", "gear-sword-of-steel"],
    boostHand: 3,
  },
  "ancient-leshen": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["flock-of-birds", "primeval-slam"],
    boostHand: 3,
  },
  philippa: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["regicide", "cunning", "polymorphy"],
    boostHand: 3,
  },
  "muhammad-ali": {
    style: BOT_STYLES.PRESSURE,
    keep: ["the-greatest", "champion-of-the-world"],
    boostHand: 3,
  },
  "john-henry": {
    style: BOT_STYLES.PRESSURE,
    keep: ["larger-than-life", "eighteen-pound-hammer"],
    boostHand: 3,
  },
  "liz-sherman": {
    style: BOT_STYLES.PRESSURE,
    keep: ["incinerate", "fireball", "fight-or-flight"],
    boostHand: 3,
  },
  "baba-yaga": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["the-time-for-deals-is-done", "pact-of-peace"],
    boostHand: 3,
  },
  "george-washington": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["agent-711", "circumvent"],
    boostHand: 3,
  },
  donatello: {
    style: BOT_STYLES.NEUTRAL,
    keep: [
      "electro-grenade",
      "smoke-bomb",
      "self-defense-grid",
      "party-wagon",
      "thinking-ahead",
      "untested-enhancements",
    ],
    boostHand: 3,
  },
  "abe-sapien": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["faster-stronger", "counterhex-shield"],
    boostHand: 3,
  },
  "bloody-mary": {
    style: BOT_STYLES.PRESSURE,
    keep: ["bloody-requiem", "closer-than-she-appears"],
    boostHand: 3,
  },
  yennenga: {
    style: BOT_STYLES.NEUTRAL,
    keep: [
      "master-of-the-hunt",
      "jaws-of-the-beast",
      "surprise-volley",
      "shield-formation",
    ],
    boostHand: 3,
  },
  achilles: {
    style: BOT_STYLES.PRESSURE,
    keep: ["brothers-in-arms", "test-for-weakness"],
    boostHand: 3,
  },
  buffy: {
    style: BOT_STYLES.PRESSURE,
    keep: ["mr-pointy", "slayer-s-strength"],
    boostHand: 3,
  },
  willow: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["flayed-alive", "resurrect"],
    boostHand: 3,
  },
  raphael: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["unbridled-rage", "slapshot"],
    boostHand: 3,
  },
  spike: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["the-rush", "bloody-hell"],
    boostHand: 3,
  },
  "little-red": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["what-s-that-in-my-basket", "never-leave-the-path"],
    boostHand: 3,
  },
  "bruce-lee": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["little-dragon", "one-inch-punch"],
    boostHand: 3,
  },
  "sherlock-holmes": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["deduce-strategy", "eliminate-the-impossible"],
    boostHand: 3,
  },
  bigfoot: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["larger-than-life", "jackalope-horns"],
    boostHand: 3,
  },
  beowulf: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["the-war-king", "the-ancient-heirloom"],
    boostHand: 3,
  },
  angel: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["angelus-scourge-of-europe", "five-by-five"],
    boostHand: 3,
  },
  bullseye: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["world-s-greatest-assassin", "i-m-better-and-i-ll-prove-it"],
    boostHand: 3,
  },
  "the-genie": {
    style: BOT_STYLES.NEUTRAL,
    keep: [
      "three-wishes",
      "careful-what-you-wish-for",
      "i-ve-made-sultans-out-of-less",
    ],
    boostHand: 3,
  },
  "jekyll-hyde": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["forever-hyde", "duality-of-man"],
    boostHand: 3,
  },
  "robert-muldoon": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["they-should-all-be-destroyed", "call-for-backup"],
    boostHand: 3,
  },
  "cloak-dagger": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["lightforce-barrage", "darkforce-dimension"],
    boostHand: 3,
  },
  "nikola-tesla": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["death-ray", "polyphase-coils"],
    boostHand: 3,
  },
  "ghost-rider": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["spirit-of-vengeance", "chains-of-hellfire"],
    boostHand: 3,
  },
  leonardo: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["katana", "i-have-a-plan"],
    boostHand: 3,
  },
  "golden-bat": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["super-strength", "imposing-presence"],
    boostHand: 2,
  },
  michelangelo: {
    style: BOT_STYLES.NEUTRAL,
    keep: ["hi-yaaaaah", "cowabunga"],
    boostHand: 2,
  },
  "moon-knight": {
    style: BOT_STYLES.NEUTRAL,
    keep: ["i-m-not-real", "fist-of-khonshu"],
    boostHand: 3,
  },
  "winter-soldier": { style: BOT_STYLES.PASS },
  "doctor-strange": { style: BOT_STYLES.PASS },
  "dr-jill-trent": { style: BOT_STYLES.PASS },
  "black-panther": {
    style: BOT_STYLES.PRESSURE,
    aggro: 0.8,
    kidFear: 2,
    safeMove: 1,
    keep: ["tactical-remote-scanning", "wakanda-forever", "analyze-and-adjust"],
  },
};

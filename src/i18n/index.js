import { draftText } from "./draft.js";
import { guidesText } from "./guides.js";
import { formatsText } from "./formats.js";
import { packDraftText } from "./packDraft.js";
import { gameText } from "./game.js";
import { onlineText } from "./online.js";
import { movesText } from "./moves.js";
import { gameLogText } from "./gameLog.js";
import { blackPantherText } from "./heroes/blackPanther.js";
import { houdiniText } from "./heroes/houdini.js";
import { chupacabraText } from "./heroes/chupacabra.js";
import { draculaText } from "./heroes/dracula.js";
import { hamletText } from "./heroes/hamlet.js";
import { lukeCageText } from "./heroes/lukeCage.js";
import { sheHulkText } from "./heroes/sheHulk.js";
import { annieChristmasText } from "./heroes/annieChristmas.js";
import { kingArthurText } from "./heroes/kingArthur.js";
import { medusaText } from "./heroes/medusa.js";
import { sinbadText } from "./heroes/sinbad.js";
import { aliceText } from "./heroes/alice.js";
import { moonKnightText } from "./heroes/moonKnight.js";
import { michelangeloText } from "./heroes/michelangelo.js";
import { goldenBatText } from "./heroes/goldenBat.js";
import { leonardoText } from "./heroes/leonardo.js";
import { ghostRiderText } from "./heroes/ghostRider.js";
import { teslaText } from "./heroes/tesla.js";
import { cloakDaggerText } from "./heroes/cloakDagger.js";
import { muldoonText } from "./heroes/muldoon.js";
import { jekyllHydeText } from "./heroes/jekyllHyde.js";
import { genieText } from "./heroes/genie.js";
import { bullseyeText } from "./heroes/bullseye.js";
import { beowulfText } from "./heroes/beowulf.js";
import { bigfootText } from "./heroes/bigfoot.js";
import { sherlockText } from "./heroes/sherlock.js";
import { bruceLeeText } from "./heroes/bruceLee.js";
import { littleRedText } from "./heroes/littleRed.js";
import { spikeText } from "./heroes/spike.js";
import { raphaelText } from "./heroes/raphael.js";
import { willowText } from "./heroes/willow.js";
import { buffyText } from "./heroes/buffy.js";
import { achillesText } from "./heroes/achilles.js";
import { yennengaText } from "./heroes/yennenga.js";
import { bloodyMaryText } from "./heroes/bloodyMary.js";
import { abeSapienText } from "./heroes/abeSapien.js";
import { donatelloText } from "./heroes/donatello.js";
import { georgeWashingtonText } from "./heroes/georgeWashington.js";
import { babaYagaText } from "./heroes/babaYaga.js";
import { lizShermanText } from "./heroes/lizSherman.js";
import { johnHenryText } from "./heroes/johnHenry.js";
import { muhammadAliText } from "./heroes/muhammadAli.js";
import { philippaText } from "./heroes/philippa.js";
import { ancientLeshenText } from "./heroes/ancientLeshen.js";
import { geraltText } from "./heroes/geralt.js";
import { ciriText } from "./heroes/ciri.js";
import { hellboyText } from "./heroes/hellboy.js";
import { tRexText } from "./heroes/tRex.js";
import { krangText } from "./heroes/krang.js";
import { shredderText } from "./heroes/shredder.js";
import { rosieText } from "./heroes/rosie.js";
import { eredinText } from "./heroes/eredin.js";
import { yenneferTrissText } from "./heroes/yenneferTriss.js";
import { daredevilText } from "./heroes/daredevil.js";
import { blackWidowText } from "./heroes/blackWidow.js";
import { deadpoolText } from "./heroes/deadpool.js";
import { elektraText } from "./heroes/elektra.js";
import { pandoraText } from "./heroes/pandora.js";
import { shakespeareText } from "./heroes/shakespeare.js";
import { sunWukongText } from "./heroes/sunWukong.js";
import { titaniaText } from "./heroes/titania.js";
import { drSattlerText } from "./heroes/drSattler.js";
import { lokiText } from "./heroes/loki.js";
import { waywardText } from "./heroes/wayward.js";
import { squirrelGirlText } from "./heroes/squirrelGirl.js";
import { deadmanDannyText } from "./heroes/deadmanDanny.js";
import { odaNobunagaText } from "./heroes/odaNobunaga.js";
import { invisibleManText } from "./heroes/invisibleMan.js";
import { jillText } from "./heroes/jill.js";
import { raptorsText } from "./heroes/raptors.js";
import { robinHoodText } from "./heroes/robinHood.js";
import { wyattText } from "./heroes/wyatt.js";
import { combatText } from "./combat.js";
import { setupText } from "./setup.js";
import { tokensText } from "./tokens.js";
import { scenesText } from "./scenes.js";
import { rogueText } from "./rogue.js";

const parts = [
  draftText,
  guidesText,
  formatsText,
  packDraftText,
  gameText,
  onlineText,
  gameLogText,
  blackPantherText,
  chupacabraText,
  draculaText,
  hamletText,
  lukeCageText,
  sheHulkText,
  annieChristmasText,
  kingArthurText,
  medusaText,
  sinbadText,
  aliceText,
  moonKnightText,
  michelangeloText,
  goldenBatText,
  leonardoText,
  ghostRiderText,
  teslaText,
  cloakDaggerText,
  muldoonText,
  jekyllHydeText,
  genieText,
  bullseyeText,
  beowulfText,
  bigfootText,
  sherlockText,
  bruceLeeText,
  littleRedText,
  spikeText,
  raphaelText,
  willowText,
  buffyText,
  achillesText,
  yennengaText,
  bloodyMaryText,
  abeSapienText,
  donatelloText,
  georgeWashingtonText,
  babaYagaText,
  lizShermanText,
  johnHenryText,
  muhammadAliText,
  philippaText,
  ancientLeshenText,
  geraltText,
  ciriText,
  hellboyText,
  shredderText,
  krangText,
  tRexText,
  rosieText,
  eredinText,
  yenneferTrissText,
  daredevilText,
  blackWidowText,
  deadpoolText,
  elektraText,
  pandoraText,
  shakespeareText,
  sunWukongText,
  titaniaText,
  drSattlerText,
  lokiText,
  waywardText,
  squirrelGirlText,
  deadmanDannyText,
  odaNobunagaText,
  houdiniText,
  invisibleManText,
  jillText,
  raptorsText,
  robinHoodText,
  wyattText,
  combatText,
  setupText,
  tokensText,
  scenesText,
  rogueText,
  movesText,
];

export const translations = { en: {}, ua: {} };

for (const part of parts) {
  Object.assign(translations.en, part.en);
  Object.assign(translations.ua, part.ua);
}

import { she_hulkEvents } from "./heroes/she-hulk.js";
import { luke_cageEvents } from "./heroes/luke-cage.js";
import { annie_christmasEvents } from "./heroes/annie-christmas.js";
import { oda_nobunagaEvents } from "./heroes/oda-nobunaga.js";
import { chupacabraEvents } from "./heroes/chupacabra.js";
import { deadman_dannyEvents } from "./heroes/deadman-danny.js";
import { draculaEvents } from "./heroes/dracula.js";
import { king_arthurEvents } from "./heroes/king-arthur.js";
import { aliceEvents } from "./heroes/alice.js";
import { moon_knightEvents } from "./heroes/moon-knight.js";
import { michelangeloEvents } from "./heroes/michelangelo.js";
import { golden_batEvents } from "./heroes/golden-bat.js";
import { leonardoEvents } from "./heroes/leonardo.js";
import { ghost_riderEvents } from "./heroes/ghost-rider.js";
import { nikola_teslaEvents } from "./heroes/nikola-tesla.js";
import { cloak_daggerEvents } from "./heroes/cloak-dagger.js";
import { robert_muldoonEvents } from "./heroes/robert-muldoon.js";
import { jekyll_hydeEvents } from "./heroes/jekyll-hyde.js";
import { the_genieEvents } from "./heroes/the-genie.js";
import { bullseyeEvents } from "./heroes/bullseye.js";
import { angelEvents } from "./heroes/angel.js";
import { beowulfEvents } from "./heroes/beowulf.js";
import { bigfootEvents } from "./heroes/bigfoot.js";
import { sherlock_holmesEvents } from "./heroes/sherlock-holmes.js";
import { bruce_leeEvents } from "./heroes/bruce-lee.js";
import { little_redEvents } from "./heroes/little-red.js";
import { spikeEvents } from "./heroes/spike.js";
import { raphaelEvents } from "./heroes/raphael.js";
import { willowEvents } from "./heroes/willow.js";
import { buffyEvents } from "./heroes/buffy.js";
import { achillesEvents } from "./heroes/achilles.js";
import { yennengaEvents } from "./heroes/yennenga.js";
import { bloodyMaryEvents } from "./heroes/bloodyMary.js";
import { abeSapienEvents } from "./heroes/abeSapien.js";
import { donatelloEvents } from "./heroes/donatello.js";
import { georgeWashingtonEvents } from "./heroes/georgeWashington.js";
import { babaYagaEvents } from "./heroes/babaYaga.js";
import { lizShermanEvents } from "./heroes/lizSherman.js";
import { johnHenryEvents } from "./heroes/johnHenry.js";
import { muhammadAliEvents } from "./heroes/muhammadAli.js";
import { philippaEvents } from "./heroes/philippa.js";
import { ancientLeshenEvents } from "./heroes/ancientLeshen.js";
import { geraltEvents } from "./heroes/geralt.js";
import { ciriEvents } from "./heroes/ciri.js";
import { hellboyEvents } from "./heroes/hellboy.js";
import { pairEvents } from "./pairs.js";
import { companionEvents } from "./companions.js";
import { rosieEvents } from "./heroes/rosie.js";
import { eredinEvents } from "./heroes/eredin.js";
import { yenneferTrissEvents } from "./heroes/yenneferTriss.js";
import { daredevilEvents } from "./heroes/daredevil.js";
import { blackWidowEvents } from "./heroes/blackWidow.js";
import { deadpoolEvents } from "./heroes/deadpool.js";
import { elektraEvents } from "./heroes/elektra.js";
import { pandoraEvents } from "./heroes/pandora.js";
import { shakespeareEvents } from "./heroes/shakespeare.js";
import { sunWukongEvents } from "./heroes/sunWukong.js";
import { titaniaEvents } from "./heroes/titania.js";
import { drSattlerEvents } from "./heroes/drSattler.js";
import { lokiEvents } from "./heroes/loki.js";
import { waywardEvents } from "./heroes/wayward.js";
import { squirrelGirlEvents } from "./heroes/squirrelGirl.js";
export { events } from "./common.js";
import { thirdChoices } from "./thirdChoices.js";

export const heroEvents = [
  ...she_hulkEvents,
  ...luke_cageEvents,
  ...annie_christmasEvents,
  ...oda_nobunagaEvents,
  ...chupacabraEvents,
  ...deadman_dannyEvents,
  ...draculaEvents,
  ...king_arthurEvents,
  ...aliceEvents,
  ...moon_knightEvents,
  ...michelangeloEvents,
  ...golden_batEvents,
  ...leonardoEvents,
  ...ghost_riderEvents,
  ...nikola_teslaEvents,
  ...cloak_daggerEvents,
  ...robert_muldoonEvents,
  ...jekyll_hydeEvents,
  ...the_genieEvents,
  ...bullseyeEvents,
  ...angelEvents,
  ...beowulfEvents,
  ...bigfootEvents,
  ...sherlock_holmesEvents,
  ...bruce_leeEvents,
  ...little_redEvents,
  ...spikeEvents,
  ...raphaelEvents,
  ...willowEvents,
  ...buffyEvents,
  ...achillesEvents,
  ...yennengaEvents,
  ...bloodyMaryEvents,
  ...abeSapienEvents,
  ...donatelloEvents,
  ...georgeWashingtonEvents,
  ...babaYagaEvents,
  ...lizShermanEvents,
  ...johnHenryEvents,
  ...muhammadAliEvents,
  ...philippaEvents,
  ...ancientLeshenEvents,
  ...geraltEvents,
  ...ciriEvents,
  ...hellboyEvents,
  ...pairEvents,
  ...companionEvents,
  ...rosieEvents,
  ...eredinEvents,
  ...yenneferTrissEvents,
  ...daredevilEvents,
  ...blackWidowEvents,
  ...deadpoolEvents,
  ...elektraEvents,
  ...pandoraEvents,
  ...shakespeareEvents,
  ...sunWukongEvents,
  ...titaniaEvents,
  ...drSattlerEvents,
  ...lokiEvents,
  ...waywardEvents,
  ...squirrelGirlEvents,
];

for (const event of heroEvents) {
  const extra = thirdChoices[event.id];
  if (extra && event.choices.length < 3) event.choices.push(extra);
}

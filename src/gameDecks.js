import {
  buildAllCards,
  buildCustomCards,
  everyHero,
  virtualCards,
} from "./packDraftData.js";
import { customHeroes } from "./customHeroes.js";

const allCards = [...buildAllCards(), ...buildCustomCards()];
const cardById = new Map(
  [...allCards, ...virtualCards].map((card) => [card.id, card]),
);

export const getCard = (id) => cardById.get(id);

const heroById = new Map();
for (const hero of everyHero)
  if (!heroById.has(hero.id)) heroById.set(hero.id, hero);

export const getHero = (id) => heroById.get(id);

function buildTestDecks() {
  return [
    {
      id: "tesst-deck-1",
      name: "Strange Deck",
      heroId: "doctor-strange",
      cardIds: allCards
        .filter((card) => card.heroId === "doctor-strange")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-2",
      name: "Blackbeard Deck",
      heroId: "blackbeard",
      cardIds: allCards
        .filter((card) => card.heroId === "blackbeard")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-3",
      name: "Black Panther Deck",
      heroId: "black-panther",
      cardIds: allCards
        .filter((card) => card.heroId === "black-panther")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-4",
      name: "Houdini Deck",
      heroId: "harry-houdini",
      cardIds: allCards
        .filter((card) => card.heroId === "harry-houdini")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-5",
      name: "Wyatt Earp Deck",
      heroId: "wyatt-earp",
      cardIds: allCards
        .filter((card) => card.heroId === "wyatt-earp")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-6",
      name: "Robin Hood Deck",
      heroId: "robin-hood",
      cardIds: allCards
        .filter((card) => card.heroId === "robin-hood")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-7",
      name: "Dr. Jill Trent Deck",
      heroId: "dr-jill-trent",
      cardIds: allCards
        .filter((card) => card.heroId === "dr-jill-trent")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-8",
      name: "Raptors Deck",
      heroId: "raptors",
      cardIds: allCards
        .filter((card) => card.heroId === "raptors")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-9",
      name: "Ms. Marvel Deck",
      heroId: "ms-marvel",
      cardIds: allCards
        .filter((card) => card.heroId === "ms-marvel")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-10",
      name: "Spider-Man Deck",
      heroId: "spider-man",
      cardIds: allCards
        .filter((card) => card.heroId === "spider-man")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-11",
      name: "Tomoe Gozen Deck",
      heroId: "tomoe-gozen",
      cardIds: allCards
        .filter((card) => card.heroId === "tomoe-gozen")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-12",
      name: "Winter Soldier Deck",
      heroId: "winter-soldier",
      cardIds: allCards
        .filter((card) => card.heroId === "winter-soldier")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-13",
      name: "Invisible Man Deck",
      heroId: "invisible-man",
      cardIds: allCards
        .filter((card) => card.heroId === "invisible-man")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-14",
      name: "Hamlet Deck",
      heroId: "hamlet",
      cardIds: allCards
        .filter((card) => card.heroId === "hamlet")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-15",
      name: "Oda Nobunaga Deck",
      heroId: "oda-nobunaga",
      cardIds: allCards
        .filter((card) => card.heroId === "oda-nobunaga")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-16",
      name: "Dracula Deck",
      heroId: "dracula",
      cardIds: allCards
        .filter((card) => card.heroId === "dracula")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-17",
      name: "Chupacabra Deck",
      heroId: "chupacabra",
      cardIds: allCards
        .filter((card) => card.heroId === "chupacabra")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-18",
      name: "Luke Cage Deck",
      heroId: "luke-cage",
      cardIds: allCards
        .filter((card) => card.heroId === "luke-cage")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-19",
      name: "She-Hulk Deck",
      heroId: "she-hulk",
      cardIds: allCards
        .filter((card) => card.heroId === "she-hulk")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-20",
      name: "Annie Christmas Deck",
      heroId: "annie-christmas",
      cardIds: allCards
        .filter((card) => card.heroId === "annie-christmas")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-21",
      name: "King Arthur Deck",
      heroId: "king-arthur",
      cardIds: allCards
        .filter((card) => card.heroId === "king-arthur")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-22",
      name: "Medusa Deck",
      heroId: "medusa",
      cardIds: allCards
        .filter((card) => card.heroId === "medusa")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-23",
      name: "Sinbad Deck",
      heroId: "sinbad",
      cardIds: allCards
        .filter((card) => card.heroId === "sinbad")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-24",
      name: "Alice Deck",
      heroId: "alice",
      cardIds: allCards
        .filter((card) => card.heroId === "alice")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-25",
      name: "Moon Knight Deck",
      heroId: "moon-knight",
      cardIds: allCards
        .filter((card) => card.heroId === "moon-knight")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-26",
      name: "Michelangelo Deck",
      heroId: "michelangelo",
      cardIds: allCards
        .filter((card) => card.heroId === "michelangelo")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-27",
      name: "Golden Bat Deck",
      heroId: "golden-bat",
      cardIds: allCards
        .filter((card) => card.heroId === "golden-bat")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-28",
      name: "Leonardo Deck",
      heroId: "leonardo",
      cardIds: allCards
        .filter((card) => card.heroId === "leonardo")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-29",
      name: "Ghost Rider Deck",
      heroId: "ghost-rider",
      cardIds: allCards
        .filter((card) => card.heroId === "ghost-rider")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-30",
      name: "Nikola Tesla Deck",
      heroId: "nikola-tesla",
      cardIds: allCards
        .filter((card) => card.heroId === "nikola-tesla")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-31",
      name: "Cloak & Dagger Deck",
      heroId: "cloak-dagger",
      cardIds: allCards
        .filter((card) => card.heroId === "cloak-dagger")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-32",
      name: "Robert Muldoon Deck",
      heroId: "robert-muldoon",
      cardIds: allCards
        .filter((card) => card.heroId === "robert-muldoon")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-33",
      name: "Jekyll & Hyde Deck",
      heroId: "jekyll-hyde",
      cardIds: allCards
        .filter((card) => card.heroId === "jekyll-hyde")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-34",
      name: "The Genie Deck",
      heroId: "the-genie",
      cardIds: allCards
        .filter((card) => card.heroId === "the-genie")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-35",
      name: "Bullseye Deck",
      heroId: "bullseye",
      cardIds: allCards
        .filter((card) => card.heroId === "bullseye")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-36",
      name: "Angel Deck",
      heroId: "angel",
      cardIds: allCards
        .filter((card) => card.heroId === "angel")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-37",
      name: "Beowulf Deck",
      heroId: "beowulf",
      cardIds: allCards
        .filter((card) => card.heroId === "beowulf")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-38",
      name: "Bigfoot Deck",
      heroId: "bigfoot",
      cardIds: allCards
        .filter((card) => card.heroId === "bigfoot")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-39",
      name: "Sherlock Holmes Deck",
      heroId: "sherlock-holmes",
      cardIds: allCards
        .filter((card) => card.heroId === "sherlock-holmes")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-40",
      name: "Bruce Lee Deck",
      heroId: "bruce-lee",
      cardIds: allCards
        .filter((card) => card.heroId === "bruce-lee")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-41",
      name: "Little Red Deck",
      heroId: "little-red",
      cardIds: allCards
        .filter((card) => card.heroId === "little-red")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-42",
      name: "Spike Deck",
      heroId: "spike",
      cardIds: allCards
        .filter((card) => card.heroId === "spike")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-43",
      name: "Raphael Deck",
      heroId: "raphael",
      cardIds: allCards
        .filter((card) => card.heroId === "raphael")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-44",
      name: "Willow Deck",
      heroId: "willow",
      cardIds: allCards
        .filter((card) => card.heroId === "willow")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-45",
      name: "Buffy Deck",
      heroId: "buffy",
      cardIds: allCards
        .filter((card) => card.heroId === "buffy")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-46",
      name: "Achilles Deck",
      heroId: "achilles",
      cardIds: allCards
        .filter((card) => card.heroId === "achilles")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-47",
      name: "Yennenga Deck",
      heroId: "yennenga",
      cardIds: allCards
        .filter((card) => card.heroId === "yennenga")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-48",
      name: "Bloody Mary Deck",
      heroId: "bloody-mary",
      cardIds: allCards
        .filter((card) => card.heroId === "bloody-mary")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-49",
      name: "Abe Sapien Deck",
      heroId: "abe-sapien",
      cardIds: allCards
        .filter((card) => card.heroId === "abe-sapien")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-50",
      name: "Donatello Deck",
      heroId: "donatello",
      cardIds: allCards
        .filter((card) => card.heroId === "donatello")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-51",
      name: "George Washington Deck",
      heroId: "george-washington",
      cardIds: allCards
        .filter((card) => card.heroId === "george-washington")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-52",
      name: "Baba Yaga Deck",
      heroId: "baba-yaga",
      cardIds: allCards
        .filter((card) => card.heroId === "baba-yaga")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-53",
      name: "Liz Sherman Deck",
      heroId: "liz-sherman",
      cardIds: allCards
        .filter((card) => card.heroId === "liz-sherman")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-54",
      name: "John Henry Deck",
      heroId: "john-henry",
      cardIds: allCards
        .filter((card) => card.heroId === "john-henry")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-55",
      name: "Muhammad Ali Deck",
      heroId: "muhammad-ali",
      cardIds: allCards
        .filter((card) => card.heroId === "muhammad-ali")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-56",
      name: "Philippa Deck",
      heroId: "philippa",
      cardIds: allCards
        .filter((card) => card.heroId === "philippa")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-57",
      name: "Ancient Leshen Deck",
      heroId: "ancient-leshen",
      cardIds: allCards
        .filter((card) => card.heroId === "ancient-leshen")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-58",
      name: "Geralt of Rivia Deck",
      heroId: "geralt-of-rivia",
      cardIds: allCards
        .filter((card) => card.heroId === "geralt-of-rivia")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-59",
      name: "Ciri Deck",
      heroId: "ciri",
      cardIds: allCards
        .filter((card) => card.heroId === "ciri")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-75",
      name: "Shredder Deck",
      heroId: "shredder",
      cardIds: allCards
        .filter((card) => card.heroId === "shredder")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-78",
      name: "T-Rex Deck",
      heroId: "t-rex",
      cardIds: allCards
        .filter((card) => card.heroId === "t-rex")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-77",
      name: "Krang Deck",
      heroId: "krang",
      cardIds: allCards
        .filter((card) => card.heroId === "krang")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-60",
      name: "Hellboy Deck",
      heroId: "hellboy",
      cardIds: allCards
        .filter((card) => card.heroId === "hellboy")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-61",
      name: "Rosie the Riveter Deck",
      heroId: "rosie-the-riveter",
      cardIds: allCards
        .filter((card) => card.heroId === "rosie-the-riveter")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-62",
      name: "Eredin Deck",
      heroId: "eredin",
      cardIds: allCards
        .filter((card) => card.heroId === "eredin")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-63",
      name: "Yennefer & Triss Deck",
      heroId: "yennefer-triss",
      cardIds: allCards
        .filter((card) => card.heroId === "yennefer-triss")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-64",
      name: "Daredevil Deck",
      heroId: "daredevil",
      cardIds: allCards
        .filter((card) => card.heroId === "daredevil")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-65",
      name: "Black Widow Deck",
      heroId: "black-widow",
      cardIds: allCards
        .filter((card) => card.heroId === "black-widow")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-66",
      name: "Deadpool Deck",
      heroId: "deadpool",
      cardIds: allCards
        .filter((card) => card.heroId === "deadpool")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-67",
      name: "Elektra Deck",
      heroId: "elektra",
      cardIds: allCards
        .filter((card) => card.heroId === "elektra")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-68",
      name: "Pandora Deck",
      heroId: "pandora",
      cardIds: allCards
        .filter((card) => card.heroId === "pandora")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-69",
      name: "Shakespeare Deck",
      heroId: "shakespeare",
      cardIds: allCards
        .filter((card) => card.heroId === "shakespeare")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-70",
      name: "Sun Wukong Deck",
      heroId: "sun-wukong",
      cardIds: allCards
        .filter((card) => card.heroId === "sun-wukong")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-71",
      name: "Titania Deck",
      heroId: "titania",
      cardIds: allCards
        .filter((card) => card.heroId === "titania")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-72",
      name: "Dr. Sattler Deck",
      heroId: "dr-sattler",
      cardIds: allCards
        .filter((card) => card.heroId === "dr-sattler")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-73",
      name: "Loki Deck",
      heroId: "loki",
      cardIds: allCards
        .filter((card) => card.heroId === "loki")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-74",
      name: "The Wayward Sisters Deck",
      heroId: "wayward-sisters",
      cardIds: allCards
        .filter((card) => card.heroId === "wayward-sisters")
        .map((card) => card.id),
      isTest: true,
    },
    {
      id: "test-deck-76",
      name: "Squirrel Girl Deck",
      heroId: "squirrel-girl",
      cardIds: allCards
        .filter((card) => card.heroId === "squirrel-girl")
        .map((card) => card.id),
      isTest: true,
    },
  ];
}

export const testDecks = buildTestDecks();

export const customDecks = customHeroes.map((hero) => ({
  id: `custom-${hero.id}`,
  name: hero.name,
  heroId: hero.id,
  cardIds: allCards
    .filter((card) => card.heroId === hero.id)
    .map((card) => card.id),
  isCustom: true,
}));

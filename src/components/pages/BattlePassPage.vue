<template>
  <div class="bp container">
    <p class="bp-tag">{{ L.test }}</p>

    <header class="bp-head">
      <div>
        <h1>{{ L.title }}</h1>
        <p class="bp-dim">{{ L.season }} · {{ L.daysLeft }}</p>
      </div>
      <div class="bp-level">
        <span class="bp-lvl-num">{{ level }}</span>
        <div class="bp-bar">
          <div
            class="bp-fill"
            :style="{ width: `${(xp / XP_PER) * 100}%` }"
          ></div>
        </div>
        <span class="bp-dim">{{ xp }} / {{ XP_PER }} XP</span>
        <div class="bp-sim">
          <button type="button" @click="gain(150)">+150 XP</button>
          <button type="button" @click="gain(1000)">+1000 XP</button>
          <button type="button" @click="reset">{{ L.reset }}</button>
        </div>
      </div>
    </header>

    <section class="bp-track" aria-label="tiers">
      <button
        v-for="tier in tiers"
        :key="tier.n"
        type="button"
        class="bp-tier"
        :class="{
          open: tier.n <= level,
          chosen: selected?.n === tier.n,
          big: tier.big,
        }"
        @click="selected = tier"
      >
        <span class="bp-tier-n">{{ tier.n }}</span>
        <span class="bp-tier-ico">
          <span
            v-if="tier.kind === 'emote'"
            class="bp-svg"
            v-html="emoteSvg(tier.emote)"
          ></span>
          <RingFrame
            v-else-if="tier.ring"
            :ring="tier.ring"
            :size="52"
            :image="avatar"
          />
          <img v-else-if="tier.image" :src="img(tier.image)" alt="" />
          <span v-else class="bp-tier-title">Aa</span>
        </span>
        <span class="bp-tier-kind">{{ L.kinds[tier.kind] }}</span>
        <span v-if="tier.n > level" class="bp-lock" aria-hidden="true">🔒</span>
      </button>
    </section>

    <section v-if="selected" class="bp-box">
      <div class="bp-box-head">
        <div>
          <p class="bp-dim">
            {{ L.tier }} {{ selected.n }} · {{ L.kinds[selected.kind] }}
          </p>
          <h2>{{ tr(selected.title) }}</h2>
          <p class="bp-dim">{{ tr(selected.note) }}</p>
        </div>
        <button
          v-if="selected.kind !== 'emote'"
          type="button"
          class="bp-btn"
          :disabled="selected.n > level"
          @click="equip(selected)"
        >
          {{
            selected.n > level
              ? L.locked
              : isEquipped(selected)
                ? L.equipped
                : L.equip
          }}
        </button>
      </div>

      <div v-if="selected.kind === 'alt'" class="bp-compare">
        <figure>
          <img :src="img(selected.base)" alt="" class="bp-card" />
          <figcaption>{{ L.standard }}</figcaption>
        </figure>
        <span class="bp-arrow">→</span>
        <figure>
          <img :src="img(selected.image)" alt="" class="bp-card" />
          <figcaption>{{ L.alternative }}</figcaption>
        </figure>
      </div>

      <div v-else-if="selected.kind === 'promo'" class="bp-compare">
        <figure>
          <img :src="img(selected.image)" alt="" class="bp-card" />
          <figcaption>{{ L.standard }}</figcaption>
        </figure>
        <span class="bp-arrow">→</span>
        <figure>
          <FoilCard :image="img(selected.image)" :foil="selected.foil" />
          <figcaption>{{ L.promoHint }}</figcaption>
        </figure>
      </div>

      <div v-else-if="selected.kind === 'emote'" class="bp-chat">
        <div class="bp-chat-msg">
          <b>{{ L.you }}:</b>
          <span
            class="bp-emote bp-svg"
            :class="selected.anim"
            v-html="emoteSvg(selected.emote)"
          ></span>
        </div>
      </div>

      <div v-else-if="selected.kind === 'frame'" class="bp-center">
        <RingFrame :ring="selected.ring" :size="180" :image="avatar" />
      </div>

      <div v-else-if="selected.kind === 'title'" class="bp-title-demo">
        <RingFrame
          :ring="selected.ring || 'molten'"
          :size="84"
          :image="avatar"
        />
        <div>
          <b>Player</b>
          <span class="bp-badge">{{ tr(selected.title) }}</span>
        </div>
      </div>
    </section>

    <section class="bp-box">
      <h3>{{ L.allFrames }}</h3>
      <div class="bp-gallery">
        <button
          v-for="item in frameGallery"
          :key="item.id"
          type="button"
          class="bp-pick"
          :class="{ on: frameView === item.id }"
          @click="frameView = item.id"
        >
          <RingFrame :ring="item.id" :size="72" :image="avatar" />
          <span>{{ tr(item.name) }}</span>
        </button>
      </div>
      <div class="bp-center">
        <RingFrame :ring="frameView" :size="200" :image="avatar" />
      </div>
    </section>

    <section class="bp-box">
      <h3>{{ L.allFoils }}</h3>
      <div class="bp-gallery">
        <button
          v-for="item in foils"
          :key="item.id"
          type="button"
          class="bp-pick"
          :class="{ on: foilView === item.id }"
          @click="foilView = item.id"
        >
          <FoilCard :image="img(foilCard)" :foil="item.id" :size="64" />
          <span>{{ tr(item.name) }}</span>
        </button>
      </div>
      <p class="bp-dim bp-sub">{{ L.pickCard }}</p>
      <div class="bp-cards">
        <button
          v-for="card in foilCards"
          :key="card"
          type="button"
          class="bp-card-pick"
          :class="{ on: foilCard === card }"
          @click="foilCard = card"
        >
          <img :src="img(card)" alt="" />
        </button>
      </div>
      <div class="bp-center">
        <FoilCard :image="img(foilCard)" :foil="foilView" :size="260" />
      </div>
    </section>

    <section class="bp-box">
      <h3>{{ L.allEmotes }}</h3>
      <div class="bp-gallery">
        <span
          v-for="key in emoteKeys"
          :key="key"
          class="bp-emote-tile"
          :title="tr(emoteNames[key])"
        >
          <span class="bp-svg bounce-hover" v-html="emoteSvg(key)"></span>
        </span>
      </div>
      <p class="bp-dim bp-credit">Fluent Emoji © Microsoft, MIT</p>
    </section>

    <div class="bp-grid">
      <section class="bp-box">
        <h3>{{ L.quests }}</h3>
        <ul class="bp-list">
          <li v-for="quest in quests" :key="quest.id">
            <div class="bp-row">
              <span>{{ tr(quest.text) }}</span>
              <b>+{{ quest.xp }} XP</b>
            </div>
            <div class="bp-bar small">
              <div
                class="bp-fill"
                :style="{ width: `${(quest.done / quest.goal) * 100}%` }"
              ></div>
            </div>
          </li>
        </ul>
      </section>
      <section class="bp-box">
        <h3>{{ L.achievements }}</h3>
        <ul class="bp-list">
          <li v-for="item in achievements" :key="item.id">
            <div class="bp-row">
              <span
                ><b>{{ tr(item.name) }}</b> · {{ tr(item.goal) }}</span
              >
              <span class="bp-reward">🎁 {{ tr(item.reward) }}</span>
            </div>
            <div class="bp-bar small">
              <div
                class="bp-fill gold"
                :style="{ width: `${(item.done / item.total) * 100}%` }"
              ></div>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { useDraftState } from "../../composables/useDraftState";
import { emoteBodies, emoteSvg } from "../../battlepass/emotes.js";
import RingFrame from "../../battlepass/RingFrame.vue";
import FoilCard from "../../battlepass/FoilCard.vue";

const { lang } = useDraftState();
const route = useRoute();
const XP_PER = 1000;
const STORE = "bp-test-v2";

const base = import.meta.env.BASE_URL || "/";
const img = (path) => encodeURI(`${base}${path}`.replace(/\/{2,}/g, "/"));
const avatar = img("images/sinbad.webp");
const t = (ua, en) => ({ ua, en });
const tr = (text) => (text ? text[lang.value] || text.en : "");

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
};
const saved = load();
if (route.query.lvl) saved.total = (Number(route.query.lvl) - 1) * XP_PER;
const total = ref(saved.total ?? 4200);
const equipped = reactive(saved.equipped || {});
const persist = () => {
  try {
    localStorage.setItem(
      STORE,
      JSON.stringify({ total: total.value, equipped }),
    );
  } catch {
    return;
  }
};
const level = computed(() =>
  Math.min(30, 1 + Math.floor(total.value / XP_PER)),
);
const xp = computed(() => (level.value >= 30 ? XP_PER : total.value % XP_PER));
const gain = (n) => {
  total.value += n;
  persist();
};
const reset = () => {
  total.value = 0;
  Object.keys(equipped).forEach((key) => delete equipped[key]);
  persist();
};

const frameGallery = [
  { id: "fire", name: t("Полум'я", "Flame") },
  { id: "plasma", name: t("Плазма", "Plasma") },
  { id: "aurora", name: t("Сяйво", "Aurora") },
  { id: "vortex", name: t("Безодня", "Void") },
  { id: "storm", name: t("Гроза", "Storm") },
  { id: "galaxy", name: t("Галактика", "Galaxy") },
  { id: "molten", name: t("Розплавлене золото", "Molten gold") },
  { id: "amethyst", name: t("Аметист", "Amethyst") },
  { id: "ice", name: t("Кришталевий лід", "Crystal ice") },
  { id: "ink", name: t("Чорнило", "Ink") },
];
const frameName = (id) => frameGallery.find((item) => item.id === id).name;

const foils = [
  { id: "foil-gold", name: t("Золото", "Gold") },
  { id: "foil-silver", name: t("Срібло", "Silver") },
  { id: "foil-holo", name: t("Голограма", "Holo") },
  { id: "foil-prism", name: t("Призма", "Prism") },
  { id: "foil-galaxy", name: t("Галактика", "Galaxy") },
  { id: "foil-frost", name: t("Іній", "Frost") },
  { id: "foil-emerald", name: t("Смарагд", "Emerald") },
  { id: "foil-crimson", name: t("Багрянець", "Crimson") },
  { id: "foil-storm", name: t("Гроза", "Storm") },
];
const foilName = (id) => foils.find((item) => item.id === id).name;
const foilCards = [
  "images/cards/Sinbad/commanding_impact.webp",
  "images/cards/Ciri/blink.webp",
  "images/cards/Medusa/a_momentary_glance.webp",
  "images/cards/Alice/drink_me.webp",
  "images/cards/King Arthur/command_the_storms.webp",
  "images/cards/Dracula/baptism_of_blood.webp",
];
const foilView = ref("foil-holo");
const foilCard = ref(foilCards[0]);
const frameView = ref("fire");

const emoteKeys = Object.keys(emoteBodies);
const emoteNames = {
  gg: t("GG", "GG"),
  lol: t("Регіт", "LOL"),
  mind: t("Шок", "Mind blown"),
  dice: t("Кубик", "Dice"),
  fire: t("Вогонь", "Fire"),
  clap: t("Оплески", "Clap"),
  hmm: t("Хм…", "Hmm…"),
  skull: t("Мені кінець", "I'm dead"),
  salute: t("Шана", "Salute"),
  cool: t("Круто", "Cool"),
};

const emote = (n, key, anim) => ({
  n,
  kind: "emote",
  emote: key,
  anim,
  title: t(`Смайлик «${emoteNames[key].ua}»`, `“${emoteNames[key].en}” emote`),
  note: t(
    "Надсилається в чат матчу одним натиском.",
    "Sent to the match chat with one tap.",
  ),
});
const frame = (n, ring) => ({
  n,
  kind: "frame",
  ring,
  title: t(`Рамка «${frameName(ring).ua}»`, `“${frameName(ring).en}” frame`),
  note: t(
    "Анімована рамка аватара в лобі й таблицях.",
    "Animated avatar frame in the lobby and leaderboards.",
  ),
});
const promo = (n, image, foil) => ({
  n,
  kind: "promo",
  image,
  foil,
  slot: image,
  title: t(
    `Промо-карта: ${foilName(foil).ua.toLowerCase()}`,
    `Promo card: ${foilName(foil).en.toLowerCase()}`,
  ),
  note: t(
    "Карта блищить і нахиляється за курсором.",
    "The card shines and tilts with your cursor.",
  ),
});
const alt = (n, baseImage, image, name) => ({
  n,
  kind: "alt",
  base: baseImage,
  image,
  slot: baseImage,
  title: t(`Альтернативний арт: ${name}`, `Alternative art: ${name}`),
  note: t(
    "Обирається в профілі. У ваших матчах карта виглядатиме так.",
    "Pick it in your profile. In your matches the card looks like this.",
  ),
});
const title = (n, ua, en, extra = {}) => ({
  n,
  kind: "title",
  title: t(ua, en),
  note: t(
    "Титул біля ніка в лобі й таблицях.",
    "A title next to your nick in the lobby and leaderboards.",
  ),
  ...extra,
});

const tiers = [
  emote(1, "gg", "bounce"),
  frame(2, "ink"),
  promo(3, "images/cards/Sinbad/commanding_impact.webp", "foil-gold"),
  alt(
    4,
    "images/cards/Shakespeare/horror.webp",
    "images/cards/Shakespeare/horror_3.webp",
    "Horror",
  ),
  emote(5, "lol", "shake"),
  frame(6, "ice"),
  title(7, "Сміливець", "Daredevil"),
  promo(8, "images/cards/Medusa/a_momentary_glance.webp", "foil-frost"),
  emote(9, "dice", "spin"),
  frame(10, "amethyst"),
  emote(11, "clap", "bounce"),
  promo(12, "images/cards/Alice/drink_me.webp", "foil-prism"),
  alt(
    13,
    "images/cards/Little Red/into_the_woods.webp",
    "images/cards/Little Red/into_the_woods_rose.webp",
    "Into the Woods",
  ),
  frame(14, "storm"),
  emote(15, "hmm", "tilt"),
  promo(16, "images/cards/Robin Hood/a_hunters_eye.webp", "foil-emerald"),
  frame(17, "plasma"),
  title(18, "Майстер колоди", "Deck Master"),
  promo(19, "images/cards/Dracula/baptism_of_blood.webp", "foil-crimson"),
  emote(20, "mind", "shake"),
  frame(21, "vortex"),
  promo(22, "images/cards/King Arthur/command_the_storms.webp", "foil-storm"),
  emote(23, "fire", "bounce"),
  frame(24, "galaxy"),
  emote(25, "skull", "tilt"),
  promo(26, "images/cards/Ciri/blink.webp", "foil-galaxy"),
  frame(27, "fire"),
  promo(28, "images/cards/Alice/drink_me.webp", "foil-silver"),
  emote(29, "cool", "bounce"),
  title(30, "Чемпіон грудня", "December Champion", {
    big: true,
    ring: "aurora",
    note: t(
      "Ексклюзив сезону: титул і рамка «Сяйво».",
      "Season exclusive: a title and the “Aurora” frame.",
    ),
  }),
];
const selected = ref(
  tiers.find((item) => item.n === Number(route.query.tier)) ||
    tiers.find((item) => item.kind === "frame"),
);

const slotOf = (item) =>
  ["frame", "title"].includes(item.kind) ? item.kind : item.slot;
const isEquipped = (item) => equipped[slotOf(item)] === item.n;
const equip = (item) => {
  const slot = slotOf(item);
  if (equipped[slot] === item.n) delete equipped[slot];
  else equipped[slot] = item.n;
  persist();
};

const quests = [
  {
    id: 1,
    text: t("Зіграйте 3 партії за стрільця", "Play 3 games with a ranged hero"),
    done: 2,
    goal: 3,
    xp: 300,
  },
  {
    id: 2,
    text: t("Переможіть на Hell's Kitchen", "Win on Hell's Kitchen"),
    done: 0,
    goal: 1,
    xp: 250,
  },
  {
    id: 3,
    text: t("Пройдіть 2 поверхи роглайку", "Clear 2 roguelike floors"),
    done: 1,
    goal: 2,
    xp: 200,
  },
];
const achievements = [
  {
    id: 1,
    name: t("Мандрівник", "Wanderer"),
    goal: t("перемогти 10 героями", "win with 10 heroes"),
    done: 6,
    total: 10,
    reward: t("рамка «Кришталевий лід»", "“Crystal ice” frame"),
  },
  {
    id: 2,
    name: t("Недоторканний", "Untouchable"),
    goal: t("роглайк без поразок", "roguelike without a loss"),
    done: 0,
    total: 1,
    reward: t("промо-карта", "promo card"),
  },
  {
    id: 3,
    name: t("Шоумен", "Showman"),
    goal: t("5 перемог онлайн", "5 online wins"),
    done: 3,
    total: 5,
    reward: t("смайлик «Оплески»", "“Clap” emote"),
  },
];

const L = computed(() =>
  lang.value === "ua"
    ? {
        test: "Тестова сторінка: прогрес не справжній, кнопки +XP для перевірки",
        title: "Бойова перепустка",
        season: "Сезон: грудень 2026",
        daysLeft: "до кінця 6 днів",
        reset: "Скинути",
        tier: "Рівень",
        kinds: {
          alt: "Арт карти",
          promo: "Промо",
          emote: "Смайлик",
          frame: "Рамка",
          title: "Титул",
        },
        equip: "Обрати",
        equipped: "Обрано ✓",
        locked: "Ще закрито",
        standard: "Звичайна",
        alternative: "Альтернативна",
        promoHint: "Наведіть або проведіть пальцем",
        you: "Ви",
        allFrames: "Усі рамки",
        allFoils: "Усі види фольги",
        pickCard: "Карта для перегляду:",
        allEmotes: "Усі смайлики",
        quests: "Завдання тижня",
        achievements: "Ачивки з нагородами",
      }
    : {
        test: "Test page: progress is fake, use the +XP buttons to try it",
        title: "Battle pass",
        season: "Season: December 2026",
        daysLeft: "6 days left",
        reset: "Reset",
        tier: "Tier",
        kinds: {
          alt: "Card art",
          promo: "Promo",
          emote: "Emote",
          frame: "Frame",
          title: "Title",
        },
        equip: "Equip",
        equipped: "Equipped ✓",
        locked: "Locked",
        standard: "Standard",
        alternative: "Alternative",
        promoHint: "Hover or drag your finger",
        you: "You",
        allFrames: "All frames",
        allFoils: "All foils",
        pickCard: "Card to preview:",
        allEmotes: "All emotes",
        quests: "Weekly quests",
        achievements: "Achievements with rewards",
      },
);
</script>

<style scoped>
.bp {
  max-width: 1080px;
  padding: 20px 16px 60px;
  color: var(--text-main, #f8fafc);
}
.bp-tag {
  display: inline-block;
  margin: 0 0 12px;
  padding: 4px 10px;
  font-size: 0.8rem;
  color: #fde68a;
  background: rgba(250, 204, 21, 0.12);
  border: 1px solid rgba(250, 204, 21, 0.35);
  border-radius: 99px;
}
.bp-dim {
  margin: 2px 0 0;
  font-size: 0.85rem;
  color: var(--text-dim, #94a3b8);
}
.bp-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 18px;
}
.bp-head h1 {
  margin: 0;
  font-size: 2rem;
}
.bp-level {
  display: grid;
  grid-template-columns: auto 220px auto;
  align-items: center;
  gap: 6px 12px;
}
.bp-lvl-num {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  font-size: 1.3rem;
  font-weight: 900;
  background: linear-gradient(135deg, #f59e0b, #b45309);
  border-radius: 12px;
}
.bp-bar {
  height: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 99px;
}
.bp-bar.small {
  height: 7px;
  margin-top: 6px;
}
.bp-fill {
  height: 100%;
  background: linear-gradient(90deg, #38bdf8, #818cf8);
  border-radius: inherit;
  transition: width 0.4s;
}
.bp-fill.gold {
  background: linear-gradient(90deg, #fbbf24, #f97316);
}
.bp-sim {
  display: flex;
  gap: 6px;
  grid-column: 1 / -1;
}
.bp-sim button,
.bp-btn {
  min-height: 34px;
  padding: 0 12px;
  color: inherit;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 9px;
  cursor: pointer;
}
.bp-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.bp-track {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 6px 2px 12px;
}
.bp-tier {
  position: relative;
  flex: 0 0 84px;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 8px 4px;
  color: inherit;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  cursor: pointer;
  opacity: 0.6;
}
.bp-tier.open {
  opacity: 1;
  border-color: rgba(56, 189, 248, 0.5);
}
.bp-tier.chosen {
  outline: 2px solid #fbbf24;
}
.bp-tier.big {
  flex-basis: 110px;
  background: linear-gradient(
    160deg,
    rgba(245, 158, 11, 0.25),
    rgba(15, 23, 42, 0.9)
  );
}
.bp-tier-n {
  font-size: 0.75rem;
  color: var(--text-dim, #94a3b8);
}
.bp-tier-ico {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
}
.bp-tier-ico img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
}
.bp-tier-title {
  font-size: 1.3rem;
  font-weight: 900;
  color: #fbbf24;
}
.bp-tier-kind {
  font-size: 0.7rem;
}
.bp-lock {
  position: absolute;
  top: 4px;
  right: 6px;
  font-size: 0.75rem;
}
.bp-box {
  margin: 8px 0 16px;
  padding: 18px;
  background: rgba(15, 23, 42, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}
.bp-box h3 {
  margin: 0 0 12px;
}
.bp-box-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}
.bp-box-head h2 {
  margin: 4px 0;
}
.bp-compare {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
  flex-wrap: wrap;
}
.bp-compare figure {
  margin: 0;
  text-align: center;
}
.bp-compare figcaption {
  margin-top: 8px;
  font-size: 0.85rem;
  color: var(--text-dim, #94a3b8);
}
.bp-arrow {
  font-size: 1.6rem;
  color: #64748b;
}
.bp-card {
  display: block;
  width: 200px;
  border-radius: 12px;
}
.bp-center {
  display: grid;
  place-items: center;
  padding: 16px;
}
.bp-svg {
  display: block;
  width: 100%;
  height: 100%;
}
.bp-svg :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
.bp-chat {
  margin-top: 14px;
}
.bp-chat-msg {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: rgba(30, 41, 59, 0.9);
  border-radius: 14px 14px 14px 4px;
}
.bp-emote {
  width: 72px;
  height: 72px;
}
.bounce {
  animation: bp-bounce 1s ease-in-out infinite;
}
.shake {
  animation: bp-shake 0.6s ease-in-out infinite;
}
.spin {
  animation: bp-spin 2.4s linear infinite;
}
.tilt {
  animation: bp-tilt 1.6s ease-in-out infinite;
}
.bounce-hover:hover {
  animation: bp-bounce 0.8s ease-in-out infinite;
}
@keyframes bp-bounce {
  50% {
    transform: translateY(-8px) scale(1.06);
  }
}
@keyframes bp-shake {
  25% {
    transform: rotate(-10deg);
  }
  75% {
    transform: rotate(10deg);
  }
}
@keyframes bp-spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes bp-tilt {
  50% {
    transform: rotate(-12deg) scale(1.05);
  }
}
.bp-title-demo {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
}
.bp-title-demo div {
  display: grid;
  gap: 4px;
}
.bp-badge {
  padding: 3px 10px;
  font-size: 0.85rem;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(90deg, #fde68a, #f59e0b, #fde68a);
  background-size: 200% 100%;
  border-radius: 99px;
  animation: bp-sweep 3s linear infinite;
}
@keyframes bp-sweep {
  to {
    background-position: 200% 0;
  }
}
.bp-gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.bp-pick {
  display: grid;
  justify-items: center;
  gap: 6px;
  min-width: 92px;
  padding: 8px;
  font-size: 0.8rem;
  color: inherit;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  cursor: pointer;
}
.bp-pick.on,
.bp-card-pick.on {
  border-color: #fbbf24;
  background: rgba(251, 191, 36, 0.12);
}
.bp-sub {
  margin-top: 14px;
}
.bp-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}
.bp-card-pick {
  padding: 3px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  cursor: pointer;
}
.bp-card-pick img {
  display: block;
  width: 44px;
  border-radius: 5px;
}
.bp-emote-tile {
  width: 64px;
  height: 64px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 14px;
}
.bp-credit {
  margin-top: 10px;
  font-size: 0.72rem;
}
.bp-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.bp-list {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.bp-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.bp-reward {
  font-size: 0.8rem;
  color: #fde68a;
  white-space: nowrap;
}
@media (max-width: 720px) {
  .bp-grid {
    grid-template-columns: 1fr;
  }
  .bp-level {
    grid-template-columns: auto 1fr auto;
  }
  .bp-row {
    flex-direction: column;
  }
}
</style>

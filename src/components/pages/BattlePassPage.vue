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
        <div class="bp-lvl-bar">
          <div
            class="bp-lvl-fill"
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
          <span
            v-else-if="tier.kind === 'frame'"
            class="bp-ring mini"
            :class="tier.ring"
          >
            <img :src="img('images/sinbad.webp')" alt="" />
          </span>
          <img v-else-if="tier.thumb" :src="tier.thumb" alt="" />
          <span v-else>{{ tier.icon }}</span>
        </span>
        <span class="bp-tier-kind">{{ L.kinds[tier.kind] }}</span>
        <span v-if="tier.n > level" class="bp-lock" aria-hidden="true">🔒</span>
      </button>
    </section>

    <section v-if="selected" class="bp-preview">
      <div class="bp-preview-head">
        <div>
          <p class="bp-dim">
            {{ L.tier }} {{ selected.n }} · {{ L.kinds[selected.kind] }}
          </p>
          <h2>{{ selected.title[lang] || selected.title.en }}</h2>
          <p class="bp-dim">{{ selected.note[lang] || selected.note.en }}</p>
        </div>
        <button
          v-if="equippable(selected)"
          type="button"
          class="bp-equip"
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
          <div
            class="bp-foil"
            :class="selected.foil"
            @pointermove="tilt"
            @pointerleave="untilt"
          >
            <img :src="img(selected.image)" alt="" class="bp-card" />
            <span class="bp-foil-shine"></span>
            <span class="bp-foil-glare"></span>
          </div>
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
        <div class="bp-emote-row">
          <button
            v-for="item in emotes"
            :key="item.n"
            type="button"
            class="bp-emote-pick"
            :class="{ off: item.n > level, on: item.n === selected.n }"
            @click="selected = item"
          >
            <span class="bp-svg" v-html="emoteSvg(item.emote)"></span>
          </button>
        </div>
      </div>

      <div v-else-if="selected.kind === 'back'" class="bp-compare">
        <figure>
          <img
            :src="img('images/cards/card_back.webp')"
            alt=""
            class="bp-card"
          />
          <figcaption>{{ L.standard }}</figcaption>
        </figure>
        <span class="bp-arrow">→</span>
        <figure>
          <div
            class="bp-foil"
            :class="selected.foil"
            @pointermove="tilt"
            @pointerleave="untilt"
          >
            <img
              :src="img('images/cards/card_back.webp')"
              alt=""
              class="bp-card"
            />
            <span class="bp-back-pattern" :class="selected.pattern"></span>
            <span class="bp-foil-shine"></span>
            <span class="bp-foil-glare"></span>
          </div>
          <figcaption>{{ L.backHint }}</figcaption>
        </figure>
      </div>

      <div v-else-if="selected.kind === 'frame'" class="bp-frame-demo">
        <span class="bp-ring" :class="selected.ring">
          <img :src="img('images/sinbad.webp')" alt="" />
        </span>
        <div class="bp-frame-row">
          <button
            v-for="item in frames"
            :key="item.n"
            type="button"
            class="bp-frame-pick"
            :class="{ off: item.n > level, on: item.n === selected.n }"
            @click="selected = item"
          >
            <span class="bp-ring mini" :class="item.ring">
              <img :src="img('images/sinbad.webp')" alt="" />
            </span>
          </button>
        </div>
      </div>

      <div v-else-if="selected.kind === 'title'" class="bp-title-demo">
        <span class="bp-ring mid" :class="selected.ring || 'ring-plain'">
          <img :src="img('images/hamlet.webp')" alt="" />
        </span>
        <div>
          <b>Player</b>
          <span class="bp-title-badge">{{
            selected.title[lang] || selected.title.en
          }}</span>
        </div>
      </div>
    </section>

    <div class="bp-grid">
      <section class="bp-panel">
        <h3>{{ L.quests }}</h3>
        <ul class="bp-quests">
          <li v-for="quest in quests" :key="quest.id">
            <div class="bp-quest-top">
              <span>{{ quest.text[lang] || quest.text.en }}</span>
              <b>+{{ quest.xp }} XP</b>
            </div>
            <div class="bp-lvl-bar small">
              <div
                class="bp-lvl-fill"
                :style="{ width: `${(quest.done / quest.goal) * 100}%` }"
              ></div>
            </div>
            <span class="bp-dim">{{ quest.done }} / {{ quest.goal }}</span>
          </li>
        </ul>
      </section>

      <section class="bp-panel">
        <h3>{{ L.sources }}</h3>
        <ul class="bp-sources">
          <li v-for="item in L.sourceList" :key="item[0]">
            <span>{{ item[0] }}</span><b>{{ item[1] }}</b>
          </li>
        </ul>
      </section>

      <section class="bp-panel wide">
        <h3>{{ L.achievements }}</h3>
        <ul class="bp-ach">
          <li v-for="item in achievementRewards" :key="item.id">
            <span class="bp-ach-ico">{{ item.icon }}</span>
            <div>
              <b>{{ item.name[lang] || item.name.en }}</b>
              <p class="bp-dim">{{ item.goal[lang] || item.goal.en }}</p>
              <div class="bp-lvl-bar small">
                <div
                  class="bp-lvl-fill gold"
                  :style="{ width: `${(item.done / item.total) * 100}%` }"
                ></div>
              </div>
            </div>
            <span class="bp-ach-reward"
              >🎁 {{ item.reward[lang] || item.reward.en }}</span
            >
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
import { emoteSvg } from "../../battlepass/emotes.js";

const { lang } = useDraftState();
const XP_PER = 1000;
const STORE = "bp-test-v1";

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
};
const route = useRoute();
const saved = load();
if (route.query.lvl) saved.total = (Number(route.query.lvl) - 1) * 1000;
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

const base = import.meta.env.BASE_URL || "/";
const img = (path) => encodeURI(`${base}${path}`.replace(/\/{2,}/g, "/"));

const t = (ua, en) => ({ ua, en });
const emote = (n, key, anim, ua, en) => ({
  n,
  kind: "emote",
  emote: key,
  anim,
  title: t(`Смайлик «${ua}»`, `“${en}” emote`),
  note: t(
    "Надсилається в чат матчу одним натиском.",
    "Sent to the match chat with one tap.",
  ),
});
const frame = (n, ring, ua, en, noteUa, noteEn) => ({
  n,
  kind: "frame",
  ring,
  title: t(`Рамка «${ua}»`, `“${en}” frame`),
  note: t(noteUa, noteEn),
});
const promo = (n, image, foil, ua, en) => ({
  n,
  kind: "promo",
  image,
  foil,
  slot: image,
  title: t(`Промо-карта: ${ua}`, `Promo card: ${en}`),
  note: t(
    "Карта блищить і нахиляється за курсором.",
    "The card shines and tilts with your cursor.",
  ),
});
const titleReward = (n, ua, en, extra = {}) => ({
  n,
  kind: "title",
  title: t(ua, en),
  note: t(
    "Титул біля ніка в лобі й таблицях.",
    "A title next to your nick in the lobby and leaderboards.",
  ),
  ...extra,
});
const back = (n, pattern, foil, ua, en) => ({
  n,
  kind: "back",
  pattern,
  foil,
  title: t(`Сорочка карт «${ua}»`, `“${en}” card back`),
  note: t(
    "Так вашу колоду бачить суперник.",
    "This is how the opponent sees your deck.",
  ),
});
const alt = (n, base, image, slot, name) => ({
  n,
  kind: "alt",
  base,
  image,
  slot,
  title: t(`Альтернативний арт: ${name}`, `Alternative art: ${name}`),
  note: t(
    "Обирається в профілі. У ваших матчах карта виглядатиме так.",
    "Pick it in your profile. In your matches the card looks like this.",
  ),
});
const rewards = [
  emote(1, "gg", "bounce", "GG", "GG"),
  frame(
    2,
    "ring-ember",
    "Жар",
    "Ember",
    "Вогняне кільце, що повільно обертається.",
    "A slowly spinning ring of fire.",
  ),
  promo(
    3,
    "images/cards/Sinbad/commanding_impact.webp",
    "foil-gold",
    "золота фольга",
    "gold foil",
  ),
  alt(
    4,
    "images/cards/Shakespeare/horror.webp",
    "images/cards/Shakespeare/horror_3.webp",
    "horror",
    "Horror",
  ),
  emote(5, "stone", "shake", "Скам'янів", "Petrified"),
  frame(
    6,
    "ring-frost",
    "Іній",
    "Frost",
    "Крижані уламки по колу.",
    "Ice shards around the edge.",
  ),
  titleReward(7, "Сміливець", "Daredevil"),
  promo(
    8,
    "images/cards/Medusa/a_momentary_glance.webp",
    "foil-frost",
    "крижана фольга",
    "frost foil",
  ),
  back(9, "pat-stars", "foil-holo", "Зоряне небо", "Starry sky"),
  frame(
    10,
    "ring-toxic",
    "Отрута",
    "Toxic",
    "Зелене кільце з бульбашками.",
    "A bubbling green ring.",
  ),
  emote(11, "dice", "spin", "Пощастило", "Lucky roll"),
  promo(
    12,
    "images/cards/Alice/drink_me.webp",
    "foil-holo",
    "голограма",
    "holo",
  ),
  alt(
    13,
    "images/cards/Little Red/into_the_woods.webp",
    "images/cards/Little Red/into_the_woods_rose.webp",
    "woods",
    "Into the Woods",
  ),
  frame(
    14,
    "ring-storm",
    "Гроза",
    "Storm",
    "Іскри, що бігають по колу.",
    "Sparks running around the edge.",
  ),
  emote(15, "foot", "dash", "Тікаю", "Running away"),
  promo(
    16,
    "images/cards/Robin Hood/a_hunters_eye.webp",
    "foil-emerald",
    "смарагдова фольга",
    "emerald foil",
  ),
  frame(
    17,
    "ring-royal",
    "Корона",
    "Royal",
    "Золото з самоцвітами.",
    "Gold with gems.",
  ),
  titleReward(18, "Майстер колоди", "Deck Master"),
  promo(
    19,
    "images/cards/Dracula/baptism_of_blood.webp",
    "foil-crimson",
    "багряна фольга",
    "crimson foil",
  ),
  emote(20, "fangs", "bounce", "Ням", "Yum"),
  frame(
    21,
    "ring-void",
    "Безодня",
    "Void",
    "Темний вир, що затягує погляд.",
    "A dark swirl that pulls you in.",
  ),
  promo(
    22,
    "images/cards/King Arthur/command_the_storms.webp",
    "foil-storm",
    "грозова фольга",
    "storm foil",
  ),
  back(23, "pat-gold", "foil-gold", "Золото", "Gold"),
  frame(
    24,
    "ring-runes",
    "Руни",
    "Runes",
    "Кільце рун, що світяться.",
    "A ring of glowing runes.",
  ),
  emote(25, "hmm", "tilt", "Хм…", "Hmm…"),
  promo(
    26,
    "images/cards/Achilles/battle_frenzy.webp",
    "foil-gold",
    "золота фольга",
    "gold foil",
  ),
  frame(
    27,
    "ring-blood",
    "Кривавий місяць",
    "Blood moon",
    "Багряне сяйво, що пульсує.",
    "A pulsing crimson glow.",
  ),
  promo(28, "images/cards/Ciri/blink.webp", "foil-holo", "голограма", "holo"),
  frame(
    29,
    "ring-stars",
    "Сузір'я",
    "Constellation",
    "Зірки, що кружляють навколо.",
    "Stars circling around.",
  ),
  titleReward(30, "Чемпіон грудня", "December Champion", {
    big: true,
    ring: "ring-aurora",
    note: t(
      "Ексклюзив сезону: титул і рамка «Сяйво».",
      "Season exclusive: a title and the “Aurora” frame.",
    ),
  }),
];
const tiers = rewards.map((reward) => ({
  ...reward,
  thumb:
    reward.kind === "alt" || reward.kind === "promo"
      ? img(reward.image)
      : reward.kind === "back"
        ? img("images/cards/card_back.webp")
        : null,
  icon: reward.kind === "title" ? "👑" : "",
}));
const frames = tiers.filter((item) => item.kind === "frame");
const emotes = tiers.filter((item) => item.kind === "emote");
const selected = ref(
  tiers.find((item) => item.n === Number(route.query.tier)) ||
    tiers.find((item) => item.kind === "promo"),
);

const equippable = (item) =>
  ["alt", "promo", "frame", "title", "back"].includes(item.kind);
const slotOf = (item) =>
  ["frame", "title", "back"].includes(item.kind) ? item.kind : item.slot;
const isEquipped = (item) => equipped[slotOf(item)] === item.n;
const equip = (item) => {
  const slot = slotOf(item);
  if (equipped[slot] === item.n) delete equipped[slot];
  else equipped[slot] = item.n;
  persist();
};

const tilt = (event) => {
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  event.currentTarget.style.setProperty("--mx", `${x * 100}%`);
  event.currentTarget.style.setProperty("--my", `${y * 100}%`);
  event.currentTarget.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
  event.currentTarget.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
};
const untilt = (event) => {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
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
    text: t("Перемогти на Hell's Kitchen", "Win on Hell's Kitchen"),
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

const achievementRewards = [
  {
    id: "wanderer",
    icon: "🧭",
    name: t("Мандрівник", "Wanderer"),
    goal: t("Перемогти 10 різними героями", "Win with 10 different heroes"),
    done: 6,
    total: 10,
    reward: t("Рамка «Мандрівник»", "“Wanderer” frame"),
  },
  {
    id: "untouchable",
    icon: "🛡️",
    name: t("Недоторканний", "Untouchable"),
    goal: t(
      "Пройти роглайк, не втративши жодного бою",
      "Clear the roguelike without losing a fight",
    ),
    done: 0,
    total: 1,
    reward: t("Промо-карта з фольгою", "Foil promo card"),
  },
  {
    id: "showman",
    icon: "🎭",
    name: t("Шоумен", "Showman"),
    goal: t("Виграти 5 матчів онлайн", "Win 5 online matches"),
    done: 3,
    total: 5,
    reward: t("Смайлик «👏»", "“👏” emote"),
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
          back: "Сорочка",
        },
        equip: "Обрати",
        equipped: "Обрано ✓",
        locked: "Ще закрито",
        standard: "Звичайна",
        alternative: "Альтернативна",
        promoHint: "Наведіть або проведіть пальцем",
        backHint: "Так вашу колоду бачить суперник",
        you: "Ви",
        quests: "Завдання тижня",
        sources: "Звідки досвід",
        sourceList: [
          ["Партія (будь-який режим)", "+60"],
          ["Перемога", "+40"],
          ["Перша перемога дня", "+200"],
          ["Ачивка", "+150–500"],
          ["Партії з ботом після 5-ї за день", "×0.25"],
        ],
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
          back: "Card back",
        },
        equip: "Equip",
        equipped: "Equipped ✓",
        locked: "Locked",
        standard: "Standard",
        alternative: "Alternative",
        promoHint: "Hover or drag your finger",
        backHint: "How the opponent sees your deck",
        you: "You",
        quests: "Weekly quests",
        sources: "Where XP comes from",
        sourceList: [
          ["A game (any mode)", "+60"],
          ["A win", "+40"],
          ["First win of the day", "+200"],
          ["An achievement", "+150–500"],
          ["Bot games after the 5th a day", "×0.25"],
        ],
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
.bp-lvl-bar {
  height: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 99px;
}
.bp-lvl-bar.small {
  height: 7px;
  margin-top: 6px;
}
.bp-lvl-fill {
  height: 100%;
  background: linear-gradient(90deg, #38bdf8, #818cf8);
  border-radius: inherit;
  transition: width 0.4s;
}
.bp-lvl-fill.gold {
  background: linear-gradient(90deg, #fbbf24, #f97316);
}
.bp-sim {
  display: flex;
  gap: 6px;
  grid-column: 1 / -1;
}
.bp-sim button,
.bp-equip {
  min-height: 34px;
  padding: 0 12px;
  color: inherit;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 9px;
  cursor: pointer;
}
.bp-track {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 6px 2px 12px;
  scroll-snap-type: x proximity;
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
  scroll-snap-align: start;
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
  font-size: 1.6rem;
}
.bp-tier-ico img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
  object-fit: cover;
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
.bp-preview {
  margin: 8px 0 20px;
  padding: 18px;
  background: rgba(15, 23, 42, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}
.bp-preview-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}
.bp-preview-head h2 {
  margin: 4px 0;
}
.bp-equip:disabled {
  opacity: 0.5;
  cursor: default;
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
.bp-foil {
  --mx: 50%;
  --my: 50%;
  --rx: 0deg;
  --ry: 0deg;
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  transform: perspective(700px) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 0.15s;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  touch-action: none;
}
.bp-foil-shine,
.bp-foil-glare {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.foil-holo .bp-foil-shine {
  background: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 0, 128, 0.35) 30%,
    rgba(255, 200, 0, 0.35) 40%,
    rgba(0, 255, 170, 0.35) 50%,
    rgba(0, 160, 255, 0.35) 60%,
    rgba(170, 0, 255, 0.35) 70%,
    transparent 80%
  );
  background-size: 250% 250%;
  background-position: var(--mx) var(--my);
  mix-blend-mode: color-dodge;
  animation: bp-sweep 4s linear infinite;
}
.foil-gold .bp-foil-shine {
  background: linear-gradient(
    120deg,
    transparent 30%,
    rgba(255, 215, 120, 0.55) 45%,
    rgba(255, 250, 220, 0.8) 50%,
    rgba(255, 200, 90, 0.55) 55%,
    transparent 70%
  );
  background-size: 300% 300%;
  background-position: var(--mx) var(--my);
  mix-blend-mode: overlay;
  animation: bp-sweep 3s linear infinite;
}
.bp-foil-glare {
  background: radial-gradient(
    circle at var(--mx) var(--my),
    rgba(255, 255, 255, 0.45),
    transparent 45%
  );
  mix-blend-mode: soft-light;
}
.foil-gold {
  box-shadow:
    0 0 0 2px rgba(251, 191, 36, 0.7),
    0 10px 30px rgba(0, 0, 0, 0.5);
}
@keyframes bp-sweep {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 250% 50%;
  }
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
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 50%;
  border: 2px solid #fbbf24;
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
@keyframes bp-bounce {
  50% {
    transform: translateY(-8px);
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
.bp-emote-row {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
.bp-emote-pick {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 6px;
  color: inherit;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  cursor: pointer;
}
.bp-emote-pick img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 50%;
}
.bp-emote-pick.off {
  filter: grayscale(1);
  opacity: 0.5;
}
.bp-frame-demo,
.bp-xp-demo {
  display: grid;
  place-items: center;
  padding: 20px;
  font-size: 3rem;
}
.bp-ring {
  position: relative;
  display: grid;
  place-items: center;
  width: 148px;
  height: 148px;
  border-radius: 50%;
}
.bp-ring::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  animation: bp-spin 3s linear infinite;
}
.ring-ember::before {
  background: conic-gradient(#f97316, #fde047, #dc2626, #f97316);
  filter: drop-shadow(0 0 10px rgba(249, 115, 22, 0.7));
}
.ring-aurora::before {
  background: conic-gradient(#22d3ee, #a78bfa, #34d399, #f472b6, #22d3ee);
  filter: drop-shadow(0 0 12px rgba(167, 139, 250, 0.7));
}
.bp-ring img {
  position: relative;
  width: 118px;
  height: 118px;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid #0f172a;
}
.bp-title-demo {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
}
.bp-title-demo img {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 50%;
}
.bp-title-demo div {
  display: grid;
  gap: 4px;
}
.bp-title-badge {
  padding: 3px 10px;
  font-size: 0.85rem;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(90deg, #fde68a, #f59e0b, #fde68a);
  background-size: 200% 100%;
  border-radius: 99px;
  animation: bp-sweep 3s linear infinite;
}
.bp-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.bp-panel {
  padding: 16px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
}
.bp-panel.wide {
  grid-column: 1 / -1;
}
.bp-panel h3 {
  margin: 0 0 10px;
}
.bp-quests,
.bp-sources,
.bp-ach {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.bp-quest-top,
.bp-sources li {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.bp-ach li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
}
.bp-ach-ico {
  font-size: 1.8rem;
}
.bp-ach-reward {
  font-size: 0.85rem;
  color: #fde68a;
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
.bp-emote {
  width: 72px;
  height: 72px;
  border: 0;
  border-radius: 0;
}
.bp-emote-pick {
  width: 56px;
  height: 56px;
}
.bp-emote-pick.on,
.bp-frame-pick.on {
  border-color: #fbbf24;
  background: rgba(251, 191, 36, 0.12);
}
.dash {
  animation: bp-dash 0.9s ease-in-out infinite;
}
.tilt {
  animation: bp-tiltz 1.6s ease-in-out infinite;
}
@keyframes bp-dash {
  50% {
    transform: translateX(8px);
  }
}
@keyframes bp-tiltz {
  50% {
    transform: rotate(-12deg) scale(1.05);
  }
}
.bp-ring.mini {
  width: 44px;
  height: 44px;
}
.bp-ring.mini img {
  width: 36px;
  height: 36px;
  border-width: 2px;
}
.bp-ring.mid {
  width: 76px;
  height: 76px;
}
.bp-ring.mid img {
  width: 64px;
  height: 64px;
}
.bp-ring.mini::after,
.bp-ring.mid::after {
  display: none;
}
.bp-frame-demo {
  gap: 16px;
}
.bp-frame-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.bp-frame-pick {
  padding: 6px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  cursor: pointer;
}
.bp-frame-pick.off {
  filter: grayscale(1);
  opacity: 0.45;
}
.ring-plain::before {
  background: #334155;
  animation: none;
}
.ring-frost::before {
  background: repeating-conic-gradient(
    #e0f2fe 0 6deg,
    #7dd3fc 6deg 14deg,
    #0ea5e9 14deg 18deg,
    #e0f2fe 18deg 24deg
  );
  filter: drop-shadow(0 0 10px rgba(125, 211, 252, 0.8));
  animation-duration: 12s;
}
.ring-toxic::before {
  background: conic-gradient(#14532d, #4ade80, #a3e635, #16a34a, #14532d);
  filter: drop-shadow(0 0 12px rgba(74, 222, 128, 0.8));
  animation:
    bp-spin 4s linear infinite,
    bp-pulse 1.4s ease-in-out infinite;
}
.ring-storm::before {
  background: repeating-conic-gradient(
    #1e3a8a 0 10deg,
    #93c5fd 10deg 12deg,
    #facc15 12deg 13deg,
    #1e3a8a 13deg 30deg
  );
  filter: drop-shadow(0 0 10px rgba(147, 197, 253, 0.9));
  animation-duration: 1.2s;
}
.ring-royal::before {
  background: conic-gradient(
    #fde68a,
    #b45309 10%,
    #dc2626 12%,
    #fde68a 14%,
    #b45309 35%,
    #2563eb 37%,
    #fde68a 39%,
    #b45309 60%,
    #16a34a 62%,
    #fde68a 64%,
    #b45309 85%,
    #fde68a
  );
  filter: drop-shadow(0 0 8px rgba(253, 230, 138, 0.8));
  animation-duration: 10s;
}
.ring-void::before {
  background: conic-gradient(#000, #4c1d95, #000, #7e22ce, #000);
  filter: drop-shadow(0 0 14px rgba(126, 34, 206, 0.9));
  animation-duration: 2s;
  animation-direction: reverse;
}
.ring-runes::before {
  background: repeating-conic-gradient(
    #0f172a 0 8deg,
    #38bdf8 8deg 10deg,
    #0f172a 10deg 16deg,
    #a78bfa 16deg 17deg
  );
  filter: drop-shadow(0 0 10px rgba(56, 189, 248, 0.8));
  animation-duration: 16s;
}
.ring-blood::before {
  background: radial-gradient(circle, #7f1d1d 55%, #dc2626 70%, #450a0a 100%);
  filter: drop-shadow(0 0 14px rgba(220, 38, 38, 0.9));
  animation: bp-pulse 1.8s ease-in-out infinite;
}
.ring-stars::before {
  background:
    radial-gradient(circle at 50% 4%, #fff 0 3%, transparent 4%),
    radial-gradient(circle at 96% 50%, #fde68a 0 3%, transparent 4%),
    radial-gradient(circle at 50% 96%, #fff 0 2.5%, transparent 3.5%),
    radial-gradient(circle at 4% 50%, #c4b5fd 0 3%, transparent 4%),
    radial-gradient(circle at 18% 18%, #fff 0 2%, transparent 3%),
    radial-gradient(circle at 82% 82%, #fff 0 2%, transparent 3%),
    radial-gradient(circle, #1e1b4b 60%, #312e81 100%);
  filter: drop-shadow(0 0 10px rgba(196, 181, 253, 0.7));
  animation-duration: 8s;
}
@keyframes bp-pulse {
  50% {
    filter: drop-shadow(0 0 22px rgba(255, 255, 255, 0.5)) brightness(1.3);
  }
}
.foil-frost .bp-foil-shine {
  background: linear-gradient(
    120deg,
    transparent 25%,
    rgba(186, 230, 253, 0.6) 42%,
    rgba(255, 255, 255, 0.85) 50%,
    rgba(125, 211, 252, 0.6) 58%,
    transparent 75%
  );
  background-size: 300% 300%;
  mix-blend-mode: screen;
  animation: bp-sweep 3.5s linear infinite;
}
.foil-emerald .bp-foil-shine {
  background: linear-gradient(
    120deg,
    transparent 25%,
    rgba(52, 211, 153, 0.55) 42%,
    rgba(236, 253, 245, 0.8) 50%,
    rgba(16, 185, 129, 0.55) 58%,
    transparent 75%
  );
  background-size: 300% 300%;
  mix-blend-mode: overlay;
  animation: bp-sweep 3.5s linear infinite;
}
.foil-crimson .bp-foil-shine {
  background: linear-gradient(
    120deg,
    transparent 25%,
    rgba(248, 113, 113, 0.6) 42%,
    rgba(254, 226, 226, 0.8) 50%,
    rgba(220, 38, 38, 0.6) 58%,
    transparent 75%
  );
  background-size: 300% 300%;
  mix-blend-mode: overlay;
  animation: bp-sweep 3.5s linear infinite;
}
.foil-storm .bp-foil-shine {
  background:
    linear-gradient(
      100deg,
      transparent 40%,
      rgba(191, 219, 254, 0.9) 48%,
      transparent 52%
    ),
    linear-gradient(
      120deg,
      transparent 20%,
      rgba(99, 102, 241, 0.45) 50%,
      transparent 80%
    );
  background-size:
    300% 300%,
    250% 250%;
  mix-blend-mode: screen;
  animation: bp-sweep 1.6s linear infinite;
}
.foil-frost {
  box-shadow:
    0 0 0 2px rgba(125, 211, 252, 0.7),
    0 10px 30px rgba(0, 0, 0, 0.5);
}
.foil-emerald {
  box-shadow:
    0 0 0 2px rgba(52, 211, 153, 0.7),
    0 10px 30px rgba(0, 0, 0, 0.5);
}
.foil-crimson {
  box-shadow:
    0 0 0 2px rgba(248, 113, 113, 0.7),
    0 10px 30px rgba(0, 0, 0, 0.5);
}
.foil-storm {
  box-shadow:
    0 0 0 2px rgba(147, 197, 253, 0.8),
    0 10px 30px rgba(0, 0, 0, 0.5);
}
.bp-back-pattern {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.pat-stars {
  background:
    radial-gradient(circle at 20% 30%, #fff 0 1.5px, transparent 2.5px),
    radial-gradient(circle at 70% 20%, #fde68a 0 2px, transparent 3px),
    radial-gradient(circle at 40% 70%, #fff 0 1.5px, transparent 2.5px),
    radial-gradient(circle at 80% 80%, #c4b5fd 0 2px, transparent 3px),
    radial-gradient(circle at 55% 45%, #fff 0 1px, transparent 2px),
    linear-gradient(160deg, rgba(30, 27, 75, 0.85), rgba(76, 29, 149, 0.7));
  background-size:
    60px 60px,
    80px 80px,
    70px 70px,
    90px 90px,
    40px 40px,
    100% 100%;
  mix-blend-mode: hard-light;
  animation: bp-twinkle 6s linear infinite;
}
.pat-gold {
  background:
    repeating-linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.12) 0 2px,
      transparent 2px 14px
    ),
    repeating-linear-gradient(
      -45deg,
      rgba(120, 53, 15, 0.25) 0 2px,
      transparent 2px 14px
    ),
    linear-gradient(160deg, rgba(253, 230, 138, 0.85), rgba(180, 83, 9, 0.85));
  mix-blend-mode: hard-light;
}
@keyframes bp-twinkle {
  to {
    background-position:
      60px 120px,
      -80px 80px,
      70px -70px,
      -90px 90px,
      40px 40px,
      0 0;
  }
}
@media (max-width: 720px) {
  .bp-grid {
    grid-template-columns: 1fr;
  }
  .bp-level {
    grid-template-columns: auto 1fr auto;
  }
  .bp-ach li {
    grid-template-columns: auto 1fr;
  }
  .bp-ach-reward {
    grid-column: 2;
  }
}
</style>

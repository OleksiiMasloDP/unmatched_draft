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
          <img v-if="tier.thumb" :src="tier.thumb" alt="" />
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
          <img
            :src="img(selected.image)"
            alt=""
            class="bp-emote"
            :class="selected.anim"
          />
          <span class="bp-emote-text">{{ selected.text }}</span>
        </div>
        <div class="bp-emote-row">
          <button
            v-for="item in emotes"
            :key="item.n"
            type="button"
            class="bp-emote-pick"
            :class="{ off: item.n > level }"
            @click="selected = item"
          >
            <img :src="img(item.image)" alt="" />
            <span>{{ item.text }}</span>
          </button>
        </div>
      </div>

      <div v-else-if="selected.kind === 'frame'" class="bp-frame-demo">
        <span class="bp-ring" :class="selected.ring">
          <img :src="img('images/sinbad.webp')" alt="" />
        </span>
      </div>

      <div v-else-if="selected.kind === 'title'" class="bp-title-demo">
        <img :src="img('images/hamlet.webp')" alt="" />
        <div>
          <b>Player</b>
          <span class="bp-title-badge">{{
            selected.title[lang] || selected.title.en
          }}</span>
        </div>
      </div>

      <div v-else-if="selected.kind === 'xp'" class="bp-xp-demo">
        <span>{{ selected.icon }}</span>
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
import { useDraftState } from "../../composables/useDraftState";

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
const saved = load();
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
const rewards = [
  {
    n: 2,
    kind: "emote",
    image: "images/achilles.webp",
    text: "GG",
    anim: "bounce",
    title: t("Смайлик «GG»", "“GG” emote"),
    note: t(
      "Надсилається в чат матчу одним натиском.",
      "Sent to the match chat with one tap.",
    ),
  },
  {
    n: 4,
    kind: "alt",
    base: "images/cards/Shakespeare/horror.webp",
    image: "images/cards/Shakespeare/horror_3.webp",
    slot: "shakespeare-horror",
    title: t("Альтернативний арт: Horror", "Alternative art: Horror"),
    note: t(
      "Обирається в профілі. У ваших матчах ця карта виглядатиме так.",
      "Pick it in your profile. In your matches the card will look like this.",
    ),
  },
  {
    n: 6,
    kind: "frame",
    ring: "ring-ember",
    title: t("Рамка «Жар»", "“Ember” frame"),
    note: t(
      "Анімована рамка аватара в лобі й таблицях.",
      "Animated avatar frame in the lobby and leaderboards.",
    ),
  },
  {
    n: 8,
    kind: "emote",
    image: "images/alice.webp",
    text: "?!",
    anim: "shake",
    title: t("Смайлик «?!»", "“?!” emote"),
    note: t(
      "Для моментів, коли суперник зіграв щось дивне.",
      "For when the opponent plays something odd.",
    ),
  },
  {
    n: 10,
    kind: "promo",
    image: "images/cards/Sinbad/commanding_impact.webp",
    foil: "foil-gold",
    slot: "sinbad-commanding",
    title: t("Промо-карта: золота фольга", "Promo card: gold foil"),
    note: t(
      "Карта блищить і реагує на рух курсора.",
      "The card shines and follows your cursor.",
    ),
  },
  {
    n: 13,
    kind: "alt",
    base: "images/cards/Little Red/into_the_woods.webp",
    image: "images/cards/Little Red/into_the_woods_rose.webp",
    slot: "little-red-woods",
    title: t(
      "Альтернативний арт: Into the Woods",
      "Alternative art: Into the Woods",
    ),
    note: t(
      "Ще один варіант арту, обирається в профілі.",
      "Another art variant, picked in your profile.",
    ),
  },
  {
    n: 16,
    kind: "emote",
    image: "images/bigfoot.webp",
    text: "😂",
    anim: "spin",
    title: t("Смайлик «😂»", "“😂” emote"),
    note: t("Анімований смайлик для чату.", "Animated chat emote."),
  },
  {
    n: 20,
    kind: "promo",
    image: "images/cards/Ciri/blink.webp",
    foil: "foil-holo",
    slot: "ciri-blink",
    title: t("Промо-карта: голограма", "Promo card: holo"),
    note: t("Райдужний переливчастий ефект.", "Rainbow holographic shimmer."),
  },
  {
    n: 25,
    kind: "frame",
    ring: "ring-aurora",
    title: t("Рамка «Сяйво»", "“Aurora” frame"),
    note: t(
      "Сезонна рамка, лише цього сезону.",
      "Seasonal frame, this season only.",
    ),
  },
  {
    n: 30,
    kind: "title",
    big: true,
    title: t("Чемпіон грудня", "December Champion"),
    note: t(
      "Ексклюзив сезону: титул біля ніка, видно в лобі й таблицях.",
      "Season exclusive: a title next to your nick, shown in the lobby and leaderboards.",
    ),
  },
];
const byTier = new Map(rewards.map((item) => [item.n, item]));
const tiers = Array.from({ length: 30 }, (_, index) => {
  const n = index + 1;
  const reward = byTier.get(n);
  if (reward) {
    return {
      ...reward,
      thumb:
        reward.kind === "alt" ||
        reward.kind === "promo" ||
        reward.kind === "emote"
          ? img(reward.image)
          : null,
      icon: reward.kind === "frame" ? "◎" : reward.kind === "title" ? "👑" : "",
    };
  }
  return {
    n,
    kind: "xp",
    icon: "✦",
    title: t("Бонус досвіду", "XP boost"),
    note: t("+25% досвіду до кінця дня.", "+25% XP until the end of the day."),
  };
});
const emotes = tiers.filter((item) => item.kind === "emote");
const selected = ref(tiers.find((item) => item.kind === "promo"));

const equippable = (item) =>
  ["alt", "promo", "frame", "title"].includes(item.kind);
const slotOf = (item) =>
  item.kind === "frame" || item.kind === "title" ? item.kind : item.slot;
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
          xp: "Досвід",
        },
        equip: "Обрати",
        equipped: "Обрано ✓",
        locked: "Ще закрито",
        standard: "Звичайна",
        alternative: "Альтернативна",
        promoHint: "Наведіть або проведіть пальцем",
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
          xp: "XP",
        },
        equip: "Equip",
        equipped: "Equipped ✓",
        locked: "Locked",
        standard: "Standard",
        alternative: "Alternative",
        promoHint: "Hover or drag your finger",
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
.bp-emote-text {
  font-size: 1.6rem;
  font-weight: 900;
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
  width: 132px;
  height: 132px;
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
  width: 116px;
  height: 116px;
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

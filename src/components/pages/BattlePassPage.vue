<template>
  <div class="bp">
    <section
      class="bp-hero"
      :style="{ '--bg': `url(${img('maps/kaer_morhen.webp')})` }"
    >
      <div class="bp-hero-rays" aria-hidden="true"></div>
      <div class="bp-hero-main">
        <p class="bp-test">{{ L.test }}</p>
        <p class="bp-kicker">{{ L.season }}</p>
        <h1 class="bp-title">{{ L.title }}</h1>
        <p class="bp-sub">{{ L.subtitle }}</p>
        <div class="bp-countdown">
          <span v-for="part in countdown" :key="part.unit"
            ><b>{{ part.value }}</b
            >{{ part.unit }}</span
          >
        </div>
        <div class="bp-progress">
          <div class="bp-shield">
            <small>{{ L.level }}</small>
            <b ref="levelEl">{{ level }}</b>
          </div>
          <div class="bp-xp">
            <div class="bp-xp-row">
              <span>{{
                level >= 30 ? L.maxed : `${L.toNext} ${level + 1}`
              }}</span>
              <span>{{ xp }} / {{ XP_PER }} XP</span>
            </div>
            <div class="bp-xp-bar">
              <div
                class="bp-xp-fill"
                :style="{ width: `${(xp / XP_PER) * 100}%` }"
              ></div>
            </div>
            <div class="bp-sim">
              <button type="button" @click="gain(150)">+150 XP</button>
              <button type="button" @click="gain(1000)">+1000 XP</button>
              <button type="button" @click="reset">{{ L.reset }}</button>
            </div>
          </div>
        </div>
      </div>
      <button type="button" class="bp-hero-prize" @click="pick(finalTier)">
        <span class="bp-prize-glow" aria-hidden="true"></span>
        <RingFrame ring="regal" :size="230" :image="avatar" />
        <span class="bp-prize-label">{{ L.finalPrize }}</span>
        <span class="bp-prize-name">{{ tr(finalTier.title) }}</span>
      </button>
    </section>

    <section class="bp-section">
      <div class="bp-section-head">
        <h2>{{ L.rewards }}</h2>
        <div class="bp-arrows">
          <button type="button" :aria-label="L.back" @click="scrollTrack(-1)">
            ‹
          </button>
          <button type="button" :aria-label="L.forward" @click="scrollTrack(1)">
            ›
          </button>
        </div>
      </div>
      <div ref="trackEl" class="bp-track">
        <div class="bp-rail" :style="{ '--done': `${railDone}px` }"></div>
        <button
          v-for="tier in tiers"
          :key="tier.n"
          type="button"
          class="bp-tier"
          :class="[
            tier.rarity,
            {
              open: tier.n <= level,
              next: tier.n === level + 1,
              chosen: selected.n === tier.n,
              big: tier.big,
            },
          ]"
          @click="pick(tier)"
        >
          <span class="bp-tier-art">
            <RingFrame
              v-if="tier.ring"
              :ring="tier.ring"
              :size="tier.big ? 96 : 78"
              :image="avatar"
            />
            <img
              v-else-if="tier.image"
              :src="img(tier.image)"
              alt=""
              class="bp-tier-card"
              :class="tier.foil"
            />
            <span v-else class="bp-tier-title">{{ tr(tier.title) }}</span>
          </span>
          <span class="bp-tier-kind">{{ L.kinds[tier.kind] }}</span>
          <span class="bp-node">
            <span v-if="tier.n <= level">✓</span>
            <span v-else>{{ tier.n }}</span>
          </span>
          <span v-if="tier.n > level" class="bp-lock" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path
                d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"
              />
            </svg>
          </span>
        </button>
      </div>
    </section>

    <section class="bp-show" :class="selected.rarity">
      <div class="bp-show-stage">
        <span class="bp-spot" aria-hidden="true"></span>
        <div v-if="selected.kind === 'alt'" class="bp-pair">
          <img :src="img(selected.base)" alt="" class="bp-card dim" />
          <span class="bp-pair-arrow">→</span>
          <img :src="img(selected.image)" alt="" class="bp-card" />
        </div>
        <FoilCard
          v-else-if="selected.kind === 'promo'"
          :image="img(selected.image)"
          :foil="selected.foil"
          :size="230"
        />
        <RingFrame
          v-else-if="selected.kind === 'frame'"
          :ring="selected.ring"
          :size="230"
          :image="avatar"
        />
        <div v-else class="bp-nameplate">
          <RingFrame
            :ring="selected.ring || 'laurel'"
            :size="110"
            :image="avatar"
          />
          <div>
            <b>Player</b>
            <span class="bp-badge">{{ tr(selected.title) }}</span>
          </div>
        </div>
      </div>
      <div class="bp-show-info">
        <span class="bp-rarity">{{ L.rarity[selected.rarity] }}</span>
        <h2>{{ tr(selected.title) }}</h2>
        <p>{{ tr(selected.note) }}</p>
        <p class="bp-unlock">
          {{ selected.n <= level ? L.unlocked : `${L.unlockAt} ${selected.n}` }}
        </p>
        <button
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
    </section>

    <section class="bp-section">
      <div class="bp-section-head">
        <h2>{{ L.collection }}</h2>
        <div class="bp-tabs" role="tablist">
          <button
            type="button"
            :class="{ on: tab === 'frames' }"
            @click="tab = 'frames'"
          >
            {{ L.frames }} <small>{{ rings.length }}</small>
          </button>
          <button
            type="button"
            :class="{ on: tab === 'foils' }"
            @click="tab = 'foils'"
          >
            {{ L.foils }} <small>{{ foils.length }}</small>
          </button>
        </div>
      </div>

      <div v-if="tab === 'frames'" class="bp-collect">
        <div class="bp-collect-stage">
          <span class="bp-spot" aria-hidden="true"></span>
          <RingFrame :ring="frameView" :size="250" :image="avatar" />
          <b>{{ tr(ringDefs[frameView].label) }}</b>
          <span class="bp-rarity" :class="ringDefs[frameView].rarity">{{
            L.rarity[ringDefs[frameView].rarity]
          }}</span>
        </div>
        <div class="bp-collect-grid">
          <button
            v-for="ring in rings"
            :key="ring.id"
            type="button"
            class="bp-cell"
            :class="[ring.rarity, { on: frameView === ring.id }]"
            @click="frameView = ring.id"
          >
            <RingFrame :ring="ring.id" :size="74" :image="avatar" />
            <span>{{ tr(ring.label) }}</span>
          </button>
        </div>
      </div>

      <div v-else class="bp-collect">
        <div class="bp-collect-stage">
          <span class="bp-spot" aria-hidden="true"></span>
          <FoilCard :image="img(foilCard)" :foil="foilView" :size="240" />
          <b>{{ tr(foilName(foilView)) }}</b>
        </div>
        <div>
          <div class="bp-collect-grid foils">
            <button
              v-for="item in foils"
              :key="item.id"
              type="button"
              class="bp-cell"
              :class="{ on: foilView === item.id }"
              @click="foilView = item.id"
            >
              <FoilCard :image="img(foilCard)" :foil="item.id" :size="84" />
              <span>{{ tr(item.name) }}</span>
            </button>
          </div>
          <p class="bp-hint">{{ L.pickCard }}</p>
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
        </div>
      </div>
    </section>

    <div class="bp-duo">
      <section class="bp-panel">
        <h3>{{ L.quests }}</h3>
        <ul class="bp-list">
          <li v-for="quest in quests" :key="quest.id">
            <span class="bp-quest-ico" aria-hidden="true">{{
              quest.icon
            }}</span>
            <div class="bp-quest-body">
              <div class="bp-row">
                <span>{{ tr(quest.text) }}</span>
                <b class="bp-plus">+{{ quest.xp }} XP</b>
              </div>
              <div class="bp-mini-bar">
                <div
                  :style="{ width: `${(quest.done / quest.goal) * 100}%` }"
                ></div>
              </div>
              <small>{{ quest.done }} / {{ quest.goal }}</small>
            </div>
          </li>
        </ul>
      </section>
      <section class="bp-panel">
        <h3>{{ L.achievements }}</h3>
        <ul class="bp-list">
          <li v-for="item in achievements" :key="item.id">
            <RingFrame
              v-if="item.ring"
              :ring="item.ring"
              :size="46"
              :image="avatar"
            />
            <span v-else class="bp-quest-ico" aria-hidden="true">🏆</span>
            <div class="bp-quest-body">
              <div class="bp-row">
                <span
                  ><b>{{ tr(item.name) }}</b> · {{ tr(item.goal) }}</span
                >
              </div>
              <div class="bp-mini-bar gold">
                <div
                  :style="{ width: `${(item.done / item.total) * 100}%` }"
                ></div>
              </div>
              <small>{{ L.reward }}: {{ tr(item.reward) }}</small>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { gsap } from "gsap";
import { useDraftState } from "../../composables/useDraftState";
import { loadFonts } from "../../scenes/comic.js";
import RingFrame from "../../battlepass/RingFrame.vue";
import FoilCard from "../../battlepass/FoilCard.vue";
import { rings, ringDefs } from "../../battlepass/rings.js";

const { lang } = useDraftState();
const route = useRoute();
const XP_PER = 1000;
const STORE = "bp-test-v3";
const TIER_W = 128;
const TIER_GAP = 12;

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
const total = ref(saved.total ?? 11400);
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
const levelEl = ref(null);
const gain = (n) => {
  total.value += n;
  persist();
};
const reset = () => {
  total.value = 0;
  Object.keys(equipped).forEach((key) => delete equipped[key]);
  persist();
};
watch(level, (now, before) => {
  if (now > before && levelEl.value) {
    gsap.fromTo(
      levelEl.value,
      { scale: 1.8, color: "#fde68a" },
      { scale: 1, color: "#ffffff", duration: 0.7, ease: "back.out(2.5)" },
    );
  }
});

const seasonEnd = new Date("2026-12-31T23:59:00+02:00").getTime();
const countdown = computed(() => {
  const left = Math.max(0, seasonEnd - Date.now());
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  return lang.value === "ua"
    ? [
        { value: days, unit: "д" },
        { value: hours, unit: "год" },
      ]
    : [
        { value: days, unit: "d" },
        { value: hours, unit: "h" },
      ];
});

const foils = [
  { id: "foil-gold", name: t("Золото", "Gold") },
  { id: "foil-holo", name: t("Голограма", "Holo") },
  { id: "foil-crimson", name: t("Багрянець", "Crimson") },
];
const foilName = (id) => foils.find((item) => item.id === id).name;
const foilRarity = {
  "foil-gold": "epic",
  "foil-holo": "legendary",
  "foil-crimson": "rare",
};
const foilCards = [
  "images/cards/Sinbad/commanding_impact.webp",
  "images/cards/Ciri/blink.webp",
  "images/cards/Medusa/a_momentary_glance.webp",
  "images/cards/Alice/drink_me.webp",
  "images/cards/King Arthur/command_the_storms.webp",
  "images/cards/Dracula/baptism_of_blood.webp",
  "images/cards/Achilles/blessed_by_hermes.webp",
  "images/cards/Beowulf/epic_poem.webp",
];
const foilView = ref("foil-holo");
const foilCard = ref(foilCards[0]);
const frameView = ref("laurel");
const tab = ref("frames");

const frame = (n, ring) => ({
  n,
  kind: "frame",
  ring,
  rarity: ringDefs[ring].rarity,
  title: t(
    `Рамка «${ringDefs[ring].label.ua}»`,
    `“${ringDefs[ring].label.en}” frame`,
  ),
  note: t(
    "Рамка аватара в лобі, таблицях лідерів і на початку матчу.",
    "Avatar frame in the lobby, leaderboards and at the start of a match.",
  ),
});
const promo = (n, image, foil) => ({
  n,
  kind: "promo",
  image,
  foil,
  slot: image,
  rarity: foilRarity[foil],
  title: t(
    `Промо-карта: ${foilName(foil).ua.toLowerCase()}`,
    `Promo card: ${foilName(foil).en.toLowerCase()}`,
  ),
  note: t(
    "Ця карта у вашій колоді блищить фольгою. Наведіть курсор, щоб нахилити.",
    "This card shines with foil in your deck. Hover to tilt it.",
  ),
});
const alt = (n, baseImage, image, name) => ({
  n,
  kind: "alt",
  base: baseImage,
  image,
  slot: baseImage,
  rarity: "epic",
  title: t(`Альтернативний арт: ${name}`, `Alternative art: ${name}`),
  note: t(
    "Обирається в профілі. У ваших матчах карта виглядатиме так.",
    "Pick it in your profile. In your matches the card looks like this.",
  ),
});
const title = (n, ua, en, extra = {}) => ({
  n,
  kind: "title",
  rarity: "rare",
  title: t(ua, en),
  note: t(
    "Титул біля ніка в лобі й таблицях.",
    "A title next to your nick in the lobby and leaderboards.",
  ),
  ...extra,
});

const card = (hero, name) => `images/cards/${hero}/${name}.webp`;
const tiers = [
  frame(1, "wood"),
  promo(2, card("Sinbad", "commanding_impact"), "foil-gold"),
  title(3, "Новачок арени", "Arena Rookie", { rarity: "common" }),
  alt(
    4,
    card("Shakespeare", "horror"),
    card("Shakespeare", "horror_3"),
    "Horror",
  ),
  frame(5, "braid"),
  promo(6, card("Dracula", "baptism_of_blood"), "foil-crimson"),
  frame(7, "chain"),
  promo(8, card("Alice", "drink_me"), "foil-holo"),
  frame(9, "obsidian"),
  title(10, "Сміливець", "Daredevil"),
  promo(11, card("Medusa", "a_momentary_glance"), "foil-gold"),
  frame(12, "marble"),
  alt(
    13,
    card("Little Red", "into_the_woods"),
    card("Little Red", "into_the_woods_rose"),
    "Into the Woods",
  ),
  frame(14, "frost"),
  promo(15, card("Ciri", "blink"), "foil-holo"),
  frame(16, "plasma"),
  promo(17, card("Robin Hood", "a_hunters_eye"), "foil-crimson"),
  frame(18, "scales"),
  title(19, "Майстер колоди", "Deck Master", {
    rarity: "epic",
    ring: "obsidian",
  }),
  promo(20, card("King Arthur", "command_the_storms"), "foil-gold"),
  frame(21, "thorns"),
  promo(22, card("Achilles", "blessed_by_hermes"), "foil-holo"),
  frame(23, "sun"),
  promo(24, card("Beowulf", "epic_poem"), "foil-crimson"),
  frame(25, "laurel"),
  promo(26, card("Achilles", "the_day_of_your_doom"), "foil-holo"),
  title(27, "Легенда сезону", "Season Legend", { rarity: "epic", ring: "sun" }),
  frame(28, "fire"),
  promo(29, card("Sinbad", "commanding_impact"), "foil-holo"),
  title(30, "Чемпіон грудня", "December Champion", {
    big: true,
    rarity: "legendary",
    ring: "regal",
    note: t(
      "Головна нагорода сезону: титул і рамка «Королівська оправа» з рубінами й діамантом.",
      "The season's top reward: a title and the “Royal setting” frame with rubies and a diamond.",
    ),
  }),
];
const finalTier = tiers[tiers.length - 1];
const selected = ref(
  tiers.find((item) => item.n === Number(route.query.tier)) ||
    tiers.find((item) => item.n === Math.min(30, level.value + 1)),
);

const trackEl = ref(null);
const railDone = computed(
  () => Math.max(0, level.value - 0.5) * (TIER_W + TIER_GAP),
);
const pick = (tier) => {
  selected.value = tier;
};
const scrollTrack = (dir) => {
  trackEl.value?.scrollBy({
    left: dir * (TIER_W + TIER_GAP) * 5,
    behavior: "smooth",
  });
};

const slotOf = (item) =>
  ["frame", "title"].includes(item.kind) ? item.kind : item.slot;
const isEquipped = (item) => equipped[slotOf(item)] === item.n;
const equip = (item) => {
  const slot = slotOf(item);
  if (equipped[slot] === item.n) delete equipped[slot];
  else equipped[slot] = item.n;
  persist();
};

onMounted(async () => {
  loadFonts();
  await nextTick();
  const track = trackEl.value;
  if (!track) return;
  track.scrollLeft = Math.max(0, (level.value - 3) * (TIER_W + TIER_GAP));
  gsap.from(track.querySelectorAll(".bp-tier"), {
    y: 24,
    opacity: 0,
    duration: 0.5,
    stagger: 0.025,
    ease: "power2.out",
    clearProps: "transform,opacity",
  });
});

const quests = [
  {
    id: 1,
    icon: "🏹",
    text: t("Зіграйте 3 партії за стрільця", "Play 3 games with a ranged hero"),
    done: 2,
    goal: 3,
    xp: 300,
  },
  {
    id: 2,
    icon: "🗺️",
    text: t("Переможіть на Hell's Kitchen", "Win on Hell's Kitchen"),
    done: 0,
    goal: 1,
    xp: 250,
  },
  {
    id: 3,
    icon: "🏰",
    text: t("Пройдіть 2 поверхи роглайку", "Clear 2 roguelike floors"),
    done: 1,
    goal: 2,
    xp: 200,
  },
];
const achievements = [
  {
    id: 1,
    ring: "frost",
    name: t("Мандрівник", "Wanderer"),
    goal: t("перемогти 10 героями", "win with 10 heroes"),
    done: 6,
    total: 10,
    reward: t("рамка «Крига»", "“Frost” frame"),
  },
  {
    id: 2,
    name: t("Недоторканний", "Untouchable"),
    goal: t("роглайк без поразок", "roguelike without a loss"),
    done: 0,
    total: 1,
    reward: t("голографічна промо-карта", "holo promo card"),
  },
  {
    id: 3,
    ring: "chain",
    name: t("Залізна воля", "Iron Will"),
    goal: t("5 перемог онлайн", "5 online wins"),
    done: 3,
    total: 5,
    reward: t("рамка «Сталевий ланцюг»", "“Steel chain” frame"),
  },
];

const L = computed(() =>
  lang.value === "ua"
    ? {
        test: "Тестова сторінка · прогрес не справжній",
        season: "Сезон I · Грудень 2026",
        title: "Бойова перепустка",
        subtitle:
          "30 рівнів нагород: рамки, промо-карти з фольгою, альтернативні арти й титули.",
        level: "рівень",
        toNext: "До рівня",
        maxed: "Усі нагороди відкрито",
        reset: "Скинути",
        finalPrize: "Нагорода 30 рівня",
        rewards: "Нагороди",
        back: "Назад",
        forward: "Вперед",
        kinds: {
          alt: "Арт карти",
          promo: "Промо",
          frame: "Рамка",
          title: "Титул",
        },
        rarity: {
          common: "Звичайна",
          rare: "Рідкісна",
          epic: "Епічна",
          legendary: "Легендарна",
        },
        unlocked: "Відкрито",
        unlockAt: "Відкривається на рівні",
        equip: "Обрати",
        equipped: "Обрано ✓",
        locked: "Ще закрито",
        collection: "Колекція",
        frames: "Рамки",
        foils: "Фольга",
        pickCard: "Карта для перегляду",
        quests: "Завдання тижня",
        achievements: "Досягнення",
        reward: "Нагорода",
      }
    : {
        test: "Test page · progress is fake",
        season: "Season I · December 2026",
        title: "Battle Pass",
        subtitle:
          "30 reward tiers: frames, foil promo cards, alternative art and titles.",
        level: "level",
        toNext: "To level",
        maxed: "All rewards unlocked",
        reset: "Reset",
        finalPrize: "Tier 30 reward",
        rewards: "Rewards",
        back: "Back",
        forward: "Forward",
        kinds: {
          alt: "Card art",
          promo: "Promo",
          frame: "Frame",
          title: "Title",
        },
        rarity: {
          common: "Common",
          rare: "Rare",
          epic: "Epic",
          legendary: "Legendary",
        },
        unlocked: "Unlocked",
        unlockAt: "Unlocks at level",
        equip: "Equip",
        equipped: "Equipped ✓",
        locked: "Locked",
        collection: "Collection",
        frames: "Frames",
        foils: "Foils",
        pickCard: "Card to preview",
        quests: "Weekly quests",
        achievements: "Achievements",
        reward: "Reward",
      },
);
</script>

<style scoped>
.bp {
  --common: #94a3b8;
  --rare: #38bdf8;
  --epic: #c084fc;
  --legendary: #fbbf24;
  --loud: "Dela Gothic One", Impact, "Arial Black", sans-serif;
  max-width: 1160px;
  margin: 0 auto;
  padding: 18px 16px 70px;
  color: #f8fafc;
}
.common {
  --tone: var(--common);
}
.rare {
  --tone: var(--rare);
}
.epic {
  --tone: var(--epic);
}
.legendary {
  --tone: var(--legendary);
}

.bp-hero {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: center;
  padding: 34px 40px;
  overflow: hidden;
  border: 1px solid rgba(251, 191, 36, 0.25);
  border-radius: 26px;
  background:
    radial-gradient(
      circle at 78% 50%,
      rgba(251, 191, 36, 0.28),
      transparent 42%
    ),
    linear-gradient(
      100deg,
      rgba(8, 10, 22, 0.96) 30%,
      rgba(8, 10, 22, 0.6) 70%,
      rgba(8, 10, 22, 0.9)
    );
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}
.bp-hero::before {
  position: absolute;
  inset: -20px;
  z-index: -1;
  content: "";
  background:
    linear-gradient(
      100deg,
      #080a16 35%,
      rgba(8, 10, 22, 0.7) 70%,
      rgba(8, 10, 22, 0.92)
    ),
    var(--bg) center / cover;
  filter: blur(5px);
}
.bp-hero-rays {
  position: absolute;
  top: 50%;
  right: 155px;
  width: 900px;
  height: 900px;
  margin: -450px -450px 0 0;
  background: repeating-conic-gradient(
    from 0deg,
    rgba(253, 230, 138, 0.09) 0 6deg,
    transparent 6deg 18deg
  );
  mask-image: radial-gradient(circle, #000 10%, transparent 55%);
  animation: bp-spin 80s linear infinite;
  pointer-events: none;
}
.bp-hero-main {
  position: relative;
}
.bp-test {
  display: inline-block;
  margin: 0 0 14px;
  padding: 3px 10px;
  font-size: 0.72rem;
  color: #fde68a;
  background: rgba(250, 204, 21, 0.1);
  border: 1px solid rgba(250, 204, 21, 0.3);
  border-radius: 99px;
}
.bp-kicker {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--legendary);
}
.bp-title {
  margin: 6px 0 8px;
  font-family: var(--loud);
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  font-weight: 400;
  line-height: 1;
  background: linear-gradient(180deg, #fff 30%, #fcd34d 75%, #b45309);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 4px 18px rgba(251, 191, 36, 0.25));
}
.bp-sub {
  max-width: 460px;
  margin: 0;
  color: #cbd5e1;
}
.bp-countdown {
  display: flex;
  gap: 8px;
  margin: 16px 0 22px;
}
.bp-countdown span {
  padding: 6px 12px;
  font-size: 0.8rem;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}
.bp-countdown b {
  margin-right: 3px;
  font-size: 1.05rem;
  color: #fff;
}
.bp-progress {
  display: flex;
  align-items: center;
  gap: 18px;
  max-width: 520px;
}
.bp-shield {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 78px;
  height: 88px;
  padding-top: 4px;
  background: linear-gradient(160deg, #fcd34d, #b45309 70%, #78350f);
  clip-path: polygon(50% 0, 100% 16%, 100% 62%, 50% 100%, 0 62%, 0 16%);
  box-shadow: inset 0 0 0 3px rgba(255, 255, 255, 0.4);
}
.bp-shield small {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #451a03;
}
.bp-shield b {
  display: block;
  margin-top: -18px;
  font-family: var(--loud);
  font-size: 2rem;
  font-weight: 400;
  text-shadow: 0 2px 0 #78350f;
}
.bp-xp {
  flex: 1;
}
.bp-xp-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: #cbd5e1;
}
.bp-xp-bar {
  height: 14px;
  margin: 6px 0 10px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 99px;
}
.bp-xp-fill {
  position: relative;
  height: 100%;
  background: linear-gradient(90deg, #f59e0b, #fde68a);
  border-radius: inherit;
  box-shadow: 0 0 16px rgba(251, 191, 36, 0.6);
  transition: width 0.6s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.bp-xp-fill::after {
  position: absolute;
  inset: 0;
  content: "";
  background: linear-gradient(
    100deg,
    transparent 30%,
    rgba(255, 255, 255, 0.7) 50%,
    transparent 70%
  );
  background-size: 200% 100%;
  animation: bp-shimmer 2.4s linear infinite;
}
.bp-sim {
  display: flex;
  gap: 6px;
}
.bp-sim button {
  padding: 5px 10px;
  font-size: 0.75rem;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  cursor: pointer;
}
.bp-hero-prize {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 0;
  color: inherit;
  background: none;
  border: 0;
  cursor: pointer;
}
.bp-prize-glow {
  position: absolute;
  top: 115px;
  left: 50%;
  width: 300px;
  height: 300px;
  margin: -150px 0 0 -150px;
  background: radial-gradient(
    circle,
    rgba(251, 191, 36, 0.35),
    transparent 65%
  );
  animation: bp-breathe 4s ease-in-out infinite;
}
.bp-prize-label {
  position: relative;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--legendary);
}
.bp-prize-name {
  position: relative;
  font-family: var(--loud);
  font-size: 1.25rem;
}

.bp-section {
  margin-top: 34px;
}
.bp-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.bp-section-head h2 {
  margin: 0;
  font-family: var(--loud);
  font-size: 1.5rem;
  font-weight: 400;
}
.bp-arrows {
  display: flex;
  gap: 6px;
}
.bp-arrows button {
  width: 38px;
  height: 38px;
  font-size: 1.4rem;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 50%;
  cursor: pointer;
}
.bp-track {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 10px 4px 52px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
}
.bp-rail {
  position: absolute;
  left: 4px;
  bottom: 30px;
  width: calc(30 * 140px - 12px);
  height: 6px;
  background:
    linear-gradient(90deg, #f59e0b, #fde68a) 0 0 / var(--done) 100% no-repeat,
    rgba(255, 255, 255, 0.08);
  border-radius: 99px;
  transition: background-size 0.6s;
}
.bp-tier {
  position: relative;
  flex: 0 0 128px;
  height: 176px;
  display: grid;
  grid-template-rows: 1fr auto;
  justify-items: center;
  align-items: center;
  padding: 12px 8px 10px;
  color: inherit;
  scroll-snap-align: start;
  background:
    radial-gradient(
      circle at 50% 38%,
      color-mix(in srgb, var(--tone) 22%, transparent),
      transparent 70%
    ),
    linear-gradient(180deg, #151a2e, #0b0e1a);
  border: 1px solid color-mix(in srgb, var(--tone) 35%, transparent);
  border-radius: 18px;
  cursor: pointer;
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    border-color 0.2s;
}
.bp-tier::before {
  position: absolute;
  top: 0;
  left: 18%;
  right: 18%;
  height: 3px;
  content: "";
  background: var(--tone);
  border-radius: 0 0 4px 4px;
  box-shadow: 0 0 12px var(--tone);
}
.bp-tier:hover {
  transform: translateY(-4px);
}
.bp-tier.chosen {
  border-color: var(--tone);
  box-shadow:
    0 0 0 1px var(--tone),
    0 12px 34px color-mix(in srgb, var(--tone) 35%, transparent);
}
.bp-tier.big {
  flex-basis: 150px;
  background:
    radial-gradient(
      circle at 50% 38%,
      rgba(251, 191, 36, 0.35),
      transparent 70%
    ),
    linear-gradient(180deg, #2a1d06, #0b0e1a);
}
.bp-tier:not(.open) .bp-tier-art {
  filter: saturate(0.35) brightness(0.65);
}
.bp-tier-art {
  display: grid;
  place-items: center;
  height: 110px;
}
.bp-tier-card {
  width: 70px;
  border-radius: 6px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.5);
}
.bp-tier-card.foil-gold {
  box-shadow:
    0 0 0 2px rgba(251, 191, 36, 0.7),
    0 6px 16px rgba(0, 0, 0, 0.5);
}
.bp-tier-card.foil-holo {
  box-shadow:
    0 0 0 2px rgba(216, 180, 254, 0.7),
    0 6px 16px rgba(0, 0, 0, 0.5);
}
.bp-tier-card.foil-crimson {
  box-shadow:
    0 0 0 2px rgba(248, 113, 113, 0.7),
    0 6px 16px rgba(0, 0, 0, 0.5);
}
.bp-tier-title {
  padding: 6px 10px;
  font-size: 0.78rem;
  font-weight: 800;
  line-height: 1.2;
  text-align: center;
  color: #1c1917;
  background: linear-gradient(90deg, #fde68a, var(--tone));
  border-radius: 8px;
}
.bp-tier-kind {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--tone);
}
.bp-node {
  position: absolute;
  bottom: -44px;
  left: 50%;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-left: -15px;
  font-size: 0.8rem;
  font-weight: 800;
  color: #94a3b8;
  background: #10142a;
  border: 2px solid rgba(255, 255, 255, 0.15);
  border-radius: 50%;
}
.bp-tier.open .bp-node {
  color: #451a03;
  background: linear-gradient(160deg, #fde68a, #f59e0b);
  border-color: #fde68a;
}
.bp-tier.next .bp-node {
  color: #fde68a;
  border-color: #fbbf24;
  animation: bp-pulse 1.6s ease-in-out infinite;
}
.bp-lock {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 16px;
  height: 16px;
  fill: rgba(255, 255, 255, 0.45);
}

.bp-show {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  margin-top: 10px;
  overflow: hidden;
  background:
    radial-gradient(
      circle at 25% 50%,
      color-mix(in srgb, var(--tone) 18%, transparent),
      transparent 55%
    ),
    linear-gradient(135deg, #12172b, #0a0d19);
  border: 1px solid color-mix(in srgb, var(--tone) 30%, transparent);
  border-radius: 24px;
}
.bp-show-stage,
.bp-collect-stage {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 340px;
  padding: 24px;
}
.bp-spot {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at 50% 108%,
    rgba(255, 255, 255, 0.12),
    transparent 55%
  );
  pointer-events: none;
}
.bp-pair {
  display: flex;
  align-items: center;
  gap: 18px;
}
.bp-pair-arrow {
  font-size: 1.6rem;
  color: #64748b;
}
.bp-card {
  width: 190px;
  border-radius: 12px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
}
.bp-card.dim {
  width: 140px;
  filter: saturate(0.5) brightness(0.75);
}
.bp-nameplate {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px 16px 16px;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
}
.bp-nameplate div {
  display: grid;
  gap: 6px;
}
.bp-nameplate b {
  font-size: 1.2rem;
}
.bp-badge {
  padding: 4px 12px;
  font-size: 0.85rem;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(90deg, #fde68a, #f59e0b, #fde68a);
  background-size: 200% 100%;
  border-radius: 99px;
  animation: bp-shimmer 4s linear infinite;
}
.bp-show-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  padding: 32px 36px;
}
.bp-show-info h2 {
  margin: 0;
  font-family: var(--loud);
  font-size: 1.7rem;
  font-weight: 400;
  line-height: 1.15;
}
.bp-show-info p {
  margin: 0;
  color: #cbd5e1;
}
.bp-rarity {
  align-self: flex-start;
  padding: 3px 10px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--tone);
  background: color-mix(in srgb, var(--tone) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
  border-radius: 99px;
}
.bp-unlock {
  font-size: 0.85rem;
}
.bp-equip {
  align-self: flex-start;
  min-width: 160px;
  margin-top: 8px;
  padding: 12px 22px;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.35);
  cursor: pointer;
}
.bp-equip:disabled {
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.06);
  box-shadow: none;
  cursor: default;
}

.bp-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}
.bp-tabs button {
  padding: 8px 16px;
  font-weight: 700;
  color: #94a3b8;
  background: none;
  border: 0;
  border-radius: 9px;
  cursor: pointer;
}
.bp-tabs button.on {
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
}
.bp-tabs small {
  opacity: 0.7;
}
.bp-collect {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #12172b, #0a0d19);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
}
.bp-collect-stage {
  gap: 10px;
  align-content: center;
  background: radial-gradient(
    circle at 50% 40%,
    rgba(255, 255, 255, 0.06),
    transparent 65%
  );
  border-radius: 18px;
}
.bp-collect-stage b {
  position: relative;
  font-family: var(--loud);
  font-size: 1.2rem;
  font-weight: 400;
}
.bp-collect-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 10px;
  align-content: start;
}
.bp-collect-grid.foils {
  grid-template-columns: repeat(3, minmax(112px, 150px));
}
.bp-cell {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 12px 6px 10px;
  font-size: 0.78rem;
  color: #e2e8f0;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid color-mix(in srgb, var(--tone, #64748b) 30%, transparent);
  border-radius: 14px;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s;
}
.bp-cell:hover,
.bp-cell.on {
  background: color-mix(in srgb, var(--tone, #fbbf24) 12%, transparent);
  border-color: var(--tone, #fbbf24);
}
.bp-hint {
  margin: 18px 0 8px;
  font-size: 0.8rem;
  color: #94a3b8;
}
.bp-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.bp-card-pick {
  padding: 3px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  cursor: pointer;
}
.bp-card-pick.on {
  border-color: #fbbf24;
}
.bp-card-pick img {
  display: block;
  width: 50px;
  border-radius: 5px;
}

.bp-duo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 34px;
}
.bp-panel {
  padding: 22px;
  background: linear-gradient(135deg, #12172b, #0a0d19);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 22px;
}
.bp-panel h3 {
  margin: 0 0 16px;
  font-family: var(--loud);
  font-size: 1.15rem;
  font-weight: 400;
}
.bp-list {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.bp-list li {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bp-quest-ico {
  display: grid;
  place-items: center;
  flex: 0 0 46px;
  height: 46px;
  font-size: 1.3rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}
.bp-quest-body {
  flex: 1;
  min-width: 0;
}
.bp-quest-body small {
  font-size: 0.75rem;
  color: #94a3b8;
}
.bp-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.9rem;
}
.bp-plus {
  color: #fde68a;
  white-space: nowrap;
}
.bp-mini-bar {
  height: 6px;
  margin: 6px 0 4px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 99px;
}
.bp-mini-bar div {
  height: 100%;
  background: linear-gradient(90deg, #38bdf8, #818cf8);
  border-radius: inherit;
}
.bp-mini-bar.gold div {
  background: linear-gradient(90deg, #f59e0b, #fde68a);
}

@keyframes bp-spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes bp-shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}
@keyframes bp-breathe {
  50% {
    opacity: 0.55;
    transform: scale(1.08);
  }
}
@keyframes bp-pulse {
  50% {
    box-shadow: 0 0 0 7px rgba(251, 191, 36, 0.18);
  }
}

@media (max-width: 860px) {
  .bp-hero {
    grid-template-columns: 1fr;
    padding: 26px 20px;
  }
  .bp-hero-rays {
    right: 50%;
    top: auto;
    bottom: -300px;
  }
  .bp-show,
  .bp-collect,
  .bp-duo {
    grid-template-columns: 1fr;
  }
}
</style>

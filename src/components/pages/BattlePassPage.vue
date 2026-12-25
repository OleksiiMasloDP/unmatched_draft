<template>
  <div class="bp">
    <div class="bp-wall" aria-hidden="true">
      <div class="bp-wall-grid">
        <div
          v-for="(column, c) in wallColumns"
          :key="c"
          class="bp-wall-col"
          :class="{ down: c % 2 }"
          :style="{ animationDuration: `${70 + c * 9}s` }"
        >
          <img
            v-for="(src, i) in column"
            :key="i"
            :src="img(`images/cards/${src}.webp`)"
            alt=""
            loading="lazy"
          />
        </div>
      </div>
      <div class="bp-wall-shade"></div>
    </div>

    <section class="bp-hero">
      <p class="bp-test">{{ L.test }}</p>
      <div class="bp-prize" @click="open(finalTier)">
        <span class="bp-prize-glow"></span>
        <RingFrame ring="fire" :size="230" :image="avatar" />
        <span class="bp-prize-tag">{{ L.finalPrize }}</span>
      </div>
      <p class="bp-kicker">{{ L.season }}</p>
      <h1 class="bp-title">{{ L.title }}</h1>
      <p class="bp-sub">{{ L.subtitle }}</p>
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
          <div class="bp-xp-row">
            <span>{{ countdown }}</span>
            <span class="bp-sim">
              <button type="button" @click="gain(150)">+150</button>
              <button type="button" @click="gain(1000)">+1000</button>
              <button type="button" @click="reset">{{ L.reset }}</button>
            </span>
          </div>
        </div>
      </div>
      <button type="button" class="bp-scroll" @click="scrollToRoad">
        <span>{{ L.scroll }}</span>
        <i></i>
      </button>
    </section>

    <section class="bp-quests">
      <h2 class="bp-h2">
        {{ L.quests }} <small>{{ L.questsReset }}</small>
      </h2>
      <div class="bp-quest-row">
        <article
          v-for="quest in quests"
          :key="quest.id"
          class="bp-quest"
          :class="{ done: quest.done >= quest.goal }"
        >
          <BpBadge
            :body="icons[quest.icon]"
            :tone="quest.done >= quest.goal ? '#4ade80' : '#38bdf8'"
            :size="58"
          />
          <p>{{ tr(quest.text) }}</p>
          <svg class="bp-ring-progress" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="27" class="track" />
            <circle
              cx="32"
              cy="32"
              r="27"
              class="fill"
              :style="{
                strokeDashoffset: `${170 * (1 - quest.done / quest.goal)}`,
              }"
            />
            <text x="32" y="37">{{ quest.done }}/{{ quest.goal }}</text>
          </svg>
          <span class="bp-quest-xp">+{{ quest.xp }} XP</span>
        </article>
      </div>
    </section>

    <div ref="roadBar" class="bp-bar-sticky">
      <div class="bp-bar-level">
        <b>{{ level }}</b>
        <div class="bp-bar-xp">
          <div :style="{ width: `${(xp / XP_PER) * 100}%` }"></div>
        </div>
      </div>
      <div class="bp-rarities">
        <button
          v-for="rarity in rarityOrder"
          :key="rarity"
          type="button"
          class="bp-rar"
          :class="[rarity, { on: filter === rarity }]"
          @click="filter = filter === rarity ? '' : rarity"
        >
          <span class="bp-gem"></span>
          {{ L.rarityMany[rarity] }} <b>{{ rarityCount[rarity] }}</b>
        </button>
      </div>
      <button
        v-if="claimable.length"
        type="button"
        class="bp-claim-all"
        @click="claimAll"
      >
        {{ L.claimAll }} · {{ claimable.length }}
      </button>
    </div>

    <section ref="roadEl" class="bp-road">
      <div class="bp-rail">
        <div class="bp-rail-fill" :style="{ height: `${railFill}%` }"></div>
      </div>
      <div
        v-for="(tier, i) in tiers"
        :key="tier.n"
        :ref="(el) => (tierEls[tier.n] = el)"
        class="bp-step"
        :class="[
          i % 2 ? 'right' : 'left',
          tier.rarity,
          { faded: filter && filter !== tier.rarity },
        ]"
      >
        <span
          class="bp-node"
          :class="{ reached: tier.n <= level, next: tier.n === level + 1 }"
          >{{ tier.n }}</span
        >
        <article
          class="bp-tile"
          :class="{
            locked: tier.n > level,
            ready: tier.n <= level && !claimed[tier.n],
            got: claimed[tier.n],
            big: tier.big,
          }"
          role="button"
          tabindex="0"
          @click="open(tier)"
          @keydown.enter="open(tier)"
        >
          <div class="bp-tile-art">
            <RingFrame
              v-if="['frame', 'bundle'].includes(tier.kind)"
              :ring="tier.ring"
              :size="tier.big ? 150 : 124"
              :image="avatar"
            />
            <img
              v-else-if="tier.image"
              :src="img(imageOf(tier))"
              alt=""
              class="bp-tile-card"
              :class="{ holo: tier.kind === 'promo' }"
            />
            <span v-else class="bp-plate">{{ tr(tier.title) }}</span>
          </div>
          <div class="bp-tile-info">
            <span class="bp-chip">{{ L.rarity[tier.rarity] }}</span>
            <h3>{{ tr(tier.title) }}</h3>
            <p>{{ L.kinds[tier.kind] }}</p>
            <button
              v-if="tier.n <= level && !claimed[tier.n]"
              type="button"
              class="bp-claim"
              @click.stop="claim(tier)"
            >
              {{ L.claim }}
            </button>
            <span v-else-if="claimed[tier.n]" class="bp-got"
              >✓ {{ L.gotShort }}</span
            >
            <span v-else class="bp-locked">
              <i
                :style="{ maskImage: lockMask, WebkitMaskImage: lockMask }"
              ></i>
              {{ L.levelWord }} {{ tier.n }}
            </span>
          </div>
        </article>
      </div>
    </section>

    <section class="bp-collection">
      <h2 class="bp-h2">{{ L.collection }}</h2>
      <div class="bp-tabs">
        <button
          v-for="item in tabs"
          :key="item"
          type="button"
          :class="{ on: tab === item }"
          @click="tab = item"
        >
          {{ L.tabs[item] }}
        </button>
      </div>
      <div v-if="tab === 'frames'" class="bp-collect-grid">
        <button
          v-for="ring in rings"
          :key="ring.id"
          type="button"
          class="bp-cell"
          :class="ring.rarity"
          @click="openFrame(ring)"
        >
          <RingFrame :ring="ring.id" :size="110" :image="avatar" />
          <span>{{ tr(ring.label) }}</span>
        </button>
      </div>
      <div v-else-if="tab === 'titles'" class="bp-collect-grid titles">
        <button
          v-for="item in titleTiers"
          :key="item.n"
          type="button"
          class="bp-cell bp-title-cell"
          :class="item.rarity"
          @click="open(item)"
        >
          <TitleBadge :text="tr(item.title)" :rarity="item.rarity" />
          <small>{{ L.levelWord }} {{ item.n }}</small>
        </button>
      </div>
      <div v-else class="bp-collect-grid cards">
        <button
          v-for="item in cardTiers"
          :key="item.n"
          type="button"
          class="bp-cell"
          :class="item.rarity"
          @click="open(item)"
        >
          <img :src="img(imageOf(item))" alt="" />
        </button>
      </div>
    </section>

    <Teleport to="body">
      <transition name="bp-modal">
        <div
          v-if="viewing"
          class="bp-modal"
          :class="viewing.rarity"
          @click.self="viewing = null"
        >
          <div class="bp-modal-box">
            <button
              type="button"
              class="bp-close"
              :aria-label="L.close"
              @click="viewing = null"
            >
              ×
            </button>
            <div class="bp-modal-stage">
              <span class="bp-rays"></span>
              <div v-if="viewing.kind === 'alt'" class="bp-pair">
                <img :src="img(viewing.base)" alt="" class="bp-card dim" />
                <span>→</span>
                <img :src="img(viewing.image)" alt="" class="bp-card" />
              </div>
              <FoilCard
                v-else-if="viewing.kind === 'promo'"
                :image="img(imageOf(viewing))"
                foil="foil-holo"
                :size="250"
              />
              <RingFrame
                v-else-if="['frame', 'bundle'].includes(viewing.kind)"
                :ring="viewing.ring"
                :size="260"
                :image="avatar"
              />
              <div v-else class="bp-nameplate">
                <RingFrame
                  :ring="viewing.ring || 'marble'"
                  :size="110"
                  :image="avatar"
                />
                <div>
                  <b>Player</b>
                  <TitleBadge
                    :text="tr(viewing.title)"
                    :rarity="viewing.rarity"
                  />
                </div>
              </div>
            </div>
            <div class="bp-modal-info">
              <span class="bp-chip"
                >{{ L.rarity[viewing.rarity] }} ·
                {{ L.kinds[viewing.kind] }}</span
              >
              <h2>{{ tr(viewing.title) }}</h2>
              <p>{{ tr(viewing.note) }}</p>
              <div v-if="viewing.choose" class="bp-chooser">
                <select v-model="chooseHero" class="bp-select">
                  <option
                    v-for="hero in heroSets"
                    :key="hero.id"
                    :value="hero.id"
                  >
                    {{ hero.name }}
                  </option>
                </select>
                <div class="bp-choose-grid">
                  <button
                    v-for="file in chooseFiles"
                    :key="file"
                    type="button"
                    class="bp-choose-card"
                    :class="{ on: holoPick === cardPath(file) }"
                    @click="pickHolo(file)"
                  >
                    <img :src="img(cardPath(file))" alt="" loading="lazy" />
                  </button>
                </div>
              </div>
              <template v-if="viewing.n">
                <p class="bp-dim">
                  {{
                    claimed[viewing.n]
                      ? L.owned
                      : viewing.n <= level
                        ? L.readyText
                        : `${L.unlockAt} ${viewing.n}`
                  }}
                </p>
                <button
                  v-if="viewing.n <= level && !claimed[viewing.n]"
                  type="button"
                  class="bp-action"
                  @click="claim(viewing)"
                >
                  {{ L.claim }}
                </button>
                <button
                  v-else
                  type="button"
                  class="bp-action"
                  :disabled="!claimed[viewing.n]"
                  @click="equip(viewing)"
                >
                  {{
                    !claimed[viewing.n]
                      ? L.locked
                      : isEquipped(viewing)
                        ? L.equipped
                        : L.equip
                  }}
                </button>
              </template>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { useRoute } from "vue-router";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useDraftState } from "../../composables/useDraftState";
import TitleBadge from "../../battlepass/TitleBadge.vue";
import { titleDefs } from "../../battlepass/titles.js";
import RingFrame from "../../battlepass/RingFrame.vue";
import FoilCard from "../../battlepass/FoilCard.vue";
import BpBadge from "../../battlepass/BpBadge.vue";
import { rings, ringDefs } from "../../battlepass/rings.js";
import { bpIcons as icons } from "../../battlepass/bpIcons.js";
import { appIcons } from "../../appIcons";

gsap.registerPlugin(ScrollTrigger);

const { lang } = useDraftState();
const route = useRoute();
const XP_PER = 1000;
const STORE = "bp-test-v4";

const base = import.meta.env.BASE_URL || "/";
const img = (path) => encodeURI(`${base}${path}`.replace(/\/{2,}/g, "/"));
const avatar = img("images/sinbad.webp");
const t = (ua, en) => ({ ua, en });
const tr = (text) => (text ? text[lang.value] || text.en : "");
const toneOf = {
  common: "#94a3b8",
  rare: "#38bdf8",
  epic: "#c084fc",
  legendary: "#fbbf24",
};
const rarityOrder = ["common", "rare", "epic", "legendary"];
const lockSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${appIcons.padlock}</svg>`;
const lockMask = `url("data:image/svg+xml,${encodeURIComponent(lockSvg)}")`;

const wallCards = [
  "Achilles/battle_frenzy",
  "Beowulf/the_war_king_alt",
  "Bruce Lee/taste_of_blood",
  "Ciri/channel_the_source",
  "Dracula/ravening_seduction",
  "Hellboy/glimpse_of_hell",
  "King Arthur/the_aid_of_morgana",
  "Medusa/hiss_and_slither_alt",
  "Alice/looking_glass",
  "Robin Hood/a_hunters_eye_alt",
  "Sinbad/voyage_to_the_island_that_was_a_whale",
  "Little Red/into_the_woods_rose",
  "Shakespeare/horror_3",
  "Geralt/gear_wolf_medallion",
  "Loki/ragnarok",
  "Bloody Mary/bloody_requiem",
  "Elektra/hands_of_red",
  "Ghost Rider/penance_stare",
  "Moon Knight/let_your_insanity_guide_you",
  "Donatello/electro_grenade_alt",
  "Raphael/raphael_is_cool_but_rude",
  "Daredevil/devil_of_hells_kitchen",
  "Black Panther/vibranium_shockwave",
  "Spider-Man/with_great_power",
  "Yennefer & Triss/incinerate",
  "Oda Nobunaga/sun_and_moon",
  "Pandora/zeuss_mischief",
  "Tomoe Gozen/deeds_of_valor",
  "Hamlet/uncertain_doom",
  "Sherlock Holmes/service_revolver",
  "Beowulf/epic_poem",
  "Ciri/blink",
  "Dracula/do_my_bidding",
  "Hellboy/bprd_training",
  "Achilles/spear_throw",
];
const wallColumns = Array.from({ length: 7 }, (_, c) => {
  const column = wallCards.filter((_, i) => i % 7 === c);
  return [...column, ...column];
});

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
const claimed = reactive(
  saved.claimed || {
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
    7: true,
    8: true,
  },
);
const persist = () => {
  try {
    localStorage.setItem(
      STORE,
      JSON.stringify({
        total: total.value,
        equipped,
        claimed,
        holo: holoPick.value,
      }),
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
  Object.keys(claimed).forEach((key) => delete claimed[key]);
  persist();
};
watch(level, (now, before) => {
  if (now > before && levelEl.value) {
    gsap.fromTo(
      levelEl.value,
      { scale: 1.8 },
      { scale: 1, duration: 0.7, ease: "back.out(2.5)" },
    );
  }
});

const seasonEnd = new Date("2026-12-31T23:59:00+02:00").getTime();
const countdown = computed(() => {
  const left = Math.max(0, seasonEnd - Date.now());
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  return lang.value === "ua"
    ? `До кінця сезону ${days} д ${hours} год`
    : `${days}d ${hours}h left in the season`;
});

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
const card = (hero, name) => `images/cards/${hero}/${name}.webp`;
const promo = (n, hero, name, rarity) => ({
  n,
  kind: "promo",
  image: card(hero, name),
  slot: card(hero, name),
  rarity,
  title: t(`Голо-карта: ${hero}`, `Holo card: ${hero}`),
  note: t(
    "Ця карта у вашій колоді переливається голограмою. Наведіть курсор, щоб нахилити.",
    "This card shimmers with holo foil in your deck. Hover to tilt it.",
  ),
});
const alt = (n, hero, name, label, rarity = "epic") => ({
  n,
  kind: "alt",
  base: card(hero, name),
  image: card(hero, `${name}_alt`),
  slot: card(hero, name),
  rarity,
  title: t(`Альтернативний арт: ${label}`, `Alternative art: ${label}`),
  note: t(
    "Обирається в профілі. У ваших матчах карта виглядатиме так.",
    "Pick it in your profile. In your matches the card looks like this.",
  ),
});
const altShakespeare = (n) => ({
  ...alt(n, "Shakespeare", "horror", "Horror"),
  image: card("Shakespeare", "horror_3"),
});
const altRed = (n) => ({
  ...alt(n, "Little Red", "into_the_woods", "Into the Woods"),
  image: card("Little Red", "into_the_woods_rose"),
});
const title = (n, id, extra = {}) => ({
  n,
  kind: "title",
  rarity: titleDefs[id].rarity,
  title: titleDefs[id].label,
  note: t(
    `Титул з назви карти «${titleDefs[id].card}» (${titleDefs[id].hero}). Показується біля ніка в лобі й таблицях.`,
    `A title from the card “${titleDefs[id].card}” (${titleDefs[id].hero}). Shown next to your nick in the lobby and leaderboards.`,
  ),
  ...extra,
});

const tiers = [
  frame(1, "chain"),
  promo(2, "Sinbad", "commanding_impact", "rare"),
  title(3, "studentofwar"),
  altShakespeare(4),
  frame(5, "marble"),
  promo(6, "Dracula", "baptism_of_blood", "rare"),
  alt(7, "Robin Hood", "a_hunters_eye", "A Hunter's Eye"),
  title(8, "shapeshifter", { ring: "chain" }),
  frame(9, "goldchain"),
  promo(10, "Alice", "drink_me", "rare"),
  frame(11, "plasma"),
  alt(12, "Medusa", "hiss_and_slither", "Hiss and Slither"),
  altRed(13),
  frame(14, "frostrunes"),
  title(15, "littledragon", { ring: "marble" }),
  frame(16, "cursedfire"),
  alt(17, "Dracula", "beastform", "Beastform"),
  frame(18, "redlightning"),
  title(19, "strategist", { ring: "plasma" }),
  frame(20, "arcane"),
  promo(21, "King Arthur", "command_the_storms", "epic"),
  alt(22, "Leonardo", "spatial_awareness", "Spatial Awareness"),
  frame(23, "voidfire"),
  title(24, "withoutfear", { ring: "cursedfire" }),
  frame(25, "soulfire"),
  alt(26, "Beowulf", "the_war_king", "The War-King", "legendary"),
  frame(27, "runes"),
  alt(28, "King Arthur", "excalibur", "Excalibur", "legendary"),
  {
    ...promo(29, "Achilles", "the_day_of_your_doom", "legendary"),
    choose: true,
    title: t(
      "Легендарна голо-карта на вибір",
      "Legendary holo card of your choice",
    ),
    note: t(
      "Оберіть будь-яку карту будь-якого героя — саме вона стане голографічною у ваших матчах.",
      "Pick any card of any hero — that card turns holo in your matches.",
    ),
  },
  title(30, "mischief", {
    big: true,
    ring: "fire",
    kind: "bundle",
    note: t(
      "Головна нагорода сезону: титул «Бог пустощів» і жива рамка «Полум'я».",
      "The season's top reward: the “God of Mischief” title and the living “Flame” frame.",
    ),
  }),
];
const finalTier = tiers[tiers.length - 1];
const titleTiers = tiers.filter(
  (item) => item.kind === "title" || item.n === 30,
);
const cardTiers = tiers.filter(
  (item) => item.kind === "promo" || item.kind === "alt",
);
const rarityCount = computed(() =>
  Object.fromEntries(
    rarityOrder.map((r) => [
      r,
      tiers.filter((item) => item.rarity === r).length,
    ]),
  ),
);
const filter = ref("");
const tabs = ["frames", "titles", "cards"];
const tab = ref("frames");
const claimable = computed(() =>
  tiers.filter((item) => item.n <= level.value && !claimed[item.n]),
);
const railFill = computed(() =>
  Math.min(100, ((level.value - 0.5) / tiers.length) * 100),
);

const viewing = ref(null);
const holoPick = ref(saved.holo || "");
const imageOf = (item) =>
  item.choose && holoPick.value ? holoPick.value : item.image;
const heroSets = ref([]);
const chooseHero = ref("achilles");
const chooseFiles = computed(() => {
  const hero = heroSets.value.find((item) => item.id === chooseHero.value);
  return hero
    ? hero.files
        .filter((file) => file !== "cover")
        .map((file) => `${hero.dir}/${file}`)
    : [];
});
const cardPath = (file) => `images/cards/${file}.webp`;
const pickHolo = (file) => {
  holoPick.value = cardPath(file);
  persist();
};
watch(
  () => viewing.value?.choose,
  async (on) => {
    if (!on || heroSets.value.length) return;
    const { cardImageSets } = await import("../../packDraftData.js");
    heroSets.value = cardImageSets().sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  },
);
const open = (tier) => {
  viewing.value = tier;
};
const openFrame = (ring) => {
  viewing.value = {
    kind: "frame",
    ring: ring.id,
    rarity: ring.rarity,
    title: t(`Рамка «${ring.label.ua}»`, `“${ring.label.en}” frame`),
    note: frame(0, ring.id).note,
  };
};
const onKey = (event) => {
  if (event.key === "Escape") viewing.value = null;
};

const roadEl = ref(null);
const roadBar = ref(null);
const tierEls = {};
const scrollToRoad = () => {
  const target = tierEls[Math.max(1, level.value - 1)] || roadEl.value;
  target?.scrollIntoView({ behavior: "smooth", block: "center" });
};

const burst = (tier) => {
  const el = tierEls[tier.n]?.querySelector(".bp-tile");
  if (!el) return;
  gsap.fromTo(
    el,
    { scale: 1.06 },
    { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.4)" },
  );
  for (let i = 0; i < 22; i += 1) {
    const spark = document.createElement("span");
    spark.className = "bp-spark";
    spark.style.background = toneOf[tier.rarity];
    spark.style.color = toneOf[tier.rarity];
    el.appendChild(spark);
    const angle = (i / 22) * Math.PI * 2;
    const dist = 80 + Math.random() * 70;
    gsap.fromTo(
      spark,
      { x: 0, y: 0, opacity: 1, scale: 1 },
      {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        opacity: 0,
        scale: 0.3,
        duration: 0.9 + Math.random() * 0.3,
        ease: "power2.out",
        onComplete: () => spark.remove(),
      },
    );
  }
};
const claim = (tier) => {
  if (!tier.n || tier.n > level.value || claimed[tier.n]) return;
  claimed[tier.n] = true;
  persist();
  burst(tier);
};
const claimAll = () => {
  claimable.value.forEach((tier, i) => setTimeout(() => claim(tier), i * 110));
};

const slotOf = (item) =>
  item.kind === "bundle"
    ? "frame"
    : ["frame", "title"].includes(item.kind)
      ? item.kind
      : item.slot;
const isEquipped = (item) => equipped[slotOf(item)] === item.n;
const equip = (item) => {
  const slot = slotOf(item);
  if (equipped[slot] === item.n) delete equipped[slot];
  else equipped[slot] = item.n;
  persist();
};

let triggers = [];
onMounted(async () => {
  window.addEventListener("keydown", onKey);
  await nextTick();
  Object.values(tierEls).forEach((el) => {
    if (!el) return;
    const tile = el.querySelector(".bp-tile");
    const fromLeft = el.classList.contains("left");
    const tween = gsap.from(tile, {
      x: fromLeft ? -60 : 60,
      opacity: 0,
      rotate: fromLeft ? -3 : 3,
      duration: 0.7,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
    triggers.push(tween.scrollTrigger);
  });
  gsap.from(".bp-quest", {
    y: 30,
    opacity: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: "power2.out",
    delay: 0.2,
  });
  if (route.query.tier) {
    const found = tiers.find((item) => item.n === Number(route.query.tier));
    if (found) open(found);
  }
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  triggers.forEach((trigger) => trigger?.kill());
  triggers = [];
});

const quests = [
  {
    id: 1,
    icon: "bow-arrow",
    text: t("Зіграйте 3 партії за стрільця", "Play 3 games with a ranged hero"),
    done: 2,
    goal: 3,
    xp: 300,
  },
  {
    id: 2,
    icon: "treasure-map",
    text: t("Переможіть на Hell's Kitchen", "Win on Hell's Kitchen"),
    done: 0,
    goal: 1,
    xp: 250,
  },
  {
    id: 3,
    icon: "castle",
    text: t("Пройдіть 2 поверхи роглайку", "Clear 2 roguelike floors"),
    done: 1,
    goal: 2,
    xp: 200,
  },
  {
    id: 4,
    icon: "rolling-dices",
    text: t("Зіграйте 5 будь-яких партій", "Play any 5 games"),
    done: 5,
    goal: 5,
    xp: 150,
  },
];

const L = computed(() =>
  lang.value === "ua"
    ? {
        test: "Тестова сторінка · прогрес не справжній",
        season: "Сезон I · Грудень 2026",
        title: "Бойова перепустка",
        subtitle:
          "30 рівнів нагород: живі рамки, голографічні та альтернативні карти, титули.",
        level: "рівень",
        levelWord: "Рівень",
        toNext: "До рівня",
        maxed: "Усі нагороди відкрито",
        reset: "Скинути",
        scroll: "До нагород",
        finalPrize: "Нагорода 30 рівня",
        quests: "Завдання тижня",
        questsReset: "оновляться через 3 дні",
        claim: "Забрати",
        claimAll: "Забрати все",
        gotShort: "Отримано",
        kinds: {
          bundle: "Рамка й титул",
          alt: "Альтернативна карта",
          promo: "Голо-карта",
          frame: "Рамка",
          title: "Титул",
        },
        rarity: {
          common: "Звичайна",
          rare: "Рідкісна",
          epic: "Епічна",
          legendary: "Легендарна",
        },
        rarityMany: {
          common: "Звичайні",
          rare: "Рідкісні",
          epic: "Епічні",
          legendary: "Легендарні",
        },
        owned: "Ваша нагорода",
        readyText: "Рівень досягнуто — заберіть нагороду",
        unlockAt: "Відкривається на рівні",
        equip: "Обрати",
        equipped: "Обрано ✓",
        locked: "Ще закрито",
        close: "Закрити",
        collection: "Колекція сезону",
        tabs: { frames: "Рамки", titles: "Титули", cards: "Карти" },
      }
    : {
        test: "Test page · progress is fake",
        season: "Season I · December 2026",
        title: "Battle Pass",
        subtitle:
          "30 reward tiers: living frames, holo and alternative cards, titles.",
        level: "level",
        levelWord: "Level",
        toNext: "To level",
        maxed: "All rewards unlocked",
        reset: "Reset",
        scroll: "To the rewards",
        finalPrize: "Tier 30 reward",
        quests: "Weekly quests",
        questsReset: "refresh in 3 days",
        claim: "Claim",
        claimAll: "Claim all",
        gotShort: "Claimed",
        kinds: {
          bundle: "Frame and title",
          alt: "Alternative card",
          promo: "Holo card",
          frame: "Frame",
          title: "Title",
        },
        rarity: {
          common: "Common",
          rare: "Rare",
          epic: "Epic",
          legendary: "Legendary",
        },
        rarityMany: {
          common: "Common",
          rare: "Rare",
          epic: "Epic",
          legendary: "Legendary",
        },
        owned: "You own this reward",
        readyText: "Level reached — claim your reward",
        unlockAt: "Unlocks at level",
        equip: "Equip",
        equipped: "Equipped ✓",
        locked: "Locked",
        close: "Close",
        collection: "Season collection",
        tabs: { frames: "Frames", titles: "Titles", cards: "Cards" },
      },
);
</script>

<style scoped>
.bp {
  --common: #94a3b8;
  --rare: #38bdf8;
  --epic: #c084fc;
  --legendary: #fbbf24;
  --loud: "Plus Jakarta Sans", system-ui, sans-serif;
  position: relative;
  isolation: isolate;
  min-height: 100vh;
  padding: 0 16px 80px;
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

.bp-wall {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: -1;
  height: calc(100vh + 220px);
  overflow: hidden;
  background: #06070d;
  mask-image: linear-gradient(180deg, #000 62%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, #000 62%, transparent 100%);
}
.bp-wall-grid {
  position: absolute;
  top: -30%;
  left: -15%;
  display: flex;
  gap: 18px;
  width: 130%;
  height: 160%;
  transform: rotate(-12deg);
  filter: blur(1.2px) saturate(1.15);
}
.bp-wall-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
  animation: bp-up linear infinite;
}
.bp-wall-col.down {
  animation-name: bp-down;
}
.bp-wall-col img {
  display: block;
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
}
.bp-wall-shade {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      ellipse at 50% 32%,
      rgba(6, 7, 13, 0.35),
      rgba(6, 7, 13, 0.85) 55%,
      #06070d 90%
    ),
    linear-gradient(
      180deg,
      rgba(6, 7, 13, 0.2),
      rgba(6, 7, 13, 0.75) 60%,
      rgba(6, 7, 13, 0.92)
    );
}
@keyframes bp-up {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-50%);
  }
}
@keyframes bp-down {
  from {
    transform: translateY(-50%);
  }
  to {
    transform: translateY(0);
  }
}

.bp-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px);
  padding: 30px 0 40px;
  text-align: center;
}
.bp-test {
  margin: 0 0 14px;
  padding: 3px 10px;
  font-size: 0.72rem;
  color: #fde68a;
  background: rgba(250, 204, 21, 0.1);
  border: 1px solid rgba(250, 204, 21, 0.3);
  border-radius: 99px;
}
.bp-prize {
  position: relative;
  display: grid;
  justify-items: center;
  cursor: pointer;
}
.bp-prize-glow {
  position: absolute;
  top: 115px;
  left: 50%;
  width: 420px;
  height: 420px;
  margin: -210px 0 0 -210px;
  background: radial-gradient(
    circle,
    rgba(249, 115, 22, 0.45),
    transparent 62%
  );
  animation: bp-breathe 4s ease-in-out infinite;
}
.bp-prize-tag {
  position: relative;
  margin-top: -8px;
  padding: 5px 14px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #1c1917;
  background: linear-gradient(90deg, #fde68a, #fb923c);
  border-radius: 99px;
}
.bp-kicker {
  margin: 28px 0 0;
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #fb923c;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.8);
}
.bp-title {
  margin: 8px 0 10px;
  font-family: var(--loud);
  font-size: clamp(2.6rem, 8vw, 5.6rem);
  font-weight: 800;
  line-height: 0.95;
  background: linear-gradient(180deg, #fff 25%, #fde68a 55%, #f97316 92%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 8px 30px rgba(0, 0, 0, 0.9));
}
.bp-sub {
  max-width: 540px;
  margin: 0 0 28px;
  font-size: 1.05rem;
  color: #e2e8f0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9);
}
.bp-progress {
  display: flex;
  align-items: center;
  gap: 18px;
  width: min(560px, 100%);
  padding: 14px 18px 14px 14px;
  text-align: left;
  background: rgba(8, 10, 20, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  backdrop-filter: blur(12px);
}
.bp-shield {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 78px;
  height: 88px;
  padding-top: 4px;
  background: linear-gradient(160deg, #fde68a, #f59e0b 45%, #9a3412);
  clip-path: polygon(50% 0, 100% 16%, 100% 62%, 50% 100%, 0 62%, 0 16%);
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
  font-weight: 800;
  text-shadow: 0 2px 0 #7c2d12;
}
.bp-xp {
  flex: 1;
  display: grid;
  gap: 8px;
}
.bp-xp-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.82rem;
  color: #cbd5e1;
}
.bp-xp-bar {
  height: 14px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 99px;
}
.bp-xp-fill {
  position: relative;
  height: 100%;
  background: linear-gradient(90deg, #ea580c, #fbbf24, #fde68a);
  border-radius: inherit;
  box-shadow: 0 0 18px rgba(251, 146, 60, 0.7);
  transition: width 0.6s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}
.bp-xp-fill::after {
  position: absolute;
  inset: 0;
  content: "";
  background: linear-gradient(
    100deg,
    transparent 30%,
    rgba(255, 255, 255, 0.75) 50%,
    transparent 70%
  );
  background-size: 200% 100%;
  animation: bp-shimmer 2.4s linear infinite;
}
.bp-sim {
  display: inline-flex;
  gap: 4px;
}
.bp-sim button {
  padding: 3px 8px;
  font-size: 0.72rem;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 7px;
  cursor: pointer;
}
.bp-scroll {
  display: grid;
  justify-items: center;
  gap: 8px;
  margin-top: 34px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #cbd5e1;
  background: none;
  border: 0;
  cursor: pointer;
}
.bp-scroll i {
  width: 14px;
  height: 14px;
  border-right: 2px solid #fb923c;
  border-bottom: 2px solid #fb923c;
  transform: rotate(45deg);
  animation: bp-bob 1.6s ease-in-out infinite;
}

.bp-h2 {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 12px;
  margin: 0 0 20px;
  font-family: var(--loud);
  font-size: clamp(1.6rem, 3.5vw, 2.3rem);
  font-weight: 800;
  text-align: center;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.8);
}
.bp-h2 small {
  font-family: system-ui, sans-serif;
  font-size: 0.8rem;
  color: #94a3b8;
}
.bp-quests {
  max-width: 1100px;
  margin: 0 auto 70px;
}
.bp-quest-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}
.bp-quest {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 24px 16px 18px;
  text-align: center;
  background: linear-gradient(
    180deg,
    rgba(14, 40, 66, 0.75),
    rgba(8, 10, 20, 0.8)
  );
  border: 1px solid rgba(56, 189, 248, 0.3);
  border-radius: 22px;
  backdrop-filter: blur(10px);
}
.bp-quest.done {
  background: linear-gradient(
    180deg,
    rgba(20, 60, 36, 0.75),
    rgba(8, 10, 20, 0.8)
  );
  border-color: rgba(74, 222, 128, 0.4);
}
.bp-quest p {
  min-height: 2.6em;
  margin: 0;
  font-weight: 700;
  line-height: 1.3;
}
.bp-ring-progress {
  width: 64px;
  height: 64px;
}
.bp-ring-progress circle {
  fill: none;
  stroke-width: 6;
}
.bp-ring-progress .track {
  stroke: rgba(255, 255, 255, 0.1);
}
.bp-ring-progress .fill {
  stroke: #38bdf8;
  stroke-linecap: round;
  stroke-dasharray: 170;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
  transition: stroke-dashoffset 0.6s;
}
.bp-quest.done .fill {
  stroke: #4ade80;
}
.bp-ring-progress text {
  font-size: 14px;
  font-weight: 800;
  text-anchor: middle;
  fill: #f8fafc;
}
.bp-quest-xp {
  padding: 4px 12px;
  font-size: 0.8rem;
  font-weight: 800;
  color: #0c4a6e;
  background: linear-gradient(180deg, #bae6fd, #38bdf8);
  border-radius: 99px;
}
.bp-quest.done .bp-quest-xp {
  color: #052e16;
  background: linear-gradient(180deg, #bbf7d0, #4ade80);
}

.bp-bar-sticky {
  position: sticky;
  top: 70px;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: 1000px;
  margin: 0 auto 30px;
  padding: 10px 12px;
  background: rgba(8, 10, 20, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  backdrop-filter: blur(14px);
}
.bp-bar-level {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 140px;
}
.bp-bar-level b {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  font-family: var(--loud);
  font-weight: 800;
  background: linear-gradient(160deg, #fde68a, #f59e0b 50%, #9a3412);
  border-radius: 10px;
}
.bp-bar-xp {
  flex: 1;
  height: 8px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 99px;
}
.bp-bar-xp div {
  height: 100%;
  background: linear-gradient(90deg, #ea580c, #fde68a);
}
.bp-rarities {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.bp-rar {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 0.8rem;
  color: #cbd5e1;
  background: color-mix(in srgb, var(--tone) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--tone) 30%, transparent);
  border-radius: 99px;
  cursor: pointer;
}
.bp-rar b {
  color: var(--tone);
}
.bp-rar.on {
  color: #0b0e1a;
  background: var(--tone);
}
.bp-rar.on b {
  color: inherit;
}
.bp-gem {
  width: 11px;
  height: 11px;
  background: linear-gradient(
    135deg,
    #fff,
    var(--tone) 50%,
    color-mix(in srgb, var(--tone) 50%, #000)
  );
  clip-path: polygon(50% 0, 100% 40%, 50% 100%, 0 40%);
}
.bp-claim-all {
  padding: 9px 16px;
  font-weight: 800;
  color: #1c1917;
  white-space: nowrap;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
  border-radius: 12px;
  cursor: pointer;
  animation: bp-glow 1.8s ease-in-out infinite;
}

.bp-road {
  position: relative;
  max-width: 1000px;
  margin: 0 auto;
  padding: 10px 0 40px;
}
.bp-rail {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 8px;
  margin-left: -4px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 99px;
}
.bp-rail-fill {
  width: 100%;
  background: linear-gradient(180deg, #fde68a, #f97316);
  box-shadow: 0 0 20px rgba(249, 115, 22, 0.8);
  transition: height 0.6s;
}
.bp-step {
  position: relative;
  display: flex;
  min-height: 190px;
  margin-bottom: -40px;
  transition: opacity 0.3s;
}
.bp-step.left {
  justify-content: flex-start;
}
.bp-step.right {
  justify-content: flex-end;
}
.bp-step.faded {
  opacity: 0.18;
}
.bp-node {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin: -20px 0 0 -20px;
  font-family: var(--loud);
  font-size: 0.9rem;
  color: #94a3b8;
  background: #10142a;
  border: 3px solid rgba(255, 255, 255, 0.15);
  border-radius: 50%;
}
.bp-node.reached {
  color: #451a03;
  background: linear-gradient(160deg, #fde68a, #f59e0b);
  border-color: #fff7d6;
}
.bp-node.next {
  color: #fde68a;
  border-color: #fbbf24;
  animation: bp-pulse 1.6s ease-in-out infinite;
}
.bp-tile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 18px;
  width: calc(50% - 46px);
  min-height: 170px;
  padding: 16px 20px 16px 16px;
  overflow: visible;
  cursor: pointer;
  background:
    radial-gradient(
      circle at 20% 50%,
      color-mix(in srgb, var(--tone) 28%, transparent),
      transparent 60%
    ),
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--tone) 16%, rgba(14, 17, 32, 0.92)),
      rgba(8, 10, 20, 0.92)
    );
  border: 1px solid color-mix(in srgb, var(--tone) 40%, transparent);
  border-radius: 22px;
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
  transition:
    transform 0.25s,
    box-shadow 0.25s;
}
.bp-step.right .bp-tile {
  flex-direction: row-reverse;
  padding: 16px 16px 16px 20px;
  text-align: right;
}
.bp-tile::after {
  position: absolute;
  inset: 0;
  content: "";
  border-radius: inherit;
  pointer-events: none;
}
.legendary > .bp-tile::after,
.epic > .bp-tile::after {
  background: linear-gradient(
    110deg,
    transparent 40%,
    rgba(255, 255, 255, 0.12) 50%,
    transparent 60%
  );
  background-size: 250% 100%;
  animation: bp-sheen 5s ease-in-out infinite;
}
.legendary > .bp-tile {
  border-width: 2px;
  box-shadow:
    0 0 40px rgba(251, 191, 36, 0.2),
    0 20px 50px rgba(0, 0, 0, 0.45);
}
.bp-tile:hover {
  transform: translateY(-4px) scale(1.01);
}
.bp-tile.ready {
  border-color: #fbbf24;
  animation: bp-glow 1.8s ease-in-out infinite;
}
.bp-tile.locked .bp-tile-art {
  filter: saturate(0.3) brightness(0.6);
}
.bp-tile.big {
  min-height: 210px;
}
.bp-tile-art {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  min-width: 130px;
}
.bp-tile-card {
  width: 98px;
  border-radius: 9px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.6);
  transform: rotate(-4deg);
}
.bp-tile-card.holo {
  box-shadow:
    0 0 0 2px rgba(216, 180, 254, 0.6),
    0 0 18px rgba(192, 132, 252, 0.4),
    0 10px 24px rgba(0, 0, 0, 0.6);
}
.bp-plate {
  max-width: 130px;
  padding: 10px 14px;
  font-family: var(--loud);
  font-size: 0.85rem;
  line-height: 1.25;
  text-align: center;
  color: #1c1917;
  background: linear-gradient(135deg, #fff7d6, var(--tone));
  border-radius: 12px;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--tone) 35%, transparent);
  transform: rotate(-3deg);
}
.bp-tile-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-width: 0;
}
.bp-step.right .bp-tile-info {
  align-items: flex-end;
}
.bp-tile-info h3 {
  margin: 0;
  font-family: var(--loud);
  font-size: 1.1rem;
  font-weight: 800;
  line-height: 1.2;
}
.bp-tile-info p {
  margin: 0;
  font-size: 0.8rem;
  color: #94a3b8;
}
.bp-chip {
  padding: 3px 10px;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--tone);
  background: color-mix(in srgb, var(--tone) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
  border-radius: 99px;
}
.bp-claim {
  margin-top: 4px;
  padding: 7px 18px;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
  border-radius: 99px;
  box-shadow: 0 6px 18px rgba(245, 158, 11, 0.4);
  cursor: pointer;
}
.bp-got {
  margin-top: 4px;
  font-size: 0.8rem;
  font-weight: 800;
  color: #4ade80;
}
.bp-locked {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 0.8rem;
  color: #94a3b8;
}
.bp-locked i {
  width: 13px;
  height: 15px;
  background: currentColor;
  mask-size: contain;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
}
:global(.bp-spark) {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 9px;
  height: 9px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  pointer-events: none;
  box-shadow: 0 0 12px currentColor;
}

.bp-title-cell {
  padding: 22px 12px 14px;
}
.bp-title-cell small {
  color: #94a3b8;
}
.bp-collect-grid.titles {
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}
.bp-chooser {
  display: grid;
  gap: 10px;
  width: 100%;
}
.bp-select {
  padding: 9px 12px;
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
}
.bp-select option {
  color: #0b0e1a;
}
.bp-choose-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(62px, 1fr));
  gap: 6px;
  max-height: 210px;
  overflow-y: auto;
  padding-right: 4px;
}
.bp-choose-card {
  padding: 2px;
  background: none;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
}
.bp-choose-card.on {
  border-color: #c084fc;
  box-shadow: 0 0 12px rgba(192, 132, 252, 0.6);
}
.bp-choose-card img {
  display: block;
  width: 100%;
  border-radius: 5px;
}
.bp-collection {
  max-width: 1100px;
  margin: 90px auto 0;
}
.bp-tabs {
  display: flex;
  justify-content: center;
  gap: 4px;
  width: max-content;
  margin: 0 auto 20px;
  padding: 4px;
  background: rgba(8, 10, 20, 0.7);
  border-radius: 12px;
}
.bp-tabs button {
  padding: 8px 18px;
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
.bp-collect-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}
.bp-collect-grid.cards {
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
}
.bp-cell {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 16px 8px 12px;
  font-size: 0.85rem;
  color: #e2e8f0;
  background:
    radial-gradient(
      circle at 50% 35%,
      color-mix(in srgb, var(--tone) 20%, transparent),
      transparent 70%
    ),
    rgba(8, 10, 20, 0.75);
  border: 1px solid color-mix(in srgb, var(--tone) 30%, transparent);
  border-radius: 18px;
  backdrop-filter: blur(8px);
  cursor: pointer;
  transition:
    transform 0.2s,
    border-color 0.2s;
}
.bp-cell:hover {
  transform: translateY(-4px);
  border-color: var(--tone);
}
.bp-cell img {
  width: 96px;
  border-radius: 8px;
}

.bp-modal {
  --common: #94a3b8;
  --rare: #38bdf8;
  --epic: #c084fc;
  --legendary: #fbbf24;
  --loud: "Plus Jakarta Sans", system-ui, sans-serif;
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(3, 4, 10, 0.75);
  backdrop-filter: blur(8px);
}
.bp-modal-box {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  width: min(900px, 100%);
  overflow: hidden;
  color: #f8fafc;
  background:
    radial-gradient(
      circle at 25% 50%,
      color-mix(in srgb, var(--tone) 25%, transparent),
      transparent 55%
    ),
    linear-gradient(135deg, #12172b, #0a0d19);
  border: 1px solid color-mix(in srgb, var(--tone) 40%, transparent);
  border-radius: 28px;
  box-shadow: 0 40px 120px rgba(0, 0, 0, 0.7);
}
.bp-close {
  position: absolute;
  top: 12px;
  right: 14px;
  z-index: 2;
  width: 36px;
  height: 36px;
  font-size: 1.5rem;
  line-height: 1;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.06);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}
.bp-modal-stage {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  min-height: 380px;
  padding: 24px;
  overflow: hidden;
}
.bp-rays {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  width: 760px;
  height: 760px;
  margin: -380px 0 0 -380px;
  background: repeating-conic-gradient(
    color-mix(in srgb, var(--tone) 20%, transparent) 0 6deg,
    transparent 6deg 18deg
  );
  mask-image: radial-gradient(circle, #000 5%, transparent 55%);
  animation: bp-spin 60s linear infinite;
}
.bp-pair {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #64748b;
  font-size: 1.5rem;
}
.bp-card {
  width: 200px;
  border-radius: 12px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
}
.bp-card.dim {
  width: 130px;
  filter: saturate(0.5) brightness(0.7);
}
.bp-nameplate {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 26px 14px 14px;
  background: rgba(0, 0, 0, 0.45);
  border: 1px solid color-mix(in srgb, var(--tone) 40%, transparent);
  border-radius: 999px;
}
.bp-nameplate div {
  display: grid;
  gap: 6px;
}
.bp-badge {
  padding: 4px 12px;
  font-size: 0.85rem;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(90deg, #fff7d6, var(--tone), #fff7d6);
  background-size: 200% 100%;
  border-radius: 99px;
  animation: bp-shimmer 4s linear infinite;
}
.bp-modal-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 12px;
  padding: 36px 40px;
}
.bp-modal-info h2 {
  margin: 0;
  font-family: var(--loud);
  font-size: 1.8rem;
  font-weight: 800;
  line-height: 1.15;
}
.bp-modal-info p {
  margin: 0;
  color: #cbd5e1;
}
.bp-dim {
  font-size: 0.85rem;
}
.bp-action {
  min-width: 170px;
  margin-top: 6px;
  padding: 13px 24px;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
  border-radius: 14px;
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.35);
  cursor: pointer;
}
.bp-action:disabled {
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.06);
  box-shadow: none;
  cursor: default;
}
.bp-modal-enter-active,
.bp-modal-leave-active {
  transition: opacity 0.25s;
}
.bp-modal-enter-active .bp-modal-box {
  transition: transform 0.35s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.bp-modal-enter-from,
.bp-modal-leave-to {
  opacity: 0;
}
.bp-modal-enter-from .bp-modal-box {
  transform: scale(0.9) translateY(20px);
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
@keyframes bp-sheen {
  0%,
  60% {
    background-position: 150% 0;
  }
  100% {
    background-position: -100% 0;
  }
}
@keyframes bp-glow {
  50% {
    box-shadow: 0 0 26px rgba(251, 191, 36, 0.45);
  }
}
@keyframes bp-pulse {
  50% {
    box-shadow: 0 0 0 8px rgba(251, 191, 36, 0.2);
  }
}
@keyframes bp-breathe {
  50% {
    opacity: 0.6;
    transform: scale(1.08);
  }
}
@keyframes bp-bob {
  50% {
    translate: 0 6px;
  }
}

@media (max-width: 800px) {
  .bp-quest-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .bp-bar-sticky {
    flex-wrap: wrap;
  }
  .bp-rail {
    left: 22px;
  }
  .bp-node {
    left: 22px;
  }
  .bp-step.left,
  .bp-step.right {
    justify-content: flex-end;
    margin-bottom: 14px;
  }
  .bp-tile,
  .bp-step.right .bp-tile {
    flex-direction: row;
    width: calc(100% - 56px);
    text-align: left;
  }
  .bp-step.right .bp-tile-info {
    align-items: flex-start;
  }
  .bp-modal-box {
    grid-template-columns: 1fr;
  }
}
</style>

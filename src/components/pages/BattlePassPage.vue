<template>
  <div class="bp">
    <div class="bp-wall" aria-hidden="true">
      <AuthBackdrop />
    </div>

    <section class="bp-hero">
      <div class="bp-hero-card">
        <div class="bp-prize" @click="open(finalTier)">
          <span class="bp-prize-glow"></span>
          <RingFrame ring="fire" :size="230" :image="avatar" />
          <span class="bp-prize-tag">{{ L.finalPrize }}</span>
        </div>
        <div class="bp-hero-main">
          <p class="bp-test">{{ L.test }}</p>
          <button
            v-if="!signedIn"
            type="button"
            class="bp-signin"
            @click="signIn"
          >
            {{ L.signIn }}
          </button>
          <p class="bp-kicker">{{ seasonLabel }}</p>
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
              </div>
            </div>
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
        {{ L.quests }} <small>{{ questsReset }}</small>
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
          <p>{{ quest.text }}</p>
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
  ref,
  watch,
} from "vue";
import { useRoute } from "vue-router";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useDraftState } from "../../composables/useDraftState";
import TitleBadge from "../../battlepass/TitleBadge.vue";
import { titleDefs } from "../../battlepass/titles.js";
import AuthBackdrop from "../AuthBackdrop.vue";
import RingFrame from "../../battlepass/RingFrame.vue";
import FoilCard from "../../battlepass/FoilCard.vue";
import BpBadge from "../../battlepass/BpBadge.vue";
import { rings, ringDefs } from "../../battlepass/rings.js";
import { bpIcons as icons } from "../../battlepass/bpIcons.js";
import { appIcons } from "../../appIcons";
import { user, authModal } from "../../cloud/useAuth.js";
import {
  bp,
  loadBp,
  claimTier,
  equipTier,
} from "../../battlepass/cosmetics.js";
import { gameMaps } from "../../gameMaps.js";

gsap.registerPlugin(ScrollTrigger);

const { lang } = useDraftState();
const route = useRoute();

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

const signedIn = computed(() => Boolean(user.value));
const signIn = () => {
  authModal.mode = "signin";
  authModal.open = true;
};
const XP_PER = computed(() => bp.state?.perLevel || 1000);
const total = computed(() => bp.state?.xp || 0);
const claimed = computed(() =>
  Object.fromEntries((bp.state?.claimed || []).map((n) => [n, true])),
);
const equippedMap = computed(() => bp.state?.equipped || {});
const busy = ref(false);
watch(
  () => user.value?.id || "",
  () => loadBp(),
  { immediate: true },
);
const level = computed(() =>
  Math.min(30, 1 + Math.floor(total.value / XP_PER.value)),
);
const xp = computed(() =>
  level.value >= 30 ? XP_PER.value : total.value % XP_PER.value,
);
const levelEl = ref(null);
watch(level, (now, before) => {
  if (now > before && levelEl.value) {
    gsap.fromTo(
      levelEl.value,
      { scale: 1.8 },
      { scale: 1, duration: 0.7, ease: "back.out(2.5)" },
    );
  }
});

const seasonEnd = computed(() =>
  bp.state?.seasonEnd ? Date.parse(bp.state.seasonEnd) : 0,
);
const seasonLabel = computed(() => {
  const no = bp.state?.seasonNo;
  const week = bp.state?.weekNo || 0;
  const ua = lang.value === "ua";
  if (!no) return ua ? "Передсезон" : "Pre-season";
  return ua
    ? `Сезон ${no} · тиждень ${week} з 4`
    : `Season ${no} · week ${week} of 4`;
});
const countdown = computed(() => {
  if (!seasonEnd.value) return "";
  const left = Math.max(0, seasonEnd.value - Date.now());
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
  promo(4, "Medusa", "a_momentary_glance", "rare"),
  frame(5, "marble"),
  promo(6, "Dracula", "baptism_of_blood", "rare"),
  alt(7, "Robin Hood", "a_hunters_eye", "A Hunter's Eye"),
  title(8, "shapeshifter", { ring: "chain" }),
  frame(9, "goldchain"),
  promo(10, "Alice", "drink_me", "rare"),
  frame(11, "plasma"),
  alt(12, "Ciri", "blink", "Blink"),
  promo(13, "Ciri", "blink", "epic"),
  frame(14, "frostrunes"),
  title(15, "littledragon", { ring: "marble" }),
  frame(16, "cursedfire"),
  alt(17, "Dracula", "beastform", "Beastform"),
  frame(18, "redlightning"),
  alt(19, "Donatello", "quick_strike", "Quick Strike"),
  frame(20, "arcane"),
  promo(21, "King Arthur", "command_the_storms", "epic"),
  alt(22, "Leonardo", "spatial_awareness", "Spatial Awareness"),
  frame(23, "voidfire"),
  title(24, "withoutfear", { ring: "cursedfire" }),
  frame(25, "soulfire"),
  alt(26, "Krang", "iq", "IQ of 968", "legendary"),
  frame(27, "runes"),
  title(28, "lakelady", { ring: "soulfire" }),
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
const keyOfPath = (path) =>
  String(path || "")
    .replace(/^.*images\/cards\//, "")
    .replace(/\.webp$/, "");
const pickSlot = computed(
  () =>
    Object.entries(equippedMap.value).find(
      ([slot, value]) => value?.tier === 29 && slot !== "frame",
    )?.[0] || "",
);
const equippedPick = computed(() => pickSlot.value.replace(/^holo:/, ""));
const localPick = ref("");
const holoPick = computed(() =>
  localPick.value
    ? localPick.value
    : equippedPick.value
      ? cardPath(equippedPick.value)
      : "",
);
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
const pickHolo = async (file) => {
  localPick.value = cardPath(file);
  if (!equippedPick.value || equippedPick.value === file || busy.value) return;
  busy.value = true;
  try {
    await equipTier(29, file);
    localPick.value = "";
  } catch {
    return;
  } finally {
    busy.value = false;
  }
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
const claim = async (tier) => {
  if (!signedIn.value) return signIn();
  if (!tier.n || tier.n > level.value || claimed.value[tier.n] || busy.value)
    return;
  busy.value = true;
  try {
    await claimTier(tier.n);
    if (claimed.value[tier.n]) burst(tier);
  } catch {
    return;
  } finally {
    busy.value = false;
  }
};

const slotOf = (item) =>
  item.kind === "bundle"
    ? "frame"
    : ["frame", "title"].includes(item.kind)
      ? item.kind
      : item.slot;
const slotKey = (item) => {
  if (item.choose) return pickSlot.value;
  const slot = slotOf(item);
  if (slot === "frame" || slot === "title") return slot;
  const key = keyOfPath(slot);
  return item.kind === "promo" && equippedMap.value[`holo:${key}`]
    ? `holo:${key}`
    : key;
};
const isEquipped = (item) =>
  Boolean(slotKey(item)) && equippedMap.value[slotKey(item)]?.tier === item.n;
const equip = async (item) => {
  if (!signedIn.value) return signIn();
  if (!claimed.value[item.n] || busy.value) return;
  let card = "";
  if (item.choose) {
    card = keyOfPath(holoPick.value || item.image);
  }
  busy.value = true;
  try {
    await equipTier(item.n, card);
    localPick.value = "";
  } catch {
    return;
  } finally {
    busy.value = false;
  }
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

const questIcons = {
  games: "rolling-dices",
  wins: "castle",
  heroes: "bow-arrow",
  map: "treasure-map",
};
const mapName = (id) => gameMaps.find((m) => m.id === id)?.name || id;
const questText = (quest) => {
  const n = quest.goal;
  const ua = lang.value === "ua";
  if (quest.id === "games")
    return ua ? `Зіграйте онлайн-партій: ${n}` : `Play ${n} online games`;
  if (quest.id === "wins")
    return ua ? `Виграйте онлайн-партій: ${n}` : `Win ${n} online games`;
  if (quest.id === "heroes")
    return ua
      ? `Зіграйте онлайн різними героями: ${n}`
      : `Play online with ${n} different heroes`;
  return ua
    ? `Виграйте онлайн на мапі ${mapName(quest.map)}`
    : `Win an online game on ${mapName(quest.map)}`;
};
const quests = computed(() => {
  const list = bp.state?.quests || [];
  const progress = bp.state?.progress || {};
  return list.map((quest) => ({
    id: quest.id,
    icon: questIcons[quest.id] || "rolling-dices",
    text: questText(quest),
    done: Math.min(quest.goal, Number(progress[quest.id]) || 0),
    goal: quest.goal,
    xp: quest.xp,
  }));
});
const questsReset = computed(() => {
  const now = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Europe/Kiev" }),
  );
  const days = (8 - (now.getDay() || 7)) % 7 || 7;
  return lang.value === "ua"
    ? `оновляться через ${days} д`
    : `refresh in ${days}d`;
});

const L = computed(() =>
  lang.value === "ua"
    ? {
        test: "Тестова сторінка · досвід дають завдання тижня за онлайн-партії",
        signIn: "Увійдіть, щоб отримувати нагороди",

        title: "Бойова перепустка",
        subtitle:
          "30 рівнів нагород. Сезон триває 4 тижні: виконайте всі 16 завдань — отримаєте всі нагороди. Рівень перепустки не пов'язаний з рівнем акаунта.",
        level: "рівень",
        levelWord: "Рівень",
        toNext: "До рівня",
        maxed: "Усі нагороди відкрито",
        scroll: "До нагород",
        finalPrize: "Нагорода 30 рівня",
        quests: "Завдання тижня",
        claim: "Забрати",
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
        test: "Test page · XP comes from weekly quests in online games",
        signIn: "Sign in to earn rewards",

        title: "Battle Pass",
        subtitle:
          "30 reward tiers. A season lasts 4 weeks: complete all 16 quests to get every reward. The pass level is separate from your account level.",
        level: "level",
        levelWord: "Level",
        toNext: "To level",
        maxed: "All rewards unlocked",
        scroll: "To the rewards",
        finalPrize: "Tier 30 reward",
        quests: "Weekly quests",
        claim: "Claim",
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
  overflow-x: clip;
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
  mask-image: linear-gradient(180deg, #000 60%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, #000 60%, transparent 100%);
}
.bp-hero-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 40px;
  width: min(1000px, 100%);
  padding: 40px 44px;
  text-align: left;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 28px;
  box-shadow: 0 40px 100px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(18px);
}
.bp-hero-main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
}
.bp-hero-card .bp-title {
  font-size: clamp(2.4rem, 5.5vw, 4.4rem);
  filter: none;
}
.bp-hero-card .bp-sub {
  text-shadow: none;
  color: #cbd5e1;
}
.bp-hero-card .bp-progress {
  width: 100%;
  background: rgba(2, 6, 23, 0.55);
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
.bp-signin {
  display: block;
  margin: 0 0 14px;
  padding: 8px 16px;
  font: inherit;
  font-weight: 700;
  color: #0b1120;
  background: #fbbf24;
  border: 0;
  border-radius: 10px;
  cursor: pointer;
}
.bp-signin:hover {
  background: #fcd34d;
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
  position: relative;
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
  border-radius: 6.5% / 4.7%;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.6);
  transform: rotate(-4deg);
}
.bp-tile-card.holo {
  box-shadow: none;
  filter: drop-shadow(0 0 10px rgba(192, 132, 252, 0.55))
    drop-shadow(0 10px 18px rgba(0, 0, 0, 0.5));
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
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-width: 0;
  overflow-wrap: anywhere;
  hyphens: auto;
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
  color: #f8fafc;
  background: #151a2e;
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
  border-radius: 6.5% / 4.7%;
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
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow-y: auto;
  padding: 4vh 16px;
  background: rgba(3, 4, 10, 0.75);
  backdrop-filter: blur(8px);
}
.bp-modal-box {
  position: relative;
  margin: auto 0;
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
  border-radius: 6.5% / 4.7%;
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
  overflow-wrap: anywhere;
  hyphens: auto;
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
  .bp {
    padding: 0 12px 60px;
  }
  .bp-hero {
    min-height: auto;
    padding: 24px 0 30px;
  }
  .bp-hero-card {
    grid-template-columns: 1fr;
    justify-items: center;
    gap: 10px;
    padding: 24px 16px;
    text-align: center;
    border-radius: 22px;
  }
  .bp-hero-main {
    align-items: center;
  }
  .bp-prize :deep(.rf) {
    transform: scale(0.8);
  }
  .bp-kicker {
    margin-top: 12px;
    letter-spacing: 0.18em;
  }
  .bp-sub {
    font-size: 0.95rem;
  }
  .bp-progress {
    gap: 12px;
    padding: 12px;
  }
  .bp-shield {
    width: 62px;
    height: 70px;
  }
  .bp-shield b {
    font-size: 1.6rem;
  }
  .bp-xp-row {
    flex-wrap: wrap;
    font-size: 0.75rem;
  }
  .bp-quests {
    margin-bottom: 40px;
  }
  .bp-quest-row {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .bp-quest {
    padding: 18px 10px 14px;
  }
  .bp-quest p {
    font-size: 0.85rem;
  }
  .bp-bar-sticky {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .bp-bar-level {
    min-width: 0;
  }
  .bp-rarities {
    justify-content: flex-start;
  }
  .bp-rar {
    padding: 5px 10px;
    font-size: 0.75rem;
  }
  .bp-rail {
    left: 18px;
  }
  .bp-node {
    left: 18px;
    width: 32px;
    height: 32px;
    margin: -16px 0 0 -16px;
    font-size: 0.75rem;
  }
  .bp-step,
  .bp-step.left,
  .bp-step.right {
    justify-content: flex-end;
    min-height: 0;
    margin-bottom: 14px;
  }
  .bp-tile,
  .bp-step.right .bp-tile {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    width: calc(100% - 46px);
    min-height: 0;
    padding: 14px;
    text-align: left;
  }
  .bp-tile-art {
    min-width: 0;
    min-height: 110px;
  }
  .bp-tile-art :deep(.rf) {
    transform: scale(0.85);
  }
  .bp-tile-card {
    width: 84px;
  }
  .bp-step.right .bp-tile-info {
    align-items: flex-start;
  }
  .bp-tile-info h3 {
    font-size: 1rem;
  }
  .bp-modal {
    padding: 12px 10px;
  }
  .bp-modal-box {
    grid-template-columns: 1fr;
    border-radius: 22px;
  }
  .bp-modal-stage {
    min-height: 0;
    padding: 46px 12px 12px;
  }
  .bp-modal-stage :deep(.rf) {
    transform: scale(0.85);
  }
  .bp-pair {
    gap: 8px;
    font-size: 1.1rem;
  }
  .bp-card {
    width: min(42vw, 180px);
  }
  .bp-card.dim {
    width: min(30vw, 120px);
  }
  .bp-modal-info {
    padding: 18px 20px 24px;
  }
  .bp-modal-info h2 {
    font-size: 1.35rem;
  }
  .bp-action {
    width: 100%;
  }
}
</style>

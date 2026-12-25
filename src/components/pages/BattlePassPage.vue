<template>
  <div class="bp">
    <section
      ref="heroEl"
      class="bp-hero"
      @pointermove="parallax"
      @pointerleave="parallax(null)"
    >
      <canvas ref="emberEl" class="bp-embers" aria-hidden="true"></canvas>
      <div class="bp-rays" aria-hidden="true"></div>
      <div class="bp-hero-main">
        <p class="bp-test">{{ L.test }}</p>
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
              <span class="bp-clock">
                <BpBadge :body="icons.hourglass" tone="#94a3b8" :size="20" />
                {{ countdown }}
              </span>
              <span class="bp-sim">
                <button type="button" @click="gain(150)">+150</button>
                <button type="button" @click="gain(1000)">+1000</button>
                <button type="button" @click="reset">{{ L.reset }}</button>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div class="bp-stack" :style="stackStyle">
        <div class="bp-stack-item left" @click="pick(tiers[3])">
          <img :src="img(tiers[3].image)" alt="" />
        </div>
        <div class="bp-stack-item right" @click="pick(tiers[25])">
          <FoilCard
            :image="img(tiers[25].image)"
            foil="foil-holo"
            :size="150"
          />
        </div>
        <div class="bp-stack-item center" @click="pick(finalTier)">
          <RingFrame ring="fire" :size="220" :image="avatar" />
          <span class="bp-stack-tag">{{ L.finalPrize }}</span>
        </div>
      </div>
    </section>

    <section class="bp-rarities">
      <button
        v-for="rarity in rarityOrder"
        :key="rarity"
        type="button"
        class="bp-rar"
        :class="[rarity, { on: filter === rarity }]"
        @click="filter = filter === rarity ? '' : rarity"
      >
        <span class="bp-gem" aria-hidden="true"></span>
        <b>{{ rarityCount[rarity] }}</b>
        <span>{{ L.rarityMany[rarity] }}</span>
      </button>
    </section>

    <section class="bp-section">
      <div class="bp-section-head">
        <h2>{{ L.rewards }}</h2>
        <div class="bp-head-tools">
          <button
            v-if="claimable.length"
            type="button"
            class="bp-claim-all"
            @click="claimAll"
          >
            {{ L.claimAll }} · {{ claimable.length }}
          </button>
          <div class="bp-arrows">
            <button type="button" :aria-label="L.back" @click="scrollTrack(-1)">
              ‹
            </button>
            <button
              type="button"
              :aria-label="L.forward"
              @click="scrollTrack(1)"
            >
              ›
            </button>
          </div>
        </div>
      </div>
      <div ref="trackEl" class="bp-track">
        <div class="bp-rail" :style="{ '--done': `${railDone}px` }"></div>
        <div
          v-for="tier in tiers"
          :key="tier.n"
          :ref="(el) => (tierEls[tier.n] = el)"
          class="bp-tier"
          :class="[
            tier.rarity,
            {
              locked: tier.n > level,
              ready: tier.n <= level && !claimed[tier.n],
              got: claimed[tier.n],
              chosen: selected.n === tier.n,
              faded: filter && filter !== tier.rarity,
              big: tier.big,
            },
          ]"
          role="button"
          tabindex="0"
          @click="pick(tier)"
          @keydown.enter="pick(tier)"
        >
          <span class="bp-tier-n">{{ tier.n }}</span>
          <span class="bp-tier-art">
            <RingFrame
              v-if="tier.kind === 'frame'"
              :ring="tier.ring"
              :size="tier.big ? 104 : 92"
              :image="avatar"
            />
            <img
              v-else-if="tier.image"
              :src="img(tier.image)"
              alt=""
              class="bp-tier-card"
            />
            <span v-else class="bp-plate">{{ tr(tier.title) }}</span>
          </span>
          <span class="bp-tier-kind">{{ L.kinds[tier.kind] }}</span>
          <button
            v-if="tier.n <= level && !claimed[tier.n]"
            type="button"
            class="bp-claim"
            @click.stop="claim(tier)"
          >
            {{ L.claim }}
          </button>
          <span v-else-if="claimed[tier.n]" class="bp-got">✓</span>
          <span
            v-else
            class="bp-lock"
            :style="{ maskImage: lockMask, WebkitMaskImage: lockMask }"
          ></span>
          <span class="bp-node">{{ tier.n }}</span>
        </div>
      </div>
    </section>

    <section ref="showEl" class="bp-show" :class="selected.rarity">
      <div class="bp-show-stage">
        <span class="bp-show-rays" aria-hidden="true"></span>
        <div v-if="selected.kind === 'alt'" class="bp-pair">
          <img :src="img(selected.base)" alt="" class="bp-card dim" />
          <span class="bp-pair-arrow">→</span>
          <img :src="img(selected.image)" alt="" class="bp-card" />
        </div>
        <FoilCard
          v-else-if="selected.kind === 'promo'"
          :image="img(selected.image)"
          foil="foil-holo"
          :size="240"
        />
        <RingFrame
          v-else-if="selected.kind === 'frame'"
          :ring="selected.ring"
          :size="250"
          :image="avatar"
        />
        <div v-else class="bp-nameplate">
          <RingFrame
            :ring="selected.ring || 'marble'"
            :size="120"
            :image="avatar"
          />
          <div>
            <b>Player</b>
            <span class="bp-badge">{{ tr(selected.title) }}</span>
          </div>
        </div>
      </div>
      <div class="bp-show-info">
        <span class="bp-rarity-chip"
          >{{ L.rarity[selected.rarity] }} · {{ L.kinds[selected.kind] }}</span
        >
        <h2>{{ tr(selected.title) }}</h2>
        <p>{{ tr(selected.note) }}</p>
        <p class="bp-unlock">
          {{
            claimed[selected.n]
              ? L.owned
              : selected.n <= level
                ? L.readyText
                : `${L.unlockAt} ${selected.n}`
          }}
        </p>
        <button
          v-if="selected.n <= level && !claimed[selected.n]"
          type="button"
          class="bp-equip"
          @click="claim(selected)"
        >
          {{ L.claim }}
        </button>
        <button
          v-else
          type="button"
          class="bp-equip"
          :disabled="!claimed[selected.n]"
          @click="equip(selected)"
        >
          {{
            !claimed[selected.n]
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
            v-for="item in tabs"
            :key="item"
            type="button"
            :class="{ on: tab === item }"
            @click="tab = item"
          >
            {{ L.tabs[item] }}
          </button>
        </div>
      </div>

      <div v-if="tab === 'frames'" class="bp-collect">
        <div class="bp-collect-stage" :class="ringDefs[frameView].rarity">
          <span class="bp-show-rays" aria-hidden="true"></span>
          <RingFrame :ring="frameView" :size="260" :image="avatar" />
          <b>{{ tr(ringDefs[frameView].label) }}</b>
          <span class="bp-rarity-chip">{{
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
            <RingFrame :ring="ring.id" :size="84" :image="avatar" />
            <span>{{ tr(ring.label) }}</span>
          </button>
        </div>
      </div>

      <div v-else-if="tab === 'promos'" class="bp-collect">
        <div class="bp-collect-stage legendary">
          <span class="bp-show-rays" aria-hidden="true"></span>
          <FoilCard :image="img(promoView)" foil="foil-holo" :size="250" />
        </div>
        <div class="bp-collect-grid cards">
          <button
            v-for="item in promoTiers"
            :key="item.n"
            type="button"
            class="bp-cell"
            :class="[item.rarity, { on: promoView === item.image }]"
            @click="promoView = item.image"
          >
            <img :src="img(item.image)" alt="" class="bp-cell-card" />
          </button>
        </div>
      </div>

      <div v-else class="bp-collect single">
        <IconGallery :labels="L.icons" />
      </div>
    </section>

    <div class="bp-duo">
      <section class="bp-panel">
        <h3>{{ L.quests }}</h3>
        <ul class="bp-list">
          <li v-for="quest in quests" :key="quest.id">
            <BpBadge :body="icons[quest.icon]" tone="#38bdf8" :size="50" />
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
            <BpBadge
              :body="icons[item.icon]"
              :tone="toneOf[item.rarity]"
              :size="50"
            />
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
import { useDraftState } from "../../composables/useDraftState";
import { loadFonts } from "../../scenes/comic.js";
import RingFrame from "../../battlepass/RingFrame.vue";
import FoilCard from "../../battlepass/FoilCard.vue";
import BpBadge from "../../battlepass/BpBadge.vue";
import IconGallery from "../../battlepass/IconGallery.vue";
import { rings, ringDefs } from "../../battlepass/rings.js";
import { bpIcons as icons } from "../../battlepass/bpIcons.js";
import { appIcons } from "../../appIcons";

const { lang } = useDraftState();
const route = useRoute();
const XP_PER = 1000;
const STORE = "bp-test-v4";
const STEP = 164;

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
      JSON.stringify({ total: total.value, equipped, claimed }),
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
    ? `${days} д ${hours} год до кінця`
    : `${days}d ${hours}h left`;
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
  title: t(`Голографічна карта: ${hero}`, `Holo card: ${hero}`),
  note: t(
    "Ця карта у вашій колоді переливається голограмою. Наведіть курсор, щоб нахилити.",
    "This card shimmers with holo foil in your deck. Hover to tilt it.",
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
const title = (n, ua, en, rarity, extra = {}) => ({
  n,
  kind: "title",
  rarity,
  title: t(ua, en),
  note: t(
    "Титул біля ніка в лобі й таблицях.",
    "A title next to your nick in the lobby and leaderboards.",
  ),
  ...extra,
});

const tiers = [
  frame(1, "barbed"),
  promo(2, "Sinbad", "commanding_impact", "rare"),
  title(3, "Новачок арени", "Arena Rookie", "common"),
  alt(
    4,
    card("Shakespeare", "horror"),
    card("Shakespeare", "horror_3"),
    "Horror",
  ),
  frame(5, "chain"),
  promo(6, "Dracula", "baptism_of_blood", "rare"),
  title(7, "Сміливець", "Daredevil", "common"),
  frame(8, "marble"),
  promo(9, "Alice", "drink_me", "rare"),
  frame(10, "ivy"),
  promo(11, "Medusa", "a_momentary_glance", "rare"),
  title(12, "Тактик", "Tactician", "rare", { ring: "chain" }),
  alt(
    13,
    card("Little Red", "into_the_woods"),
    card("Little Red", "into_the_woods_rose"),
    "Into the Woods",
  ),
  frame(14, "wheel"),
  promo(15, "Ciri", "blink", "epic"),
  frame(16, "plasma"),
  promo(17, "Robin Hood", "a_hunters_eye", "rare"),
  title(18, "Майстер колоди", "Deck Master", "epic", { ring: "ivy" }),
  frame(19, "geode"),
  promo(20, "King Arthur", "command_the_storms", "epic"),
  frame(21, "thorns"),
  promo(22, "Achilles", "blessed_by_hermes", "epic"),
  title(23, "Неперевершений", "Unmatched", "epic", { ring: "geode" }),
  promo(24, "Hellboy", "right_hand_of_doom", "legendary"),
  frame(25, "gears"),
  promo(26, "Bruce Lee", "one_inch_punch", "legendary"),
  title(27, "Легенда сезону", "Season Legend", "legendary", { ring: "gears" }),
  promo(28, "Beowulf", "epic_poem", "epic"),
  promo(29, "Achilles", "the_day_of_your_doom", "legendary"),
  title(30, "Чемпіон грудня", "December Champion", "legendary", {
    big: true,
    ring: "fire",
    kind: "frame",
    note: t(
      "Головна нагорода сезону: титул «Чемпіон грудня» і жива рамка «Полум'я».",
      "The season's top reward: the “December Champion” title and the living “Flame” frame.",
    ),
  }),
];
const finalTier = tiers[tiers.length - 1];
const promoTiers = tiers.filter((item) => item.kind === "promo");
const rarityCount = computed(() =>
  Object.fromEntries(
    rarityOrder.map((r) => [
      r,
      tiers.filter((item) => item.rarity === r).length,
    ]),
  ),
);
const filter = ref("");

const selected = ref(
  tiers.find((item) => item.n === Number(route.query.tier)) ||
    tiers.find((item) => item.n === Math.min(30, level.value + 1)),
);
const frameView = ref("fire");
const promoView = ref(promoTiers[0].image);
const tabs = ["frames", "promos", "icons"];
const tab = ref(
  route.query.tab && tabs.includes(route.query.tab)
    ? route.query.tab
    : "frames",
);

const trackEl = ref(null);
const showEl = ref(null);
const tierEls = {};
const railDone = computed(() => Math.max(0, level.value - 0.5) * STEP);
const claimable = computed(() =>
  tiers.filter((item) => item.n <= level.value && !claimed[item.n]),
);

const pick = (tier) => {
  selected.value = tier;
  nextTick(() => {
    if (showEl.value) {
      gsap.fromTo(
        showEl.value.querySelector(".bp-show-stage > :not(.bp-show-rays)"),
        { scale: 0.85, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.8)" },
      );
    }
  });
};
const scrollTrack = (dir) => {
  trackEl.value?.scrollBy({ left: dir * STEP * 5, behavior: "smooth" });
};

const burst = (tier) => {
  const el = tierEls[tier.n];
  if (!el) return;
  gsap.fromTo(
    el,
    { scale: 1.08 },
    { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" },
  );
  for (let i = 0; i < 18; i += 1) {
    const spark = document.createElement("span");
    spark.className = "bp-spark";
    spark.style.background = toneOf[tier.rarity];
    el.appendChild(spark);
    const angle = (i / 18) * Math.PI * 2;
    const dist = 60 + Math.random() * 50;
    gsap.fromTo(
      spark,
      { x: 0, y: 0, opacity: 1, scale: 1 },
      {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        opacity: 0,
        scale: 0.3,
        duration: 0.8 + Math.random() * 0.3,
        ease: "power2.out",
        onComplete: () => spark.remove(),
      },
    );
  }
};
const claim = (tier) => {
  if (tier.n > level.value || claimed[tier.n]) return;
  claimed[tier.n] = true;
  persist();
  burst(tier);
};
const claimAll = () => {
  claimable.value.forEach((tier, i) => setTimeout(() => claim(tier), i * 90));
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

const heroEl = ref(null);
const emberEl = ref(null);
const tilt = reactive({ x: 0, y: 0 });
const stackStyle = computed(() => ({
  transform: `perspective(900px) rotateY(${tilt.x * 8}deg) rotateX(${-tilt.y * 6}deg)`,
}));
const parallax = (event) => {
  if (!event || !heroEl.value) {
    tilt.x = 0;
    tilt.y = 0;
    return;
  }
  const box = heroEl.value.getBoundingClientRect();
  tilt.x = (event.clientX - box.left) / box.width - 0.5;
  tilt.y = (event.clientY - box.top) / box.height - 0.5;
};

let emberFrame = 0;
const startEmbers = () => {
  const canvas = emberEl.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const resize = () => {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  };
  resize();
  const embers = Array.from({ length: 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 2,
    v: 0.0006 + Math.random() * 0.0016,
    drift: Math.random() * Math.PI * 2,
  }));
  const step = () => {
    emberFrame = requestAnimationFrame(step);
    if (canvas.width !== canvas.clientWidth) resize();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const e of embers) {
      e.y -= e.v;
      e.drift += 0.02;
      if (e.y < -0.05) {
        e.y = 1.05;
        e.x = Math.random();
      }
      const x = (e.x + Math.sin(e.drift) * 0.01) * canvas.width;
      const y = e.y * canvas.height;
      const fade = Math.min(1, e.y * 2) * 0.8;
      ctx.beginPath();
      ctx.fillStyle = `rgba(253, ${170 + Math.round(e.r * 30)}, 80, ${fade})`;
      ctx.shadowColor = "rgba(251, 146, 60, 0.9)";
      ctx.shadowBlur = 8;
      ctx.arc(x, y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  step();
};

onMounted(async () => {
  loadFonts();
  startEmbers();
  await nextTick();
  const track = trackEl.value;
  if (track) {
    track.scrollLeft = Math.max(0, (level.value - 3) * STEP);
    gsap.from(track.querySelectorAll(".bp-tier"), {
      y: 30,
      opacity: 0,
      duration: 0.5,
      stagger: 0.02,
      ease: "power2.out",
      clearProps: "transform,opacity",
    });
  }
  gsap.to(".bp-stack-item.left", {
    y: -10,
    duration: 2.6,
    yoyo: true,
    repeat: -1,
    ease: "sine.inOut",
  });
  gsap.to(".bp-stack-item.right", {
    y: -14,
    duration: 3.1,
    yoyo: true,
    repeat: -1,
    ease: "sine.inOut",
    delay: 0.6,
  });
  gsap.to(".bp-stack-item.center", {
    y: -8,
    duration: 3.6,
    yoyo: true,
    repeat: -1,
    ease: "sine.inOut",
    delay: 0.3,
  });
});
onBeforeUnmount(() => {
  cancelAnimationFrame(emberFrame);
  gsap.killTweensOf(".bp-stack-item");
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
    done: 4,
    goal: 5,
    xp: 150,
  },
];
const achievements = [
  {
    id: 1,
    icon: "laurel-crown",
    rarity: "epic",
    name: t("Мандрівник", "Wanderer"),
    goal: t("перемогти 10 героями", "win with 10 heroes"),
    done: 6,
    total: 10,
    reward: t("рамка «Плющ»", "“Ivy” frame"),
  },
  {
    id: 2,
    icon: "skull-crossed-bones",
    rarity: "legendary",
    name: t("Недоторканний", "Untouchable"),
    goal: t("роглайк без поразок", "roguelike without a loss"),
    done: 0,
    total: 1,
    reward: t("голографічна карта", "holo card"),
  },
  {
    id: 3,
    icon: "crossed-swords",
    rarity: "rare",
    name: t("Залізна воля", "Iron Will"),
    goal: t("5 перемог онлайн", "5 online wins"),
    done: 3,
    total: 5,
    reward: t("рамка «Сталевий ланцюг»", "“Steel chain” frame"),
  },
  {
    id: 4,
    icon: "trophy-cup",
    rarity: "common",
    name: t("Перша кров", "First Blood"),
    goal: t("перша перемога сезону", "first win of the season"),
    done: 1,
    total: 1,
    reward: t("титул «Новачок арени»", "“Arena Rookie” title"),
  },
];

const L = computed(() =>
  lang.value === "ua"
    ? {
        test: "Тестова сторінка · прогрес не справжній",
        season: "Сезон I · Грудень 2026",
        title: "Бойова перепустка",
        subtitle:
          "30 рівнів нагород: живі рамки, голографічні карти, альтернативні арти й титули.",
        level: "рівень",
        toNext: "До рівня",
        maxed: "Усі нагороди відкрито",
        reset: "Скинути",
        finalPrize: "Нагорода 30 рівня",
        rewards: "Нагороди",
        claim: "Забрати",
        claimAll: "Забрати все",
        back: "Назад",
        forward: "Вперед",
        kinds: {
          alt: "Арт карти",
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
          common: "звичайних",
          rare: "рідкісних",
          epic: "епічних",
          legendary: "легендарних",
        },
        owned: "Ваша нагорода",
        readyText: "Рівень досягнуто — заберіть нагороду",
        unlockAt: "Відкривається на рівні",
        equip: "Обрати",
        equipped: "Обрано ✓",
        locked: "Ще закрито",
        collection: "Колекція",
        tabs: { frames: "Рамки", promos: "Голо-карти", icons: "Іконки" },
        icons: {
          search: "Пошук англійською: sword, dragon…",
          loading: "Завантаження…",
          more: "Показати ще",
        },
        quests: "Завдання тижня",
        achievements: "Досягнення",
        reward: "Нагорода",
      }
    : {
        test: "Test page · progress is fake",
        season: "Season I · December 2026",
        title: "Battle Pass",
        subtitle:
          "30 reward tiers: living frames, holo cards, alternative art and titles.",
        level: "level",
        toNext: "To level",
        maxed: "All rewards unlocked",
        reset: "Reset",
        finalPrize: "Tier 30 reward",
        rewards: "Rewards",
        claim: "Claim",
        claimAll: "Claim all",
        back: "Back",
        forward: "Forward",
        kinds: {
          alt: "Card art",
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
          common: "common",
          rare: "rare",
          epic: "epic",
          legendary: "legendary",
        },
        owned: "You own this reward",
        readyText: "Level reached — claim your reward",
        unlockAt: "Unlocks at level",
        equip: "Equip",
        equipped: "Equipped ✓",
        locked: "Locked",
        collection: "Collection",
        tabs: { frames: "Frames", promos: "Holo cards", icons: "Icons" },
        icons: {
          search: "Search: sword, dragon…",
          loading: "Loading…",
          more: "Show more",
        },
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
  max-width: 1180px;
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
  grid-template-columns: minmax(0, 1fr) 440px;
  gap: 20px;
  align-items: center;
  min-height: 400px;
  padding: 36px 44px;
  overflow: hidden;
  border: 1px solid rgba(251, 191, 36, 0.22);
  border-radius: 28px;
  background:
    radial-gradient(
      ellipse at 76% 55%,
      rgba(234, 88, 12, 0.35),
      transparent 45%
    ),
    radial-gradient(
      ellipse at 20% 110%,
      rgba(124, 58, 237, 0.25),
      transparent 50%
    ),
    linear-gradient(160deg, #120d1c, #070912 60%);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
}
.bp-embers {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
}
.bp-rays {
  position: absolute;
  top: 50%;
  right: 220px;
  z-index: -2;
  width: 1000px;
  height: 1000px;
  margin: -500px -500px 0 0;
  background: repeating-conic-gradient(
    rgba(253, 186, 116, 0.08) 0 5deg,
    transparent 5deg 15deg
  );
  mask-image: radial-gradient(circle, #000 8%, transparent 52%);
  animation: bp-spin 90s linear infinite;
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
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #fb923c;
}
.bp-title {
  margin: 8px 0 10px;
  font-family: var(--loud);
  font-size: clamp(2.3rem, 5.4vw, 4rem);
  font-weight: 400;
  line-height: 0.98;
  background: linear-gradient(180deg, #fff 25%, #fde68a 55%, #f97316 90%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 6px 24px rgba(249, 115, 22, 0.35));
}
.bp-sub {
  max-width: 470px;
  margin: 0 0 26px;
  color: #cbd5e1;
}
.bp-progress {
  display: flex;
  align-items: center;
  gap: 18px;
  max-width: 540px;
  padding: 14px 18px 14px 14px;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  backdrop-filter: blur(6px);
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
  font-weight: 400;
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
.bp-clock {
  display: inline-flex;
  align-items: center;
  gap: 6px;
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
.bp-stack {
  position: relative;
  height: 340px;
  transition: transform 0.3s ease-out;
  transform-style: preserve-3d;
}
.bp-stack-item {
  position: absolute;
  cursor: pointer;
}
.bp-stack-item.left {
  top: 60px;
  left: 0;
  width: 140px;
  rotate: -14deg;
}
.bp-stack-item.left img {
  display: block;
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
}
.bp-stack-item.right {
  top: 50px;
  right: 0;
  rotate: 12deg;
}
.bp-stack-item.center {
  top: 40px;
  left: 50%;
  display: grid;
  justify-items: center;
  margin-left: -110px;
  filter: drop-shadow(0 20px 40px rgba(0, 0, 0, 0.6));
}
.bp-stack-tag {
  margin-top: -6px;
  padding: 5px 14px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #1c1917;
  background: linear-gradient(90deg, #fde68a, #fb923c);
  border-radius: 99px;
  box-shadow: 0 6px 18px rgba(251, 146, 60, 0.5);
}

.bp-rarities {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: 18px;
}
.bp-rar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  color: #cbd5e1;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--tone) 14%, transparent),
    rgba(255, 255, 255, 0.02)
  );
  border: 1px solid color-mix(in srgb, var(--tone) 30%, transparent);
  border-radius: 14px;
  cursor: pointer;
  transition:
    transform 0.2s,
    border-color 0.2s;
}
.bp-rar:hover,
.bp-rar.on {
  transform: translateY(-2px);
  border-color: var(--tone);
}
.bp-rar b {
  font-family: var(--loud);
  font-size: 1.4rem;
  font-weight: 400;
  color: var(--tone);
}
.bp-gem {
  width: 18px;
  height: 18px;
  background: linear-gradient(
    135deg,
    #fff,
    var(--tone) 50%,
    color-mix(in srgb, var(--tone) 50%, #000)
  );
  clip-path: polygon(50% 0, 100% 40%, 50% 100%, 0 40%);
  filter: drop-shadow(0 0 6px var(--tone));
}

.bp-section {
  margin-top: 36px;
}
.bp-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.bp-section-head h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  font-family: var(--loud);
  font-size: 1.6rem;
  font-weight: 400;
}
.bp-section-head h2::before {
  width: 8px;
  height: 28px;
  content: "";
  background: linear-gradient(180deg, #fde68a, #f97316);
  border-radius: 4px;
}
.bp-head-tools {
  display: flex;
  gap: 10px;
  align-items: center;
}
.bp-claim-all {
  padding: 9px 16px;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);
  cursor: pointer;
  animation: bp-glow 1.8s ease-in-out infinite;
}
.bp-arrows {
  display: flex;
  gap: 6px;
}
.bp-arrows button {
  width: 40px;
  height: 40px;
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
  gap: 14px;
  padding: 14px 6px 58px;
  overflow-x: auto;
  scrollbar-width: thin;
}
.bp-rail {
  position: absolute;
  left: 6px;
  bottom: 33px;
  width: calc(30 * 164px - 14px + 20px);
  height: 8px;
  background:
    linear-gradient(90deg, #ea580c, #fde68a) 0 0 / var(--done) 100% no-repeat,
    rgba(255, 255, 255, 0.07);
  border-radius: 99px;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6);
  transition: background-size 0.6s;
}
.bp-tier {
  position: relative;
  flex: 0 0 150px;
  height: 214px;
  display: grid;
  grid-template-rows: 1fr auto auto;
  justify-items: center;
  align-items: center;
  gap: 6px;
  padding: 14px 10px 12px;
  overflow: visible;
  color: inherit;
  background:
    repeating-linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.025) 0 2px,
      transparent 2px 10px
    ),
    radial-gradient(
      circle at 50% 35%,
      color-mix(in srgb, var(--tone) 32%, transparent),
      transparent 70%
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--tone) 22%, #121628),
      #0a0c18 75%
    );
  border: 1px solid color-mix(in srgb, var(--tone) 40%, transparent);
  border-radius: 20px;
  cursor: pointer;
  transition:
    transform 0.25s,
    box-shadow 0.25s,
    opacity 0.25s,
    filter 0.25s;
}
.bp-tier::after {
  position: absolute;
  inset: 0;
  content: "";
  border-radius: inherit;
  pointer-events: none;
}
.bp-tier.epic::after,
.bp-tier.legendary::after {
  background: linear-gradient(
    110deg,
    transparent 40%,
    rgba(255, 255, 255, 0.14) 50%,
    transparent 60%
  );
  background-size: 250% 100%;
  animation: bp-sheen 4.5s ease-in-out infinite;
}
.bp-tier.legendary {
  border-width: 2px;
  box-shadow: 0 0 24px rgba(251, 191, 36, 0.18);
}
.bp-tier:hover {
  transform: translateY(-6px);
}
.bp-tier.chosen {
  border-color: var(--tone);
  box-shadow:
    0 0 0 2px var(--tone),
    0 16px 40px color-mix(in srgb, var(--tone) 40%, transparent);
}
.bp-tier.big {
  flex-basis: 176px;
}
.bp-tier.locked .bp-tier-art {
  filter: saturate(0.25) brightness(0.55);
}
.bp-tier.faded {
  opacity: 0.25;
  filter: grayscale(0.6);
}
.bp-tier.ready {
  border-color: #fbbf24;
  animation: bp-glow 1.8s ease-in-out infinite;
}
.bp-tier-n {
  position: absolute;
  top: 8px;
  left: 10px;
  font-family: var(--loud);
  font-size: 0.85rem;
  color: color-mix(in srgb, var(--tone) 80%, #fff);
  opacity: 0.8;
}
.bp-tier-art {
  display: grid;
  place-items: center;
  height: 118px;
}
.bp-tier-card {
  width: 76px;
  border-radius: 7px;
  box-shadow:
    0 0 0 2px rgba(216, 180, 254, 0.55),
    0 8px 18px rgba(0, 0, 0, 0.55);
}
.bp-plate {
  padding: 8px 12px;
  font-family: var(--loud);
  font-size: 0.78rem;
  line-height: 1.25;
  text-align: center;
  color: #1c1917;
  background: linear-gradient(135deg, #fff7d6, var(--tone));
  border-radius: 10px;
  box-shadow: 0 6px 18px color-mix(in srgb, var(--tone) 35%, transparent);
}
.bp-tier-kind {
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tone);
}
.bp-claim {
  padding: 5px 14px;
  font-size: 0.78rem;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
  border-radius: 99px;
  cursor: pointer;
}
.bp-got {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  font-size: 0.8rem;
  font-weight: 900;
  color: #052e16;
  background: #4ade80;
  border-radius: 50%;
}
.bp-lock {
  width: 18px;
  height: 22px;
  background: rgba(255, 255, 255, 0.35);
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
}
.bp-node {
  position: absolute;
  bottom: -50px;
  left: 50%;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  margin-left: -16px;
  font-size: 0.78rem;
  font-weight: 800;
  color: #94a3b8;
  background: #10142a;
  border: 2px solid rgba(255, 255, 255, 0.15);
  border-radius: 50%;
}
.bp-tier:not(.locked) .bp-node {
  color: #451a03;
  background: linear-gradient(160deg, #fde68a, #f59e0b);
  border-color: #fde68a;
}
:global(.bp-spark) {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  pointer-events: none;
  box-shadow: 0 0 10px currentColor;
}

.bp-show {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  margin-top: 6px;
  overflow: hidden;
  background:
    radial-gradient(
      circle at 25% 50%,
      color-mix(in srgb, var(--tone) 22%, transparent),
      transparent 55%
    ),
    linear-gradient(135deg, #12172b, #0a0d19);
  border: 1px solid color-mix(in srgb, var(--tone) 35%, transparent);
  border-radius: 26px;
}
.bp-show-stage,
.bp-collect-stage {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  min-height: 360px;
  padding: 24px;
  overflow: hidden;
}
.bp-show-rays {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  width: 700px;
  height: 700px;
  margin: -350px 0 0 -350px;
  background: repeating-conic-gradient(
    color-mix(in srgb, var(--tone) 18%, transparent) 0 6deg,
    transparent 6deg 18deg
  );
  mask-image: radial-gradient(circle, #000 5%, transparent 55%);
  animation: bp-spin 60s linear infinite;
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
  width: 200px;
  border-radius: 12px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
}
.bp-card.dim {
  width: 140px;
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
.bp-nameplate b {
  font-size: 1.2rem;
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
.bp-show-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  padding: 32px 40px;
}
.bp-show-info h2 {
  margin: 0;
  font-family: var(--loud);
  font-size: 1.8rem;
  font-weight: 400;
  line-height: 1.15;
}
.bp-show-info p {
  margin: 0;
  color: #cbd5e1;
}
.bp-rarity-chip {
  position: relative;
  align-self: flex-start;
  padding: 4px 12px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--tone);
  background: color-mix(in srgb, var(--tone) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--tone) 45%, transparent);
  border-radius: 99px;
}
.bp-collect-stage .bp-rarity-chip {
  align-self: auto;
}
.bp-unlock {
  font-size: 0.85rem;
}
.bp-equip {
  align-self: flex-start;
  min-width: 170px;
  margin-top: 8px;
  padding: 13px 24px;
  font-weight: 800;
  color: #1c1917;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  border: 0;
  border-radius: 14px;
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
.bp-collect {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #12172b, #0a0d19);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 26px;
}
.bp-collect.single {
  display: block;
}
.bp-collect-stage {
  gap: 10px;
  align-content: center;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 20px;
}
.bp-collect-stage b {
  font-family: var(--loud);
  font-size: 1.25rem;
  font-weight: 400;
}
.bp-collect-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(124px, 1fr));
  gap: 10px;
  align-content: start;
}
.bp-collect-grid.cards {
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
}
.bp-cell {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 12px 6px 10px;
  font-size: 0.78rem;
  color: #e2e8f0;
  background: radial-gradient(
    circle at 50% 35%,
    color-mix(in srgb, var(--tone, #64748b) 16%, transparent),
    rgba(255, 255, 255, 0.02) 70%
  );
  border: 1px solid color-mix(in srgb, var(--tone, #64748b) 30%, transparent);
  border-radius: 16px;
  cursor: pointer;
  transition:
    transform 0.2s,
    border-color 0.2s;
}
.bp-cell:hover,
.bp-cell.on {
  transform: translateY(-3px);
  border-color: var(--tone, #fbbf24);
}
.bp-cell-card {
  width: 74px;
  border-radius: 6px;
}

.bp-duo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 36px;
}
.bp-panel {
  padding: 22px;
  background: linear-gradient(135deg, #12172b, #0a0d19);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
}
.bp-panel h3 {
  margin: 0 0 18px;
  font-family: var(--loud);
  font-size: 1.2rem;
  font-weight: 400;
}
.bp-list {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.bp-list li {
  display: flex;
  align-items: center;
  gap: 14px;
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
  color: #7dd3fc;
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
  background: linear-gradient(90deg, #0ea5e9, #7dd3fc);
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
    box-shadow: 0 0 22px rgba(251, 191, 36, 0.45);
  }
}

@media (max-width: 900px) {
  .bp-hero {
    grid-template-columns: 1fr;
    padding: 26px 20px;
  }
  .bp-stack {
    height: 320px;
    max-width: 440px;
    width: 100%;
    margin: 0 auto;
  }
  .bp-rarities {
    grid-template-columns: repeat(2, 1fr);
  }
  .bp-show,
  .bp-collect,
  .bp-duo {
    grid-template-columns: 1fr;
  }
}
</style>

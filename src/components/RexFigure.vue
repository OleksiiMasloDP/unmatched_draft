<template>
  <g class="rex-figure" :class="'is-' + owner">
    <defs>
      <clipPath v-for="(cut, i) in cuts" :id="`${uid}-c${i}`" :key="i">
        <rect :x="cut.x" y="-150" :width="cut.w" height="300" />
      </clipPath>
      <clipPath :id="uid + '-front'">
        <path :d="frontClip" />
        <rect
          v-if="variant === 'token'"
          :x="side > 0 ? head.x - 400 : head.x"
          :y="head.y - 500"
          width="400"
          :height="500 + radius * 0.25"
        />
      </clipPath>
      <filter :id="uid + '-flat'" x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology
          in="SourceAlpha"
          operator="dilate"
          radius="4"
          result="wide"
        />
        <feFlood flood-color="#f7ead8" />
        <feComposite in2="wide" operator="in" result="rim" />
        <feFlood :flood-color="tint" />
        <feComposite in2="SourceAlpha" operator="in" result="fill" />
        <feMerge>
          <feMergeNode in="rim" />
          <feMergeNode in="fill" />
        </feMerge>
      </filter>
      <filter :id="uid + '-rim'" x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology
          in="SourceAlpha"
          operator="dilate"
          radius="3"
          result="wide"
        />
        <feFlood :flood-color="tint" />
        <feComposite in2="wide" operator="in" result="rim" />
        <feMerge>
          <feMergeNode in="rim" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <path
      v-if="variant === 'base' || variant === 'stand'"
      class="rex-base"
      :d="pill"
    />
    <template v-else>
      <circle
        v-if="tail"
        class="rex-spot"
        :cx="tail.x"
        :cy="tail.y"
        :r="radius - 8"
      />
      <circle
        v-if="variant !== 'token'"
        class="rex-spot"
        :cx="head.x"
        :cy="head.y"
        :r="radius - 8"
      />
    </template>

    <g :filter="filter">
      <g v-if="hasTail">
        <g v-for="(cut, i) in cuts" :key="i" :transform="cut.matrix">
          <image
            :href="tailImage"
            :clip-path="`url(#${uid}-c${i})`"
            x="0"
            y="-135"
            width="1152"
            height="270"
            preserveAspectRatio="none"
          />
        </g>
      </g>
      <circle
        v-if="variant === 'token'"
        class="rex-disc"
        :cx="head.x"
        :cy="head.y"
        :r="radius - 8"
      />
      <g
        :clip-path="
          variant === 'base' || variant === 'token'
            ? `url(#${uid}-front)`
            : null
        "
      >
        <g :transform="body">
          <image :href="bodyImage" width="948" height="1008" />
        </g>
      </g>
      <circle
        v-if="variant === 'token'"
        class="rex-ring"
        :cx="head.x"
        :cy="head.y"
        :r="radius - 8"
      />
    </g>
    <path v-if="variant === 'base'" class="rex-lip" :d="pill" />

    <g v-if="hp !== null" :transform="`translate(${badge.x} ${badge.y})`">
      <circle class="rex-hp" r="21" />
      <text
        class="rex-hp-text"
        text-anchor="middle"
        dominant-baseline="central"
      >
        {{ hp }}
      </text>
    </g>
  </g>
</template>

<script setup>
import { computed, useId } from "vue";

const props = defineProps({
  head: { type: Object, required: true },
  tail: { type: Object, default: null },
  radius: { type: Number, default: 62 },
  variant: { type: String, default: "live" },
  owner: { type: String, default: "p1" },
  size: { type: Number, default: 1 },
  hp: { type: Number, default: null },
});

const SLICES = 30;
const STRIP = 1152;
const base = import.meta.env.BASE_URL;
const uid = "rex" + useId().replace(/[^\w-]/g, "");
const art = (name) => `${base}images/tokens/${name}.webp`;

const roars = computed(() => ["base", "token"].includes(props.variant));
const hasTail = computed(
  () =>
    Boolean(props.tail) && ["live", "flat", "token"].includes(props.variant),
);
const bodyImage = computed(() =>
  art(roars.value ? "rex_roar" : hasTail.value ? "rex_body" : "rex_stand"),
);
const tailImage = computed(() =>
  art(roars.value ? "rex_tail_tan" : "rex_tail"),
);
const tint = computed(() =>
  props.owner === "p1" ? "var(--color-player)" : "var(--color-opponent)",
);
const filter = computed(() => {
  if (props.variant === "flat") return `url(#${uid}-flat)`;
  return ["live", "stand"].includes(props.variant) ? `url(#${uid}-rim)` : null;
});

const rear = computed(() => props.tail || props.head);
const dx = computed(() => rear.value.x - props.head.x);
const dy = computed(() => rear.value.y - props.head.y);
const span = computed(() => Math.hypot(dx.value, dy.value) || 1);
const side = computed(() => (dx.value < -span.value * 0.12 ? -1 : 1));
const steep = computed(() => Math.abs(dy.value) / span.value);
const unit = computed(() => (props.radius / 62) * props.size);

const pose = computed(() => {
  const { head, radius, variant } = props;
  const tail = rear.value;
  const k = unit.value;
  const middle = { x: (head.x + tail.x) / 2, y: (head.y + tail.y) / 2 };
  if (variant === "stand") {
    return {
      x: middle.x,
      y: middle.y + radius * 0.55,
      ax: 470,
      ay: 930,
      s: 0.2 * k,
    };
  }
  if (variant === "base") {
    return {
      x: middle.x,
      y:
        middle.y +
        Math.min(1.9, span.value / (Math.abs(dx.value) || 1)) * (radius - 6),
      ax: 490,
      ay: 775,
      s: (0.225 - steep.value * 0.02) * k,
    };
  }
  if (variant === "token") {
    return {
      x: head.x,
      y: head.y,
      ax: 265,
      ay: 350,
      s: 0.225 * k,
    };
  }
  return {
    x: head.x,
    y: head.y + radius * 0.62,
    ax: 400,
    ay: 880,
    s: 0.178 * k,
  };
});

const body = computed(() => {
  const { x, y, ax, ay, s } = pose.value;
  return `translate(${x} ${y}) scale(${s * side.value} ${s}) translate(${-ax} ${-ay})`;
});

const curve = computed(() => {
  const { x, y, ax, ay, s } = pose.value;
  const { head, radius, variant } = props;
  const tail = rear.value;
  const onBody = (px, py) => ({
    x: x + (px - ax) * s * side.value,
    y: y + (py - ay) * s,
  });
  if (variant === "token") {
    const ux = dx.value / span.value;
    const uy = dy.value / span.value;
    const turn = ux < 0 ? -1 : 1;
    const go = (from, forth, up) => ({
      x: from.x + (ux * forth + uy * turn * up) * radius,
      y: from.y + (uy * forth - ux * turn * up) * radius,
    });
    const lead = (span.value / radius) * 0.4;
    return [
      go(head, 0.4, 0),
      go(head, 0.4 + lead, -0.1),
      go(tail, 0.75, -0.85),
      go(tail, 0.34, 0.6),
    ];
  }
  const start = onBody(540, 372);
  const end = {
    x: tail.x + side.value * radius * 0.3 * (1 - steep.value),
    y: tail.y + Math.sign(dy.value || 1) * radius * 0.3 * steep.value + 6,
  };
  const reach = Math.hypot(end.x - start.x, end.y - start.y);
  const flat = Math.max(62 * s * 5.6, reach * 0.42);
  return [
    start,
    {
      x: start.x + side.value * flat,
      y: start.y + flat * (0.22 + (0.5 * dy.value) / span.value),
    },
    {
      x: end.x - side.value * reach * 0.12 * (1 - steep.value * 2),
      y: end.y + reach * (0.2 - steep.value * 0.2 * Math.sign(dy.value || 1)),
    },
    end,
  ];
});

const pointAt = (t) => {
  const [a, b, c, d] = curve.value;
  const u = 1 - t;
  const mix = (k) =>
    u * u * u * a[k] +
    3 * u * u * t * b[k] +
    3 * u * t * t * c[k] +
    t * t * t * d[k];
  return { x: mix("x"), y: mix("y") };
};

const cuts = computed(() => {
  const dense = Array.from({ length: 121 }, (_, i) => pointAt(i / 120));
  const sums = [0];
  for (let i = 1; i < dense.length; i += 1)
    sums.push(
      sums[i - 1] +
        Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y),
    );
  const total = sums.at(-1);
  const along = (part) => {
    const goal = Math.min(1, Math.max(0, part)) * total;
    let i = 1;
    while (i < sums.length - 1 && sums[i] < goal) i += 1;
    const t = (goal - sums[i - 1]) / (sums[i] - sums[i - 1] || 1);
    return {
      x: dense[i - 1].x + (dense[i].x - dense[i - 1].x) * t,
      y: dense[i - 1].y + (dense[i].y - dense[i - 1].y) * t,
    };
  };
  const thick = pose.value.s * (props.variant === "token" ? 1.55 : 1.42);
  const step = STRIP / SLICES;
  const stretch = total / STRIP;
  return Array.from({ length: SLICES }, (_, i) => {
    const from = along(i / SLICES);
    const to = along((i + 1) / SLICES);
    const turn = Math.atan2(to.y - from.y, to.x - from.x);
    const flip = side.value;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const matrix = [
      cos * stretch,
      sin * stretch,
      -sin * thick * flip,
      cos * thick * flip,
      from.x,
      from.y,
    ].map((n) => n.toFixed(4));
    return {
      x: i * step - 9,
      w: step + 18,
      matrix: `matrix(${matrix.join(" ")}) translate(${(-i * step).toFixed(2)} 0)`,
    };
  });
});

const pill = computed(() => {
  const r = props.radius - 8;
  const ux = dx.value / span.value;
  const uy = dy.value / span.value;
  const at = (p, n) => `${p.x - uy * r * n} ${p.y + ux * r * n}`;
  return `M${at(props.head, -1)} L${at(rear.value, -1)} A${r} ${r} 0 0 1 ${at(rear.value, 1)} L${at(props.head, 1)} A${r} ${r} 0 0 1 ${at(props.head, -1)} Z`;
});

const frontClip = computed(() => {
  const { head, variant, radius } = props;
  if (variant === "token") {
    const r = radius - 8;
    return `M${head.x - r} ${head.y} a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0 Z`;
  }
  const y = (head.y + rear.value.y) / 2;
  const x = (head.x + rear.value.x) / 2;
  return `${pill.value} M${x - 500} ${y - 600} H${x + 500} V${y} H${x - 500} Z`;
});

const badge = computed(() => {
  const { head, radius, variant } = props;
  const tail = rear.value;
  if (variant === "stand" || variant === "base") {
    const low = dy.value > span.value * 0.35 ? tail : head;
    return { x: low.x + side.value * -radius * 0.45, y: low.y + radius * 0.66 };
  }
  return { x: head.x - side.value * radius * 0.6, y: head.y + radius * 0.55 };
});
</script>

<style scoped>
.rex-figure {
  --tint: var(--color-player);
  pointer-events: none;
}

.rex-figure.is-p2 {
  --tint: var(--color-opponent);
}

.rex-spot {
  fill: rgba(0, 0, 0, 0.26);
  stroke: var(--tint);
  stroke-width: 5;
  stroke-dasharray: 12 8;
}

.rex-base {
  fill: rgba(18, 16, 26, 0.72);
  stroke: var(--tint);
  stroke-width: 6;
}

.rex-lip {
  fill: none;
  stroke: var(--tint);
  stroke-width: 6;
}

.rex-disc {
  fill: #2a2440;
}

.rex-ring {
  fill: none;
  stroke: var(--tint);
  stroke-width: 7;
}

.is-active .rex-ring {
  stroke: #ffe14d;
  filter: drop-shadow(0 0 8px #ffd400);
}

.rex-hp {
  fill: #12141f;
  stroke: #fff;
  stroke-width: 3;
}

.rex-hp-text {
  fill: #fff;
  font-size: 23px;
  font-weight: 800;
}
</style>

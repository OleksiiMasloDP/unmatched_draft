<template>
  <g class="rex-pins">
    <g
      v-for="pin in pins"
      :key="pin.id"
      :transform="`translate(${pin.x} ${pin.y}) scale(${radius / 62})`"
    >
      <title>{{ t("rexPinNote") }}</title>
      <circle class="halo" r="32" />
      <g transform="scale(0.074) translate(-553 -488)">
        <path
          class="ring"
          d="M362 215A335 335 0 0 1 743 215L700 285A250 250 0 0 0 408 285ZM825 298A335 335 0 0 1 825 680L757 633A250 250 0 0 0 757 345ZM743 760A335 335 0 0 1 362 760L408 691A250 250 0 0 0 700 691ZM281 680A335 335 0 0 1 281 298L350 345A250 250 0 0 0 350 633ZM305 178L242 242L410 345ZM800 178L863 242L696 345ZM242 733L307 799L402 660V634ZM863 733L799 799L704 660V634Z"
        />
        <path
          class="foot"
          d="M553 248L592 336L614 376L606 605L664 490L680 476L714 438L710 394C745 405 760 440 752 478L757 512L702 634L694 692C620 750 486 750 412 692L404 634L349 512L354 478C346 440 361 405 402 394L400 438L426 476L442 490L500 605L492 376L514 336Z"
        />
        <path
          class="mark"
          d="M524 338H582L564 578H542ZM553 598L582 652L553 682L524 652Z"
        />
        <path class="nail" d="M354 480L428 474M752 480L678 474" />
      </g>
    </g>
  </g>
</template>

<script setup>
import { useDraftState } from "../composables/useDraftState";

defineProps({
  pins: { type: Array, required: true },
  radius: { type: Number, default: 62 },
});

const { t } = useDraftState();
</script>

<style scoped>
.halo {
  fill: rgba(150, 110, 20, 0.22);
}

.ring,
.mark {
  fill: #ff6a0d;
}

.foot {
  fill: #000;
}

.ring,
.foot {
  stroke: #fff;
  stroke-width: 9;
  stroke-linejoin: round;
}

.nail {
  fill: none;
  stroke: #fff;
  stroke-width: 7;
}
</style>

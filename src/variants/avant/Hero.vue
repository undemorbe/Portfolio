<script setup lang="ts">
import { computed } from "vue";
import { leadCopy, site, ui } from "@/data";
import { lang, t } from "@/i18n";
import { leadUrl } from "@/lib/lead/endpoint";
import Film from "../shared/Film.vue";
import { copy } from "./copy";

const words = computed(() => (lang.value === "ru" ? site.nameRu : site.name).split(" "));
</script>

<template>
  <section id="top" class="hero">
    <div class="hero__text wrap">
      <h1 class="display hero__name" :aria-label="words.join(' ')">
        <span v-for="word in words" :key="word" class="hero__line" aria-hidden="true"><span>{{ word }}</span></span>
      </h1>
      <p class="hero__sticker">{{ t(ui.openToWork) }}</p>
      <p class="hero__lead">{{ t(copy.lead) }}</p>
      <p class="hero__actions">
        <a class="btn btn--main" :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(copy.write) }}</a>
        <a v-if="leadUrl" class="hero__request" href="#lead">{{ t(leadCopy.open) }}</a>
      </p>
    </div>
    <Film class="hero__film" name="cascade" :alt="copy.cascadeAlt" :size="[1920, 1080]" :narrow="[720, 720]" />
  </section>
</template>

<style>
.hero {
  position: relative;
}
.hero__text {
  position: relative;
  z-index: 1;
  padding-top: calc(var(--masthead) + 20px);
}
.hero__name {
  font-size: 20.6vw;
}
.hero__line {
  display: block;
  margin: 0 -0.08em -0.14em;
  padding: 0 0.08em 0.22em;
  overflow: clip;
}
.hero__line > span {
  display: inline-block;
  transform-origin: 0 100%;
  animation: roll-up 1000ms var(--ease) both;
}
.hero__line + .hero__line > span {
  animation-delay: 110ms;
}
@keyframes roll-up {
  from {
    font-weight: 300;
    font-variation-settings: "FLAR" 0;
    transform: translateY(112%) rotate(7deg);
  }
}
.hero__sticker {
  position: absolute;
  z-index: 2;
  right: var(--gutter);
  top: calc(var(--masthead) + 7.5vw);
  max-width: 6.2em;
  text-wrap: balance;
  padding: 8px 10px;
  background: var(--vermilion);
  color: var(--carbon);
  font-size: 16px;
  font-weight: 700;
  line-height: 1.1;
  transform: rotate(var(--tilt));
  animation: slap 300ms 950ms var(--ease) both;
}
@keyframes slap {
  from {
    opacity: 0;
    scale: 1.7;
    rotate: -16deg;
  }
}
/* The name comes first, the rest follows it. */
.hero__lead,
.hero__actions {
  animation: rise 800ms 450ms var(--ease) both;
}
.hero__actions {
  animation-delay: 560ms;
}
.hero__lead {
  max-width: 34ch;
  margin-top: 24px;
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin-top: 24px;
}
.hero__request {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
}
.hero__film {
  margin-top: 8px;
}
@media (min-width: 760px) {
  .hero__text {
    padding-top: calc(var(--masthead) + 16px);
  }
  .hero__name {
    font-size: 13vw;
  }
  .hero__sticker {
    right: auto;
    left: 45vw;
    top: calc(var(--masthead) + 4.4vw);
    max-width: none;
    padding: 10px 14px;
    font-size: clamp(18px, 1.7vw, 28px);
  }
}
/* From here the film lies behind the text: its left third is empty on purpose. */
@media (min-width: 1000px) {
  .hero {
    min-height: max(100svh, 56.25vw + 24px);
    /* The lowest board and its ball reach 18vw up from the bottom: in a short window the text pushes them down. */
    padding-bottom: 18vw;
  }
  .hero__lead {
    max-width: min(25vw, 420px);
  }
  .hero__film {
    position: absolute;
    inset: auto 0 0;
    margin: 0;
  }
}
</style>

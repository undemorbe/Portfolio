<script setup lang="ts">
import { projects, ui } from "@/data";
import { t } from "@/i18n";
import Scrub from "../shared/Scrub.vue";
import { copy, parts } from "./copy";
import { partAt } from "./parts";

const project = projects.find((p) => p.slug === "tg-mini-app")!;
</script>

<template>
  <section class="inside on-carbon">
    <Scrub v-slot="{ progress, still }" name="stack" :count="72" :alt="copy.insideAlt" :size="1100" :narrow="640">
      <div class="inside__text wrap">
        <h2 class="display inside__title">{{ t(copy.inside) }}</h2>
        <ol class="inside__parts">
          <li v-for="(part, i) in parts" :key="part.name.en" :class="{ 'is-on': still || i === partAt(progress, parts.length) }">
            <h3>{{ t(part.name) }}</h3>
            <p>{{ t(part.text) }}</p>
          </li>
        </ol>
        <a class="inside__live" :href="project.liveUrl" target="_blank" rel="noopener noreferrer" data-goal="project_live">{{ t(ui.live) }}</a>
      </div>
    </Scrub>
  </section>
</template>

<style>
/* The ribbon hangs over the top edge. */
.inside {
  padding-top: clamp(48px, 5vw, 80px);
}
.inside .scrub {
  height: 440vh;
}
.inside .scrub__pin {
  --room: calc(100svh - var(--masthead));
  position: sticky;
  top: var(--masthead);
  display: grid;
  grid-template-rows: min(100vw, 48svh) 1fr;
  height: var(--room);
  overflow: clip;
}
.inside .scrub__picture {
  justify-self: center;
  display: block;
  width: auto;
  height: 100%;
  aspect-ratio: 1;
  /* The parts are lowered from above the frame: they come out of the dark, not from behind a cut. */
  mask-image: linear-gradient(transparent, #000 14%);
}
.inside__text {
  display: flex;
  flex-direction: column;
  padding-bottom: 20px;
}
.inside__title {
  font-size: clamp(34px, 5.2vw, 92px);
}
.inside__parts {
  position: relative;
  margin-top: 16px;
}
.inside__parts h3 {
  position: relative;
  font-size: clamp(22px, 2vw, 32px);
  font-weight: 700;
  line-height: 1.2;
}
.inside__parts p {
  max-width: 44ch;
  margin-top: 6px;
}
.inside__parts .is-on h3 {
  color: var(--vermilion);
}
.inside__live {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: auto;
  font-weight: 600;
}

/* Phone: one caption at a time under the picture. */
@media (max-width: 899px) {
  .inside .scrub:not(.is-still) .inside__parts li:not(.is-on) {
    position: absolute;
    visibility: hidden;
  }
  .inside .scrub:not(.is-still) .inside__parts .is-on {
    animation: rise 360ms var(--ease);
  }
}
@media (min-width: 900px) {
  .inside .scrub__pin {
    grid-template: var(--room) / minmax(0, 5fr) minmax(0, 7fr);
    align-items: center;
  }
  .inside .scrub__picture {
    grid-area: 1 / 2;
    justify-self: end;
    height: min(var(--room), 58vw);
  }
  .inside__text {
    grid-area: 1 / 1;
    justify-content: center;
    height: 100%;
    padding-block: 24px 40px;
  }
  .inside__parts {
    margin-top: clamp(24px, 4vh, 48px);
  }
  .inside__parts li {
    padding-block: 6px;
  }
  .inside__parts li:not(.is-on) h3 {
    color: var(--muted-on-dark);
  }
  /* The caption unfolds under its name, and a square is stamped in front of it. */
  .inside .scrub:not(.is-still) .inside__parts li {
    display: grid;
    grid-template-rows: auto 0fr;
    transition: grid-template-rows 420ms var(--ease);
  }
  .inside .scrub:not(.is-still) .inside__parts .is-on {
    grid-template-rows: auto 1fr;
  }
  .inside .scrub:not(.is-still) .inside__parts h3 {
    transition: color 180ms var(--ease), transform 420ms var(--ease);
  }
  .inside .scrub:not(.is-still) .inside__parts h3::before {
    content: "";
    position: absolute;
    left: -28px;
    top: calc(0.6em - 7px);
    width: 14px;
    height: 14px;
    background: currentColor;
    transform: rotate(100deg) scale(0);
    transition: transform 420ms var(--ease);
  }
  .inside .scrub:not(.is-still) .inside__parts .is-on h3 {
    transform: translateX(28px);
  }
  .inside .scrub:not(.is-still) .inside__parts .is-on h3::before {
    transform: rotate(var(--tilt));
  }
  /* The room for the caption is always there, so the list does not jump. */
  .inside .scrub:not(.is-still) .inside__parts {
    min-height: calc(6 * (1.2em + 24px) + 7.5em);
  }
  .inside .scrub:not(.is-still) .inside__parts p {
    min-height: 0;
    overflow-y: clip;
    transition: margin 420ms var(--ease), opacity 260ms var(--ease), visibility 260ms;
  }
  .inside .scrub:not(.is-still) .inside__parts li:not(.is-on) p {
    margin-top: 0;
    opacity: 0;
    visibility: hidden;
  }
  .inside__live {
    margin-top: 16px;
  }
}

/* No motion: a still picture and the whole list. */
.inside .scrub.is-still,
.inside .is-still .scrub__pin {
  position: static;
  height: auto;
}
.inside .is-still .scrub__pin {
  padding-block: var(--section);
}
.inside .is-still .inside__parts li + li {
  margin-top: 20px;
}
@media (max-width: 899px) {
  .inside .is-still .scrub__pin {
    grid-template-rows: auto auto;
    padding-block: 0 var(--section);
  }
  .inside .is-still .scrub__picture {
    width: 100%;
    height: auto;
  }
}
</style>

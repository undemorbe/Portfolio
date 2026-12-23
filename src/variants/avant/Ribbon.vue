<script setup lang="ts">
import { lines } from "@/data";
import { t } from "@/i18n";

/** Enough copies to reach past both edges of a wide screen at any point of the shift. */
const COPIES = 6;
</script>

<template>
  <!-- Decoration: the same words are the headings of the skills list further down -->
  <div class="ribbon" aria-hidden="true">
    <p class="ribbon__strip display">
      <span class="ribbon__track">
        <template v-for="copy in COPIES" :key="copy">
          <span v-for="line in lines" :key="line.id" class="ribbon__word">{{ t(line.name) }}</span>
        </template>
      </span>
    </p>
  </div>
</template>

<style>
/* A strip pasted across the seam of two sections. It clips its own ends, so it never widens the page. */
.ribbon {
  position: relative;
  z-index: 2;
  overflow-x: clip;
  margin-block: var(--section) calc(-0.5 * var(--ribbon));
  --ribbon: clamp(60px, 7vw, 116px);
  pointer-events: none;
}
.ribbon__strip {
  display: flex;
  align-items: center;
  height: var(--ribbon);
  margin-inline: -4vw;
  overflow: hidden;
  border-block: 2px solid var(--carbon);
  background: var(--vermilion) padding-box;
  color: var(--carbon);
  font-size: calc(0.5 * var(--ribbon));
  line-height: 1;
  transform: rotate(-2.5deg);
}
.ribbon__track {
  display: flex;
  flex: none;
}
.ribbon__word {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}
.ribbon__word::after {
  content: "";
  width: 0.34em;
  height: 0.34em;
  margin-inline: 0.7em;
  background: currentColor;
  transform: rotate(var(--tilt));
}
/* It is pulled by the scroll and stands still when the reader does. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .ribbon__track {
      animation: pull linear both;
      animation-timeline: view(block);
    }
  }
}
@keyframes pull {
  to {
    transform: translateX(-33.333%);
  }
}
</style>

<script setup lang="ts">
import { lines } from "@/data";
import { t } from "@/i18n";
import { copy } from "./copy";
</script>

<template>
  <section id="skills" class="aisles on-oxblood">
    <h2 class="heading wrap">{{ t(copy.aisles) }}</h2>
    <ol class="aisles__board wrap">
      <li v-for="line in lines" :key="line.id">
        <span class="aisles__number" aria-hidden="true">{{ line.code }}</span>
        <h3>{{ t(line.name) }}</h3>
        <ul>
          <li v-for="skill in line.skills" :key="skill">{{ skill }}</li>
        </ul>
      </li>
    </ol>
  </section>
</template>

<style>
.aisles {
  margin-top: var(--section);
  padding-block: var(--section);
}
.aisles__board {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 48px 24px;
  margin-top: clamp(32px, 4vw, 64px);
}
.aisles__board > li:first-child {
  grid-column: span 2;
}
.aisles__board > li:first-child ul {
  columns: 2;
  column-gap: 24px;
}
.aisles__number {
  display: block;
  color: var(--yellow);
  font: 900 clamp(96px, 11vw, 176px) / 0.8 var(--display);
}
.aisles__board h3 {
  margin-top: 12px;
  padding-bottom: 12px;
  border-bottom: 2px solid;
  font: 800 clamp(28px, 2.4vw, 38px) / 1 var(--display);
}
.aisles__board ul {
  margin-top: 12px;
}
.aisles__board ul li {
  padding-block: 3px;
  break-inside: avoid;
}
@media (min-width: 900px) {
  .aisles__board {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}
</style>

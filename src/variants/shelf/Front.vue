<script setup lang="ts">
import { computed } from "vue";
import { site, ui } from "@/data";
import { asset } from "@/lib/asset";
import { lang, t, toggleLang } from "@/i18n";
import StyleLinks from "@/components/StyleLinks.vue";
import { copy } from "./copy";

const links = [
  { href: "#projects", label: copy.projects },
  { href: "#skills", label: copy.skills },
  { href: "#experience", label: copy.career },
  { href: "#contact", label: copy.contact },
];
const name = computed(() => (lang.value === "ru" ? site.nameRu : site.name));
</script>

<template>
  <header class="front">
    <div class="front__bar wrap">
      <StyleLinks current="shelf" link-class="link" />
      <nav class="front__nav" :aria-label="t(ui.navigation)">
        <a v-for="l in links" :key="l.href" :href="l.href" class="link">{{ t(l.label) }}</a>
      </nav>
      <button type="button" class="link" :lang="lang === 'ru' ? 'en' : 'ru'" @click="toggleLang">
        {{ lang === "ru" ? "English" : "Русский" }}
      </button>
    </div>

    <!-- The letters stand on the rail like everything else on this page -->
    <div class="front__sign wrap">
      <h1 class="front__name" :class="`is-${lang}`">{{ name }}</h1>
    </div>
    <div class="front__rail wrap">
      <span class="tag tag--sale front__open">{{ t(ui.openToWork) }}</span>
    </div>

    <div class="front__intro wrap">
      <p class="front__lead">{{ t(copy.lead) }}</p>
      <p class="front__actions">
        <a class="btn" :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(ui.messageTg) }}</a>
        <a class="link link--on" :href="asset(t(site.resumePdf))" target="_blank" rel="noopener" data-goal="resume">{{ t(ui.resumePdf) }}</a>
      </p>
    </div>
  </header>
</template>

<style>
.front__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 24px;
  min-height: 64px;
}
.front__bar nav {
  display: flex;
  gap: 18px;
}
.front__nav {
  margin-left: auto;
}
.front__sign {
  container-type: inline-size;
}
/*
  --ems is the inked width of the name in em, so the line fills the shelf from edge to edge.
  The box is exactly as high as a capital letter: the letters stand on the rail and do not hover over it.
*/
.front__name {
  height: 0.655em;
  font: 900 calc(100cqw / var(--ems)) / 0.71 var(--display);
  text-indent: -0.034em;
  text-transform: uppercase;
  white-space: nowrap;
}
.front__name.is-ru {
  --ems: 5.92;
}
.front__name.is-en {
  --ems: 5.15;
}
.front__rail {
  display: flex;
  justify-content: flex-end;
  padding-block: 10px;
  background: var(--oxblood);
}
.front__open {
  padding: 6px 14px;
  font: 800 24px/1.1 var(--display);
}
.front__intro {
  display: grid;
  gap: 24px 48px;
  padding-block: 32px 40px;
}
.front__lead {
  max-width: 46ch;
  font-size: clamp(19px, 1.6vw, 24px);
  line-height: 1.4;
}
.front__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
}
@media (max-width: 799px) {
  .front__bar .front__nav {
    display: none;
  }
  .front__bar > button {
    margin-left: auto;
  }
}
@media (min-width: 800px) {
  .front__intro {
    grid-template-columns: 1fr auto;
    align-items: center;
  }
}
</style>

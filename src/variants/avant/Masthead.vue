<script setup lang="ts">
import { lang, t, toggleLang } from "@/i18n";
import { ui } from "@/data";
import StyleLinks from "@/components/StyleLinks.vue";
import { copy } from "./copy";

const links = [
  { href: "#works", label: copy.works },
  { href: "#career", label: copy.career },
  { href: "#about", label: copy.about },
  { href: "#contact", label: copy.contact },
];
</script>

<template>
  <header class="masthead wrap">
    <StyleLinks current="avant" class="masthead__styles" link-class="masthead__link" />
    <nav class="masthead__nav" :aria-label="t(ui.navigation)">
      <a v-for="l in links" :key="l.href" :href="l.href" class="masthead__link">{{ t(l.label) }}</a>
    </nav>
    <button type="button" class="masthead__link masthead__lang" :lang="lang === 'ru' ? 'en' : 'ru'" @click="toggleLang">
      {{ lang === "ru" ? "English" : "Русский" }}
    </button>
  </header>
</template>

<style>
/* A printed strip: text never runs through text, whatever colour field is below. */
.masthead {
  position: fixed;
  inset: 0 0 auto;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 24px;
  height: var(--masthead);
  border-bottom: 2px solid var(--carbon);
  background: var(--gesso);
  color: var(--carbon);
  font-weight: 600;
  font-size: 16px;
}
.masthead nav {
  display: flex;
  gap: 20px;
}
.masthead__nav {
  margin-left: auto;
}
.masthead__link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  text-decoration: none;
  cursor: pointer;
}
.masthead__link[aria-current],
.masthead__link:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.3em;
}
.masthead__link:active {
  transform: translateY(1px);
}
.masthead__lang {
  margin-left: 12px;
}
@media (max-width: 879px) {
  .masthead__nav {
    display: none !important;
  }
  .masthead__lang {
    margin-left: auto;
  }
  .masthead nav {
    gap: 16px;
  }
}
</style>

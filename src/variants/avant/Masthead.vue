<script setup lang="ts">
import { lang, t, toggleLang } from "@/i18n";
import { ui } from "@/data";
import StyleLinks from "@/components/StyleLinks.vue";
import { useActiveSection } from "../shared/useActiveSection";
import { copy } from "./copy";

const links = [
  { id: "works", label: copy.works },
  { id: "career", label: copy.career },
  { id: "about", label: copy.about },
  { id: "contact", label: copy.contact },
];
const active = useActiveSection(links.map((l) => l.id));
</script>

<template>
  <header class="masthead wrap">
    <StyleLinks current="avant" without="metro" link-class="masthead__link" />
    <nav class="masthead__nav" :aria-label="t(ui.navigation)">
      <a
        v-for="l in links"
        :key="l.id"
        :href="`#${l.id}`"
        :aria-current="l.id === active ? 'true' : undefined"
        class="masthead__link"
      >{{ t(l.label) }}</a>
    </nav>
    <button type="button" class="masthead__link masthead__lang" :lang="lang === 'ru' ? 'en' : 'ru'" @click="toggleLang">
      <span :key="lang" class="masthead__word">{{ lang === "ru" ? "English" : "Русский" }}</span>
    </button>
  </header>
</template>

<style>
/* No strip: the words are the difference with whatever passes under them, dark on paper and yellow on cobalt. */
.masthead {
  --focus: #fff;
  position: fixed;
  inset: 0 0 auto;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 24px;
  height: var(--masthead);
  color: #fff;
  mix-blend-mode: difference;
  pointer-events: none;
  font-weight: 600;
  font-size: 16px;
}
.masthead nav {
  display: flex;
  gap: 24px;
}
.masthead__nav {
  margin-left: auto;
}
.masthead__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  text-decoration: none;
  cursor: pointer;
  pointer-events: auto;
}
/* A tilted plane marks where you are, and slides in under the word you point at. */
.masthead__link::after {
  content: "";
  position: absolute;
  inset: auto -4px 7px;
  height: 3px;
  background: currentColor;
  transform: rotate(-4deg);
  clip-path: inset(0 100% 0 0);
  transition: clip-path 260ms var(--ease);
}
.masthead__link[aria-current="true"]::after {
  clip-path: inset(0);
}
@media (hover: hover) {
  .masthead__link:hover::after {
    clip-path: inset(0);
  }
}
.masthead__link[aria-current="page"] {
  font-weight: 900;
}
.masthead__link:active {
  transform: translateY(2px);
}
.masthead__lang {
  margin-left: 8px;
}
.masthead__word {
  animation: rise 320ms var(--ease);
}
@media (max-width: 879px) {
  .masthead__nav {
    display: none !important;
  }
  .masthead__lang {
    margin-left: auto;
  }
}
</style>

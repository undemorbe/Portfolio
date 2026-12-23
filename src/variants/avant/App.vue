<script setup lang="ts">
import { ui } from "@/data";
import { t } from "@/i18n";
import Masthead from "./Masthead.vue";
import Hero from "./Hero.vue";
import Works from "./Works.vue";
import Ribbon from "./Ribbon.vue";
import Inside from "./Inside.vue";
import Career from "./Career.vue";
import About from "./About.vue";
import Contact from "./Contact.vue";
</script>

<template>
  <a class="skip btn" href="#works">{{ t(ui.skipToContent) }}</a>
  <Masthead />
  <main>
    <Hero />
    <Works />
    <Ribbon />
    <Inside />
    <Career />
    <About />
  </main>
  <Contact />
</template>

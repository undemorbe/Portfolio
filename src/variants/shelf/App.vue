<script setup lang="ts">
import { ui } from "@/data";
import { t } from "@/i18n";
import Front from "./Front.vue";
import Shelves from "./Shelves.vue";
import Aisles from "./Aisles.vue";
import Counter from "./Counter.vue";
import Checkout from "./Checkout.vue";
</script>

<template>
  <a class="skip btn" href="#projects">{{ t(ui.skipToContent) }}</a>
  <Front />
  <main>
    <Shelves />
    <Aisles />
    <Counter />
  </main>
  <Checkout />
</template>

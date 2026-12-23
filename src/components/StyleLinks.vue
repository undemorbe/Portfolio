<script setup lang="ts">
import { t } from "@/i18n";
import { asset } from "@/lib/asset";
import { styles, stylesLabel, type StyleId } from "@/lib/styles";

defineProps<{ current: StyleId; linkClass?: string }>();
</script>

<template>
  <nav :aria-label="t(stylesLabel)">
    <a
      v-for="s in styles"
      :key="s.id"
      :href="asset(s.path)"
      :aria-current="s.id === current ? 'page' : undefined"
      :class="linkClass"
      data-goal="style"
    >{{ t(s.name) }}</a>
  </nav>
</template>

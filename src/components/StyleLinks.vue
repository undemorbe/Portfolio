<script setup lang="ts">
import { t } from "@/i18n";
import { asset } from "@/lib/asset";
import { styles, stylesLabel, type StyleId } from "@/lib/styles";

/** `without` leaves one version out: the headers do not mention the metro, the footers list everything. */
defineProps<{ current: StyleId; without?: StyleId; linkClass?: string }>();
</script>

<template>
  <nav :aria-label="t(stylesLabel)">
    <a
      v-for="s in styles.filter((s) => s.id !== without)"
      :key="s.id"
      :href="asset(s.path)"
      :aria-current="s.id === current ? 'page' : undefined"
      :class="linkClass"
      data-goal="style"
    >{{ t(s.name) }}</a>
  </nav>
</template>

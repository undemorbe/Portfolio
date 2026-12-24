<script setup lang="ts">
import { ui, type Project } from "@/data";
import { t, tl } from "@/i18n";
import Film from "../shared/Film.vue";
import { copy } from "./copy";

/** The back of the pack: what the project is made of and what it does. */
defineProps<{ project: Project }>();
defineEmits<{ close: [] }>();
</script>

<template>
  <article class="pack">
    <div class="pack__front">
      <Film :name="`shelf/${project.slug}`" :alt="{ ru: project.name, en: project.name }" :size="[560, 560]" />
      <p v-if="project.liveUrl || project.githubUrl" class="pack__links">
        <a v-if="project.liveUrl" class="btn" :href="project.liveUrl" target="_blank" rel="noopener noreferrer" data-goal="project_live">{{ t(project.liveLabel ?? ui.live) }}</a>
        <a v-if="project.githubUrl" class="link link--on" :href="project.githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a>
      </p>
    </div>

    <div class="pack__label">
      <button type="button" class="pack__close" :aria-label="t(copy.close)" :title="t(copy.close)" autofocus @click="$emit('close')">
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" stroke="currentColor" stroke-width="2.5"><path d="M3 3l14 14M17 3L3 17" /></svg>
      </button>
      <h3 class="pack__name">{{ project.name }}</h3>
      <p class="pack__meta">{{ t(project.status) }}, {{ project.year }}</p>
      <p class="pack__tagline">{{ t(project.tagline) }}</p>

      <p v-if="project.metric" class="pack__metric">
        <b>{{ project.metric.value }}</b>
        <span>{{ t(project.metric.label) }}</span>
      </p>

      <h4>{{ t(copy.ingredients) }}</h4>
      <p>{{ project.stack.join(", ") }}.</p>
      <h4>{{ t(ui.problem) }}</h4>
      <p>{{ t(project.problem) }}</p>
      <h4>{{ t(ui.solution) }}</h4>
      <p>{{ t(project.solution) }}</p>
      <h4>{{ t(ui.highlights) }}</h4>
      <ul class="list">
        <li v-for="h in tl(project.highlights)" :key="h">{{ h }}</li>
      </ul>
      <template v-if="project.results">
        <h4>{{ t(ui.results) }}</h4>
        <ul class="list">
          <li v-for="r in tl(project.results)" :key="r">{{ r }}</li>
        </ul>
      </template>
    </div>
  </article>
</template>

<style>
.pack {
  display: grid;
}
.pack__front {
  padding-bottom: 24px;
}
.pack__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
  padding-inline: 24px;
}
/* Printed like a nutrition label: one frame, rules of different weight. */
.pack__label {
  margin: 0 16px 16px;
  padding: 16px 20px 24px;
  border: 2px solid var(--oxblood);
  background: #fff;
}
/* Follows the reader down a long label. */
.pack__close {
  position: sticky;
  top: 12px;
  z-index: 1;
  float: right;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin: 0 0 8px 16px;
  padding: 0;
  border: 2px solid;
  background: #fff;
  cursor: pointer;
}
.pack__close:hover {
  background: var(--yellow);
}
.pack__close:active {
  transform: scale(0.94);
}
.pack__name {
  font: 900 clamp(48px, 6vw, 80px) / 0.9 var(--display);
}
.pack__meta {
  margin-top: 8px;
}
.pack__tagline {
  margin-top: 12px;
  padding-bottom: 16px;
  border-bottom: 12px solid;
  font-size: 20px;
  line-height: 1.35;
}
.pack__metric {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  padding-block: 12px 10px;
  border-bottom: 6px solid;
  font-weight: 600;
  line-height: 1.25;
}
.pack__metric b {
  font: 900 72px/0.76 var(--display);
  white-space: nowrap;
}
.pack__label h4 {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid;
  font-size: 18px;
  font-weight: 800;
}
.pack__tagline + h4,
.pack__metric + h4 {
  margin-top: 0;
  border-top: 0;
}
.pack__label h4 + * {
  max-width: 62ch;
  margin-top: 4px;
}
@media (min-width: 900px) {
  .pack {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: start;
  }
  .pack__front {
    position: sticky;
    top: 0;
  }
  .pack__label {
    margin: 24px 24px 24px 0;
    padding: 20px 28px 28px;
  }
}
</style>

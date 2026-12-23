<script setup lang="ts">
import { projects, ui, type Project } from "@/data";
import { goal } from "@/lib/analytics";
import { t, tl } from "@/i18n";
import { copy } from "./copy";

function onToggle(event: Event, project: Project) {
  if ((event.target as HTMLDetailsElement).open) goal("project_breakdown", { slug: project.slug });
}
</script>

<template>
  <section id="works" class="works">
    <h2 class="display h2 wrap">{{ t(copy.works) }}</h2>

    <div class="works__list">
      <details v-for="p in projects" :key="p.slug" name="works" class="work" @toggle="onToggle($event, p)">
        <summary class="work__head wrap">
          <h3 class="display work__name">{{ p.name }}</h3>
          <p class="work__tagline">{{ t(p.tagline) }}</p>
          <p class="work__meta caption">{{ t(p.status) }}, {{ p.year }}</p>
          <span class="work__plus" aria-hidden="true" />
        </summary>

        <div class="work__body wrap">
          <div class="work__story">
            <h4>{{ t(ui.problem) }}</h4>
            <p>{{ t(p.problem) }}</p>
            <h4>{{ t(ui.solution) }}</h4>
            <p>{{ t(p.solution) }}</p>
            <p v-if="p.metric" class="work__metric">
              <b class="display">{{ p.metric.value }}</b>
              <span>{{ t(p.metric.label) }}</span>
            </p>
          </div>
          <div class="work__facts">
            <h4>{{ t(ui.highlights) }}</h4>
            <ul class="done">
              <li v-for="h in tl(p.highlights)" :key="h">{{ h }}</li>
            </ul>
            <template v-if="p.results">
              <h4>{{ t(ui.results) }}</h4>
              <ul class="done">
                <li v-for="r in tl(p.results)" :key="r">{{ r }}</li>
              </ul>
            </template>
            <h4>{{ t(ui.stack) }}</h4>
            <p>{{ p.stack.join(", ") }}</p>
            <p v-if="p.liveUrl || p.githubUrl" class="work__links">
              <a v-if="p.liveUrl" class="btn" :href="p.liveUrl" target="_blank" rel="noopener noreferrer" data-goal="project_live">{{ t(ui.live) }}</a>
              <a v-if="p.githubUrl" class="work__code" :href="p.githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a>
            </p>
          </div>
        </div>
      </details>
    </div>
  </section>
</template>

<style>
.works {
  padding-top: var(--section);
}
.works__list {
  margin-top: clamp(32px, 4vw, 64px);
  border-bottom: 2px solid var(--carbon);
}
.work {
  border-top: 2px solid var(--carbon);
}
.work__head {
  position: relative;
  display: grid;
  gap: 8px 24px;
  padding-block: 20px 22px;
  padding-right: calc(var(--gutter) + 48px);
  cursor: pointer;
  list-style: none;
}
.work__head::-webkit-details-marker {
  display: none;
}
.work__name {
  font-size: clamp(38px, 6.4vw, 116px);
  overflow-wrap: anywhere;
}
.work__tagline {
  max-width: 62ch;
}
.work__meta {
  color: var(--muted);
}
/* A plus that turns into a cross on the same tilt as the stickers. */
.work__plus {
  position: absolute;
  right: var(--gutter);
  top: 28px;
  width: 28px;
  height: 28px;
  background:
    linear-gradient(currentColor 0 0) center / 100% 4px no-repeat,
    linear-gradient(currentColor 0 0) center / 4px 100% no-repeat;
  transition: transform 180ms var(--ease);
}
.work[open] .work__plus {
  transform: rotate(135deg);
}
.work__head:focus-visible {
  outline-offset: -5px;
}
.work__head:active .work__name {
  transform: translateX(6px);
}
@media (hover: hover) {
  .work__head:hover {
    --focus: var(--gesso);
    background: var(--klein);
    color: var(--gesso);
  }
  .work__head:hover .work__meta {
    color: var(--gesso);
  }
}
.work__body {
  display: grid;
  gap: 32px clamp(32px, 6vw, 112px);
  padding-block: 8px clamp(40px, 5vw, 72px);
}
.work__body h4 {
  margin: 28px 0 8px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
}
.work__body h4:first-child {
  margin-top: 0;
}
.work__body p {
  max-width: 62ch;
}
.work__body li {
  max-width: 60ch;
}
.work__metric {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 16px;
  margin-top: 32px;
}
.work__metric b {
  font-size: clamp(64px, 8vw, 128px);
  font-variant-numeric: tabular-nums;
}
.work__metric span {
  max-width: 24ch;
}
.work__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin-top: 28px;
}
.work__code {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 600;
}
@media (min-width: 900px) {
  /* The same split in the row and in its breakdown, whatever their own paddings are. */
  .work {
    --left: calc((100vw - 2 * var(--gutter)) * 0.55);
  }
  .work__head {
    grid-template-columns: var(--left) minmax(0, 1fr);
    align-items: end;
  }
  .work__name {
    grid-row: span 2;
  }
  .work__body {
    grid-template-columns: var(--left) minmax(0, 1fr);
    padding-top: 24px;
  }
}
</style>

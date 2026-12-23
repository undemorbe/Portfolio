<script setup lang="ts">
import { experience, ui } from "@/data";
import { t, tl } from "@/i18n";
import { copy } from "./copy";
</script>

<template>
  <section id="career" class="career wrap">
    <h2 class="display h2">{{ t(copy.career) }}</h2>
    <p class="career__lead">{{ t(copy.careerLead) }}</p>

    <ol class="career__list">
      <li v-for="(job, i) in experience" :key="job.company" class="job">
        <p class="job__period">
          {{ t(job.period) }}
          <span v-if="t(job.duration)" class="caption">{{ t(job.duration) }}</span>
        </p>
        <div class="job__who">
          <h3 class="display h3">
            <a v-if="job.url" :href="job.url" target="_blank" rel="noopener noreferrer">{{ job.company }}</a>
            <template v-else>{{ job.company }}</template>
          </h3>
          <p class="job__role">{{ t(job.role) }}</p>
          <p class="caption">{{ t(job.location) }}</p>
        </div>
        <div class="job__what">
          <p>{{ t(job.summary) }}</p>
          <details :open="i < 2">
            <summary>{{ t(ui.highlights) }}</summary>
            <ul class="done">
              <li v-for="point in tl(job.points)" :key="point">{{ point }}</li>
            </ul>
          </details>
        </div>
      </li>
    </ol>
  </section>
</template>

<style>
.career {
  padding-block: var(--section);
}
.career__lead {
  max-width: 30ch;
  margin-top: 24px;
  font-size: clamp(22px, 2.2vw, 34px);
  line-height: 1.25;
}
.career__list {
  margin-top: clamp(48px, 6vw, 96px);
}
.job {
  display: grid;
  gap: 16px clamp(24px, 4vw, 72px);
  padding-block: 28px 36px;
  border-top: 2px solid var(--carbon);
}
.job__period {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.job__period .caption {
  margin-left: 8px;
  color: var(--muted);
  font-weight: 400;
}
.job__role {
  margin-top: 10px;
  font-weight: 600;
}
.job__who .caption {
  color: var(--muted);
}
.job__what p {
  max-width: 58ch;
}
.job summary {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  margin-top: 8px;
  font-weight: 600;
  cursor: pointer;
  list-style: none;
}
.job summary::-webkit-details-marker {
  display: none;
}
.job summary::before {
  content: "";
  width: 14px;
  height: 14px;
  background:
    linear-gradient(currentColor 0 0) center / 100% 2px no-repeat,
    linear-gradient(currentColor 0 0) center / 2px 100% no-repeat;
  transition: transform 160ms var(--ease);
}
.job details[open] summary::before {
  transform: rotate(135deg);
}
.job summary:hover {
  text-decoration: underline;
  text-underline-offset: 0.3em;
}
.job .done {
  max-width: 60ch;
  padding-top: 8px;
}
@media (min-width: 900px) {
  .job {
    grid-template-columns: minmax(0, 2fr) minmax(0, 4fr) minmax(0, 6fr);
  }
  .job__period .caption {
    display: block;
    margin: 0;
  }
}
</style>

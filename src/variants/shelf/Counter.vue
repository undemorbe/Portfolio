<script setup lang="ts">
import { advantages, experience, site, ui } from "@/data";
import { asset } from "@/lib/asset";
import { t, tl } from "@/i18n";
import { copy } from "./copy";

const facts = [
  { term: ui.factEducation, value: ui.factEducationValue },
  { term: ui.factLanguages, value: ui.factLanguagesValue },
  { term: ui.factFormat, value: ui.factFormatValue },
];
</script>

<template>
  <div class="counter wrap">
    <section id="about" class="person">
      <h2 class="heading">{{ t(copy.about) }}</h2>
      <figure class="person__badge">
        <img :src="asset(site.avatar)" :alt="t(copy.portraitAlt)" width="640" height="800" loading="lazy" />
        <figcaption>{{ t(copy.servedBy) }}</figcaption>
      </figure>
      <div class="person__text">
        <p>{{ t(ui.aboutP1) }}</p>
        <p>{{ t(ui.aboutP2) }}</p>
        <p>{{ t(copy.aboutP3) }}</p>
      </div>
      <dl class="person__facts">
        <div v-for="f in facts" :key="f.term.en">
          <dt>{{ t(f.term) }}</dt>
          <dd>{{ t(f.value) }}</dd>
        </div>
      </dl>
      <ul class="person__promises">
        <li v-for="a in advantages" :key="a.title.en">
          <b>{{ t(a.title) }}</b>
          <span>{{ t(a.description) }}</span>
        </li>
      </ul>
    </section>

    <section id="experience" class="receipt">
      <div class="receipt__paper">
        <h2 class="heading">{{ t(copy.career) }}</h2>
        <ol>
          <li v-for="job in experience" :key="job.company" class="line">
            <h3 class="line__head">
              <a v-if="job.url" :href="job.url" target="_blank" rel="noopener noreferrer">{{ job.company }}</a>
              <span v-else>{{ job.company }}</span>
              <span class="line__dots" aria-hidden="true" />
              <span class="line__period">{{ t(job.period) }}</span>
            </h3>
            <p class="line__role">{{ t(job.role) }}<template v-if="t(job.duration)">, {{ t(job.duration) }}</template></p>
            <p>{{ t(job.summary) }}</p>
            <details>
              <summary>{{ t(ui.highlights) }}</summary>
              <ul class="list">
                <li v-for="point in tl(job.points)" :key="point">{{ point }}</li>
              </ul>
            </details>
          </li>
        </ol>
        <p class="receipt__total">
          <span>{{ t(copy.total) }}</span>
          <span>{{ t(copy.totalValue) }}</span>
        </p>
        <p class="receipt__keep">
          {{ t(copy.keepReceipt) }}:
          <a class="link link--on" :href="asset(t(site.resumePdf))" target="_blank" rel="noopener" data-goal="resume">{{ t(ui.resumePdf) }}</a>
        </p>
      </div>
    </section>
  </div>
</template>

<style>
.counter {
  display: grid;
  gap: var(--section) clamp(40px, 6vw, 112px);
  padding-block: var(--section);
}
.person__badge {
  width: min(100%, 380px);
  margin-top: 32px;
  border: 2px solid var(--oxblood);
  background: var(--yellow);
}
.person__badge img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
}
.person__badge figcaption {
  padding: 12px 16px 14px;
  border-top: 2px solid var(--oxblood);
  font: 800 32px/1 var(--display);
}
.person__text {
  max-width: 58ch;
  margin-top: 32px;
}
.person__text p + p {
  margin-top: 1em;
}
.person__facts,
.person__promises {
  max-width: 58ch;
  margin-top: 40px;
}
.person__facts div,
.person__promises li {
  padding-block: 14px;
  border-top: 1px solid;
}
.person__facts dt,
.person__promises b {
  display: block;
  font-weight: 800;
}

.receipt {
  filter: drop-shadow(8px 8px 0 var(--shade));
}
/* Torn edge at both ends. */
.receipt__paper {
  --tooth: 18px;
  padding: 56px clamp(20px, 3.4vw, 48px) 64px;
  background: #fff;
  -webkit-mask:
    conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / var(--tooth) 51% repeat-x,
    conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / var(--tooth) 51% repeat-x;
  mask:
    conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / var(--tooth) 51% repeat-x,
    conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / var(--tooth) 51% repeat-x;
}
.receipt ol {
  margin-top: 24px;
}
.line {
  padding-block: 20px 12px;
  border-top: 2px dashed var(--oxblood);
}
.line__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 8px;
  font: 800 30px/1.1 var(--display);
}
.line__dots {
  flex: 1;
  min-width: 16px;
  border-bottom: 3px dotted;
}
.line__period {
  font: 600 17px/1.3 var(--text);
  font-variant-numeric: tabular-nums;
}
.line__role {
  margin-block: 2px 8px;
  font-weight: 700;
}
.line summary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font-weight: 700;
  cursor: pointer;
  list-style: none;
}
.line summary::-webkit-details-marker {
  display: none;
}
.line summary::before {
  content: "";
  border: 6px solid transparent;
  border-left: 8px solid currentColor;
  border-right: 0;
  transition: transform 140ms var(--ease);
}
.line details[open] summary::before {
  transform: rotate(90deg);
}
.line summary:hover {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
.line .list {
  padding-bottom: 12px;
}
.receipt__total {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 24px;
  margin-top: 12px;
  padding-block: 20px;
  border-block: 6px double;
  font: 900 clamp(28px, 2.6vw, 38px) / 1 var(--display);
}
.receipt__keep {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 8px;
  margin-top: 16px;
}
@media (max-width: 599px) {
  .line__dots {
    display: none;
  }
  .line__period {
    flex-basis: 100%;
  }
}
@media (min-width: 1000px) {
  .counter {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    align-items: start;
  }
}
</style>

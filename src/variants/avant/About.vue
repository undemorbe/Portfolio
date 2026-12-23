<script setup lang="ts">
import { advantages, lines, site, ui } from "@/data";
import { asset } from "@/lib/asset";
import { t } from "@/i18n";
import Film from "../shared/Film.vue";
import { copy } from "./copy";

const facts = [
  { term: ui.factEducation, value: ui.factEducationValue },
  { term: ui.factLanguages, value: ui.factLanguagesValue },
  { term: ui.factFormat, value: ui.factFormatValue },
];
</script>

<template>
  <section id="about" class="about on-klein">
    <!-- The cord of the mobile is tied to the top edge of the section -->
    <Film class="about__film" name="mobile" :alt="copy.mobileAlt" :size="[1200, 900]" />

    <div class="about__intro wrap">
      <h2 class="display h2 enter">{{ t(copy.about) }}</h2>
      <div class="about__text">
        <p>{{ t(ui.aboutP1) }}</p>
        <p>{{ t(ui.aboutP2) }}</p>
        <p>{{ t(copy.aboutP3) }}</p>
      </div>
    </div>

    <div class="about__card wrap">
      <img class="about__photo straighten" :src="asset(site.avatar)" :alt="t(copy.portraitAlt)" width="640" height="800" loading="lazy" />
      <dl class="about__facts enter-each">
        <div v-for="f in facts" :key="f.term.en">
          <dt>{{ t(f.term) }}</dt>
          <dd>{{ t(f.value) }}</dd>
        </div>
      </dl>
    </div>

    <div class="about__skills wrap">
      <h3 class="display h3 enter">{{ t(copy.skills) }}</h3>
      <dl>
        <div v-for="line in lines" :key="line.id" class="ruled enter-each">
          <dt class="display">{{ t(line.name) }}</dt>
          <dd>{{ line.skills.join(", ") }}</dd>
        </div>
      </dl>
    </div>

    <div class="about__team wrap">
      <h3 class="display h3 enter">{{ t(copy.team) }}</h3>
      <ul class="done enter-each">
        <li v-for="a in advantages" :key="a.title.en">
          <b>{{ t(a.title) }}</b>
          <span>{{ t(a.description) }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style>
.about {
  position: relative;
  padding-bottom: var(--section);
}
/* Below the picture, clear of the hanging plates. */
.about__film .film__toggle {
  z-index: 1;
  bottom: -48px;
}
.about__intro {
  position: relative;
}
.about__text {
  max-width: 54ch;
  margin-top: 32px;
}
.about__text p + p {
  margin-top: 1em;
}
.about__card {
  display: grid;
  gap: 40px clamp(32px, 6vw, 96px);
  margin-top: clamp(64px, 8vw, 128px);
}
.about__photo {
  display: block;
  width: min(100% - 10px, 440px);
  height: auto;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border: 2px solid var(--carbon);
  box-shadow: 10px 10px 0 var(--carbon);
}
.about__facts dt,
.about__team b {
  font-size: 20px;
  font-weight: 700;
}
.about__facts div + div {
  margin-top: 24px;
}
.about__facts dd {
  max-width: 56ch;
  margin-top: 4px;
}
.about__skills,
.about__team {
  margin-top: clamp(64px, 8vw, 128px);
}
.about__skills dl {
  margin-top: 32px;
  border-bottom: 2px solid;
}
.about__skills dl > div {
  display: grid;
  gap: 8px clamp(24px, 4vw, 72px);
  padding-block: 22px 24px;
}
.about__skills dt {
  font-size: clamp(32px, 4.4vw, 76px);
}
.about__skills dd {
  max-width: 68ch;
}
.about__team ul {
  display: grid;
  gap: 24px clamp(32px, 6vw, 96px);
  margin-top: 32px;
}
.about__team li + li {
  margin-top: 0;
}
.about__team li::before {
  top: 0.6em;
}
.about__team b {
  display: block;
}
.about__team span {
  display: block;
  max-width: 48ch;
}
@media (min-width: 760px) {
  .about__card {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: end;
  }
  .about__skills dl > div {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    align-items: baseline;
  }
  .about__team ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 1000px) {
  .about__film {
    position: absolute;
    top: 0;
    right: 0;
    width: 56vw;
  }
  .about__intro {
    min-height: 42vw;
    padding-top: var(--section);
  }
  .about__text {
    max-width: 34vw;
  }
}
</style>

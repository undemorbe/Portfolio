<script setup lang="ts">
import { site, ui } from "@/data";
import { asset } from "@/lib/asset";
import { t } from "@/i18n";
import { copy } from "./copy";
</script>

<template>
  <footer id="contact" class="contact on-carbon wrap">
    <h2 class="display contact__main">
      <a :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(copy.writeTelegram) }}</a>
    </h2>
    <p class="contact__note">{{ t(ui.contactNote) }}</p>

    <ul class="contact__direct">
      <li><a :href="`mailto:${site.email}`">{{ site.email }}</a></li>
      <li><a :href="site.phoneHref">{{ site.phone }}</a></li>
      <li><a :href="asset(t(site.resumePdf))" target="_blank" rel="noopener" data-goal="resume">{{ t(ui.resumePdf) }}</a></li>
    </ul>

    <div class="contact__foot">
      <ul class="contact__row">
        <li><a :href="site.githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a></li>
        <li><a :href="site.linkedinUrl" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        <li><a :href="site.hhUrl" target="_blank" rel="noopener noreferrer">hh.kz</a></li>
      </ul>
      <p>{{ t(ui.rightsReserved) }}</p>
    </div>
  </footer>
</template>

<style>
.contact {
  padding-block: var(--section) 28px;
}
.contact__main {
  font-size: clamp(56px, 13.2vw, 260px);
}
.contact__main a {
  text-decoration: none;
  color: var(--vermilion);
}
.contact__main a:hover {
  color: var(--gesso);
}
.contact__main a:active {
  color: var(--muted-on-dark);
}
.contact__note {
  margin-top: 28px;
  color: var(--muted-on-dark);
}
.contact__direct {
  display: grid;
  gap: 4px 48px;
  margin-top: clamp(40px, 5vw, 80px);
  font-size: clamp(20px, 2.2vw, 34px);
  font-weight: 600;
}
.contact a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.contact .contact__main a {
  display: inline;
}
.contact__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 40px;
  margin-top: var(--section);
  padding-top: 20px;
  border-top: 2px solid;
  font-size: 16px;
}
.contact__row {
  display: flex;
  flex-wrap: wrap;
  gap: 0 20px;
}
.contact__foot a {
  text-decoration: none;
}
.contact__foot a:hover {
  text-decoration: underline;
}
@media (min-width: 760px) {
  .contact__direct {
    grid-template-columns: repeat(3, auto);
    justify-content: space-between;
  }
}
</style>

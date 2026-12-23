<script setup lang="ts">
import { site, ui } from "@/data";
import { t } from "@/i18n";
import LeadForm from "@/components/LeadForm.vue";
import { copy } from "./copy";
</script>

<template>
  <footer id="contact" class="contact on-carbon wrap">
    <h2 class="display contact__main">
      <a :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(copy.writeTelegram) }}</a>
    </h2>
    <p class="contact__note">{{ t(ui.contactNote) }}</p>

    <LeadForm current="avant" title-class="display h3" button-class="btn btn--main" />

    <p class="contact__foot">{{ t(ui.rightsReserved) }}</p>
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
  color: var(--chalk);
}
.contact__main a:active {
  color: var(--muted-on-dark);
}
.contact__note {
  margin-top: 28px;
  color: var(--muted-on-dark);
}
.contact .lead {
  --lead-line: var(--chalk);
  --lead-paper: var(--chalk);
  --lead-ink: var(--carbon);
  --lead-muted: var(--muted-on-dark);
  --lead-problem: var(--vermilion);
  display: grid;
  gap: 40px 64px;
  margin-top: var(--section);
  scroll-margin-top: 32px;
}
.contact .lead__sent {
  font-size: clamp(24px, 2.2vw, 34px);
  font-weight: 600;
  line-height: 1.25;
}
.contact__foot {
  margin-top: var(--section);
  padding-top: 20px;
  border-top: 2px solid;
  font-size: 16px;
}
@media (min-width: 1000px) {
  .contact .lead {
    grid-template-columns: 5fr 7fr;
  }
}
</style>

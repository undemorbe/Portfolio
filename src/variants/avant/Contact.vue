<script setup lang="ts">
import { site, ui } from "@/data";
import { t } from "@/i18n";
import LeadForm from "@/components/LeadForm.vue";
import StyleLinks from "@/components/StyleLinks.vue";
import { copy } from "./copy";
</script>

<template>
  <footer id="contact" class="contact on-carbon wrap">
    <h2 class="display contact__main enter">
      <a :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(copy.writeTelegram) }}</a>
    </h2>
    <p class="contact__note">{{ t(ui.contactNote) }}</p>

    <LeadForm current="avant" title-class="display h3" button-class="btn btn--main" />

    <div class="contact__foot ruled">
      <p>{{ t(ui.rightsReserved) }}</p>
      <StyleLinks current="avant" class="contact__styles" />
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
@media (hover: hover) {
  .contact__main a:hover {
    color: var(--gesso);
  }
}
.contact__main a:active {
  color: var(--muted-on-dark);
}
.contact__note {
  margin-top: 28px;
  color: var(--muted-on-dark);
}
.contact .lead {
  --lead-line: var(--gesso);
  --lead-paper: var(--gesso);
  --lead-ink: var(--carbon);
  --lead-muted: var(--muted-on-dark);
  --lead-problem: var(--vermilion);
  display: grid;
  gap: 40px 64px;
  margin-top: var(--section);
  scroll-margin-top: 32px;
}
.contact .lead__input {
  transition: transform 180ms var(--ease), box-shadow 180ms var(--ease);
}
/* The field you write in lifts off the page like a button does. */
.contact .lead__input:focus {
  outline: 3px solid transparent;
  transform: translate(-3px, -3px);
  box-shadow: 6px 6px 0 var(--vermilion);
}
.contact .lead__send {
  border: 2px solid var(--carbon);
}
.contact :is(.lead__problem, .lead__sent, .lead__status) {
  animation: rise 320ms var(--ease);
}
.contact .lead__sent {
  font-size: clamp(24px, 2.2vw, 34px);
  font-weight: 600;
  line-height: 1.25;
}
.contact__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 32px;
  margin-top: var(--section);
  padding-top: 14px;
  font-size: 16px;
}
/* The last thing on the page never travels far up the screen, so its line is drawn at once. */
.contact__foot::before {
  animation-range: entry 0px entry 64px;
}
.contact__styles {
  display: flex;
  gap: 24px;
}
.contact__styles a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.contact__styles a[aria-current] {
  font-weight: 700;
  text-decoration: none;
}
@media (min-width: 1000px) {
  .contact .lead {
    grid-template-columns: 5fr 7fr;
  }
}
</style>

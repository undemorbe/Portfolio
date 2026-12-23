<script setup lang="ts">
import { site, ui } from "@/data";
import { t } from "@/i18n";
import LeadForm from "@/components/LeadForm.vue";
import StyleLinks from "@/components/StyleLinks.vue";
import { copy } from "./copy";
import TelegramQr from "./TelegramQr.vue";
</script>

<template>
  <footer id="contact" class="checkout">
    <div class="checkout__desk wrap">
      <h2 class="checkout__title">{{ t(copy.checkout) }}</h2>
      <div>
        <p class="checkout__main">
          <a class="btn btn--large" :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(ui.messageTg) }}</a>
        </p>
        <p class="checkout__note">{{ t(ui.contactNote) }}</p>
        <figure class="checkout__qr">
          <TelegramQr :label="t(copy.scan)" />
          <figcaption>{{ t(copy.scan) }}</figcaption>
        </figure>
      </div>
      <LeadForm current="shelf" button-class="btn" />
    </div>

    <div class="checkout__foot on-oxblood wrap">
      <StyleLinks current="shelf" class="checkout__row" link-class="link" />
      <p>{{ t(ui.rightsReserved) }}</p>
    </div>
  </footer>
</template>

<style>
.checkout {
  background: var(--yellow);
}
.checkout__desk {
  display: grid;
  gap: 48px;
  padding-block: clamp(56px, 7vw, 112px);
}
.checkout__title {
  font: 900 28vw / 0.8 var(--display);
}
.checkout__note {
  margin-top: 16px;
  font-size: 20px;
}
/* An order slip on the counter: a field left wrong turns yellow like a price tag. */
.checkout .lead {
  display: grid;
  gap: 32px;
  padding: clamp(20px, 3vw, 40px);
  background: #fff;
  scroll-margin-top: 16px;
}
.checkout .lead__title {
  font: 900 clamp(40px, 4vw, 64px) / 0.9 var(--display);
}
.checkout .lead__input[aria-invalid="true"] {
  background: var(--yellow);
}
.checkout .lead__sent {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}
/* On a phone the code would lead to the same phone. */
.checkout__qr {
  display: none;
}
.checkout__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 32px;
  padding-block: 16px;
}
.checkout__row {
  display: flex;
  flex-wrap: wrap;
  gap: 0 20px;
}
@media (min-width: 1000px) and (hover: hover) {
  .checkout__desk {
    grid-template-columns: 5fr 7fr;
  }
  .checkout__title {
    grid-column: 1 / -1;
    font-size: min(20vw, 400px);
  }
  .checkout__qr {
    display: block;
    width: 260px;
    margin-top: 40px;
  }
  .checkout__qr figcaption {
    margin-top: 12px;
  }
}
</style>

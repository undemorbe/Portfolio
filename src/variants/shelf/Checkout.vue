<script setup lang="ts">
import { site, ui } from "@/data";
import { t } from "@/i18n";
import StyleLinks from "@/components/StyleLinks.vue";
import { copy } from "./copy";
import TelegramQr from "./TelegramQr.vue";
</script>

<template>
  <footer id="contact" class="checkout">
    <div class="checkout__desk wrap">
      <div>
        <h2 class="checkout__title">{{ t(copy.checkout) }}</h2>
        <p class="checkout__note">{{ t(ui.contactNote) }}</p>
        <p class="checkout__main">
          <a class="btn btn--large" :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(ui.messageTg) }}</a>
        </p>
        <ul class="checkout__direct">
          <li><a class="link link--on" :href="`mailto:${site.email}`">{{ site.email }}</a></li>
          <li><a class="link link--on" :href="site.phoneHref">{{ site.phone }}</a></li>
        </ul>
      </div>
      <figure class="checkout__qr">
        <TelegramQr :label="t(copy.scan)" />
        <figcaption>{{ t(copy.scan) }}</figcaption>
      </figure>
    </div>

    <div class="checkout__foot on-oxblood wrap">
      <StyleLinks current="shelf" class="checkout__row" link-class="link" />
      <ul class="checkout__row">
        <li><a class="link" :href="site.githubUrl" target="_blank" rel="noopener noreferrer">GitHub</a></li>
        <li><a class="link" :href="site.linkedinUrl" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        <li><a class="link" :href="site.hhUrl" target="_blank" rel="noopener noreferrer">hh.kz</a></li>
      </ul>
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
  margin-top: 28px;
  font-size: 20px;
}
.checkout__main {
  margin-top: 20px;
}
.checkout__direct {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 40px;
  margin-top: 20px;
  font-size: 20px;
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
    grid-template-columns: 1fr 260px;
    align-items: end;
  }
  .checkout__title {
    font-size: min(20vw, 400px);
  }
  .checkout__qr {
    display: block;
  }
  .checkout__qr figcaption {
    margin-top: 12px;
  }
}
</style>

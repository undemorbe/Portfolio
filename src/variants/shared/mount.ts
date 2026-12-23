import { createApp, watchEffect, type Component } from "vue";
import { site } from "@/data";
import { initLang, lang, t } from "@/i18n";
import { initAnalytics } from "@/lib/analytics";

/** Start a version of the site that lives on its own page: one screen, no router, no theme switch. */
export function mountVariant(App: Component) {
  initLang();
  watchEffect(() => {
    document.title = `${lang.value === "ru" ? site.nameRu : site.name} - ${t(site.role)}`;
  });
  initAnalytics();
  createApp(App).mount("#app");
}

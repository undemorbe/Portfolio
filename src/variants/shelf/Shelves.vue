<script setup lang="ts">
import { nextTick, ref } from "vue";
import { projects, site, ui, type Project } from "@/data";
import { goal } from "@/lib/analytics";
import { t } from "@/i18n";
import Turntable from "./Turntable.vue";
import Pack from "./Pack.vue";
import { copy } from "./copy";

const dialog = ref<HTMLDialogElement>();
const taken = ref<Project>();
const tables = ref<InstanceType<typeof Turntable>[]>([]);

async function take(project: Project) {
  taken.value = project;
  goal("project_breakdown", { slug: project.slug });
  await nextTick();
  dialog.value!.showModal();
  dialog.value!.scrollTop = 0;
}

/** A click on the dialog element itself is a click on the backdrop: the pack fills all of the inside. */
function onDialogClick(event: MouseEvent) {
  if (event.target === dialog.value) dialog.value!.close();
}
</script>

<template>
  <section id="projects" class="shelves">
    <h2 class="shelves__hint wrap">{{ t(copy.shelfHint) }}</h2>

    <ul class="shelves__grid">
      <li v-for="(p, i) in projects" :key="p.slug">
        <button type="button" class="place" aria-haspopup="dialog" @click="take(p)" @pointerenter="tables[i]?.turn()" @focus="tables[i]?.turn()">
          <Turntable ref="tables" :slug="p.slug" :delay="(i % 5) * 110" />
          <span class="place__rail">
            <span class="tag" :class="{ 'tag--sale': p.metric }">
              <span class="tag__name">{{ p.name }}</span>
              <span class="tag__price">
                <b>{{ p.metric?.value ?? p.year }}</b>
                <span>{{ t(p.metric?.label ?? p.status) }}</span>
              </span>
            </span>
          </span>
        </button>
      </li>
      <li class="shelves__last">
        <a class="place" :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">
          <span class="place__empty">{{ t(copy.emptyPlace) }}</span>
          <span class="place__rail">
            <span class="tag">
              <span class="tag__name">{{ t(ui.messageTg) }}</span>
              <span class="tag__price">
                <b>1</b>
                <span>{{ t(copy.freePlace) }}</span>
              </span>
            </span>
          </span>
        </a>
      </li>
    </ul>

    <dialog ref="dialog" class="pack-dialog" :aria-label="taken?.name" @click="onDialogClick" @close="taken = undefined">
      <Pack v-if="taken" :key="taken.slug" :project="taken" @close="dialog!.close()" />
    </dialog>
  </section>
</template>

<style>
.shelves__hint {
  padding-block: 0 8px;
  font: 800 clamp(26px, 2.4vw, 36px) / 1.1 var(--display);
  text-wrap: balance;
}
.shelves__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  row-gap: 28px;
}
.shelves__grid > li {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}
.shelves__last {
  grid-column: span 2;
}
.place {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}
.place:focus-visible {
  outline-offset: -4px;
}
/* The rail covers the front edge of the shelf board in the picture. */
.place__rail {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  margin-top: -8%;
  padding: 8px;
  background: var(--oxblood);
  box-shadow: 0 10px 0 var(--shade);
}
.place__rail .tag {
  flex: 1;
  min-width: 0;
  transition: transform 140ms var(--ease);
}
@media (hover: hover) {
  .place:hover .tag {
    transform: translateY(-4px);
  }
}
.place:active .tag {
  transform: translateY(2px);
  transition-duration: 60ms;
}
.place__empty {
  display: grid;
  place-content: center;
  aspect-ratio: 2;
  padding: 24px 24px calc(8% + 24px);
  font: 800 clamp(30px, 3vw, 44px) / 1 var(--display);
  text-align: center;
  text-wrap: balance;
}

.pack-dialog {
  width: min(1080px, 100vw - 48px);
  max-width: none;
  max-height: calc(100dvh - 48px);
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  border: 0;
  background: var(--pistachio);
  color: var(--oxblood);
}
.pack-dialog::backdrop {
  background: rgb(59 13 20 / 0.86);
}
.pack-dialog[open] {
  animation: take 200ms var(--ease);
}
@keyframes take {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
}
html:has(.pack-dialog[open]) {
  overflow: hidden;
}
@media (max-width: 699px) {
  .pack-dialog {
    width: 100vw;
    height: 100dvh;
    max-height: none;
  }
}
@media (min-width: 700px) {
  .shelves__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .shelves__last {
    grid-column: auto;
  }
  .place__empty {
    aspect-ratio: 1;
  }
  .place__rail {
    padding: 10px 12px;
  }
}
@media (min-width: 1100px) {
  .shelves__grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>

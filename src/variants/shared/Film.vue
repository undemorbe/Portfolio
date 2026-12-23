<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { t, type L } from "@/i18n";
import { asset } from "@/lib/asset";
import { filmsAllowed, useMedia } from "./motion";

/**
 * A rendered loop from public/films/ that runs while it is on screen.
 * The still picture is always underneath, so nothing jumps when the film starts or never does.
 */
const props = defineProps<{
  name: string;
  alt: L;
  size: [number, number];
  /** Size of the separate crop for small screens, files `<name>-narrow.*`. */
  narrow?: [number, number];
}>();

const small = useMedia("(max-width: 759px)");
const cropped = computed(() => (small.value ? props.narrow : undefined));
const file = computed(() => (cropped.value ? `${props.name}-narrow` : props.name));
const box = computed(() => cropped.value ?? props.size);
const url = (name: string, ext: string) => asset(`/films/${name}.${ext}`);

const root = ref<HTMLElement>();
const video = ref<HTMLVideoElement>();
const wanted = ref(false);
const started = ref(false);
const label = computed(() => t(wanted.value ? { ru: "Остановить анимацию", en: "Pause the animation" } : { ru: "Запустить анимацию", en: "Play the animation" }));
let onScreen = false;

function sync() {
  const v = video.value;
  if (!v) return;
  if (!wanted.value || !onScreen) return v.pause();
  v.play().catch((error: DOMException) => {
    // AbortError only means that pause() came first; anything else leaves the still picture
    if (error.name !== "AbortError") wanted.value = false;
  });
}

let observer: IntersectionObserver | undefined;
onMounted(() => {
  wanted.value = filmsAllowed();
  observer = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    },
    { rootMargin: "120px" },
  );
  observer.observe(root.value!);
});
onBeforeUnmount(() => observer?.disconnect());

watch(wanted, sync, { flush: "post" });
watch(
  file,
  () => {
    started.value = false;
    sync();
  },
  { flush: "post" },
);
</script>

<template>
  <div ref="root" class="film">
    <img :src="url(file, 'webp')" :alt="t(alt)" :width="box[0]" :height="box[1]" />
    <video ref="video" :key="file" :src="url(file, 'mp4')" :class="{ 'is-on': started }" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" @playing="started = true" />
    <button type="button" class="film__toggle" :aria-label="label" :title="label" @click="wanted = !wanted">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
        <path v-if="wanted" d="M3 2h4v12H3zM9 2h4v12H9z" />
        <path v-else d="M3 1.5 14 8 3 14.5z" />
      </svg>
    </button>
  </div>
</template>

<style>
.film {
  position: relative;
}
.film img,
.film video {
  display: block;
  width: 100%;
  height: auto;
}
.film video {
  position: absolute;
  inset: 0;
  height: 100%;
  object-fit: cover;
  opacity: 0;
}
.film video.is-on {
  opacity: 1;
}
</style>

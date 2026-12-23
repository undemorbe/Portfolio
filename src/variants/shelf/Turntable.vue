<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { asset } from "@/lib/asset";
import { filmsAllowed } from "../shared/motion";

/** A product that makes one full turn when it comes into view, and again on turn(). */
const props = defineProps<{ slug: string; delay: number }>();

const root = ref<HTMLElement>();
const video = ref<HTMLVideoElement>();
const turning = ref(false);

function turn() {
  const v = video.value;
  if (!v?.paused || !filmsAllowed()) return;
  // Refused, for example in low power mode: the still picture is already there
  v.play().catch(() => (turning.value = false));
}
defineExpose({ turn });

let timer = 0;
let observer: IntersectionObserver | undefined;
onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(turn, props.delay);
    },
    { threshold: 0.75 },
  );
  observer.observe(root.value!);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  clearTimeout(timer);
});
</script>

<template>
  <span ref="root" class="turntable">
    <img :src="asset(`/films/shelf/${slug}.webp`)" alt="" width="560" height="560" loading="lazy" decoding="async" />
    <video ref="video" :src="asset(`/films/shelf/${slug}.mp4`)" :class="{ 'is-on': turning }" muted playsinline preload="none" tabindex="-1" aria-hidden="true" @playing="turning = true" @ended="turning = false" />
  </span>
</template>

<style>
/* The shadow of a product can reach the edge of its picture: it fades there, so no seam shows on the wall. */
.turntable {
  position: relative;
  display: block;
  -webkit-mask: linear-gradient(90deg, #0000, #000 5%, #000 95%, #0000);
  mask: linear-gradient(90deg, #0000, #000 5%, #000 95%, #0000);
}
.turntable img,
.turntable video {
  display: block;
  width: 100%;
  height: auto;
}
.turntable video {
  position: absolute;
  inset: 0;
  height: 100%;
  opacity: 0;
}
.turntable video.is-on {
  opacity: 1;
}
</style>

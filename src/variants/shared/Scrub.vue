<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { t, type L } from "@/i18n";
import { asset } from "@/lib/asset";
import { filmsAllowed } from "./motion";
import { frameAt, HOLD, loadOrder, nearestLoaded, pinProgress } from "./scrub";

/**
 * A pinned picture that is turned by the scroll: frames public/films/<name>/0000.webp and on,
 * a lighter set in <name>-narrow/ for small screens. Without motion it is one still, the last frame.
 */
const props = defineProps<{ name: string; count: number; alt: L; size: number; narrow: number }>();
defineSlots<{ default(p: { progress: number; still: boolean }): unknown }>();

/** The section starts to play when its top is this share of the viewport away from the top. */
const LEAD = 0.55;
const PARALLEL = 6;

const root = ref<HTMLElement>();
const canvas = ref<HTMLCanvasElement>();
const still = ref(true);
const progress = ref(1);
const pixels = ref(props.size);
const lastFrame = computed(() => asset(`/films/${props.name}/${String(props.count - 1).padStart(4, "0")}.webp`));

const frames = new Map<number, HTMLImageElement>();
let drawn: number | null = null;
let ticket = 0;
let gone = false;

function draw() {
  ticket = 0;
  if (!root.value || !canvas.value) return;
  progress.value = pinProgress(root.value.getBoundingClientRect(), window.innerHeight, window.innerHeight * LEAD);
  const frame = nearestLoaded(frames.keys(), frameAt(progress.value, props.count, HOLD));
  if (frame === null || frame === drawn) return;
  canvas.value.getContext("2d")!.drawImage(frames.get(frame)!, 0, 0, pixels.value, pixels.value);
  drawn = frame;
}
const request = () => {
  ticket ||= requestAnimationFrame(draw);
};

async function load(folder: string) {
  const queue = loadOrder(props.count);
  const worker = async () => {
    for (let i = queue.shift(); i !== undefined && !gone; i = queue.shift()) {
      const image = new Image();
      image.src = asset(`/films/${folder}/${String(i).padStart(4, "0")}.webp`);
      try {
        await image.decode();
      } catch {
        continue; // a lost frame is covered by its neighbour
      }
      frames.set(i, image);
      request();
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
}

let observer: IntersectionObserver | undefined;
onMounted(() => {
  if (!filmsAllowed()) return;
  const small = window.innerWidth < 760;
  still.value = false;
  progress.value = 0;
  pixels.value = small ? props.narrow : props.size;
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer?.disconnect();
      void load(small ? `${props.name}-narrow` : props.name);
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", request);
      request();
    },
    { rootMargin: "100% 0px" },
  );
  observer.observe(root.value!);
});
onBeforeUnmount(() => {
  gone = true;
  observer?.disconnect();
  cancelAnimationFrame(ticket);
  window.removeEventListener("scroll", request);
  window.removeEventListener("resize", request);
});
</script>

<template>
  <div ref="root" class="scrub" :class="{ 'is-still': still }">
    <div class="scrub__pin">
      <img v-if="still" class="scrub__picture" :src="lastFrame" :alt="t(alt)" :width="size" :height="size" loading="lazy" />
      <canvas v-else ref="canvas" class="scrub__picture" role="img" :aria-label="t(alt)" :width="pixels" :height="pixels" />
      <slot :progress="progress" :still="still" />
    </div>
  </div>
</template>

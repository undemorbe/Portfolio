import { onBeforeUnmount, ref, type Ref } from "vue";

const query = (media: string) => window.matchMedia(media).matches;

/** Films start on their own only if the visitor asked for neither less motion nor less traffic. */
export function filmsAllowed(): boolean {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !saveData && !query("(prefers-reduced-motion: reduce)");
}

/** A media query as a ref. Call it inside setup(). */
export function useMedia(media: string): Ref<boolean> {
  const list = window.matchMedia(media);
  const matches = ref(list.matches);
  const update = () => (matches.value = list.matches);
  list.addEventListener("change", update);
  onBeforeUnmount(() => list.removeEventListener("change", update));
  return matches;
}

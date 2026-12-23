import { onBeforeUnmount, onMounted, ref, type Ref } from "vue";
import { activeSection } from "./spy";

/** Where the eyes are: this share of the viewport from the top. */
const READING_LINE = 0.4;

/** The id of the section being read. Give the ids in the order of the page, call it inside setup(). */
export function useActiveSection(ids: string[]): Ref<string | null> {
  const active = ref<string | null>(null);
  let observer: IntersectionObserver | undefined;

  onMounted(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter((el) => el !== null);
    const update = () => {
      const tops = sections.map((el) => ({ id: el.id, top: el.getBoundingClientRect().top }));
      active.value = activeSection(tops, window.innerHeight * READING_LINE);
    };
    // The box is squeezed to the reading line, so this fires only when a section edge crosses it.
    const margin = `-${READING_LINE * 100}% 0px -${(1 - READING_LINE) * 100}% 0px`;
    observer = new IntersectionObserver(update, { rootMargin: margin });
    for (const el of sections) observer.observe(el);
  });
  onBeforeUnmount(() => observer?.disconnect());

  return active;
}

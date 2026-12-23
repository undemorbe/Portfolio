/** The last section whose top has reached the reading line, or null above the first one. */
export function activeSection(sections: { id: string; top: number }[], line: number): string | null {
  return sections.filter((s) => s.top <= line).pop()?.id ?? null;
}

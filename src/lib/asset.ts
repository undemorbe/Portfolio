// Prefix a public asset path with the Vite base ("/" unless the build sets another).
const BASE = import.meta.env.BASE_URL;

export function asset(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return BASE.replace(/\/$/, "") + clean;
}

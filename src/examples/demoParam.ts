/** A demo's `?name=` from the hash (`#/a/slug?state=empty`), read without the router. */
export function demoParam(name: string): string | undefined {
  if (typeof window === "undefined") return undefined;
  return new URLSearchParams(window.location.hash.split("?")[1]).get(name) ?? undefined;
}

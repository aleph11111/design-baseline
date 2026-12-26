import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// `rounded-surface` (tokens.layer.css) is a radius, so a later `rounded-*` replaces it.
const twMerge = extendTailwindMerge({ extend: { theme: { radius: ["surface"] } } });

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** An `Error`'s message, a string as it is, anything else the fallback. */
export function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  return typeof error === "string" ? error : fallback;
}

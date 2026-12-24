import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// The lead's ink and focus ring are `--primary-foreground` on `--primary`; its secondary text is that ink at 85%.
const css = readFileSync("src/styles/tokens.css", "utf8");
const panel = readFileSync("src/components/layout/LeadPanel.tsx", "utf8");
const role = (theme: ":root" | ".dark", name: string) => {
  const block = css.slice(css.indexOf(`${theme} {`));
  const [h, s, l] = block.match(new RegExp(`--${name}:\\s*([\\d.]+) ([\\d.]+)% ([\\d.]+)%`))!.slice(1).map(Number) as [number, number, number];
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return l / 100 - (s / 100) * Math.min(l / 100, 1 - l / 100) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
};
const lum = (c: number[]) =>
  c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

it.each([":root", ".dark"] as const)("%s: ring >= 3:1 and secondary text >= 4.5:1 on the lead's fill", (theme) => {
  const fill = role(theme, "primary");
  const ink = role(theme, "primary-foreground");
  const alpha = Number(panel.match(/"--muted-foreground": "var\(--lead-ink\) \/ ([\d.]+)"/)![1]);
  expect(contrast(ink, fill)).toBeGreaterThanOrEqual(3);
  expect(contrast(ink.map((v, i) => v * alpha + fill[i]! * (1 - alpha)), fill)).toBeGreaterThanOrEqual(4.5);
});

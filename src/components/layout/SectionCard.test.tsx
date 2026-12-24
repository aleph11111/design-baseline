import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { SectionCard } from "./SectionCard";

afterEach(() => {
  cleanup();
});

/** The single `<section>` SectionCard renders — the branch-selection witness. */
function sectionOf(container: HTMLElement): HTMLElement {
  const section = container.querySelector("section");
  expect(section).not.toBeNull();
  return section as HTMLElement;
}

describe("SectionCard — chrome=true (default)", () => {
  it("renders the raised, rounded card surface with a hairline border (ADR-0015)", () => {
    const { container } = render(
      <SectionCard title="Details">
        <p>body</p>
      </SectionCard>,
    );

    const section = sectionOf(container);
    expect(section.className).toContain("rounded-surface");
    expect(section.className).toMatch(/\bborder\b/);
    expect(section.className).toContain("bg-surface-raised");
  });

  it("drops border and fill when nested in another raised surface (no card-in-card)", () => {
    const { container } = render(
      <SectionCard title="Outer">
        <SectionCard title="Inner">
          <p>body</p>
        </SectionCard>
      </SectionCard>,
    );

    const [outer, inner] = Array.from(container.querySelectorAll("section")) as [HTMLElement, HTMLElement];
    expect(outer.className).toContain("bg-surface-raised");
    expect(inner.className).not.toContain("bg-surface-raised");
    expect(inner.className).not.toMatch(/\bborder\b/);
  });

  it("renders the title inside the card padding (no ruled band) on the 13px card-title rung", () => {
    const { container, getByText } = render(
      <SectionCard title="Details" description="A clarifier">
        <p>body</p>
      </SectionCard>,
    );

    const bar = sectionOf(container).firstElementChild as HTMLElement;
    expect(bar.className).not.toContain("border-b");
    expect(bar.className).toContain("px-5");
    const h2 = getByText("Details");
    expect(h2.tagName).toBe("H2");
    expect(h2.className).toContain("text-[13px]");
    expect(h2.className).toContain("font-semibold");
    expect(h2.className).not.toContain("uppercase");
    expect(bar.contains(h2)).toBe(true);
    expect(bar.contains(getByText("A clarifier"))).toBe(true);
  });

  it("renders no title bar when no title is set", () => {
    const { container } = render(
      <SectionCard>
        <p>body</p>
      </SectionCard>,
    );

    const section = sectionOf(container);
    expect(section.children).toHaveLength(1);
    expect(section.querySelector("h2")).toBeNull();
    expect(
      (section.firstElementChild as HTMLElement).className,
    ).not.toContain("border-b");
  });

  it("applies the muted surface for tone='muted'", () => {
    const { container } = render(
      <SectionCard title="Details" tone="muted">
        <p>body</p>
      </SectionCard>,
    );

    const section = sectionOf(container);
    expect(section.className).toContain("bg-muted/40");
    expect(section.className).toMatch(/\bborder\b/);
    expect(section.className).not.toContain("bg-card");
  });

  it("a nested muted section drops border and fill too", () => {
    const { container } = render(
      <SectionCard title="Outer">
        <SectionCard title="Inner" tone="muted">
          <p>body</p>
        </SectionCard>
      </SectionCard>,
    );
    const inner = container.querySelectorAll("section")[1] as HTMLElement;
    expect(inner.className).not.toMatch(/\bborder\b/);
    expect(inner.className).not.toContain("bg-muted/40");
  });
});

describe("SectionCard — chrome=false", () => {
  it("renders a flat section with no card chrome", () => {
    const { container } = render(
      <SectionCard title="Details" chrome={false}>
        <p>body</p>
      </SectionCard>,
    );

    const section = sectionOf(container);
    expect(section.className).toContain("py-4");
    expect(section.className).not.toContain("rounded-surface");
    expect(section.className).not.toContain("border");
    expect(section.className).not.toContain("bg-card");
  });

  it("renders the bar as a plain gutter-padded overline, not a ruled bar", () => {
    const { container, getByText } = render(
      <SectionCard title="Details" chrome={false}>
        <p>body</p>
      </SectionCard>,
    );

    const bar = sectionOf(container).firstElementChild as HTMLElement;
    expect(bar.className).toContain("px-5");
    expect(bar.className).not.toContain("border-b");
    expect(bar.contains(getByText("Details"))).toBe(true);
  });

  it("renders no bar when no title is set", () => {
    const { container } = render(
      <SectionCard chrome={false}>
        <p>body</p>
      </SectionCard>,
    );

    const section = sectionOf(container);
    expect(section.children).toHaveLength(1);
    expect(section.querySelector("h2")).toBeNull();
  });

  // Documents current behaviour: `tone` is read only in the chrome=true branch.
  // If this ever starts failing, the change should be deliberate.
  it("ignores tone entirely", () => {
    const { container: defaultTone } = render(
      <SectionCard title="Details" chrome={false}>
        <p>body</p>
      </SectionCard>,
    );
    const { container: mutedTone } = render(
      <SectionCard title="Details" chrome={false} tone="muted">
        <p>body</p>
      </SectionCard>,
    );

    expect(mutedTone.innerHTML).toBe(defaultTone.innerHTML);
  });
});

describe("SectionCard — flush", () => {
  it("wraps content in padding by default (chrome=true)", () => {
    const { container, getByText } = render(
      <SectionCard title="Details">
        <p>body</p>
      </SectionCard>,
    );

    const body = sectionOf(container).children[1] as HTMLElement;
    expect(body.className).toContain("px-5");
    expect(body.className).toContain("pb-4"); // the in-padding title above supplies the top gap (ADR-0016)
    expect(body.contains(getByText("body"))).toBe(true);
  });

  it("renders content flush to the section edges when flush is set", () => {
    const { container, getByText } = render(
      <SectionCard title="Details" flush>
        <p>body</p>
      </SectionCard>,
    );

    const body = sectionOf(container).children[1] as HTMLElement;
    expect(body).toBe(getByText("body"));
  });

  it("wraps content in gutter padding by default (chrome=false)", () => {
    const { container, getByText } = render(
      <SectionCard title="Details" chrome={false}>
        <p>body</p>
      </SectionCard>,
    );

    const body = sectionOf(container).children[1] as HTMLElement;
    expect(body.className).toContain("px-5");
    expect(body.contains(getByText("body"))).toBe(true);
  });

  it("renders content flush when flush is set (chrome=false)", () => {
    const { container, getByText } = render(
      <SectionCard title="Details" chrome={false} flush>
        <p>body</p>
      </SectionCard>,
    );

    const body = sectionOf(container).children[1] as HTMLElement;
    expect(body).toBe(getByText("body"));
  });
});

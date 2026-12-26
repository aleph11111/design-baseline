// jsdom has no matchMedia. A test that needs one installs this itself
// (`window.matchMedia ??= matchMediaStub()`); never from vitest.setup.ts,
// because other tests rely on its absence. Outside src/, so it never ships.
export function matchMediaStub(matches: (query: string) => boolean = () => false): typeof window.matchMedia {
  return (query) => ({
    matches: matches(query),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

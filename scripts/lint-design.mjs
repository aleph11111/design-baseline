#!/usr/bin/env node
// design-baseline adherence lint — the mechanical half of gate 2 of the four-gate enforcement stack (docs/PACKAGE.md).
//
// Zero-dependency by design: a heuristic source scan, no ESLint or oxlint required, so a
// consumer with no linter still gets a working gate the moment this runbook's install-and-wire steps wire it.
// (oxlint cannot express `no-restricted-syntax`, which the earlier config depended on — see
// _adherence.NOTES.md and ADR-0003.)
//
// Reads `_adherence.json` (rules + target dirs) from the repo root, walks every `.ts`/`.tsx`
// file under the target dirs, and reports each hit as a warning. A rule matches either a bare
// banned tag (`"tag": "button"`) or an arbitrary regex (`"pattern": "focus:ring-1\\b"` — the
// form the ported docs/audit-signals.json conformance signals use). Tag matching is
// case-sensitive, so the design-system primitives `<Button>` / `<Table>` are never flagged.
// Warnings exit 0 (allowed during rollout); any `error`-severity hit exits 1. That is the
// ratchet: flip a rule to `"severity": "error"` in _adherence.json once its class is clean.
//
// A rule may carry an optional `include` glob (repo-root-relative, e.g.
// `"src/components/archetypes/**"` or `"src/components/archetypes/**/*Shell.tsx"`) that
// restricts it to that path set — matched against each walked file's path relative to the
// repo root by stdlib `path.matchesGlob` (Node >= 22): `**` spans any run of directory
// segments, `*` matches within one. Rules without an `include` match every walked file,
// as before. That is what lets an
// archetype-layer rule (e.g. an appearance-prop ban) scope to
// `src/components/archetypes/` without firing on `src/components/ui/` leaves, where
// `variant` / `size` props are correct shadcn practice.
//
// `include` and `targets` share that repo-root-relative namespace, so an `include` that
// omits the configured `targets` prefix (a `"src/..."` glob under
// `targets: ["frontend/src"]`) matches no walked path and its rule would be skipped
// without firing once — a ratchet silently disarmed, indistinguishable from a clean scan.
// `compileRules` therefore rejects a rule whose every `include` is unreachable under the
// configured targets with a `CompileError` (the diagnostic names the rule, the glob(s)
// and the targets). Reachability is structural — *can* any path under a target match —
// not existence (does such a file exist right now), so a rule scoped to an uninstalled
// layer still compiles; `--json` reports its live scope as `ruleScopes` (matched-file
// count per rule) so a silently-emptied scope is inspectable.
//
// A rule may also carry an optional `exclude` that removes matching files from the
// rule (in addition to `include`, when both are set). `exclude` is a glob, or an
// array of globs — the file is skipped when ANY of them matches. That is the
// per-archetype ratchet valve: once an archetype's class is closed, its folder is
// excluded from the shared `warn` drain rules, and a per-folder `error` rule (the
// engaged ratchet) is added for the closed API — so the scanner no longer counts a
// closed archetype as an open one. As more archetypes close, the drain rules
// accumulate one exclude glob per closed folder (the array form).
//
// A rule's `pattern` may carry the placeholder `{{unionAliases}}`. Before scanning a file
// the scanner harvests that file's single-line union type-alias NAMES (`type X = "a" | "b"`,
// `type X = 1 | 2`) and substitutes them as an alternation, so a rule can catch a prop typed
// against a local union alias (`size?: EntityAvatarSize`) — the shape a literal-union pattern
// misses entirely. Resolution is deliberately SAME-FILE only: `scanFile` sees one file's text
// and no module graph, which keeps the scanner the zero-dep, no-type-resolution heuristic
// ADR-0003 requires. A file declaring no union alias is skipped by such a rule.
//
// A rule may carry ONE file-level check key in place of `pattern`/`tag` (first key in
// `FILE_CHECKS` order wins; a rule with none of pattern/tag/check key fails to compile):
//   swallowedSlots: [names]  — `findSwallowedSlots`: a prop destructured but never forwarded to
//                              `PageFrame` (only files that mention `PageFrame` are checked).
//   toolbarTabs: true        — `findToolbarTabs`: `Tabs`/`TabsList`/`SegmentedControl` in a
//                              `toolbar={…}` attribute (use `viewSwitch`). Opt-out comment
//                              `// adherence-ok: page-tabs-in-toolbar — <reason>` on the
//                              attribute's line or the line above; the reason is required.
//   toolbarSwitch: true      — same check for a bare `Switch` (use `ToggleField`);
//                              opt-out id `bare-switch-in-toolbar`.
//   bandSelectWidth: true    — `findBandSelectWidth`: a fixed `w-*` on a labelled `SelectTrigger`
//                              (anywhere) or a `SelectField` inside `toolbar={…}` — band selects
//                              are content-fit. Opt-out id `fixed-width-band-select`.
//   handRolledCombobox: true — `findHandRolledCombobox`: a searchable picker built from local
//                              state (open flag, query state, `.filter(`ed options, own
//                              `ArrowDown`/`mousedown` handling) — `ComboboxField`
//                              (`design-baseline/archetypes/raw-combobox`) owns that.
//                              Opt-out id `hand-rolled-combobox`.
//   pageShell: true          — `findPageShellIssues` (RULES.md hard rule 12, one page shell).
//                              Every file the rule's `include` matches must import a
//                              `kind: "page"` archetype shell (`design-baseline/archetypes/<slug>`
//                              or `@/components/archetypes/<slug>`; slugs read from the installed
//                              MANIFEST, see `loadPageShells`) and must not import `PageFrame`
//                              directly. The one waiver is an `archetype-gap: <ticket-slug>`
//                              comment citing a design-baseline archetype-gap ticket; an agent
//                              never writes it. `grandfathered` (repo-root-relative paths) is the
//                              shrink-only ratchet: a listed file is not flagged while it
//                              violates, and is an error once it no longer violates or is no
//                              longer a scanned page file.
//                              `phoneSurface: [<globs>]` (optional) marks the phone surface: such a
//                              file must import exactly one `kind: "phone-page"` shell
//                              (`loadPhoneShells`), no `kind: "page"` shell, and never `PhoneFrame`;
//                              a file outside it importing a phone shell is an error ("phone
//                              archetype on a work-surface page"). With no phone-page archetype in
//                              the MANIFEST every phone file reports no-fit. Waiver and
//                              `grandfathered` behave as above.
//
// A `pattern` rule with `wholeFile: true` matches against the whole file text instead of
// line by line, so it can see a multi-line JSX opening tag (`<PageFrame` on one line,
// `body=` three lines down). The hit is reported at the match's start line.
//
// Usage:  node scripts/lint-design.mjs [--json] [--ci-threshold <n>]
// Config: ADHERENCE_CONFIG=path overrides the default `_adherence.json`.
//
// The module is importable: `compileGlobs`, `compileRules`, `scanFile` and
// `includeReachableUnder` are pure and exported (see scripts/lint-design.test.mjs and
// scripts/lint-design-core.test.mjs). Only `main()` touches argv, the filesystem, stdout
// and the exit code, and it runs only when the file is the entry point — importing it
// scans nothing.

import { existsSync, globSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, matchesGlob, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// A rule failed to compile (a bad `pattern`, or a rule whose `include` globs are all
// unreachable under the configured targets). Carries the already-formatted
// diagnostic `main()` prints; it is thrown instead of exiting so the compiler
// stays a pure function — the exit lives in the CLI, not the compiler. Globs
// never fail here as globs: `node:path`'s `matchesGlob` (stdlib since v22) matches
// them at scan time, so there is nothing to compile — but an `include` set that can
// never intersect a walked path does fail, at compile time.
class CompileError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CompileError';
  }
}

// Normalize a rule's `include` / `exclude` (glob or array of globs, or absent)
// to a string array so the scope check in `scanFile` stays one
// `includes.some(...)` / `excludes.some(...)` against `path.matchesGlob`. The
// globs are matched, not compiled.
function compileGlobs(rule, key) {
  const value = rule[key];
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

// Structural reachability (compile-time guard). Can `glob` — repo-root-relative, the same
// namespace `targets` live in — match ANY path `walk` produces from `targets`: a target
// root (file or dir) named at its top level plus any run of segments beneath? Structural
// means *shape only*: the filesystem is never consulted, so a rule scoped to a
// not-yet-installed layer is reachable (and compiles); the live matched-file count is
// what `--json` reports as `ruleScopes`.
//
// `path.matchesGlob` owns the actual matching (scan time); the guard only asks whether
// a match is *possible*. A glob part is a `**` (spans zero or more whole segments — its
// shape language is every path, so it never disqualifies the glob) or a plain part,
// whose language is one real segment (a non-`*` part is one or more characters; a
// `*`-part matches only if it is non-empty — an empty part would leave a bare `/` and
// not occur in the walked form). Collapse the `**` parts away; the remainder is a
// segment prefix that has to be satisfied by the target's own named segments (then an
// arbitrary tail), and the check is pure string shape: the collapsed glob is reachable
// under a target when it equals the target or sits strictly beneath it.
function includeReachableUnder(glob, targets) {
  const collapsed = glob
    .split('/')
    .filter((part) => part !== '**' && part !== '')
    .join('/');
  if (collapsed === '') return targets.length > 0; // a pure `**` (or `//**`) spans any walked path
  return targets.some((t) => collapsed === t || collapsed.startsWith(`${t}/`));
}

// The placeholder a rule's `pattern` may carry to mean "any union type alias declared in
// THIS file" (see `harvestUnionAliases`). Substituted per scanned file in `scanFile`.
const ALIAS_TOKEN = '{{unionAliases}}';

// Appended to every page-shape hit, whatever message the consumer's config carries: the
// no-fit path (RULES.md hard rule 12, one page shell) and the skill that walks an agent through the choice.
const PAGE_SHELL_HINT =
  'Pick a kind:page archetype — see skill choosing-a-page-archetype (and CHOOSING-A-SURFACE.md). ' +
  'No fit: stop page work and file an archetype-gap ticket in design-baseline, and block the page ticket on it. ' +
  'An agent never adds the `// archetype-gap: <ticket-slug>` waiver; only the operator ships a waived page, by merging it by hand. ' +
  'Otherwise page work stops — never PageFrame alone or a hand-rolled stopgap.';

// Harvest the union type-alias NAMES one file declares — the pre-pass that lets a rule reach
// a prop typed `size?: EntityAvatarSize` instead of an inline `"xs" | "sm"`. Two shapes, both
// recognised by "the alias's FIRST member is a string or numeric literal in union position",
// which is what makes it a union rather than an object/function/mapped type:
//   - inline:     `type X = "a" | "b"` — literal then `|`, same line.
//   - wrapped:    `type X =` alone on its line, first `| "a"` on the NEXT line (what prettier
//                 produces once the members no longer fit).
// Still line-level, not a parser (ADR-0003) — one line of lookahead, no cross-line state. The
// ceiling that remains: a first member sitting TWO or more lines below the `=` (a blank line
// or a comment in between) is not harvested; following that means tracking state across lines,
// which is the parser this scanner is not.
// Names are `\w+`, so they are safe to splice into a regex alternation unescaped.
function harvestUnionAliases(text) {
  const inlineDecl = /^\s*(?:export\s+)?type\s+(\w+)\s*=\s*(?:"[^"]*"|'[^']*'|[0-9]+)\s*\|/;
  const openDecl = /^\s*(?:export\s+)?type\s+(\w+)\s*=\s*$/;
  const firstMember = /^\s*\|\s*("[^"]*"|'[^']*'|[0-9]+)/;
  const names = new Set();
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const inline = inlineDecl.exec(lines[i]);
    if (inline) {
      names.add(inline[1]);
      continue;
    }
    const open = openDecl.exec(lines[i]);
    if (open && firstMember.test(lines[i + 1] ?? '')) names.add(open[1]);
  }
  return [...names];
}

// The swallowed-slot check. Line-level scanning cannot see it (the destructure and the missing
// reference sit lines apart), so it works on the whole file text: find each destructuring
// pattern — `({ a, b }: P)`, `({ a }) =>`, `function X({ a }, ref)`, `const { a } = x` — then
// report every listed slot name whose local binding is not forwarded in the destructuring
// function's own scope (from the destructure to the close of its body). A "reference" is an
// identifier occurrence outside comments, string literals, JSX text (`>name<`), `.name` member
// access, and `name:` / `name?:` / `name=` (type member, object key, JSX attribute name), AND
// either at/after the function's first JSX tag, or before it as an object-literal member (a
// `frameProps = { ...header, toolbar }` forward). A pre-JSX `Boolean(toolbar)` forwards nothing.
// Ceiling (ADR-0003, no parser): a destructure with nested braces (`{ a = {}, toolbar }`) is
// not matched; a `: ReturnType<{…}>` annotation ends the body scope early; the first JSX tag anywhere
// in the function (even a pre-return `.map(i => <Row />)`) opens the "any use counts" region; any use inside the
// JSX (even `dense={Boolean(toolbar)}`) counts as a reference; a slot-named destructure in a
// non-shell callback (`items.map(({ title }) => …)`) in a PageFrame file is checked the same way.
function findSwallowedSlots(text, slots) {
  if (!text.includes('PageFrame')) return [];
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  // Comments and string literals blanked in one pass (strings first, so a `//` inside
  // `"https://…"` is not read as a comment). Offsets and newlines are preserved.
  // A template literal keeps its `${…}` expressions (a slot forwarded as `${title} (${count})` is
  // a reference); a `'` right after a word character is a JSX-text apostrophe, not a string.
  const code = text
    .replace(
      /"(?:\\.|[^"\\\n])*"|(?<!\w)'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      (m) =>
        m[0] === '`' ? m.replace(/(\$\{(?:[^{}]|\{[^{}]*\})*\})|[^\n]/g, (x, expr) => expr ?? ' ') : blank(m),
    )
    // JSX prose (`<EmptyState>No actions yet</EmptyState>`, `{x} and toolbar <b>`) is not a reference:
    // the run after a tag's `>` (not an arrow's `=>`) or an expression's `}`, up to the next `<` / `{`.
    .replace(/(?<=[^=-]>|\})(?!\s*[:,])[^<>{};=()]+(?=[<{])/g, blank);
  const decl =
    /(\(|\b(?:const|let)\s+)\{([^{}]*)\}(?=\s*(?::|=(?!=)|\)\s*(?:=>|\{)|,\s*\w+\??\s*(?::[^,)]*)?\)\s*(?:=>|\{)))/g;
  const hits = [];
  for (const m of code.matchAll(decl)) {
    // The `const { … } =` form is a props destructure only when it reads `props`; a hook result
    // (`const { count } = useSelection()`) is a local value, not a swallowed prop.
    if (m[1] !== '(' && !/^\s*=\s*props\b/.test(code.slice(m.index + m[0].length))) continue;
    const lineStart = code.lastIndexOf('\n', m.index) + 1;
    if (/^\s*(?:export\s+)?(?:type|interface)\b/.test(code.slice(lineStart, m.index))) continue; // a type, not a function
    const members = [];
    let offset = m.index + m[1].length + 1;
    for (const member of m[2].split(',')) {
      const name = /^\s*(\w+)\s*(?::\s*(\w+))?/.exec(member);
      if (name && !member.trim().startsWith('...') && slots.includes(name[1])) {
        members.push({ slot: name[1], local: name[2] ?? name[1], index: offset + member.indexOf(name[1]) });
      }
      offset += member.length + 1;
    }
    if (!members.length) continue;
    // Scope: the rest of the function — past the parameter list, then its body block.
    const isParams = m[1] === '(';
    let i = m.index + m[0].length;
    let depth = isParams ? 1 : 0; // parens still open (params) / brackets of the enclosing block
    let bodyDepth = 0;
    let inBody = !isParams;
    let exprBody = false; // `=> <PageFrame …/>` — no body block, scope runs to the statement end
    let end = code.length;
    for (; i < code.length; i++) {
      const c = code[i];
      if (c === '>' && code[i - 1] === '=' && (!isParams || depth === 0) && !inBody && code.slice(i + 1).search(/\S/) >= 0 && !/^\s*\{/.test(code.slice(i + 1, i + 40))) exprBody = true;
      if ('([{'.includes(c)) {
        depth++;
        if (c === '{' && !inBody && !exprBody && depth === 1) { inBody = true; bodyDepth = depth; }
      } else if (')]}'.includes(c)) {
        depth--;
        if (isParams && depth === 0 && !inBody) continue;
        if (depth < 0 || (inBody && isParams && depth < bodyDepth)) { end = i; break; }
      } else if (c === ';' && isParams && depth === 0) { end = i; break; }
    }
    const scope = code.slice(m.index + m[0].length, end);
    const jsxAt = scope.search(/(?<![\w)\]>])<[A-Za-z]/); // first JSX tag; -1 → no JSX, nothing counts after it
    for (const h of members) {
      const ref = new RegExp(`(?<![\\w.>])${h.local}(?![\\w<]|\\??:|=[^=])`, 'g');
      const used = [...scope.matchAll(ref)].some((r) => {
        if (jsxAt >= 0 && r.index >= jsxAt) return true;
        // Before the JSX: only an object-literal member (`{ toolbar }`, `, toolbar,`, `key: toolbar`) is a
        // forward (matrix-grid builds `frameProps` that way); `Boolean(toolbar)` is a use that forwards nothing.
        const prev = scope.slice(0, r.index).trimEnd().slice(-1);
        const next = scope.slice(r.index + h.local.length).trimStart()[0];
        return prev === ':' || ((prev === '{' || prev === ',') && (next === ',' || next === '}'));
      });
      if (!used) hits.push(h);
    }
  }
  return hits.map((h) => {
    const before = text.slice(0, h.index).split('\n');
    return { slot: h.slot, line: before.length, col: before.at(-1).length + 1 };
  });
}

// Report every `toolbar={…}` JSX attribute whose braced expression holds a `<Tabs` / `<TabsList` /
// `<SegmentedControl` element. Those are one-of-N page-switching controls: in the toolbar band they
// land in the mobile filter sheet clipped — they belong in `viewSwitch` (PLACEMENT.md). Comments and
// strings are blanked first so a brace in either cannot unbalance the match.
// Ceiling (ADR-0003, no parser): a toolbar built outside the attribute (`const bar = <Tabs/>` then
// `toolbar={bar}`) is not seen; a tab group that genuinely scopes the body is flagged the same way.
function findToolbarTabs(text, tags = 'Tabs|TabsList|SegmentedControl', ruleId = 'page-tabs-in-toolbar') {
  const code = text.replace(
    /"(?:\\.|[^"\\\n])*"|(?<!\w)'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
    (m) => m.replace(/[^\n]/g, ' '),
  );
  const hits = [];
  for (const m of code.matchAll(/\btoolbar=\{/g)) {
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < code.length && depth; i++) depth += code[i] === '{' ? 1 : code[i] === '}' ? -1 : 0;
    if (depth) continue; // unbalanced braces — never scan to EOF
    const tab = new RegExp(`<(${tags})(?=[\\s/>])`).exec(code.slice(m.index, i));
    if (!tab) continue;
    // Opt-out: `adherence-ok: page-tabs-in-toolbar — <reason>` on the `toolbar=` line or the line
    // above, for a tab group that genuinely scopes the body. The reason is mandatory.
    const attrLine = text.slice(0, m.index).split('\n').length;
    const lines = text.split('\n');
    if (lines.slice(Math.max(0, attrLine - 2), attrLine).some((l) => new RegExp(`adherence-ok:\\s*${ruleId}\\s*[—–:-]+\\s*\\S`).test(l))) continue;
    const before = text.slice(0, m.index + tab.index).split('\n');
    hits.push({ tag: tab[1], line: before.length, col: before.at(-1).length + 1 });
  }
  return hits;
}

// Report a fixed width (`w-44`, `size-…`; not `w-auto|fit|full|min|max`, not breakpoint-prefixed —
// the `hasWidthClass` rule in src/components/ui/toolbar-band.tsx) on a band select: any
// `<SelectTrigger … label=…>` (the joined label exists only for the band, so the tag is band-scoped
// wherever the file builds it) or an app's own `<…Select label=…>` wrapper (`ReportSelect`), and a
// `<SelectField>` inside a `toolbar={…}` attribute (it also stacks its label in forms). Without a
// width the trigger is content-fit: sized to its widest option. Read from the original text at the
// blanked code's offsets (blanking hides the class string). Opt-out for a deliberate fixed box:
// `adherence-ok: fixed-width-band-select — <reason>` on the tag's line or the line above.
// Ceiling (ADR-0003, no parser): a width in an expression (`className={width}`) is not seen.
const FIXED_WIDTH = /(^|\s)(?:w|size)-(?!(?:auto|fit|full|min|max)(?:\s|$))\S+/;
function findBandSelectWidth(text) {
  const code = text.replace(
    /"(?:\\.|[^"\\\n])*"|(?<!\w)'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
    (m) => m.replace(/[^\n]/g, ' '),
  );
  // [start, end) of every toolbar={…} attribute
  const toolbars = [];
  for (const m of code.matchAll(/\btoolbar=\{/g)) {
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < code.length && depth; i++) depth += code[i] === '{' ? 1 : code[i] === '}' ? -1 : 0;
    if (!depth) toolbars.push([m.index, i]);
  }
  const lines = text.split('\n');
  const hits = [];
  for (const m of code.matchAll(/<(SelectTrigger|SelectField|[A-Z]\w*Select)(?=[\s/>])/g)) {
    // the opening tag ends at the first `>` outside braces
    let depth = 0;
    let i = m.index + m[0].length;
    for (; i < code.length && !(code[i] === '>' && depth === 0); i++) depth += code[i] === '{' ? 1 : code[i] === '}' ? -1 : 0;
    const tag = code.slice(m.index, i);
    const inBand = m[1] === 'SelectField' ? toolbars.some(([s, e]) => m.index > s && m.index < e) : /\slabel=/.test(tag);
    if (!inBand) continue;
    const cls = /\sclassName=/.exec(tag);
    if (!cls) continue;
    // the class attribute's string literals, up to the next attribute
    const rest = text.slice(m.index + cls.index, i);
    const attr = rest.slice(0, (/\s[A-Za-z-]+=/.exec(rest.slice(11)) ?? { index: rest.length }).index + 11);
    if (![...attr.matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].some((s) => FIXED_WIDTH.test(s[1] ?? s[2] ?? s[3]))) continue;
    const line = text.slice(0, m.index).split('\n').length;
    if (lines.slice(Math.max(0, line - 2), line).some((l) => /adherence-ok:\s*fixed-width-band-select\s*[—–:-]+\s*\S/.test(l))) continue;
    hits.push({ tag: m[1], line, col: text.slice(0, m.index).split('\n').at(-1).length + 1 });
  }
  return hits;
}

// Report a hand-rolled combobox: one file holding an open-flag `useState`, a search-query
// `useState`, a `.filter(` whose call (or the two lines above it) references that query, and popup plumbing of its own
// (an `ArrowDown` key branch or a `mousedown` outside-click listener). All four must co-occur:
// open + query + filter alone is also a list page with a search box and a dialog. Reported at
// the `.filter(` line. Opt-out: `adherence-ok: hand-rolled-combobox — <reason>` anywhere in the file.
// Ceiling (ADR-0003, no parser): a hand-roll that splits state and list across files, or has
// neither keyboard nor outside-click handling, is not seen; state names outside the two
// name lists below are not recognised.
function findHandRolledCombobox(text) {
  if (/adherence-ok:\s*hand-rolled-combobox\s*[—–:-]+\s*\S/.test(text)) return [];
  const state = (names) =>
    [...text.matchAll(/const\s*\[\s*(\w+)\s*,\s*set\w+\s*\]\s*=\s*(?:React\.)?useState\b/g)]
      .map((m) => m[1])
      .filter((n) => names.test(n));
  const opens = state(/^(?:is)?(?:open|expanded|show(?:List|Dropdown|Options|Results|Suggestions)?)$/i);
  const queries = state(/(?:search|query|filter(?:Text)?|term)$/i);
  if (!opens.length || !queries.length) return [];
  if (!/["']ArrowDown["']|["']mousedown["']/.test(text)) return [];
  const hits = [];
  for (const m of text.matchAll(/\.filter\(/g)) {
    // The filter's own call: from `(` to its matching `)`.
    let depth = 1;
    let i = m.index + m[0].length;
    for (; i < text.length && depth; i++) depth += text[i] === '(' ? 1 : text[i] === ')' ? -1 : 0;
    // The call plus the two lines above it: hand-rolls often derive `const q = search.toLowerCase()`
    // right before filtering on `q`.
    const lineStart = text.lastIndexOf('\n', text.lastIndexOf('\n', text.lastIndexOf('\n', m.index) - 1) - 1);
    const call = text.slice(Math.max(0, lineStart), i);
    if (!queries.some((q) => new RegExp(`\\b${q}\\b`).test(call))) continue;
    const before = text.slice(0, m.index).split('\n');
    hits.push({ line: before.length, col: before.at(-1).length + 1 });
  }
  return hits;
}

// The slugs of every archetype of one `kind` in the design-baseline MANIFEST (`page`: the shells a
// page may render; `phone-page`: the phone shells). Resolution order: the rule's `manifest` path (repo-root-relative), then the
// installed package (`node_modules/design-baseline/…`, what a consumer's vendored copy of this
// script reads), then the MANIFEST beside this script (the donor itself, or the script run
// from the package). The installed package wins over the script-relative one because a
// consumer's own `docs/archetypes/MANIFEST.json` (brickshop-manager keeps local rows there)
// is not the donor's. Returns null when no MANIFEST is found.
function loadShellSlugs(root, manifestPath, kind) {
  const candidates = manifestPath
    ? [join(root, manifestPath)]
    : [
        join(root, 'node_modules/design-baseline/docs/archetypes/MANIFEST.json'),
        fileURLToPath(new URL('../docs/archetypes/MANIFEST.json', import.meta.url)),
      ];
  const found = candidates.find((c) => existsSync(c));
  if (!found) return null;
  return JSON.parse(readFileSync(found, 'utf8')).archetypes.filter((a) => a.kind === kind).map((a) => a.slug);
}
const loadPageShells = (root, manifestPath) => loadShellSlugs(root, manifestPath, 'page');
// The `kind: "phone-page"` slugs — the shells a `phoneSurface` file renders. Same resolution
// order as `loadPageShells`; `[]` (not null) when none ship yet, so every phone file reports no-fit.
const loadPhoneShells = (root, manifestPath) => loadShellSlugs(root, manifestPath, 'phone-page') ?? [];

// The page-shape check (`pageShell` rule). Returns hits `{ line, col, problem }` for one page
// file: no `kind: "page"` shell import, a direct `PageFrame` import, or a malformed
// `archetype-gap:` waiver. A well-formed waiver clears the file entirely — the page is parked
// on its gap ticket, not judged.
// ponytail: the waiver's slug is checked for shape only (kebab-case), not that it names an OPEN
// design-baseline ticket — that needs the network or the donor's backlog, and a lint stays
// offline (ADR-0003). Upgrade path: a CI step that resolves the slug against
// docs/backlog/ on design-baseline's origin/main.
// Ceiling (no parser): imports are matched by text, so a commented-out import still counts,
// and a namespace import (`import * as L from 'design-baseline/layout'` then `<L.PageFrame>`)
// is not seen as a PageFrame import.
// `phoneShells` (the `kind: "phone-page"` slugs) and `isPhone` (the file matches the rule's
// `phoneSurface` globs) add the phone-surface check: a phone file renders exactly one phone
// shell, no page shell, never `PhoneFrame`; any other file must not import a phone shell.
// `readLocal(spec)` (optional) returns the text of the local module a relative import names, or
// null: a work-surface page with no direct shell passes when one of its local imports
// is a module that itself imports exactly one `kind: "page"` / `kind: "phone-page"` shell (server `page.tsx` + client
// `*-screen.tsx`). One level only, no recursion.
// ponytail: an import that is not the rendered component still counts. Upgrade path: parse the
// default export and follow only the component it renders.
function findPageShellIssues(text, pageShells, phoneShells = [], isPhone = false, readLocal = null) {
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  const gap = /archetype-gap:[ \t]*(\S*)/.exec(text);
  if (gap) {
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gap[1])
      ? []
      : [{ line: lineOf(gap.index), col: 1, problem: 'waiver `archetype-gap:` must name a design-baseline archetype-gap ticket slug (`archetype-gap: <kebab-case-slug>`)' }];
  }
  const hits = [];
  let authCard = false;
  let appShell = false;
  for (const m of text.matchAll(/\bimport\s+(?!type\b)[^;]*?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    if (/(?:^|[\s,])PageFrame\b(?!\w)/.test(m[1])) {
      hits.push({ line: lineOf(m.index), col: 1, problem: 'direct `PageFrame` import — PageFrame is the frame the shells render through, never a page\'s choice' });
    }
    if (/(?:^|[\s,])AppShell\b(?!\w)/.test(m[1])) appShell = true;
    if (/(?:^|,)\s*AuthCard\b(?!\w)/.test(m[1]) && /^(?:design-baseline\/layout|@\/components\/layout\/AuthCard)$/.test(m[2])) authCard = true;
  }
  const phoneImports = phoneShells.length
    ? new Set([...text.matchAll(new RegExp(`from\\s*['"](?:design-baseline|@/components)/archetypes/(${phoneShells.join('|')})(?:/[^'"]*)?['"]`, 'g'))].map((m) => m[1]))
    : new Set();
  const shell = new RegExp(`from\\s*['"](?:design-baseline|@/components)/archetypes/(?:${pageShells.join('|')})(?:/[^'"]*)?['"]`);
  // An off-app centered-card page (sign-in, not-authorized, 404) takes `AuthCard` as its shell
  // (RULES hard rule 12). Only when the page has no in-app chrome: `AuthCard` is also an admin
  // wall inside `AppShell` content, and that use must not stand in for an archetype shell.
  // ponytail: text match on named imports, no parser (same ceiling as above): a default
  // `import AppShell from …` is not seen, and "off-app" is read from this file's imports alone,
  // so a page in an AppShell layout route that renders only an AuthCard wall passes. Upgrade
  // path: resolve the route's layout file if such a page turns up.
  if (isPhone) {
    for (const m of text.matchAll(/\bimport\s+(?!type\b)[^;]*?\{([^}]*)\}\s*from/g)) {
      if (/(?:^|[\s,])PhoneFrame\b(?!\w)/.test(m[1])) hits.push({ line: lineOf(m.index), col: 1, problem: 'direct `PhoneFrame` import — PhoneFrame is the frame the phone shells render through, never a page\'s choice' });
    }
    if (shell.test(text)) hits.push({ line: 1, col: 1, problem: 'on the phone surface imports a `kind: "page"` shell — a phone-surface page renders a phone archetype only' });
    if (!phoneShells.length) {
      hits.push({ line: 1, col: 1, problem: 'on the phone surface has no `kind: "phone-page"` archetype to render — none ships yet (no fit)' });
    } else if (!phoneImports.size) {
      hits.push({ line: 1, col: 1, problem: `on the phone surface imports no \`kind: "phone-page"\` archetype shell (one of: ${phoneShells.join(', ')})` });
    } else if (phoneImports.size > 1) {
      hits.push({ line: 1, col: 1, problem: `on the phone surface imports ${phoneImports.size} phone shells (${[...phoneImports].join(', ')}) — exactly one` });
    }
    return hits;
  }
  if (phoneImports.size) {
    hits.push({ line: 1, col: 1, problem: `imports a phone archetype on a work-surface page (${[...phoneImports].join(', ')}) — phone shells belong only to \`phoneSurface\` files` });
  }
  const shellG = new RegExp(`from\\s*['"](?:design-baseline|@/components)/archetypes/(${[...pageShells, ...phoneShells].join('|')})(?:/[^'"]*)?['"]`, 'g');
  const viaLocal = readLocal && [...text.matchAll(/\bfrom\s*['"](\.{1,2}\/[^'"]*)['"]/g)].some((m) => {
    const sub = readLocal(m[1]);
    return sub != null && new Set([...sub.matchAll(shellG)].map((x) => x[1])).size === 1;
  });
  if (!shell.test(text) && !viaLocal && !(authCard && !appShell)) {
    hits.unshift({ line: 1, col: 1, problem: `imports no \`kind: "page"\` archetype shell (one of: ${pageShells.join(', ')})` });
  }
  return hits;
}

// File-level checks, keyed by the rule field that selects them. `(text, rule, fileRel)` returns
// `[{ line, col, message }]`; `rule` is the config rule plus `pageShells`. Adding a check =
// one entry here plus its `find*` function. Key order is the precedence when a rule sets two.
const toolbarCheck = (tag, optOut) => (text, rule) =>
  findToolbarTabs(text, ...(tag ? [tag, optOut] : [])).map(({ tag: t, line, col }) => ({ line, col, message: `\`<${t}>\` inside \`toolbar\`. ${rule.message}` }));
const FILE_CHECKS = {
  swallowedSlots: (text, rule) =>
    findSwallowedSlots(text, rule.swallowedSlots).map(({ slot, line, col }) => ({ line, col, message: `\`${slot}\` is destructured but never forwarded to PageFrame. ${rule.message}` })),
  toolbarTabs: toolbarCheck(),
  pageShell: (text, rule, fileRel, readLocal) => {
    const issues = findPageShellIssues(text, rule.pageShells, rule.phoneShells, (rule.phoneSurface ?? []).some((g) => matchesGlob(fileRel, g)), readLocal);
    if ((rule.grandfathered ?? []).includes(fileRel)) {
      return issues.length ? [] : [{ line: 1, col: 1, message: `grandfathered page now renders a page shell — remove it from \`grandfathered\` (the list only shrinks). ${rule.message}` }];
    }
    return issues.map(({ line, col, problem }) => ({ line, col, message: `Page ${problem}. ${PAGE_SHELL_HINT} ${rule.message}` }));
  },
  handRolledCombobox: (text, rule) => findHandRolledCombobox(text).map(({ line, col }) => ({ line, col, message: rule.message })),
  toolbarSwitch: toolbarCheck('Switch', 'bare-switch-in-toolbar'),
  bandSelectWidth: (text, rule) =>
    findBandSelectWidth(text).map(({ tag, line, col }) => ({ line, col, message: `\`<${tag}>\` in a toolbar band carries a fixed width class. ${rule.message}` })),
};

// The ratchet's other half: a `grandfathered` entry that is not a scanned, in-scope page file
// (renamed, deleted, typo, outside the glob) must leave the list too, or it sits there unread.
// `fileRels` is every walked file. Returns violations in `scanFile`'s shape.
function staleGrandfathered(compiled, fileRels) {
  return compiled
    .filter((c) => c.checkKey === 'pageShell')
    .flatMap(({ label, severity, includes, excludes, grandfathered }) =>
      grandfathered
        .filter(
          (f) =>
            !fileRels.includes(f) ||
            (includes.length && !includes.some((inc) => matchesGlob(f, inc))) ||
            excludes.some((ex) => matchesGlob(f, ex)),
        )
        .map((f) => ({
          file: f,
          line: 1,
          col: 1,
          rule: label,
          severity,
          message: `grandfathered entry is not a scanned page file under this rule's include — remove it from \`grandfathered\` (the list only shrinks).`,
        })),
    );
}

// Compile every rule once. `pattern` is used verbatim; a `tag` rule matches a bare lowercase
// element — `<tag` immediately followed by whitespace, `/`, or `>` — case-sensitive (no `i`
// flag) so the capitalized DS primitive `<Button>` is not a hit.
// `include` / `exclude` are carried through as plain glob strings (`matchesGlob` owns
// matching at scan time). Throws `CompileError` on a bad pattern.
//
// `targets` (the config's `targets` list, repo-root-relative path roots) enables the
// reachability guard: every `include` glob must be structurally reachable under at least
// one configured target, or the rule can match nothing and the ratchet is silently
// disarmed. `scanFile` applies the rule when ANY include matches, so one reachable entry
// is enough and a partially reachable array still compiles. `exclude` is never guarded —
// a no-match `exclude` just removes nothing. When `targets` is omitted the guard is
// skipped — core-level tests of the compile/scan semantics carry no target context; the
// CLI always passes the config's `targets`.
//
// `pageShells` (the `kind: "page"` slugs, see `loadPageShells`) is required when any rule
// carries `pageShell: true` — without it the rule could not tell a shell import from any
// other, so it fails to compile rather than flagging every page.
function compileRules(rules, targets, pageShells, phoneShells = []) {
  return rules.map((rule) => {
    if (rule.pageShell && !pageShells?.length) {
      throw new CompileError(
        `lint:design — rule ${rule.id}: no \`kind: "page"\` archetype list — install design-baseline ` +
          `(node_modules/design-baseline/docs/archetypes/MANIFEST.json) or set the rule's \`manifest\` path.`,
      );
    }
    const checkKey = Object.keys(FILE_CHECKS).find((k) => rule[k]);
    if (!checkKey && rule.pattern === undefined && !rule.tag) {
      throw new CompileError(
        `lint:design — rule ${rule.id}: needs a \`pattern\`, a \`tag\`, or one of the file-check keys ${Object.keys(FILE_CHECKS).join(', ')}.`,
      );
    }
    const source = checkKey ? null : (rule.pattern ?? `<${rule.tag}(?=[\\s/>]|$)`);
    // A `{{unionAliases}}` pattern cannot be compiled once — its alternation is per-file — so
    // it is carried as `aliasSource` and compiled in `scanFile`. Validate it here anyway (with
    // a stand-in name) so a bad pattern still fails at compile time, like every other rule.
    const aliasSource = source?.includes(ALIAS_TOKEN) ? source : null;
    let re = null;
    if (source) {
      try {
        re = new RegExp(aliasSource ? aliasSource.replaceAll(ALIAS_TOKEN, 'A') : source, 'g');
      } catch (err) {
        throw new CompileError(`lint:design — rule ${rule.id}: bad pattern /${source}/: ${err.message}`);
      }
    }
    const includes = compileGlobs(rule, 'include');
    if (targets && includes.length && !includes.some((glob) => includeReachableUnder(glob, targets))) {
      throw new CompileError(
        `lint:design — rule ${rule.id}: unreachable include glob(s) ${includes.join(', ')} — ` +
          `no path under targets ${JSON.stringify(targets)} can match; the rule would be skipped ` +
          `without firing, reading as a clean scan. Prefix the glob with the target root ` +
          `(e.g. a "src/..." glob under targets: ["frontend/src"]) or scope it to a ` +
          `configured target.`,
      );
    }
    // `phoneSurface` files are in scope even when `include` (the work-surface glob) misses them.
    const phoneGlobs = rule.pageShell ? compileGlobs(rule, 'phoneSurface') : [];
    if (targets && phoneGlobs.length && !phoneGlobs.some((glob) => includeReachableUnder(glob, targets))) {
      throw new CompileError(
        `lint:design — rule ${rule.id}: unreachable phoneSurface glob(s) ${phoneGlobs.join(', ')} — ` +
          `no path under targets ${JSON.stringify(targets)} can match; phone pages would go unscanned.`,
      );
    }
    return {
      re,
      aliasSource,
      label: rule.tag ? `<${rule.tag}>` : rule.id,
      severity: rule.severity === 'error' ? 'error' : 'warn',
      message: rule.message,
      checkKey,
      check: checkKey ? (text, fileRel, readLocal) => FILE_CHECKS[checkKey](text, { ...rule, pageShells, phoneShells, phoneSurface: phoneGlobs }, fileRel, readLocal) : null,
      wholeFile: Boolean(rule.wholeFile),
      grandfathered: rule.grandfathered ?? [],
      includes: includes.length ? [...includes, ...phoneGlobs] : includes,
      excludes: compileGlobs(rule, 'exclude'),
    };
  });
}

// Run the compiled rules against one file's text and return its violations (an empty list
// when every rule is out of scope or finds nothing). `fileRel` must be repo-root-relative,
// as the include/exclude globs are. One violation per per-line per-match hit:
// `{ file, line, col, rule, severity, message }`. The scan lives here so the CLI stays a
// thin caller and the core is unit-testable without a repo tree.
function scanFile(fileRel, text, compiled, readLocalFile = null) {
  const violations = [];
  const lines = text.split('\n');
  // The union-type-alias pre-pass: harvested once per file, and only when some rule asks for
  // it (`{{unionAliases}}`), so a config without such a rule pays nothing.
  const aliases = compiled.some((c) => c.aliasSource) ? harvestUnionAliases(text) : [];
  for (const { re: compiledRe, aliasSource, label, severity, message, check, wholeFile, includes, excludes } of compiled) {
    // No `include` (or a rule whose `include` list is empty) matches every walked file;
    // with one or more `include` globs the rule applies only when ANY of them matches.
    // The scope globs are matched by `path.matchesGlob` (stdlib since v22) — `**` spans
    // any run of segments (including none), `*` matches within one, and a `.` is
    // a literal.
    if (includes.length && !includes.some((inc) => matchesGlob(fileRel, inc))) continue;
    if (excludes.some((ex) => matchesGlob(fileRel, ex))) continue; // excluded closed archetype
    // A `{{unionAliases}}` rule is compiled here, against THIS file's harvested alias names.
    // No union alias in the file means the rule can match nothing — skip it.
    if (aliasSource && !aliases.length) continue;
    let hits;
    if (check) {
      hits = check(text, fileRel, readLocalFile && ((spec) => readLocalFile(fileRel, spec)));
    } else {
      const re = aliasSource ? new RegExp(aliasSource.replaceAll(ALIAS_TOKEN, aliases.join('|')), 'g') : compiledRe;
      re.lastIndex = 0; // the `g` flag makes `matchAll` index-sensitive — don't leak state
      hits = wholeFile
        ? [...text.matchAll(re)].map((m) => {
            const before = text.slice(0, m.index);
            return { line: before.split('\n').length, col: m.index - before.lastIndexOf('\n') };
          })
        : lines.flatMap((l, i) => [...l.matchAll(re)].map((m) => ({ line: i + 1, col: m.index + 1 })));
    }
    for (const { line, col, message: msg = message } of hits) {
      violations.push({ file: fileRel, line, col, rule: label, severity, message: msg });
    }
  }
  return violations;
}

// Fs-backed `readLocalFile`: resolves a relative import spec against the importing file.
function readLocalFromDisk(root) {
  return (fileRel, spec) => {
    const base = join(root, dirname(fileRel), spec);
    for (const c of [base, `${base}.tsx`, `${base}.ts`, join(base, 'index.tsx'), join(base, 'index.ts')]) {
      try {
        if (statSync(c).isFile()) return readFileSync(c, 'utf8');
      } catch {}
    }
    return null;
  };
}

function main() {
  const args = process.argv.slice(2);
  const jsonMode = args.includes('--json') || args.includes('--json-output');
  const ciThresholdIdx = args.indexOf('--ci-threshold');
  let ciThreshold = null;
  if (ciThresholdIdx !== -1 && ciThresholdIdx + 1 < args.length) {
    ciThreshold = parseInt(args[ciThresholdIdx + 1], 10);
    if (isNaN(ciThreshold)) {
      console.error('lint:design — --ci-threshold requires a number');
      process.exit(2);
    }
  }

  const root = process.cwd();
  const CONFIG = process.env.ADHERENCE_CONFIG || '_adherence.json';

  let config;
  try {
    config = JSON.parse(readFileSync(join(root, CONFIG), 'utf8'));
  } catch (err) {
    console.error(`lint:design — cannot read ${CONFIG}: ${err.message}`);
    process.exit(2);
  }

  const targets = config.targets?.length ? config.targets : ['src'];
  const rules = config.rules ?? [];

  const pageShells = rules.some((r) => r.pageShell)
    ? loadPageShells(root, rules.find((r) => r.pageShell).manifest)
    : null;
  const phoneShells = rules.some((r) => r.pageShell)
    ? loadPhoneShells(root, rules.find((r) => r.pageShell).manifest)
    : [];

  let compiled;
  try {
    compiled = compileRules(rules, targets, pageShells, phoneShells);
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }

  // One globSync per target: `**` descends, the excludes replace the walk's
  // `node_modules`/dotfile skips. globSync returns target-dir-relative paths —
  // joined absolute under root, the form `walk` produced; the `relative(root,
  // file)` below renders each the root-relative form `scanFile`'s include/
  // exclude globs expect. A target naming a missing dir yields [] rather than
  // throwing (globSync skips non-matching patterns), so a consumer missing any
  // target root is skipped silently; the sort keeps the file list (and the
  // per-file scan order below) deterministic across filesystems — the walk's
  // order was an accident of readdir(3) on each tree.
  const files = targets
    .flatMap((t) =>
      globSync(
        '**/*.{ts,tsx}',
        { cwd: join(root, t), exclude: ['**/node_modules/**', '**/.*/**'] },
      ).map((rel) => join(root, t, rel)),
    )
    .sort((a, b) => a.localeCompare(b));

  const allViolations = files.map((file) => ({
    fileRel: relative(root, file),
    violations: scanFile(relative(root, file), readFileSync(file, 'utf8'), compiled, readLocalFromDisk(root)),
  }));
  const stale = staleGrandfathered(compiled, allViolations.map(({ fileRel }) => fileRel));
  const violations = [...allViolations.flatMap(({ violations }) => violations), ...stale];
  const warnings = violations.filter((v) => v.severity === 'warn').length;
  const errors = violations.filter((v) => v.severity === 'error').length;

  // Per-rule live scope: how many walked files each rule actually applies to (include
  // matched, excluding `exclude`-matched files; an unscoped rule's scope is every file).
  // A scoped rule reporting 0 sits at a layer that is not installed right now — the
  // reachability guard keeps the config honest at compile time; this keeps the live tree
  // honest at scan time.
  const fileRels = [...new Set(allViolations.map(({ fileRel }) => fileRel))];
  const ruleScopes = compiled.map(({ label, includes, excludes }) => ({
    rule: label,
    files: fileRels.filter(
      (r) =>
        (!includes.length || includes.some((inc) => matchesGlob(r, inc))) &&
        !excludes.some((ex) => matchesGlob(r, ex)),
    ).length,
  }));

  if (jsonMode) {
    const result = {
      violations,
      summary: { files: files.length, warnings, errors },
      ruleScopes,
    };
    process.stdout.write(JSON.stringify(result) + '\n');
  } else {
    for (const v of violations) {
      console.log(`${v.file}:${v.line}:${v.col}  ${v.severity}  ${v.rule}  ${v.message}`);
    }
    const summary = `lint:design — ${files.length} file(s) scanned, ${warnings} warning(s), ${errors} error(s)`;
    if (errors) {
      console.error(`\n${summary}`);
    } else {
      console.log(`\n${summary}`);
    }
  }

  if (ciThreshold !== null && (warnings + errors) > ciThreshold) {
    process.exit(1);
  }
  if (errors) {
    process.exit(1);
  }
  process.exit(0);
}

// Node resolves the main module (import.meta.url) to its realpath, so a
// symlinked invocation must resolve process.argv[1] the same way or this
// guard silently never fires (ADR-0005 consumers vendor the runner via a
// symlink).
if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  main();
}

export { compileGlobs, compileRules, scanFile, findSwallowedSlots, findToolbarTabs, findHandRolledCombobox, findBandSelectWidth, findPageShellIssues, loadPageShells, loadPhoneShells, staleGrandfathered, harvestUnionAliases, includeReachableUnder, CompileError };

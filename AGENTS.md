# AI Agent Guidelines (AGENTS.md)

## Commands & Tasks

- `pnpm typegen` generates route types
- `pnpm exec vp run pre_commit` formats and fixes code, and runs all checks (types, linting, tests etc.)
- `pnpm check:test:units` runs unit tests
- `pnpm check:test:e2e` runs e2e tests

## Coding Standards & Guidelines

### Layout Components

Do not define raw flex/grid containers manually if the layout components in `src/layouts/Box.tsx` suffice:

- `<Col>`: Vertical flexbox layout
- `<Row>`: Horizontal flexbox layout
- `<Box>`: Standard styled div block

For Box props, edit `src/layouts/box.config.ts` and run `pnpm gen:box` to regenerate `src/layouts/Box.gen.tsx`. `pnpm check:box` checks that the generated file is current.

### Interactive Components

Build interaction (popovers, menus, dialogs, single or multiple choice, tabs, etc.) from Base UI (`@base-ui/react`), whose docs ship in `node_modules/@base-ui/react/docs/`. Keep a native element when it fully handles the interaction and the Base UI part would only add styling work, as with `<input type='range'>`.

Style parts by spreading `stylex.props(...)` on them. A part's `render` prop takes a plain element (`<div />`, `<RadioGroup />`); nest `<Row>`/`<Col>` inside instead, because `Box` overrides the `className` Base UI injects.

### Text

All natural-language text the site renders, including `aria-label`, `title`, `alt` and document titles, comes from content-collections (`content/`) or from messages built with `createMessages` (`src/messages.ts`). Never write such text as a literal in components. Interpolated messages are functions: `(_ctx, value: T) => string`.

### Tests

E2E specs (`spec/`) locate elements by the natural-language text users perceive, preferring in order: ARIA role (`getByRole`, with an accessible name when needed), then `aria-label` (`getByLabel`), then visible text (`getByText`). CSS selectors are a last resort for structure no role exposes.

Component tests assert message keys, never wording: under Vitest (`MODE === 'test'`) `createMessages` uses `dumper()`, so each message renders as `JSON.stringify([locale, key, ...args])`, e.g. `["en","classicPalette",208]`.

Proper names that are never translated, such as service or brand names, are data rather than natural language: keep them in a data module next to the values they label, not in messages.

### Styling palette

The palette controls are available in production after visiting the unlisted `/dev` Markdown sampler. Activation and selections persist across client navigation. Direct home visits do not load the controls or their font stylesheets. Keep the controls and their data behind the dynamic import in `StylingPalette.tsx`. Their private StyleX rules use scoped runtime injection in `vite.config.ts` so they are absent from the initial site stylesheet. The development server activates the controls by default. Pages with `listed: false` are omitted from header navigation.

### Development-only Code

Put dev-only UI in a `*.dev.tsx` module and load it with `lazy(() => import(...))` behind `import.meta.env.DEV`. Put dev-only data and messages in a `*.dev.ts` module, imported only from other dev modules. Production builds stub `*.dev.ts` and `*.dev.tsx` modules (see `stubDevModules` in `vite.config.ts`), which keeps their StyleX rules and dev-only strings or data out of the build; an `import.meta.env.DEV` branch alone still ships them. Tokens used only by dev modules go in a `dev*.stylex.ts` file under `src/layouts/tokens/`, imported only from dev modules and not feeding `box.config.ts`, so they stay out of the build.

## React

We use React compiler. **NEVER** use `useMemo` or `useCallback`.

## Boundaries & Guardrails

- **DO NOT** use default CSS selectors or add raw styles outside of StyleX, except when defining styles in layout reset/reset.css.
- **ALWAYS** take continuous values (lengths, sizes, spacing, radii, border widths, z-indices, colors, durations, font sizes and weights) from the StyleX tokens in `src/layouts/tokens/`; when none fits, add a token there (then run `pnpm gen:box` if the file feeds `box.config.ts`). Keywords (`flex-start`, `auto`, `none`, `inherit`), the neutral values `0` and `100%`, and CSS functions such as `calc()` stay inline, but the values inside the functions are tokens. The styles `StylingPalette` (`src/features/StylingPalette.tsx`) injects into the page, such as palette colors, pattern backgrounds and computed tints, are a dev experiment and take raw values freely; its own controls UI (`StylingPaletteControls.tsx` and the parts it uses: `controlParts.tsx`, `FontSelect.tsx`, `PaletteSelect.tsx`) follows this rule.
- **ALWAYS** run `pnpm exec vp run pre_commit`.

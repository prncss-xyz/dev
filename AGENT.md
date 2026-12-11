# AI Agent Guidelines (AGENT.md)

## Commands & Tasks

- `pnpm typegen` generates route types
- `pnpm exec vp run pre_commit` formats and fixes code, and runs all checks (types, linting, tests etc.)
- `pnpm check:test` runs tests

## Coding Standards & Guidelines

### CSS & Styling

see `/docs/stylex-authoring.md`

### Layout Components

Do not define raw flex/grid containers manually if the layout components in `src/layouts/Box.tsx` suffice:

- `<Col>`: Vertical flexbox layout
- `<Row>`: Horizontal flexbox layout
- `<Box>`: Standard styled div block

### Text

All natural-language text the site renders, including `aria-label`, `title`, `alt` and document titles, comes from content-collections (`content/`) or from messages built with `createMessages` (`src/messages.ts`). Never write such text as a literal in components. Interpolated messages are functions: `(_ctx, value: T) => string`.

Proper names that are never translated, such as service or brand names, are data rather than natural language: keep them in a data module next to the values they label, not in messages.

## React

We use React compiler. **NEVER** use `useMemo` or `useCallback`.

## Boundaries & Guardrails

- **DO NOT** use default CSS selectors or add raw styles outside of StyleX, except when defining styles in layout reset/reset.css.
- **ALWAYS** run `pnpm exec vp run pre_commit`.

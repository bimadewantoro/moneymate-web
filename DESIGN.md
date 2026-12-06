# MoneyMate Design System

MoneyMate uses a warm, lightly playful finance UI with a navy-and-green identity. The official MoneyMate logo remains the navigation brand mark; Mochi the Money Cat is a separate companion used in contextual product moments. The interface should make everyday money review feel clear and non-judgmental; playful details support the task and never obscure financial information.

## Visual direction

- **Surfaces:** warm ivory canvas with near-white cards and soft, low-contrast borders.
- **Primary identity:** navy/blue and green gradient, with the established blue-green pairing reserved for primary actions and balance highlights.
- **Supporting accents:** sunny yellow, mint, coral, and lavender for small emphasis, progress, and illustration.
- **Shape:** 12–16px card and control radii, with pill shapes reserved for compact chips and selected actions. Use one clear elevation treatment rather than stacking borders and large shadows.
- **Mochi:** the cat mascot is an inline SVG (`src/components/mascot/CatMascot.tsx`) with happy, excited, proud, worried, sleepy, and sad expressions. Use the expression to add context, not to shame users about spending.

## Typography

- **Display:** Bricolage Grotesque, for page titles and prominent numbers.
- **Interface/body:** Plus Jakarta Sans, for labels, navigation, controls, and reading text.
- **Monospace:** Geist Mono, for identifiers, code samples, and machine-readable values.
- Financial amounts should use tabular figures where possible and retain strong contrast. Indonesian rupiah is the default display currency.

## Color tokens

Tokens are defined in `src/app/globals.css` and exposed to Tailwind through `@theme`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `#faf7f1` | `#111522` | App canvas |
| `surface` | `#fffefa` | `#191f2d` | Cards and overlays |
| `surface-2` | `#f4efe6` | `#222b3b` | Quiet fills and nested regions |
| `foreground` | `#1c1b2a` | `#f7f2e8` | Primary text |
| `muted-foreground` | `#656273` | `#b7bdc9` | Secondary text |
| `border` | `#e7dfd2` | `#313b4f` | Dividers and outlines |
| `brand` | `#244fbd` | `#91a8ff` | Primary actions and links |
| `brand-2` | `#27885f` | `#6dd4a3` | Secondary brand accent |
| `accent` | `#f3c84b` | `#f2cf69` | Highlights and small celebratory details |
| `income` | `#21764d` | `#6dd4a3` | Income values and positive state |
| `expense` | `#c8473c` | `#ff8b7d` | Expense values and caution |
| `danger` | `#b93634` | `#ff8b7d` | Destructive actions and errors |

Use semantic tokens (`bg-background`, `bg-surface`, `text-foreground`, `border-border`, and their CSS-variable equivalents) instead of hard-coded colors in new UI. Existing screens still contain legacy utility classes and are covered by compatibility styles while they are migrated.

## Layout and components

- App pages use a responsive shell: persistent desktop sidebar, compact mobile header, and mobile bottom navigation.
- Dashboard content is a responsive bento composition. Users can reorder and hide dashboard groups; preferences are stored per account.
- Prefer `surface-card` or shared card primitives for content panels. Use `PageHeader` for page titles and concise descriptions.
- Use the shared transaction drawer for new income, expense, and transfer records. Keep list filters and exports close to transaction history.
- Empty states should say what is missing and provide a clear next action. Avoid dead ends and decorative data that could be mistaken for a real balance.
- Destructive actions require an in-app confirmation dialog; recoverable feedback uses the shared Sonner toaster.

## Motion and accessibility

- **Motion:** Motion is short and purposeful: clear hover/pressed feedback, selected navigation state, transaction success feedback, and occasional Mochi or illustrative-preview movement. Avoid delaying page content.
- `MotionConfig` follows the operating-system reduced-motion preference. CSS animations also have reduced-motion handling.
- Every interactive control needs a visible focus indicator and a usable touch target. Use labels for icon-only buttons, semantic headings, and `aria-live` for asynchronous status.
- Do not rely on color alone to distinguish income, expense, selected, or error states.
- Keep keyboard navigation available through menus, dialogs, filters, and the transaction drawer.

## Finance and privacy conventions

- Persist monetary values in the smallest unit (currently `amount * 100`); format values only at the display boundary.
- Scope all reads and mutations to the authenticated user. Do not expose another user's transaction or tag data through search, exports, or insights.
- AI features are opt-in and must retain a clear data-sharing notice. If an AI provider is unavailable, show a transparent local fallback rather than implying a model generated the result.
- Do not use fabricated testimonials, customer counts, savings claims, or sample balances without an explicit illustrative label.

## Source of truth

- Global tokens and motion: `src/app/globals.css`
- App fonts and providers: `src/app/layout.tsx`, `src/components/providers.tsx`
- Navigation logo: `/public/moneymate-logo.png`
- Mascot: `src/components/mascot/CatMascot.tsx` (companion, not the navigation logo)
- Shared UI primitives: `src/components/ui/`
- Product scope and assumptions: `PRODUCT.md`

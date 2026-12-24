---
applyTo: "src/**/*.{tsx,css}"
description: Tailwind CSS and accessibility rules for React UI, including login and form pages.
---

# Tailwind UI and accessibility rules

## Styling
- Use Tailwind utility classes only. No inline `style`, and no new CSS unless a utility can't express it.
- Take colors, spacing, radius and fonts from the theme (see the saffron and blue palette below). Avoid arbitrary values (e.g. `w-[437px]`) unless justified in the PR.
- Build mobile-first (`sm:`, `md:`, `lg:`), and add `dark:` variants if the project supports dark mode.
- Merge conditional classes with the repo's existing helper (`clsx` or `tailwind-merge`). Keep class order consistent with the Prettier Tailwind plugin.
- Use `transition-colors` for hover and focus changes, and add `motion-reduce:transition-none`.

## Color theme: saffron and blue
Define the palette once as theme tokens in `tailwind.config` (or `@theme` in Tailwind v4). Use the token names below, never raw hex in components.

| Token | Hex | Use |
|---|---|---|
| `saffron-50` | `#FFF4E5` | Tinted backgrounds, hover on light surfaces |
| `saffron-500` | `#FF9933` | Accent fills, highlights, decorative elements |
| `saffron-600` | `#E67E00` | Accent hover |
| `saffron-700` | `#B45F06` | Accent text or icons on white (passes AA) |
| `blue-50` | `#EFF6FF` | Page background tint |
| `blue-600` | `#2563EB` | Focus rings, links on white |
| `blue-700` | `#1D4ED8` | Primary button fill, links |
| `blue-900` | `#1E3A8A` | Headings, brand header, dark surfaces |
| `slate-*` | Tailwind default | Body text, borders, neutrals |

Rules:
- Blue is the primary color (main actions, links, headings). Saffron is the accent (highlights, badges, secondary call to action, brand strip). Keep roughly 60% neutral, 30% blue, 10% saffron.
- Primary button: `bg-blue-700 text-white hover:bg-blue-900`. Accent button: `bg-saffron-500 text-slate-900 hover:bg-saffron-600`. Never use white text on `saffron-500` or `saffron-600`.
- Text on white that is saffron must use `saffron-700`. Use `saffron-500` only for fills, borders and decoration.
- Focus rings use `focus-visible:ring-blue-600` with `ring-offset-2`. Saffron is too light for a focus indicator on white.
- Login page: page background `bg-gradient-to-br from-blue-50 to-saffron-50` (or `bg-blue-50`), a `h-1.5` saffron top bar on the card (`border-t-4 border-saffron-500`), heading `text-blue-900`, links `text-blue-700 hover:underline`.
- Error text stays red and success stays green. Don't reuse saffron or blue for error or success states.
- Dark mode: `dark:bg-blue-900` surfaces with `dark:text-slate-100`, keep saffron-500 as the accent, and re-check contrast.
- Check every new color pairing for WCAG AA (4.5:1 text, 3:1 for UI components and focus rings).

## Forms and login pages
- Center the page with a single card: `min-h-screen grid place-items-center`, card `w-full max-w-sm sm:max-w-md rounded-2xl border-t-4 border-saffron-500 bg-white p-6 shadow-lg ring-1 ring-slate-200 sm:p-8`.
- Every input has a visible `<label htmlFor>`. Placeholders are not labels.
- Use correct input attributes: `type`, `autoComplete="username"` or `"current-password"`, `inputMode` where relevant.
- Password fields get a show/hide toggle with `aria-label` and `aria-pressed`. Never disable paste.
- Primary button is full-width (`bg-blue-700 text-white hover:bg-blue-900 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60`) with a loading state (disabled, spinner, "Signing in…").
- Inputs focus with `focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30`.
- Show inline field errors in `text-sm text-red-600` with `aria-invalid` and `aria-describedby`. Show a form-level error with `role="alert"`.
- Use generic auth errors ("Incorrect email or password"). Never reveal which field was wrong.
- Validate on blur and submit, not on every keystroke.

## Accessibility
- Use semantic HTML (`form`, `label`, `button`, `main`, headings in order).
- Every interactive element has a visible focus ring (`focus-visible:ring-2`) and is keyboard operable. Enter submits the form.
- Text contrast meets WCAG AA (4.5:1). Don't rely on color alone to show errors.
- Decorative icons get `aria-hidden`. Icon-only buttons get an accessible name.
- Tap targets are at least 44 px tall.
- Provide loading, empty and error states.

## Safety
- Never use `dangerouslySetInnerHTML` without sanitization.
- Never log credentials or put them in URLs.

## Verification
Before finishing a UI change, check at 320 px, 768 px and 1280 px that there is no horizontal scroll and that keyboard-only use works. Run `tsc --noEmit`, lint and tests, and report real output.

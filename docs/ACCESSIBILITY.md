# Accessibility (WCAG 2.2 AA)

## Implemented Controls

- **Landmarks & Navigation:** Skip link (`Skip to main content`), semantic `<header>`, `<nav aria-label="Primary">`, `<main id="main-content">`, `<footer>`, one `<h1>` per page.
- **Forms & Errors:** Explicit `<label htmlFor>` / `<fieldset>` / `<legend>` in `SetupForm.tsx`, `role="alert"` error feedback, `aria-live="polite"` plan update announcements.
- **Colour & Meaning:** Every AQI level (`L0..L5`) pairs colour with a distinct geometric icon (`● ◐ ▲ ◆ ■ ⬢`) and text label.
- **Charts & Tables:** The 24-hour PM2.5 SVG chart includes `role="img"`, `<title>`, `<desc>`, and a **"Show as table"** toggle for screen-reader and keyboard users.
- **Touch Targets & Reflow:** Interactive controls use `min-h-[44px]` (≥ 44 px target size). Responsive Tailwind layout supports 320 px mobile reflow.
- **Preferences & i18n:** Respects `prefers-reduced-motion` and `prefers-color-scheme: dark`. Language toggle switches `<html lang>` between `en` and `hi` (with Noto Sans Devanagari fallback).
- **Print:** `@media print` styles in `globals.css` and `print:hidden` classes produce a clean one-page Community Brief on `/brief`.

## Automated Verification

`tests/e2e/app.spec.ts` runs `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) across all 6 routes (`/`, `/plan`, `/impact`, `/brief`, `/setup`, `/about`) in both **English (light)** and **Hindi (dark)**.

## Manual Screen-Reader Check

- Manual keyboard-only and screen-reader pass not yet logged with a dedicated device session; automated axe-core and Playwright keyboard/focus tests cover all 6 routes.

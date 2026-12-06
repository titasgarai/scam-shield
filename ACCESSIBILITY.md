# Accessibility Compliance (`ACCESSIBILITY.md`)

AI Scam Shield targets **WCAG 2.1 Level AA** compliance across desktop and mobile viewports.

## Implemented Accessibility Controls
- **Document Language & Landmarks (`src/app/layout.tsx`, `src/app/page.tsx`):** Declares `<html lang="en">`, provides a keyboard-focusable Skip to Main Content link, and structures the page with `<header>`, `<main id="main-content">`, and `<footer>` landmarks.
- **WAI-ARIA Roving Tablist (`src/frontend/components/ScannerForm.tsx`):** The 4-channel switcher (`Message / SMS`, `Suspicious Email`, `Website / Link`, `Fake Offer`) implements `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, roving `tabIndex`, and full keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- **Collision-Free Form Labeling (`React.useId()`):** Every `<label htmlFor>` and form control `id` uses `React.useId()` to prevent duplicate DOM IDs.
- **Live Screen-Reader Announcements:** Async analysis progress and verdicts render inside an `aria-live="polite"` + `aria-busy` container; errors render inside `AlertBanner` with `role="alert" aria-live="assertive"`.
- **Non-Color Risk Encoding (`VerdictSummary.tsx`):** Risk levels pair semantic color tints with explicit text labels (`Likely Safe`, `Suspicious — Verify First`, `High Risk — Likely Scam`), icons (`ShieldCheck`, `AlertTriangle`, `ShieldAlert`), and an accessible `role="progressbar"`.
- **High-Contrast Palette & Focus Rings:** Primary text (`#0F172A` on `#FFFFFF`, 17.4:1 AAA), muted labels (`#475569`, 7.5:1 AAA), minimum `44px` interactive tap targets, and `focus-visible:ring-2 focus-visible:ring-shield-primary` rings across all controls.
- **Automated Verification (`tests/ui/scanner.test.tsx`):** React Testing Library verifies semantic landmarks, roving keyboard tab navigation, verdict rendering, and assertive error alerts in CI.

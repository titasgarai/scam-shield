# Engineering Rules (AGENT.md)

- Keep source files concise (< 150 lines) and functions focused (< 40 lines, complexity <= 12).
- Enforce strict TypeScript (`0` `any` casts) and named constants (no magic numbers).
- Keep UI components presentational; put fetch/state logic inside `src/frontend/hooks/`.
- Guard all external domain lookups against SSRF (block loopback, private RFC1918, and link-local IPs).
- Isolate untrusted user text inside `<untrusted_scam_content>` delimiters in all LLM prompts.
- Enforce WCAG 2.1 AA by default: `<html lang="en">`, skip link, `<main id="main-content">`, `React.useId()` labels, WAI-ARIA roving tabs, `aria-live="polite"` results, `role="alert"` errors, and high-contrast `focus-visible` rings.
- Use cross-platform Node `.mjs` scripts in `scripts/`; verify with `npm run verify` after every wave.

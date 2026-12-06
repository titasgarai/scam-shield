# AI Scam Shield — Design System (`DESIGN.md`)

## 1. Visual Philosophy — "Calm Forensic Clarity"
Users arrive stressed after receiving a suspicious link, fake KYC alert, or urgent payment request. The UI stays calm, authoritative, and unmistakable (inspired by 1Password, Stripe Docs, and Cloudflare Radar).

## 2. Color Tokens & WCAG 2.1 AA/AAA Contrast (`tailwind.config.ts`)
- `shield-bg` (`#F8FAFC`): Page canvas
- `shield-surface` (`#FFFFFF`): Primary cards & scanner panels
- `shield-ink` (`#0F172A`): Primary text — **17.4:1 (AAA)**
- `shield-muted` (`#475569`): Labels & metadata — **7.5:1 (AAA)**
- `shield-primary` (`#0F5132`): Primary CTAs, active tabs, focus rings — **9.6:1 (AAA)**
- `shield-accent` (`#0B5ED7`): Forensic links & badges — **6.1:1 (AA+)**
- `shield-safe` (`#15803D`): Safe verdict — **5.1:1 (AA)**
- `shield-warn` (`#B45309`): Suspicious verdict — **5.0:1 (AA)**
- `shield-danger` (`#B91C1C`): High-risk verdict — **6.4:1 (AA)**

## 3. Typography & Layout
- Geometric sans for headings and calm guidance; monospace (`font-mono text-sm`) for extracted URLs, RDAP age badges, and exact quoted red-flag evidence.
- Centered `max-w-5xl` scanner flow transitioning into a 2-column Evidence + Actionable Guidance grid (`md:grid-cols-2`).

## 4. Accessibility Rules
- Never convey risk by color alone—pair every verdict with an explicit text label and icon (`ShieldCheck`, `AlertTriangle`, `ShieldAlert`).
- Minimum `44px` tap targets on tabs, presets, and submit buttons.
- High-contrast focus ring on every interactive control: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-2`.

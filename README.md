# AI Scam Shield — Detect, Explain & Prevent Digital Scams

**AI Scam Shield** is a full-stack digital safety analyzer built with **Next.js 15, TypeScript, Tailwind CSS, and Gemini 2.5 Flash**. Paste any suspicious SMS, WhatsApp/Telegram message, email, website link, or fake offer to get a verifiable risk score, plain-English red-flag breakdown, and calm step-by-step safety guidance.

## Live Demo
- **Deployed App:** `https://ai-scam-shield.vercel.app` *(update with exact Vercel URL after deploy)*
- **CI Pipeline:** Automated Lint, TypeScript, Vitest (Unit + API + UI), and Next.js Build on GitHub Actions.

## How It Works (Two-Stage Hybrid Pipeline)
1. **Deterministic Forensic Engine (`src/backend/lib/` & `src/backend/providers/`):**
   - **URL & Domain Heuristics:** Extracts links and detects unencrypted HTTP, raw IP hostnames, Punycode homographs (`xn--`), risky TLDs, URL shorteners, `@` redirect traps, excessive subdomains, and phishing keywords.
   - **Social-Engineering Scanner:** Flags OTP/UPI PIN/CVV harvesting, artificial deadline threats, advance-fee traps, off-platform Telegram/WhatsApp redirects, and brand-vs-domain impersonation (e.g., claiming SBI/HDFC while linking to `.xyz`).
   - **SSRF-Guarded RDAP Domain Age:** Queries public RDAP (`rdap.org`) to flag newly registered domains (< 30 days) while blocking private/loopback/metadata IPs and degrading gracefully on unsupported TLDs.
2. **Gemini 2.5 Flash Explainable Assessment (`src/backend/services/`):**
   - Isolates user input inside `<untrusted_scam_content>` XML delimiters to prevent prompt-injection bypasses.
   - Enforces a strict JSON `responseSchema` + Zod output validation with bounded transient-error retry.
   - Returns a calibrated `0–100` risk score, verdict (`Safe`, `Suspicious`, `High Risk`), psychological tactics, verbatim quoted red flags, **"Before You Act"** guidance, and **"Already Clicked or Shared Info?"** recovery steps.

## Project Architecture
```text
src/
├── app/
│   ├── api/analyze/route.ts       # Rate-limit → Zod → scan.service → handleApiError
│   ├── layout.tsx                 # <html lang="en">, skip link, metadata
│   └── page.tsx                   # Semantic landmarks & composition via useScamScan
├── backend/
│   ├── lib/                       # api-error, cache, http, rate-limit, ssrf-guard, url/text heuristics
│   ├── providers/                 # rdap.provider.ts (SSRF-safe domain age)
│   ├── services/                  # ai.prompts, ai.schema, ai.service, scan.service
│   └── validators/schemas.ts      # Zod request validation
├── frontend/
│   ├── constants/presets.ts       # 4 one-click presets (3 scams + 1 safe control)
│   ├── hooks/useScamScan.ts       # State, fetch, AbortController, clean error resets
│   └── components/                # ScannerForm, VerdictSummary, RedFlagList, ActionGuidance, shared/
└── shared/types/scan.ts           # Shared TypeScript contracts
```

## Quick Start (Local Development)
```bash
npm install
cp .env.example .env.local
# Set GEMINI_API_KEY in .env.local
npm run dev
```

## Verification & Quality Scripts
```bash
npm run verify                     # ESLint + tsc --noEmit + 18 Vitest tests + Next.js build
npm run secret-audit               # Cross-platform credential leak scan
npm run smoke -- https://your-url  # 6-check live end-to-end smoke test
```

## Engineering Documentation
- [Project Plan](docs/PLAN.md) · [Design System](docs/DESIGN.md) · [Architecture Decisions](docs/DECISIONS.md)
- [Code Quality Standards](CODE_QUALITY.md) · [Verified Quality Report](docs/CODE_QUALITY_REPORT.md)
- [Security Policy](SECURITY.md) · [Accessibility Audit](ACCESSIBILITY.md)

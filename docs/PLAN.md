# AI Scam Shield — Project Plan

## Problem Statement
Identify and assess digital scams (phishing messages, fraudulent websites, fake offers, suspicious emails, and social-engineering attempts), explain clearly why content appears risky, and guide users toward safer decisions.

## Two-Stage Architecture
1. **Deterministic Forensic Layer (`src/backend/lib/` + `src/backend/providers/`):**
   - URL extractor & heuristic risk scorer (Punycode, raw IP, risky TLDs, shorteners, brand-mimic subdomains, `@` traps).
   - Social-engineering text signal scanner (urgency, OTP/UPI/credential lures, impersonation markers).
   - SSRF-guarded RDAP domain-age lookup (`rdap.org`) flagging newly registered domains (< 30 days) while gracefully marking unsupported TLDs as `unknown`.
2. **Explainable AI Layer (`src/backend/services/`):**
   - Gemini 3.5 Flash-Lite with strict JSON `responseSchema`, `<untrusted_scam_content>` anti-injection delimiters, XML escaping, transient-error retry, and deterministic failover.
   - Outputs risk score (0–100), verdict (`Safe`, `Suspicious`, `High Risk`), quoted evidence red flags, psychological tactics, and dual guidance ("Before You Act" + "Already Clicked?").

## Milestones
- **Wave 1:** Foundation configs, CI pipeline, design system, shared TypeScript contracts.
- **Wave 2:** Backend forensic utilities, SSRF guard, caching/rate-limiting, unit tests.
- **Wave 3:** RDAP provider, Gemini 3.5 Flash-Lite service, `/api/analyze`, API route tests.
- **Wave 4:** Accessible 4-tab UI (`useScamScan` hook, 4 presets incl. safe control), React Testing Library DOM tests.
- **Wave 5:** Vercel deployment, cross-platform smoke + secret audits, factual documentation.

# Security Policy & Controls (`SECURITY.md`)

## Implemented Security Controls
1. **SSRF Prevention (`src/backend/lib/ssrf-guard.ts`):** Blocks loopback (`127.0.0.0/8`, `::1`), RFC1918 private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), cloud metadata/link-local (`169.254.0.0/16`), and local DNS suffixes (`.local`, `.internal`, `.localhost`) before any RDAP request executes.
2. **Zero Untrusted Crawling:** AI Scam Shield never fetches or renders untrusted third-party HTML/JavaScript on the server or client.
3. **Prompt-Injection Defense (`src/backend/services/ai.prompts.ts`):** All untrusted text is wrapped in `<untrusted_scam_content>` and `<untrusted_sender_or_url>` XML boundaries with explicit system instructions treating override attempts as high-risk manipulation.
4. **Input & Output Validation:** Incoming requests are strictly validated with Zod (`ScanRequestSchema`, max 4,000 chars); Gemini JSON outputs are validated with both `responseSchema` and Zod (`parseAiAssessmentJson`).
5. **Rate Limiting & Sanitized Errors:** `/api/analyze` enforces a sliding-window IP `RateLimiter` (20 req/min) and routes all failures through `handleApiError`, preventing stack-trace or credential leakage.
6. **Secret Isolation & Automated Audit:** `GEMINI_API_KEY` is read exclusively server-side (never `NEXT_PUBLIC_`), stored as an encrypted Vercel Production secret, and verified via cross-platform `npm run secret-audit`.
7. **Stateless Privacy:** Submitted messages, emails, and links are processed in memory and never stored in any database or analytics log.

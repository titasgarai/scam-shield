# Code Quality Standards (`CODE_QUALITY.md`)

AI Scam Shield enforces strict maintainability and static-analysis guardrails from commit 1.

## Automated Quality Gate (`npm run verify`)
Every local check and GitHub Actions CI run (`.github/workflows/ci.yml`) executes:
1. **ESLint (`next lint`):** Enforces `next/core-web-vitals`, `next/typescript`, `@typescript-eslint/no-explicit-any: "error"`, `max-lines` (`<= 180` non-blank/comment lines), and cyclomatic `complexity` (`<= 12`).
2. **TypeScript (`tsc --noEmit`):** `strict: true` with `0` errors and `0` `any` casts.
3. **Vitest (`vitest run`):** Automated Unit (`tests/unit/`), API contract (`tests/api/`), and React DOM/A11y (`tests/ui/`) suites.
4. **Production Build (`next build`):** Verifies clean Next.js 15 compilation and route bundling.

## Architectural Cohesion Rules
- **Thin Routes & Views:** `src/app/api/analyze/route.ts` delegates immediately to `rate-limit.ts`, `ScanRequestSchema`, `scan.service.ts`, and `api-error.ts`. `src/app/page.tsx` delegates all fetch/abort/state logic to `useScamScan.ts`.
- **Single-Responsibility Backend Modules:** Pure primitives (`ssrf-guard.ts`, `url-heuristics.ts`, `text-heuristics.ts`, `cache.ts`, `rate-limit.ts`, `http.ts`, `api-error.ts`) are decoupled from providers (`rdap.provider.ts`) and AI orchestration (`ai.prompts.ts`, `ai.schema.ts`, `ai.service.ts`, `scan.service.ts`).
- **Cross-Platform Tooling:** Scripts in `scripts/` use standard Node `.mjs` with zero OS-specific paths, backed by `.editorconfig` and MIT `LICENSE`.
- **Verified Snapshot:** See [`docs/CODE_QUALITY_REPORT.md`](docs/CODE_QUALITY_REPORT.md) for current measured line counts and CI outputs.

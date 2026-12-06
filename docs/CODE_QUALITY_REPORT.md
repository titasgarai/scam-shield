# Code Quality Report (`docs/CODE_QUALITY_REPORT.md`)

Verified snapshot generated from workspace checks in `d:\scam-shield`.

## Automated Verification Summary
| Check | Command | Measured Result |
| --- | --- | --- |
| ESLint | `npm run lint` | Passed (`0` errors, `0` warnings) |
| TypeScript | `npm run typecheck` | Passed (`0` errors, `strict: true`) |
| Unit Tests | `npm test` (`tests/unit/heuristics.test.ts`) | `8/8` passed |
| Security & Fallback Tests | `npm test` (`tests/unit/security-and-fallback.test.ts`) | `5/5` passed |
| API Tests | `npm test` (`tests/api/analyze.test.ts`) | `7/7` passed |
| UI & A11y Tests | `npm test` (`tests/ui/*.test.tsx`) | `5/5` passed (`3` + `2`, `25/25` total across `5` files) |
| Production Build | `npm run build` | Passed (`5/5` static pages, `/api/analyze` dynamic) |
| Secret Audit | `npm run secret-audit` | Passed (`Zero leaked credentials detected`) |

## Source File Metrics (`src/`)
Measured across all `27` files in `src/` (`2,203` total lines; `0` `: any` or `as any` casts; max file `166` lines):

| File | Lines | `: any` / `as any` |
| --- | ---: | ---: |
| `src/app/api/analyze/route.ts` | 38 | 0 |
| `src/app/globals.css` | 9 | 0 |
| `src/app/layout.tsx` | 26 | 0 |
| `src/app/page.tsx` | 102 | 0 |
| `src/backend/lib/api-error.ts` | 48 | 0 |
| `src/backend/lib/cache.ts` | 49 | 0 |
| `src/backend/lib/http.ts` | 100 | 0 |
| `src/backend/lib/rate-limit.ts` | 58 | 0 |
| `src/backend/lib/ssrf-guard.ts` | 81 | 0 |
| `src/backend/lib/text-heuristics.ts` | 159 | 0 |
| `src/backend/lib/url-heuristics.ts` | 136 | 0 |
| `src/backend/providers/rdap.provider.ts` | 96 | 0 |
| `src/backend/services/ai.prompts.ts` | 84 | 0 |
| `src/backend/services/ai.schema.ts` | 124 | 0 |
| `src/backend/services/ai.service.ts` | 47 | 0 |
| `src/backend/services/fallback.ts` | 101 | 0 |
| `src/backend/services/scan.service.ts` | 92 | 0 |
| `src/backend/validators/schemas.ts` | 32 | 0 |
| `src/frontend/components/ActionGuidance.tsx` | 95 | 0 |
| `src/frontend/components/RedFlagList.tsx` | 74 | 0 |
| `src/frontend/components/ScannerForm.tsx` | 166 | 0 |
| `src/frontend/components/VerdictSummary.tsx` | 142 | 0 |
| `src/frontend/components/shared/AlertBanner.tsx` | 18 | 0 |
| `src/frontend/components/shared/PresetBar.tsx` | 48 | 0 |
| `src/frontend/constants/presets.ts` | 93 | 0 |
| `src/frontend/hooks/useScamScan.ts` | 120 | 0 |
| `src/shared/types/scan.ts` | 65 | 0 |

## Compliance Summary
- **ESLint `max-lines` (`<= 180` non-blank/comment lines):** `0` warnings across all `27` `src/` files.
- **ESLint `complexity` (`<= 12`):** `0` warnings across all `27` `src/` files.
- **Strict Type Safety:** `0` explicit `any` annotations or casts across `src/`.

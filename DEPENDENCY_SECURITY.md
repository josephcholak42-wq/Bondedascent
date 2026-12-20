# Dependency security review

Reviewed the npm audit report on 2026-12-19. The initial report contained 20 findings: 1 low, 7 moderate, and 12 high. A non-forced `npm audit fix` updated compatible versions recorded in `package-lock.json`, reducing the report to 7 findings: 4 moderate and 3 high. `package.json` ranges remain unchanged.

## Findings resolved by compatible updates

| Package | Dependency path |
| --- | --- |
| `@babel/core` | `@vitejs/plugin-react` → Babel |
| `baseline-browser-mapping` | `browserslist` → browser baseline data; used by Autoprefixer and Babel |
| `browserslist` | Autoprefixer and Babel compilation-target helpers |
| `fflate` | `@types/three`; also `@react-three/drei` → `three-stdlib` |
| `lodash` | `recharts` |
| `multer` | Direct dependency |
| `nanoid` | PostCSS → Vite and Autoprefixer |
| `path-to-regexp` | Express → router |
| `picomatch` | Vite → `tinyglobby` / `fdir` |
| `postcss` | Direct dependency; also used by Vite and Autoprefixer |
| `semver` | Babel → compilation-target helpers |
| `source-map-js` | PostCSS and Tailwind's Node package |
| `ws` | Direct dependency |

## Findings resolved by targeted upgrades

| Package | Dependency path | Resolution |
| --- | --- | --- |
| `drizzle-orm` | Direct dependency; used by `server/db.ts`, `server/storage.ts`, and `shared/schema.ts` | Upgraded from `^0.39.3` to `^0.45.4`, resolving the high-severity SQL identifier escaping advisory (`GHSA-gpj5-g38j-94v9`). Verified TypeScript checks, Drizzle Kit schema generation, `drizzle-zod` schemas, database CRUD queries, and the production build. |
| `zod`, `zod-validation-error`, `drizzle-zod` | Direct dependencies; used by `shared/schema.ts` and `server/routes.ts` | Upgraded `zod` from `^3.25.76` to `^4.6.7`, `zod-validation-error` from `^3.4.0` to `^5.0.1`, and `drizzle-zod` from `^0.7.0` to `^0.8.3`, resolving the high-severity oversized-collection memory exhaustion advisory (`GHSA-mrhx-c7xc-m3w5`) and its associated `zod-validation-error` advisory. Updated `server/routes.ts` to read `parsed.error.issues` for Zod 4 compatibility and verified TypeScript checks, schema parsing, request validation, and the production build. |
| `drizzle-kit`, `@esbuild-kit/esm-loader`, `@esbuild-kit/core-utils`, nested `esbuild` | Direct `drizzle-kit` → `@esbuild-kit/esm-loader` → `@esbuild-kit/core-utils` → `esbuild` | Evaluated newer `drizzle-kit` releases on 2026-12-20: `drizzle-kit@0.31.11` (latest stable) still declares unused `@esbuild-kit/esm-loader`, while `drizzle-kit@1.0.0-rc.6` drops it but is a pre-release requiring `drizzle-orm >= 1.0.0-rc.5`. Upgraded `drizzle-kit` from `^0.31.4` to `^0.31.11` and added a targeted npm override (`"@esbuild-kit/core-utils": { "esbuild": "$esbuild" }`) so the nested `esbuild` deduplicates to the workspace's patched `esbuild@0.25.12`, resolving all 4 moderate advisories (`GHSA-67mh-4wv8-2f99`) without downgrading `drizzle-kit` or adopting a pre-release ORM. Verified `drizzle-kit generate`, `drizzle-kit push`, TypeScript checks, and the production build. |

## Remaining risks

None. Both `npm audit` and `npm audit --omit=dev` now report 0 vulnerabilities. The targeted `@esbuild-kit/core-utils` `esbuild` override in `package.json` can be removed once the project adopts a stable `drizzle-kit` 1.x release alongside a compatible stable `drizzle-orm` 1.x release.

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

## Remaining risks

These findings remain in the current lockfile. The available npm fixes require breaking major-version changes, a downgrade, or an override that could change tooling behavior; none was applied.

| Package(s) | Dependency path | Severity and reason |
| --- | --- | --- |
| `drizzle-orm` | Direct dependency; used by `server/db.ts`, `server/storage.ts`, and `shared/schema.ts` | High: SQL identifier escaping issue. npm's fix is `drizzle-orm` 0.45.4, which npm marks as a breaking change from the current 0.39 line. |
| `zod` | Direct dependency; used by `server/routes.ts` and `shared/schema.ts` | High: memory exhaustion while validating oversized constrained collections. npm's fix is Zod 4.6.7, a breaking major upgrade from Zod 3. |
| `zod-validation-error` | Direct dependency; audit associates it with the vulnerable Zod version | High through its Zod dependency. npm's proposed fix is version 5.0.1, a breaking major upgrade. |
| `drizzle-kit`, `@esbuild-kit/esm-loader`, `@esbuild-kit/core-utils`, nested `esbuild` | Direct `drizzle-kit` → `@esbuild-kit/esm-loader` → `@esbuild-kit/core-utils` → `esbuild` 0.18.20 | Moderate: vulnerable esbuild development-server behavior in the Drizzle Kit toolchain. The current Drizzle Kit 0.31 line still includes this chain; npm's suggested fix is a downgrade to Drizzle Kit 0.18.1. |

Revisit the remaining findings when compatible patched releases are available or when the application can be tested against newer Drizzle and Zod major versions. `npm audit` currently reports 7 findings (4 moderate, 3 high).

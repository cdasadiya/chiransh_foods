# Chiransh Foods — Full-Stack Migration & Production Readiness Audit

**Audit Date:** 2026-12-14  
**Repository:** `/home/shreeji/chiransh_foods` (branch `main`)  
**Overall Verdict:** **PASS WITH EXCEPTIONS** (Core migration, builds, API tests, i18n, security audit, and 11-route E2E browser checks pass; non-critical exceptions documented in Section 7).

---

## 1. Executive Summary
The Chiransh Foods full-stack web application has been migrated to the target stable versions across both the React/Vite frontend and FastAPI/Uvicorn backend, and re-verified on `main` after resolving post-merge drift and security advisories:
- **Backend (`pytest`):** 10/10 API tests passed in `1.14s`.
- **Frontend Unit Tests (`vitest`):** 5/5 tests passed in `2.09s` (`src/i18n.test.js`).
- **Frontend Production Build (`vite build`):** 2,467 modules transformed, built `dist/` in `1.48s` with 0 errors.
- **Security (`npm audit`):** 5 high-severity advisories resolved via `npm audit fix` (`vite` -> `8.4.3`, `react-router-dom` -> `7.18.7`, `follow-redirects`, `undici`); `found 0 vulnerabilities`.
- **E2E Browser Regression (Puppeteer):** 11/11 routes loaded on `localhost:3000` with `127.0.0.1:8001` API live; 0 console/page errors, 0 failed network requests, 0 broken images, 0 desktop (`1440x900`) or mobile (`390x844`) horizontal overflows, and verified `EN -> GU` locale switching.

---

## 2. Before vs After Tech Stack Matrix

### Runtimes & Tooling
| Category | Package / Runtime | Before Version | Target Version | After (Verified) Version | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Runtime | Node.js | `>=20.0.0` | `>=20.0.0` | `v22.24.0` | Pass | Verified via `node -v` |
| Package Manager | npm | `10.x` | `10.x` | `10.9.9` | Pass | Verified via `npm -v` |
| Runtime | Python | `3.12` | `>=3.10` | `3.12.14` | Pass | Verified in `backend/.venv` |

### Frontend Dependencies (`frontend/package.json` / `npm ls --depth=0`)
| Category | Package | Before Version | Target Version | After (Verified) Version | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Frontend | `react` | `^19.0.0` | `19.3.0` | `19.3.0` | Pass | Compatible |
| Frontend | `react-dom` | `^19.0.0` | `19.3.0` | `19.3.0` | Pass | Compatible |
| Frontend | `@tanstack/react-query` | `^5.59.0` | `5.104.1` | `5.104.1` | Pass | Compatible |
| Frontend | `axios` | `^1.7.0` | `1.20.0` | `1.20.0` | Pass | Security patch applied via `npm audit fix` |
| Frontend | `framer-motion` | `^11.11.0` | `14.0.0` | `14.0.0` | Pass | Verified in production build & E2E |
| Frontend | `i18next` | `^26.4.2` | `26.4.2` | `26.4.2` | Pass | Up to date |
| Frontend | `react-i18next` | `^17.0.15` | `17.0.15` | `17.0.15` | Pass | Up to date |
| Frontend | `lenis` | `^1.1.0` | `1.3.26` | `1.3.26` | Pass | Smooth scroll verified |
| Frontend | `lucide-react` | `^0.460.0` | `1.50.0` | `1.50.0` | Pass | Brand icons moved to `react-icons/fa` |
| Frontend | `react-icons` | *(not installed)* | `^5.7.0` | `5.7.0` | Added | Replaces removed `lucide-react` brand icons |
| Frontend | `react-router-dom` | `^7.1.0` | `7.18.4` | `7.18.7` | Pass | Patched to `7.18.7` via `npm audit fix` |
| Frontend | `sonner` | `^1.7.0` | `2.0.8` | `2.0.8` | Pass | Compatible |
| Frontend (Dev) | `vite` | `^6.4.3` | `8.3.2` | `8.4.3` | Pass | Patched to `8.4.3` via `npm audit fix` |
| Frontend (Dev) | `@vitejs/plugin-react` | `^4.7.0` | `6.1.1` | `6.1.1` | Pass | Compatible with Vite 8 |
| Frontend (Dev) | `tailwindcss` | `3.4.17` | `4.3.3` | `4.3.3` | Pass | Migrated to CSS `@theme` in `src/index.css` |
| Frontend (Dev) | `@tailwindcss/vite` | *(not installed)* | `4.x` | `4.3.3` | Added | Replaced `postcss`/`autoprefixer` config |
| Frontend (Dev) | `postcss` / `autoprefixer` | `^8.4.47` / `^10.4.20` | `8.5.28` / `10.6.1` | Removed | Uninstalled | Superseded by `@tailwindcss/vite` |
| Frontend (Dev) | `vitest` + Testing Library | *(not installed)* | `5.x` | `5.0.3` | Added | Added `src/i18n.test.js` & `npm test` |

### Backend Dependencies (`backend/requirements.txt` / `pip list`)
| Category | Package | Before Version | Target Version | After (Verified) Version | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Backend | `fastapi` | `>=0.110` | `0.142.2` | `0.142.2` | Pass | Verified via `pytest` |
| Backend | `uvicorn[standard]` | `>=0.29` | `0.54.0` | `0.54.0` | Pass | Verified live on `127.0.0.1:8001` |
| Backend (Transitive) | `starlette` / `pydantic` | `>=0.46` / `>=2.9` | Latest | `1.7.0` / `2.13.5` | Pass | `EnquiryIn` validation passing |

---

## 3. Files and Configurations Changed
- `backend/requirements.txt` — updated minimum versions (`fastapi>=0.142.2`, `uvicorn[standard]>=0.54.0`).
- `backend/test_server.py` — added 10 automated FastAPI `TestClient` tests.
- `frontend/package.json` & `frontend/package-lock.json` — upgraded dependencies, added `react-icons` & `vitest`, added `"test": "vitest run --environment jsdom"`, resolved `npm audit` findings.
- `frontend/vite.config.js` — enabled `@tailwindcss/vite`, replaced `__dirname` with `import.meta.dirname`, removed deprecated `esbuild`/`optimizeDeps.esbuildOptions`, set `css: { postcss: {} }`, configured port `3000` & `/api` proxy to `127.0.0.1:8001`.
- `frontend/src/index.css` — migrated `tailwind.config.js` tokens into Tailwind v4 `@theme` directives.
- `frontend/src/App.jsx` & `frontend/src/index.jsx` (renamed from `.js`) + `frontend/index.html` — updated for Vite 8 strict JSX parsing.
- `frontend/src/components/Footer.jsx` — switched `Facebook`, `Instagram`, `Youtube` icons to `react-icons/fa`.
- `frontend/src/i18n.test.js` — added Vitest tests for `en`/`gu` key parity, locale switching, and `site.js` helpers.
- `README.md` — synced documentation with Vite 8, Tailwind CSS 4, Node >= 20, Python >= 3.10, and `uvicorn server:app --port 8001`.

---

## 4. Testing Verdict Matrix

| Test Area | Result | Evidence | Verdict |
| :--- | :--- | :--- | :--- |
| Dependency resolution | Clean lockfile & `.venv` | `npm ls --depth=0`, `pip list` | **Pass** |
| Frontend build | 2,467 modules, `1.48s` | `npm run build` (`vite v8.4.3`) | **Pass** |
| Frontend unit tests | 5/5 passed (`2.09s`) | `npm test` (`src/i18n.test.js`) | **Pass** |
| Backend startup & API | 10/10 passed (`1.14s`) | `.venv/bin/pytest test_server.py` | **Pass** |
| Database / JSON store | Read/write verified | `products.json`, `settings.json`, `TestClient` POST `/api/enquiries` | **Pass** |
| Authentication | N/A | Public storefront + enquiry form (no auth module in app) | **Not Tested (N/A)** |
| Multilingual support | Parity + live toggle | `i18n.test.js` + Puppeteer `EN -> GU` DOM check | **Pass** |
| Navigation, forms & images | 11 routes, 0 broken imgs | Puppeteer E2E on `localhost:3000` | **Pass** |
| Responsive UI/UX | 0 horizontal overflow | Puppeteer `1440x900` & `390x844` checks | **Pass** |
| Security | 0 npm vulnerabilities | `npm audit` (`found 0 vulnerabilities`) | **Pass** |
| Performance / Deployment | Bundle split verified | `dist/` chunks (`react` 247.92 kB, `motion` 152.64 kB, `vendor` 169.64 kB) | **Pass** |

---

## 5. Security, Performance, and Known Exceptions
- **Security:** `npm audit` reports **0 vulnerabilities**. `EnquiryIn` in `backend/server.py` validates name, phone, and email lengths/formats. Note: `CORSMiddleware` uses `allow_origins=["*"]` in the local mock server; restrict `allow_origins` to the production domain before deploying publicly.
- **Exceptions / Untracked Workspace Files:**
  - `backend/server.py` is a local JSON-backed mock of the original MongoDB backend; live MongoDB persistence is not configured in this workspace.
  - Untracked scratch/backup files (`backend/data_backup/`, `backend/update_images.py`, `scratch/`, `sync_products.js`, `update_jain.js`) remain outside git tracking and should be removed or gitignored before release tagging.
  - Interactive form submission in the live browser (clicking Submit on `/contact`) was verified via backend `TestClient` (`test_create_enquiry_success` & 3 negative validation tests) rather than Puppeteer click-submit.

---

## 6. Deployment & Rollback Guide
- **Deployment:**
  - Backend: `cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt && .venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001`
  - Frontend: `cd frontend && npm ci && npm run build` — serve `frontend/dist/` behind Nginx/static host with SPA fallback (`try_files $uri /index.html`) and `/api` reverse proxy to `:8001`.
- **Rollback:**
  - `git revert` or `git checkout` the pre-migration commit, restore `frontend/tailwind.config.js` and `frontend/postcss.config.js`, and run `npm ci` + `pip install -r requirements.txt`.

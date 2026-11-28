# Lead Funnel Repository Instructions

## Commands

- Install dependencies: `npm install`
- Run the full test suite: `npm test`
- Run one test file: `npx vitest run test/services/googlePlaces.test.js`
- Run one named test: `npx vitest run test/services/googlePlaces.test.js -t "should return businesses with websites for a valid query"`
- Watch tests during development: `npx vitest test/services/googlePlaces.test.js`
- There is no build, lint, or format script in `package.json`, and TypeScript compiler dependencies are not currently installed.
- `npm start -- "<search query>"` invokes `node src/index.js`, but that file is currently deleted during the TypeScript migration. Repair or update the entry-point migration before relying on the start script.

The repository has both `package-lock.json` and `yarn.lock`; use npm for the existing scripts unless changing dependencies.

## Architecture

This is a Node.js CLI that searches for businesses, audits candidate websites, qualifies leads, generates outreach email text, and persists leads.

The project is intended to produce services corresponding to the following interface names (which will require agentic help to build)

  - LocationService: a service which locates a list of relevant active businesses within a given locality (defined in `global` namespace of `src/types.d.ts`)
    - Google Places
    - Yelp
    - etc...
  - FilterService: a service which filters a list of given businesses according to a specific parameter datapoint
    - Lighthouse score: a variant of the filter system which filters based upon the respective lighthouse score of the business' website

To allow for substitution on a service, there should be a way to use DI to inject a specific type via configuration in place of a specific interface. This will require agentic research and implementation.

The expected pipeline is implemented across:

- `src/index.ts` (or the legacy `src/index.js` before the migration): reads the search query, deduplicates against stored leads, and coordinates the services.
- `src/services/googlePlaces.ts`: Google Places text search plus place-detail lookup to obtain business names and websites.
- `src/services/lighthouse.js`: launches Puppeteer and runs Lighthouse, returning performance, accessibility, best-practice, SEO, LCP, and FCP values.
- `src/lib/leadIdentifier.js`: applies the configured LCP/FCP thresholds.
- `src/services/emailGenerator.js`: builds prompts and calls Ollama.
- `src/lib/storage.js`: stores all lead records in `data/leads.json`.

External/runtime state is configured through `config/default.json`:

- `google.apiKey`, supplied by `GOOGLE_API_KEY`
- `leadCriteria.lcp` and `leadCriteria.fcp`, in milliseconds
- `ollama.host` and `ollama.model`

The Ollama prompt template is `prompts/system_prompt.txt`. `generateEmail` combines it with Lighthouse metrics and the business name.

## Repository-Specific Conventions

- Preserve the lead pipeline and the shape passed between stages: a business has `name` and `website`; Lighthouse results contain `performance`, `accessibility`, `bestPractices`, `seo`, `lcp`, and `fcp`; saved leads add `email`.
- The project is in the middle of a JavaScript-to-TypeScript migration. TypeScript entry/service files exist alongside CommonJS implementation files. Because `package.json` declares `"type": "module"`, do not mix exports/imports without an intentional module strategy.
- Legacy files under `src/lib` and `src/services/*.js` use CommonJS `require`/`module.exports`. Migrated TypeScript files use `import`/`export`. Match the module format of the file you are changing and update every caller when converting it.
- The Google Places test expects a named `findBusinesses(query)` export, while `src/services/googlePlaces.ts` currently defines a `GooglePlacesService` class. Keep exports and call sites consistent rather than adding aliases during unrelated work.
- Tests use Vitest dynamic imports and `vi.doMock` because modules read configuration and create clients at import time. Reset modules/mocks in `beforeEach`, install mocks before importing the module under test, and mock `axios`/`config` at the dependency boundary.
- The Google Places API key should be resolved consistently through node-config and `GOOGLE_API_KEY`; service code should not read credentials from ad hoc environment variables or hard-code them.
- Storage functions return an empty array for missing or unreadable lead data. Preserve that behavior unless storage error handling is being deliberately redesigned.
- Lighthouse launches a sandboxed Chrome/Puppeteer process and closes it after the audit. Keep browser cleanup on every audit path.

## Current Validation State

The Google Places test suite currently fails because the test's named `findBusinesses` import does not match the class export in `src/services/googlePlaces.ts`, and the legacy `src/index.js` and `src/services/googlePlaces.js` entry points have been deleted. When adding or migrating code, reconcile these surfaces and run `npm test` as the focused validation.

# Development Notes

Working notes for the World Explorer build: decisions made, assumptions taken, and
open questions to resolve. The product source of truth is [`docs/PRD.md`](docs/PRD.md).

## Phase status

| Phase | Status |
| --- | --- |
| 0 Foundation | ✅ Complete |
| 1 Content (50-country slice) | ✅ Complete |
| 2 Map | ✅ Complete |
| 3 Game engine | ✅ Complete |
| 4 Games | ✅ Complete |
| 5 Progress | ✅ Complete |
| 6 Offline/PWA | ✅ Complete |
| 7 QA | ✅ Complete |

## QA (Phase 7)

A quality pass after the rapid Phase-A game additions.

- **Dead-end Game Hub cards (fixed).** An availability audit found eight
  card→age-band combinations that opened to a "no questions" screen: the `medium`
  reasoning/advanced games (Odd One Out, Find the Lie, In Common, Border Battle,
  Closest Country, Geography Detective, Flag Builder) have nothing for the **5–7**
  band, and — a real content bug — **Continent Challenge was empty for 11–13**
  because those questions are all `easy` (and the easy tier excludes 11–13).
  - Continent Challenge is now offered to **every** band (`ageBands: [...AGE_BANDS]`
    in the generator) since naming a country's continent is a fundamental skill.
  - The hub only renders cards the player's age band has questions for
    (`availableGameModes` in `src/features/games/availability.ts`), so no card is
    ever a dead end. 5–7 sees the five basics (+ Bet + Daily); 8+ see all.
  - Guarded by unit tests (`availability.test.ts`, run against the real bank) and an
    e2e (5–7 does not see the reasoning cards).
- **Content integrity** — a full scan of the 3,203 generated questions found zero
  duplicate options, empty explanations, missing/decoy answers, empty age bands, or
  malformed `subjectIds`; every mode has ≥12 questions.
- **Accessibility** — every `<img>` carries an `alt` (decorative flags in lists use
  `alt=""` so screen readers don't echo the adjacent country name).
- **Gate** — typecheck, lint, `validate:content`, 158 unit tests, 42 e2e (Chromium +
  mobile-safari), and the production PWA build all green.

## Internationalization (i18n) — Phase 1 (Dutch pilot)

Multi-language support. English stays the default and is unchanged; Dutch (`nl`) is
opt-in. This covers the **infrastructure**, the app shell and first-run journey, the
language pickers (onboarding, settings, Home, and a compact one in the global header),
the **in-game and gameplay screens**, the **country detail and map screens**, the
**country and capital names** (all 194), the **letter-composition Speed Runs**, the
**generated question prompts and explanations**, the reasoning games **Find the Lie** and
**In Common** (their statement options included), **Geography Detective** clues, and the
**flag colours**, the **language and currency vocabulary** (all 141 + 142 names), and the
last authored country-detail data — **demonyms** (192), **notable-river names** (45) and the
**"Did you know?" facts** (100), and the **Passport / Badges / Progress** screens (incl. the
5 badge names + descriptions and the topic labels). **No user-facing English remains** when
Dutch is selected.

- **Stack.** `i18next` + `react-i18next` + `i18next-browser-languagedetector`.
  Initialised in [`src/i18n/index.ts`](src/i18n/index.ts) and imported once from
  `src/main.tsx` (before global styles). `fallbackLng: 'en'`, `supportedLngs: ['en','nl']`
  with `nonExplicitSupportedLngs` so `nl-BE` etc. resolve to `nl`. Suspense is off
  (`react.useSuspense: false`) so there is no loading flash — resources are bundled, not
  fetched. Detection order is `localStorage` then `navigator`; the chosen language is
  cached under `we.lang` (`LANGUAGE_STORAGE_KEY`). On every `languageChanged` the
  `<html lang>` attribute is synced.
- **Resources.** One `translation` namespace per language in
  [`src/i18n/locales/en.json`](src/i18n/locales/en.json) and
  [`nl.json`](src/i18n/locales/nl.json). English is the current copy verbatim; Dutch is a
  translation **pending native-speaker verification**. Key-path parity, non-empty Dutch
  values, and matching `{{placeholders}}` are enforced by a unit test
  (`tests/unit/i18n/locales.test.ts`).
- **Translated surfaces.** App chrome and nav (`AppLayout`, `AppFooter`), onboarding,
  home, settings, and the offline/install PWA chrome. A reusable
  [`LanguageSelect`](src/components/LanguageSelect.tsx) picker appears in onboarding,
  settings, on Home (`field` variant) and in the global header (`compact` variant);
  changing it calls `setLanguage()` and, when a profile exists, persists `language` on
  the profile.
- **Gameplay screens (latest slice).** Game Hub (`GameHubScreen`), Speed Run hub, the
  quiz loop (`QuizScreen`), the timed Speed Run deck (`SpeedRunScreen`: flag / find-it /
  capital / neighbours), and the three standalone Speed Runs (Country Letters, Letter
  Count Blitz, Capital Letters). Presentation metadata in `gameModes.ts`,
  `speedRunModes.ts` and `bet.ts` is **not** moved into the locale files — those keep
  their stable ids (`mode`, `pillar`, `kind`, wager `key`) and English copy as the
  `t()` fallback, and the screens translate at render via `games.modes.<mode>.title`
  etc. Dynamic sentences with an embedded `<strong>` are split into `…Pre` / `…Strong`
  / `…Post` (or a leading-word key) so the markup survives translation; the "N letters"
  label uses an i18next plural (`lettersLabel_one` / `_other`).
  - **Known limitation (not regressed here).** The typed letter games match on the
    **English** country/capital spellings in the data, so in Dutch the chrome reads
    correctly but answers must still be typed in English (e.g. `Germany`, not
    `Duitsland`). The multiple-choice/map games are unaffected (options are shown).
    Country/capital *vocabulary* is the same deferred data item as the quiz content.
- **Profile persistence.** `Profile` gained an optional `language?: Language` field and
  the Dexie schema bumped to `SCHEMA_VERSION = 2`. `createDefaultProfile` records the
  current language; `migrateProfile` backfills `language: 'en'` + `schemaVersion` onto
  pre-existing v1 profiles non-destructively (applied on read in `getProfile`). On load,
  `ProfileProvider` applies the saved language if it differs from the detected one.
- **Country detail & map.** `CountryDetailScreen`, `MapScreen` and the map components
  (`LazyWorldMap` loading text, `WorldMap` error + default aria label) are translated.
  The small, closed **geographic vocabulary** — the 7 continents and 24 regions — is
  translated via `geo.continents.*` / `geo.regions.*`, keyed by the English value with it
  as the `t()` fallback (shown in the continent filter, the country list, and the detail
  subtitle/rows). The 194 country names + capitals remain English (deferred data vocab).
- **Country & capital names (data/content phase).** All 194 country names and capitals
  are translated in [`src/i18n/geoNames.ts`](src/i18n/geoNames.ts) (id → name, per
  language; English falls back to the dataset). Components resolve them through the
  `useGeoNames()` hook, so names render localized in Country Detail, the Map list/search
  (search matches English **and** localized), the Quiz (option labels, subjects, titles),
  and the timed Speed Run deck. The two typed Speed Runs (Capital/Neighbours Blitz) accept
  **either** the English or the Dutch answer. Guarded by `tests/unit/i18n/geoNames.test.ts`
  (every active id has a non-empty Dutch name + capital; no stray ids; fallback behaviour).
- **Generated question prompts (content phase).** The generator stamps each question with
  a stable `promptId` (and `promptVars` for the flag-builder orientation); the committed
  bank was regenerated to carry them. `renderPrompt()`
  ([`src/features/games/promptText.ts`](src/features/games/promptText.ts)) rebuilds the
  prompt at render time from `quizgen.prompt.*` templates + the localized country/capital
  name, with the baked English `prompt` as the fallback (so English is byte-identical and
  Geography Detective — no `promptId`, free-text clues — stays English). Continent Challenge
  options are localized via `geo.continents`. 18 of the 19 prompt templates are covered.
- **Generated question explanations (content phase).** Mirrors the prompts: the generator
  stamps each question with an `explanationId` + `explanationVars` (keys prefixed by how the
  renderer resolves them — `c_` country name, `p_` capital, `k_` continent, `l_` country-id
  list, `o_` orientation, unprefixed = literal). `renderExplanation()`
  ([`src/features/games/explanationText.ts`](src/features/games/explanationText.ts)) rebuilds
  the explanation from `quizgen.explanation.*` templates + localized names, with the baked
  English explanation as the fallback. 2,949 of 3,341 explanations are templated (the
  remaining 4 are the capitals with free-text notes). A unit test asserts **every**
  question's prompt, explanation and statement option render byte-identical to the baked
  English string.
- **Reasoning games, clues & colours (the last content slice).** **Find the Lie** and **In
  Common** build their options from free-text *statement* sentences, so each statement now
  carries a structured descriptor (`optionTexts[option] = { id, vars }`); the UI renders it
  via `quizgen.statement.*` and the explanation via `quizgen.explanation.*`. **Geography
  Detective**'s prompt is rebuilt from three structured clues (`quizgen.clue.*`). **Flag
  colours** are translated via `quizgen.colour.*` (flag-builder options and explanation). A
  shared `renderVars` helper resolves the prefixed vars for prompts, explanations and
  statements (adding `r_` region, `cl_` colour-list).
- **Letter-composition Speed Runs (language-aware).** Country Letters, Letter Count Blitz
  and Capital Letters are built on which letters a name/capital contains, so they must run
  over the **localized** names. `countryLetters.ts`, `letterCount.ts` and `capitalLetters.ts`
  thread an optional `NameOf`/`CapitalOf` resolver (default = the English field, so existing
  behaviour and tests are unchanged); the screens pass a `localizedCountryName`/
  `localizedCapitalName` resolver for the active language. In Dutch the round's letter/length,
  the answer set, the letter/length matching, and the chips all follow the Dutch names (e.g.
  "D" accepts *Duitsland*; "Peking" counts under P), and the resolver accepts the English name
  too. Guarded by `tests/unit/games/letterGamesI18n.test.ts`.
- **Language & currency vocabulary.** All 141 language and 142 currency names are translated
  in [`src/i18n/vocab.ts`](src/i18n/vocab.ts) (keyed by the English name, English falls back
  to the dataset). `localizedLanguage` / `localizedCurrency` feed `renderVars` (via the `lng_`,
  `cur_`, `lngl_` prefixes) so the names render localized in the Good-to-know questions, the
  odd-one-out / Find the Lie / In Common statements, and the country-detail "money"/"language"
  rows. Guarded by `tests/unit/i18n/vocab.test.ts` (full coverage, no strays, English identity).
- **Country-detail authored data (the final slice).** Demonyms (by country id),
  notable-river names (by English name) and the 100 free-text "Did you know?" facts (by
  English text) are translated in [`src/i18n/countryExtras.ts`](src/i18n/countryExtras.ts),
  with `localizedDemonym` / `localizedRiver` / `localizedFact` used by `CountryDetailScreen`.
  English falls back to the dataset. Guarded by `tests/unit/i18n/countryExtras.test.ts`
  (full coverage + English identity). With this, the country-detail page is 100% Dutch.
- **Adding another language.** The data now lives in a handful of keyed tables —
  `geoNames.ts` (countries, capitals), `vocab.ts` (languages, currencies), `countryExtras.ts`
  (demonyms, rivers, facts), the `geo.*` locale keys (continents, regions) and the
  `quizgen.*` templates. A new language is: add its code to `LANGUAGES`, a `translation`
  bundle, and an entry in each of those maps. No component changes.
- **Tests pinned to English.** `tests/setup.ts` forces `i18n.changeLanguage('en')` so
  existing unit/component tests and all non-i18n e2e specs are unaffected.
  `tests/unit/i18n/locales.test.ts` enforces key-path parity, non-empty Dutch, and
  matching `{{placeholders}}` on **every** key. `tests/e2e/i18n.spec.ts` verifies Dutch
  switching/persistence, the Home and header pickers, and that the quiz and Speed Run
  gameplay chrome render in Dutch (prompt **and** explanation), and that the map + country
  detail (incl. translated continent/region and localized country/capital names) render in
  Dutch. `tests/unit/games/{promptText,explanationText}.test.ts` guard English byte-identity.
- **Gate** — typecheck, lint, 241 unit tests, `validate:content`, 72 e2e (Chromium +
  mobile-safari), and the production PWA build all green. (The pre-existing country-quiz
  e2e flake — the detail route races the profile gate after onboarding — is masked by CI's
  `retries: 2`.)

## Deployment & custom domain

- **CI/CD** — every push to `main` runs [`.github/workflows/deploy-pages.yml`]
  (`.github/workflows/deploy-pages.yml`): build → `validate:content` → upload artifact
  → deploy to GitHub Pages. The build sets **`PAGES_BASE=/`** (root base) because the
  site is served at an apex custom domain; Vite's `base` otherwise defaults to `/`.
  The workflow also copies `index.html` → `404.html` (SPA fallback) and `touch`es
  `.nojekyll`.
- **Custom domain** — the app lives at **`worldexplorer.cc`**. [`public/CNAME`]
  (`public/CNAME`) holds the domain and Vite copies it into `dist/`, so each Actions
  deploy re-asserts the custom domain in the published artifact (an Actions deploy
  would otherwise clear the Pages custom-domain setting).
- **DNS** is at the registrar, **DNS-only (no proxy/CDN in front)** so GitHub can run
  its domain check and issue the TLS cert: apex `@` → the four GitHub Pages `A`
  records (`185.199.108–111.153`) and matching `AAAA` (`2606:50c0:8000–8003::153`),
  plus `www` → `zurivad7.github.io` (CNAME). **Settings → Pages → Custom domain** =
  `worldexplorer.cc`, **Enforce HTTPS** on.
- **Redirects are automatic** — GitHub redirects `www` → apex and the old
  `zurivad7.github.io/World-Explorer/` URL → `worldexplorer.cc`; no redirect code.
- **Base-path coupling** — the custom domain and `PAGES_BASE` must change together:
  an apex domain needs `/`, the `github.io/<repo>` sub-path needs `/World-Explorer/`.
  The service worker's `navigateFallback` is `${base}index.html`, so it follows
  whichever base is built. After switching base, hard-refresh once so the old SW does
  not keep serving the previous base.

## Offline & PWA (Phase 6)

- **Manifest & service worker** are provided by `vite-plugin-pwa` (`registerType:
  'autoUpdate'`), registered feature-detected in `main.tsx`. Workbox precaches the
  whole shell plus content — JS/CSS/HTML, the 194 flag SVGs, icons and the generated
  country/geometry/question JSON — so **core non-map games and the map work fully
  offline** (PRD §19/§20). `navigateFallback` is base-aware (`${base}index.html`) so
  offline client-side routing resolves under both the root domain and the GitHub
  Pages sub-path; `maximumFileSizeToCacheInBytes` is lifted to 4 MiB so the ~1.3 MB
  50m geometry chunk is precached, and `cleanupOutdatedCaches` prunes old revisions.
- **PWA helpers** live in `src/lib/pwa`: pure `platform.ts` (`installPlatform`,
  `isStandalone` — kept side-effect-free and unit-tested, and it handles iPadOS
  masquerading as a Mac), plus `useOnlineStatus` and `useInstallPrompt` hooks. The
  hooks are feature-detected and never assume identical PWA support (PRD §19).
- **Offline state** — `OfflineBanner` (in the app shell) shows a calm, reassuring
  banner only while `navigator.onLine` is false; play continues from cache.
- **Installation help** — Settings → *Install on this device* (`InstallHelp`) offers
  a one-tap **Install app** button where the browser fires `beforeinstallprompt`
  (Android/desktop Chromium), always shows platform-specific manual Add-to-Home-Screen
  steps as a fallback, and shows an "installed" state when running standalone.
- **iOS** — `index.html` carries `viewport-fit=cover` and the Apple web-app meta;
  the top header/nav and main use `env(safe-area-inset-*)` so the standalone app
  respects the notch and home indicator.
- Verified by unit tests (platform helpers), component tests (banner + install help)
  and e2e (`pwa.spec.ts`: install section renders; offline banner toggles via
  `context.setOffline`).

## Speed Run & Contact (post-Phase 6)

- **Speed Run** (`src/features/games/speedrun`) is an extra challenge for **ages 8+**
  (`isSpeedRunAllowed` gates the Game Hub card, the hub and the play screen; the 5–7
  band never sees it). Three 30-second blitzes share one `SpeedRunScreen`: **Flag
  Blitz** (see a flag, tap the country from four choices), **Find It Blitz** (tap the
  named country on the map — targets limited to countries ≥ 50,000 km² so they are
  findable), and **Capital Blitz** (type the capital, no options). Answer as many as
  you can before the clock hits zero; score is the correct count.
  - Pure, tested helpers: `answerMatch.ts` (`normalizeAnswer`/`answerMatches` —
    accent/case/punctuation-forgiving, accepts the part before a comma so
    "Washington" matches "Washington, D.C."), `speedRunModes.ts` (`speedRunPool`),
    and `speedRunDeck.ts` (`shuffledDeck`, `choiceOptions`).
  - Progress: each item updates topic + country mastery via the normal `recordAnswer`
    path; a finished run is logged as a **Speed Run** activity (`recordGameCompleted`).
  - **Neighbours Blitz** (`kind: 'neighbours'`, **60s**) is a fourth per-item blitz on
    the shared `SpeedRunScreen`: two of the target's neighbours' flags are shown
    (`neighbourPair`, from countries with ≥2 in-dataset neighbours) and the player
    **types** the country between them — no choices. Typed answers are resolved
    forgivingly with `buildResolver` (reused from Country Letters, so "USA"/"UK" count).
    Per-mode length comes from an optional `seconds` on `SpeedRunModeMeta` (defaults to
    `SPEED_RUN_SECONDS = 30`).
  - **Country Letters** (`countryLetters.ts` + `CountryLettersScreen.tsx`) is a fourth,
    *name-as-many-as-you-can* Speed Run on its own route (`/play/speed/letters/game`):
    given a letter, type every country that **starts with** it (45s) or **contains** it
    (60s). Pure helpers pick a letter that has enough countries (so a round is never a
    dead end — this also drops W/X, which start no country), resolve typed input to a
    country through a forgiving lookup (canonical name + `and`/`saint` variants +
    authored aliases like "USA"/"St Lucia"), and `judgeGuess` classifies each guess
    (correct / duplicate / wrong-letter / unknown). The round ends early with a win when
    every country is named. The end screen reveals the ones missed.
  - **Letter Count Blitz** (`letterCount.ts` + `LetterCountScreen.tsx`) is another
    *name-as-many-as-you-can* Speed Run on its own route (`/play/speed/lengths/game`, 60s):
    given a number, type every **one-word** country whose name has exactly that many
    letters (5 → India, China, Niger; 7 → Nigeria). By design only single-word names are
    answerable, so "how many letters?" is never ambiguous (no arguing over "South Korea").
    Pure helpers pick a length that has enough one-word countries (the playable band is
    4–10; 11+ has too few to be fun), and `judgeLengthGuess` classifies each guess
    (correct / duplicate / wrong-length[multi-word|length] / unknown). It reuses Country
    Letters' `buildResolver` and `nameLetters`, so "USA"/"St Lucia" resolve and accents are
    stripped before counting. Ends early with a win when every country is named; the end
    screen reveals the ones missed.
  - **Capital Letters** (`capitalLetters.ts` + `CapitalLettersScreen.tsx`) is the capitals
    sibling of Country Letters on its own route (`/play/speed/capitals/game`, **120s**):
    given a letter, type every **capital city** that starts with it. Pure helpers pick a
    letter with enough capitals (`MIN_FOR_LETTER = 6`, so a two-minute round isn't a quick
    dead end — yields A/B/C/D/K/L/M/N/P/R/S/T/V and drops I/Q/U/Z…), and `judgeCapitalGuess`
    classifies each guess (correct / duplicate / wrong-letter / unknown). `buildCapitalResolver`
    maps capital→country forgivingly (normalised name, the part before a comma so
    "Washington" resolves "Washington, D.C.", and saint/st variants). Ends early with a win;
    the end screen reveals the missed capitals (with their countries).
- **Contact link** — `AppFooter` renders a footer on every screen with a "Contact Me"
  mailto for feedback/suggestions/corrections. The address is a single constant
  (`FEEDBACK_EMAIL` in `AppFooter.tsx`); until it is set the footer shows a neutral
  line and no link, so a placeholder is never shipped.

## Games (Phase 4)

- `QuizScreen` (`src/features/games/QuizScreen.tsx`) is a single engine-driven
  screen serving all six modes plus the daily challenge (`/play/:mode`, where
  `:mode` may be `daily`). It builds a session with the adaptive selector, shows a
  progress bar, renders options per mode, gives immediate feedback + explanation,
  then a results screen.
- Per-mode rendering rules live in `quizConfig.ts` (pure): option kind
  (country-name / country-flag / text / colours), whether the prompt shows a flag,
  and whether the question is map-based. Map questions render the interactive map
  **and** an equivalent set of buttons — the accessible / offline non-map path
  (PRD §7.4, §19).
- The question bank moved to its own module (`src/data/questions.ts`) and the
  games route is `React.lazy`-loaded, so the ~180KB of question JSON is code-split
  into the games chunk and kept out of the initial bundle (PRD §23).

## Progress & persistence (Phase 5)

- `ProgressProvider` (`src/app/providers/ProgressProvider.tsx`) loads all progress
  + stats from IndexedDB on mount and exposes `recordAnswer`, `recordGameCompleted`,
  derived selectors (`discoveredCountryIds`, `topicMastery`, `masteryFor`) and
  `reset`. It wraps the authenticated app under `RequireProfile`.
- Every answered question updates **topic mastery** and **per-country mastery**
  (`applyAnswer`, 0–100 clamp); a country becomes **discovered** on its first
  correct answer (`discoveredAt`). Persisted immediately (FR-011/FR-012/FR-016).
- Adaptive selection is now cross-session: `QuizScreen` feeds stored progress into
  `selectQuestions`, so difficulty tracks real mastery (FR-014/AC-10).
- **Passport** shows discovered count, per-continent completion bars, and flag
  "stamps"; **Achievements** evaluates badge criteria via the pure
  `earnedAchievementIds` (FR-013); **Progress** shows topic mastery, practise
  suggestions and recent activity. The Explore map highlights discovered/mastered
  countries. The Game Hub shows a "done today" state for the daily challenge.
- A v2 Dexie `stats` store holds `gamesCompleted`, `lastDailyDate` and a capped
  `recentActivity` list. Settings → reset clears everything and restarts onboarding.
- Verified by an e2e that plays a game and re-reads progress after a full reload.

## Game engine (Phase 3)

All pure, deterministic and unit-tested in `src/lib/game-engine`; the game UIs in
Phase 4 consume it.

- **Selection** (`selection.ts`) — adaptive question picking (FR-014, AC-10):
  filters by age band, targets the difficulty band matching per-topic mastery,
  prioritises weaker topics, and avoids recently-seen questions. Seeded so ties
  break deterministically but vary across sessions.
- **Session** (`session.ts`) — immutable quiz state machine: current question →
  `answerCurrent` (records + returns feedback, no auto-advance so the explanation
  can show) → `advance` → summary/score.
- **Daily challenge** (`dailyChallenge.ts`) — deterministic per local date, drawn
  from the local bank with variety across game modes (FR-015).
- **Scoring/mastery** (`scoring.ts`, `mastery.ts`) — from Phase 0: answer
  validation and the 0–100 mastery update (PRD §10).

## Map (Phase 2)

- **Geometry** — `scripts/build-content.ts` converts Natural Earth (via
  `world-atlas`, 110m) TopoJSON to GeoJSON, keeps every included country with
  geometry, and keys each feature by `geometryId` (= country id). Output: `src/data/geometry/countries.geo.json`.
- **Abstraction** (`src/features/map/mapModel.ts`) — pure, provider-agnostic:
  feature→country id, visual-state/style resolver, fit-to-country bounds. Unit-tested.
  Game/UI code only ever sees country ids, never Leaflet objects (PRD §16).
- **Rendering** (`WorldMap.tsx`, lazy-loaded via `LazyWorldMap`) — Leaflet with a
  GeoJSON layer, **no tile layer by default** so it works offline; an OSM tile layer
  is pluggable per-map (`showTiles`) with attribution. Touch pan/pinch-zoom,
  responsive via `ResizeObserver`, graceful error fallback ("play other games").
- **Screens** — Explore renders the map with a searchable list as the accessible /
  offline fallback (PRD §7.4, §19); Country Detail shows a fit-to-country mini-map.
- **Full world map** — `countries.geo.json` contains every independent country with
  110m geometry (165), all interactive. (An earlier faint gray base layer was
  removed once every country became explorable.)
- **Antimeridian** — Russia and Fiji cross ±180°; the build unwraps polygon rings
  so they render contiguously instead of as bands across the map.
- Leaflet + geometry are code-split, so the initial bundle is unchanged.

### E2E note

The environment ships a preinstalled Chromium whose build differs from Playwright's
expected one. `playwright.config.ts` detects the binary under
`PLAYWRIGHT_BROWSERS_PATH` and uses it via `executablePath` (no browser download).

## Content pipeline (Phase 1)

Geography content is **generated and validated at build time**, then committed:

- **Authored source** — `src/data/countries/source.ts` is an enrichment overlay
  (child-friendly facts, difficulty hints, continent overrides) for the originally-
  curated countries, plus `src/data/flags/templates.ts` (simplified flags for Flag
  Builder). Country *inclusion* is now driven by `world-countries` (all independent
  states), not this file.
- **Generator** — `scripts/build-content.ts` (`npm run build:content`) pulls
  metadata from `world-countries`, copies flag SVGs from `flag-icons` into
  `public/assets/flags/`, runs the pure generators in `src/data/generate.ts`, and
  writes `src/data/countries/countries.generated.json` +
  `src/data/questions/questions.generated.json`.
- **Full dataset:** the build includes **all ~194 independent countries** from
  `world-countries` (capital + flag + mappable continent). `source.ts` is now an
  *enrichment overlay* (authored facts, difficulty hints, continent overrides) for
  the originally-curated set; everything else is derived — difficulty from land
  area, facts default to none (optional; Country Detail hides the section).
- **Questions are templated, not AI-generated** (PRD §4) — deterministic templates
  over reviewed country data, so the bank is reproducible and reviewable. Current
  bank: 194 countries, 1370 questions (flag 388, capital 388, continent 194, map
  194, detective 194, flag-builder 12). 29 micro-states have no 110m map geometry,
  so they're in the dataset but not drawn on the map (165 map geometries).
- **Validation** — `npm run validate:content` runs structural/referential checks
  (`validateContent`) **and** MVP completeness gates (`validateCompleteness`:
  ≥50 countries, all inhabited continents, ≥10 questions/mode, flag+capital+geometry
  present). Both gate CI.
- Geography/continent conventions and source attributions: see
  `docs/geography-conventions.md` and `NOTICE.md`. When changing content, edit the
  source files, run `build:content`, and commit the regenerated JSON + flags.

## Visual design & accessibility

- Playful, high-energy look for children: a gradient header, a vibrant "jewel-tone"
  palette where each game and home tile has its own colour, rounded cards, soft
  shadows and gentle hover lifts (all animation respects `prefers-reduced-motion`).
- **Colour is never the only signal** (PRD §21, colour-blind safety):
  - Quiz answers show a **✓ / ✗ badge** and a "Correct! / Good try!" headline with
    an emoji, in addition to green/red — so right vs wrong is clear without colour.
  - Nav/active and selected states use weight + a filled pill, not just colour.
  - Card colours are decorative; every card also carries a distinct emoji + label.
- Text is AA-contrast: dark ink on light surfaces, white on the jewel-tone cards.
  Focus-visible rings are kept for keyboard users.
- All styling lives in `src/styles/global.css` (design tokens in `:root`); card
  colours are assigned by `:nth-child` so no component changes are needed.

## Decisions

- **Stack** follows PRD §17: React + TypeScript + Vite, `vite-plugin-pwa`, Dexie
  (IndexedDB), Vitest + RTL + Playwright, ESLint + Prettier, TS strict mode.
- **Package manager: npm.**
- **TypeScript strict**, plus `noUncheckedIndexedAccess` and
  `exactOptionalPropertyTypes` for extra safety on content records.
- **Data sourcing (chosen, to be applied in Phase 1):** build the 50-country slice
  from established open datasets rather than hand-typing everything —
  [`world-countries`](https://www.npmjs.com/package/world-countries) for metadata,
  an open SVG flag set for `flagAsset`, and Natural Earth country polygons (GeoJSON)
  for map geometry. Questions and child-friendly facts are **hand-authored and
  reviewed** — the PRD forbids unreviewed AI-generated child-facing content (§4).
- **Country `id`** = lowercased ISO 3166-1 alpha-2 (`fr`, `br`, `jp`). Stable
  identifier per PRD §15. `geometryId` currently mirrors `id`; it stays a separate
  field so map geometry can diverge from text content (PRD §16).
- **Content validation** (`src/data/validate.ts`, run via `npm run validate:content`)
  fails the build on structural/reference errors; coverage gaps (e.g. a game mode
  with no questions yet) are warnings in Phase 0 and tightened later.
- **Map abstraction (Phase 2):** map interactions will return a country `id`, never
  Leaflet-specific objects, so game logic stays provider-agnostic (PRD §16).

## Assumptions

- One local profile per device (`profile` store keyed by a fixed id). No multi-user
  profiles in MVP.
- `Progress.key` is either a country id or `topic:<topic>` — a single store covers
  both country and topic mastery.
- Antarctica is included in the `Continent` union for completeness but excluded from
  passport continent progress (no countries).
- Seed countries have empty `neighbours` because none of the three border each other;
  the neighbour graph is populated with the full slice in Phase 1.

## Open questions / to document

- ~~**Disputed & transcontinental geography**~~ — resolved in
  `docs/geography-conventions.md` (Russia→Europe, Türkiye/Kazakhstan→Asia, Egypt→Africa).
- ~~**Flag asset licensing**~~ — flag-icons is MIT, world-countries is ODbL;
  attribution recorded in `NOTICE.md`.
- **Map tile provider & attribution (Phase 2):** select an OSM-compatible tile
  provider and wire required attribution before Phase 2 ships (PRD §16, §35). Each
  country already has a stable `geometryId` (currently = its id) ready to bind to
  real geometry.
- **Flag Builder templates (PRD §7.6):** decide the controlled template format for
  simplified flags.
- **Icons:** `public/icons/*` are solid-colour placeholders. Replace with designed
  maskable icons before release.

## Commands

```bash
npm install
npm run dev              # start dev server
npm run typecheck        # tsc project references, no emit
npm run lint             # eslint
npm run test             # vitest (unit + component)
npm run test:e2e         # playwright (requires browsers installed)
npm run build:content    # regenerate country + question data from sources
npm run validate:content # content integrity + MVP completeness checks
npm run build            # typecheck + production build
```

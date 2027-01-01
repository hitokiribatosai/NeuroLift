# NeuroLift project handover

Last reviewed: **2027-01-02**. Read `AGENTS.md` first on recovery.

### PWA update-banner race fix, FR/AR catalog polish, and native builds 28/26 — 2027-01-02

- **PWA update prompt race (`utils/sw-registration.ts`, `components/ui/PwaStatus.tsx`, `utils/interfaceCopy.ts`, `tests/unit/pwaStatus.test.tsx`):** Queued waiting service-worker state (`getPendingPwaUpdate()`, `isPwaUnavailable()`, `activatePwaUpdate()`) and checked `navigator.serviceWorker.getRegistration()` on mount so updates that finish before React mounts always render the reload banner. Added throttled (60 s) `visibilitychange` update checks, localized EN/FR/AR banner text (`pwa_update_ready`, `pwa_download_failed`), explicit `surface-accent` styling, and a synchronous `activatingRef` double-click guard (caught by the new unit test).
- **French & Arabic translation polish (`utils/exerciseCatalog.json`, `tests/unit/media3d.test.ts`):** Polished all **684** `fr` and `ar` exercise names — **0** Latin letters left in Arabic and **0** forbidden untranslated English words left in French (allowing standard gym loanwords like `hip thrust`, `leg curl`, `pull-over`, `face pull`, `floor press`, `bird dog`), fixed French apostrophes/awkward phrases, and added automated assertions to `tests/unit/media3d.test.ts`.
- **Verification:** `npm run check` passed (typecheck, lint, **20/20** unit files / **69/69** tests including `pwaStatus.test.tsx` and strengthened `media3d.test.ts`, production build — 29 precached web files). Playwright Chromium across 7 specs (`exercise-3d`, `exercise-picker`, `website`, `pwa`, `website-alignment`, `refinements`, `rtl`): **45/45 passed**.
- **Native builds (previous 27/25 deleted):**
  - **Android 1.3.25 / versionCode 28** (`builds/android/NeuroLift-1.3.25-build28-android-test.apk`, **20,765,405 bytes / 20.8 MB**, debug-signed test APK, release web assets, HTTPS preview API):
    SHA-256: `75bdbe9b66c3393e4df4353c7f01b5c621257ba5fe2b2a6b15074a366e6a4a6b`.
  - **iOS 1.3.25 / build 26** (`builds/ios/NeuroLift-1.3.25-build26-ios-simulator.app`, unsigned Debug simulator app built on Xcode 26.5):
    App executable SHA-256: `6ad55906c6559e4461f625429433cc1494ca292ce5f7f13a3cc210d87fb0e511`.
  - Both verified with `release` assets, HTTPS preview API, and updated version numbers (`Info.plist` `1.3.25` / `26`).
- **Not tested / preserved:** Physical Android/iPhone testing remains with the owner. Pre-existing uncommitted `contexts/ClockContext.tsx` and `hooks/useDurableClock.ts` remain untouched and unstaged.
- Checkpoint: `checkpoint-2027-01-02-pwa-update-and-i18n-polish`.

### Replaced catalog with full 684 TalktoFit 3D exercises + science-backed ordering + native builds 27/25 — 2027-01-01

Replaced the 231 legacy exercises and all bundled 2D `free-exercise-db` photos with the complete **684-exercise** catalog from `cihataykas/talktofit-3d-exercises@8fc05f3660be8f147a9da154aa6e653af374ee83` across web, Android, and iOS:

- **Unified catalog (`utils/exerciseCatalog.json`, `utils/exerciseData.ts`, `utils/exercise3d.ts`):** All 684 TalktoFit exercises organized into NeuroLift's 7 groups (`Chest`, `Back`, `Shoulders`, `Legs`, `Arms`, `Core`, `Cardio` including `Mobility` and `Obliques`), natural anatomy subgroup order (`Upper Chest → Middle Chest → Lower Chest`, `Lats → Mid Back → Upper Back → Lower Back`, etc.), 5 equipment buckets, localized `en`/`fr`/`ar` labels, and all 22 unique muscle labels localized in EN/FR/AR. Added `utils/legacyExerciseAliases.json` so older saved workouts/templates/notifications still resolve muscle groups and matching 3D demos.
- **Science-backed organization (`utils/exerciseEvidence.ts`, `utils/translations.ts`, `ProgramPlanner.tsx`, `TrackerSelection.tsx`):** Expanded to **18** peer-reviewed PubMed-backed exercises across Chest (`Barbell Incline Bench Press`, `Barbell Bench Press`, `Push Up`), Back (`Lat Pulldown`, `Wide-Grip Lat Pulldown`), Shoulders (`Dumbbell Lateral Raise`, `Leaning Cable Lateral Raise`), Legs (`Barbell Squat`, `Barbell Hip Thrust`, `Seated Leg Curl`, `Lying Leg Curl`, `Standing Calf Raise (Machine)`, `Seated Calf Raise`, `Bodyweight Squat`, `Dumbbell Goblet Squat`), and Arms (`Cable Rope Overhead Tricep Extension`, `Dumbbell Preacher Curl`, `Barbell Curl`). Direct studies sort first, related movements second, then alphabetical in both the catalog and Library; research badges also show in the workout exercise picker.
- **Pure-3D cleanup (`ExerciseDemo.tsx`, `Exercise3DViewer.tsx`, `WebExperience.tsx`, `website.css`, `demoData.ts`):** Deleted all 256 legacy `public/exercises/*.jpg` photos, `public/exercises/LICENSE.txt`, `utils/exerciseMedia.json`, `utils/exercise3dMedia.json`, `scripts/import-exercise-media.mjs`, and `tests/unit/media.test.ts`. Replaced Home preview photos and Library card thumbnails with crisp 3D wireframe tiles. Kept both MIT licenses in `public/exercises/talktofit/`.
- **Web verification:** `npm run check` passed (typecheck, lint, **19/19** unit files / **66/66** tests, production build — SW precache shrunk from **256 → 29** built files). Playwright Chromium across 8 specs (`exercise-3d`, `exercise-picker`, `website`, `tour`, `gym-flow`, `refinements`, `pwa`, `website-alignment`): **74/74 passed** (71 on first pass, 3 fixed after restoring natural subgroup order & `.first()` on duplicate study citation links, then **33/33** rerun passed). Home and Library screenshots visually verified.
- **Native builds (previous 26/24 deleted):**
  - **Android 1.3.24 / versionCode 27** (`builds/android/NeuroLift-1.3.24-build27-android-test.apk`, **20,759,965 bytes / 20.8 MB**, down ~14.5 MB from 35.3 MB; debug-signed test APK, release web assets, HTTPS preview API):
    SHA-256: `224724706d987eb7a4fea1d83db8442f6bd5fe413cc4e3080a5445b740cb6aa7`.
    Verified `android release asset checks passed`, `native-build.json`, `Exercise3DViewer-rOe8_nr1.js`, `talktofit/LICENSE.txt`, and `0` exercise `.jpg` files.
  - **iOS 1.3.24 / build 25** (`builds/ios/NeuroLift-1.3.24-build25-ios-simulator.app`, unsigned Debug simulator app built on Xcode 26.5):
    App executable SHA-256: `2e3f1a9e0039b1dd3a60396d73fa275ec52935db670e8a0b9fad7da3ceebef79`.
    Verified `ios release asset checks passed`, `Info.plist` (`1.3.24` / `25`), `native-build.json`, `Exercise3DViewer-rOe8_nr1.js`, `talktofit/LICENSE.txt`, and `0` exercise `.jpg` files.
- **Not tested / preserved:** Physical Android/iPhone installation and runtime testing remain separate. Pre-existing uncommitted `contexts/ClockContext.tsx` and `hooks/useDurableClock.ts` remain untouched and unstaged.
- Checkpoint: `checkpoint-2027-01-01-talktofit-684-catalog`.

### Native builds 26/24 (3D viewer + removed SVG drawings) — 2026-12-31

Rebuilt both native artifacts from the latest `main` web bundle (TalktoFit interactive 3D viewer, 128 `free-exercise-db` 2D photos, 0 `workout-guide` SVGs) with release web assets and the public HTTPS preview API (`https://neurolift-api-preview.onrender.com/api`):

- **Android 1.3.23 / versionCode 26** (`builds/android/NeuroLift-1.3.23-build26-android-test.apk`, 35,310,294 bytes, debug-signed sideload test APK — not store-signed):
  SHA-256: `8dfab74e8c77016b59024f89b241742dba2bcdebbd7aaeab5b91409dc4c4ed06`.
  Verified `android release asset checks passed`, `assets/public/native-build.json` (`"mode": "release"`, HTTPS API), `Exercise3DViewer-CUUQDFpq.js`, `exercises/talktofit/LICENSE.txt`, and `0` `workout-guide` files.
- **iOS 1.3.23 / build 24** (`builds/ios/NeuroLift-1.3.23-build24-ios-simulator.app`, unsigned Debug simulator build on Xcode 26.5 — not an installable physical-iPhone IPA):
  App executable SHA-256: `860bd97d1bb399c512f5d4719c80db6d42d748590b1fa1a38c5fc26c8f53ab5b`.
  Verified `ios release asset checks passed`, `Info.plist` (`1.3.23` / `24`), `public/native-build.json` (`"mode": "release"`, HTTPS API), `Exercise3DViewer-CUUQDFpq.js`, `exercises/talktofit/LICENSE.txt`, and no `workout-guide` folder.
- Previous `NeuroLift-1.3.22-build25-android-test.apk` and `NeuroLift-1.3.22-build23-ios-simulator.app` were deleted per the latest-build-only retention policy.
- **Not tested:** Physical Android/iPhone installation and runtime acceptance remain separate. Pre-existing uncommitted `contexts/ClockContext.tsx` and `hooks/useDurableClock.ts` remain untouched and unstaged.
- Checkpoint: `checkpoint-2026-12-31-native-builds-26-24`.

### Removed `workout-guide` white-line SVG drawings — 2026-12-31

Deleted all 42 `workout-guide` white-line SVG exercise demos (`public/exercises/workout-guide/`, 84 SVGs plus license/attribution files) per owner feedback that they are poor 2D representations:

- **Coverage (`utils/exerciseMedia.json`, `docs/MEDIA.md`):** Retained all **128** `free-exercise-db` photo demos and all **170** TalktoFit 3D demos. **39** of the 42 removed drawings already have interactive 3D demos (including `Pike Push-ups`); **3** (`Donkey Kicks`, `Shoulder Taps`, `Walking`) now show a clean text fallback. Total combined coverage is **188 / 231** unique exercises (`170` 3D, `18` photo-only, `43` text fallback).
- **Cleanup (`scripts/import-exercise-media.mjs`, `components/ui/ExerciseDemo.tsx`, `components/features/ProgramPlanner.tsx`, `components/web/website.css`):** Removed `workout-guide` importer code, source unions/dark-background branches, and the two SVG-only `website.css` rules.
- **Verification:** `npm run check` passed (typecheck, lint, **20/20** unit files / **67/67** tests including updated `media.test.ts` and `media3d.test.ts`, production build — SW precache reduced from **340 → 256** files, main JS chunk from **649.00 → 631.78 kB**). Playwright Chromium (`exercise-3d`, `exercise-picker`, `refinements`, `pwa`, `website-alignment`) **37/37 passed**, including `188 exercise demos` and `Pike Push-ups` opening straight into 3D with no `2D` drawing toggle.
- **Not changed:** Pre-existing uncommitted `contexts/ClockContext.tsx` and `hooks/useDurableClock.ts` remain untouched and unstaged. Native Android/iOS binaries were not rebuilt.
- Checkpoint: `checkpoint-2026-12-31-remove-workout-guide-drawings`.

### Interactive 3D exercise demonstrations (TalktoFit 3D Exercises) — 2026-12-31

Integrated the MIT-licensed TalktoFit 3D Exercise Viewer (`cihataykas/talktofit-3d-exercises` pinned at commit `8fc05f3660be8f147a9da154aa6e653af374ee83`, with `devteamdrew/gym3d` equipment meshes also under MIT) inside `ExerciseDemo.tsx` for both Library details and active workout "View details" modals:

- **Coverage (`utils/exercise3dMedia.json`, `utils/exercise3d.ts`):** Curated **170** anatomically and equipment-accurate 3D matches out of 231 distinct exercises, including **21** exercises that previously had no 2D demo — raising combined coverage (3D ∪ 2D) from **170 → 191 / 231** (`18` remain 2D-only where TalktoFit lacks an accurate variant; `40` remain text fallback). Bundled 2D demos (`public/exercises/`, `utils/exerciseMedia.json`) stay intact for Library card thumbnails and instant offline fallback.
- **Lazy player & licensing (`utils/exercise3dPlayer/`, `components/ui/Exercise3DViewer.tsx`, `public/exercises/talktofit/`):** Vendored the 4-file Three.js player (`asset.ts`, `index.ts`, `paint.ts`, `skin.ts`, guarded `matchMedia`, `enableDamping = false`) and bundled both `LICENSE.txt` and `gym3d-LICENSE.txt`. `Exercise3DViewer` is loaded with `React.lazy` + `ViewerErrorBoundary` so `three` lives in its own async chunk (`Exercise3DViewer-CM05IeJQ.js`, 589.04 kB / 150.13 kB gzip) and does not affect initial startup. Controls include play/pause, speed (`0.5×`/`1×`), male/female body toggle (persisted in `neuroLift_3d_body`), localized EN/FR/AR muscle focus chips (all 20 unique muscle names translated), common-mistake comparison vs good form, `2D`/`3D` view toggle when a 2D fallback exists, active accent sync, and MIT attribution (plus `Source movement` when names differ).
- **CDN delivery & offline caching (`scripts/sw-template.js`):** Full upstream `data/` is ~294 MB, so clips/rigs/equipment/skins load on demand from the immutable pinned jsDelivr URL (overridable via `VITE_3D_DATA_URL`). The service worker runtime-caches fetched files from that pinned prefix in a dedicated `neurolift-3d-8fc05f36` cache without inflating the upfront precache or caching `/api/`. Failed/offline first loads cleanly fall back to bundled 2D frames or an honest unavailable notice with `Retry 3D`.
- **UI & contrast (`ProgramPlanner.tsx`, `utils/interfaceCopy.ts`, `docs/MEDIA.md`):** Updated Library header pill to `191 exercise demos`, added a 3D wireframe thumbnail placeholder for 3D-only cards, added `3D demo` badge, centralized EN/FR/AR copy in `utils/interfaceCopy.ts`, and ensured active lime pills inside portal modals keep `#17242a` dark text in both light and dark modes (`surface-accent` without competing `bg-teal-*`/`text-white` utilities).
- **Verification:**
  - `npm run check` passed: typecheck, eslint, **20/20** unit test files (**67/67** tests, including new `tests/unit/media3d.test.ts` and existing `media.test.ts` SHA-256 checks), production build (SW precaches 340 built files).
  - Playwright Chromium (`exercise-3d.spec.ts`, `exercise-picker.spec.ts`, `refinements.spec.ts`, `pwa.spec.ts`, `website-alignment.spec.ts`): **36/36 passed** — verified lazy chunk loading, `191 exercise demos`, 3D viewer render + interactive controls + light/dark pill contrast (`rgb(23, 36, 42)`), active workout "View details" modal, newly covered 3D-only badge/viewer, and CDN abort fallback to 2D / unavailable notice with zero `pageerror`s.
  - Playwright mobile WebKit (`iPhone 13`): `refinements.spec.ts` **17/17 passed**, plus standalone mobile-WebKit smoke check on `Incline Dumbbell Press` returned `{ hasCanvas: 1, hasLoading: 0, hasFallback: 0, errors: [] }`.
  - Visually inspected desktop light/dark and iPhone 13 WebKit 3D viewer screenshots.
- **Not changed / not rebuilt:** Pre-existing uncommitted `contexts/ClockContext.tsx` and `hooks/useDurableClock.ts` were left untouched and unstaged. Native Android/iOS binaries were **not** rebuilt for this web change; physical-device acceptance remains separate.
- Checkpoint: `checkpoint-2026-12-31-3d-exercise-viewer`.

### Exercise picker muscle/area label overflow fix (FR) — 2026-12-21

Owner screenshot in French (`red` accent) showed long muscle group/area labels (`Abdominaux`, `Deltoïde Antérieur`, `Deltoïde Postérieur`) overflowing past their buttons inside the 2-column desktop `ExerciseGroupSelector` card (`~86px` per column inside `220px`).

- **`components/ui/ExerciseGroupSelector.tsx`:** Switched stacked desktop `[role="group"]` grids from `lg:grid-cols-2` to `lg:grid-cols-1`, with full-width start-aligned buttons (`px-3 py-2.5 whitespace-normal break-words lg:w-full lg:text-start`).
- **`components/web/website.css`:** Added `.website-redesign .exercise-group-selector button { min-width: 0; overflow-wrap: break-word; }` and widened the mobile filter sheet 2-column breakpoint from `380px` to `560px` so phones `390–560px` don't squeeze labels into 3 columns.
- **`tests/browser/website-alignment.spec.ts`:** Added French `xlarge` font-size regression checking zero text overflow and container containment at `1280×900`, `1440×900`, and the `390×844` mobile filter sheet.
- Verification: `npm run check` passed (typecheck, lint, **66/66** unit tests, production build); Chromium (`website-alignment`, `exercise-picker`, `platform-layout`, `gym-flow`) **46/46 passed**; mobile WebKit (`--grep-invert "failed finish preserves session"`) **55/55 passed**; full-page French screenshot (`1440×900`, `red` accent) visually verified clean.
- Uncommitted local work preserved untouched: `contexts/ClockContext.tsx` and `hooks/useDurableClock.ts`. Checkpoint: `checkpoint-2026-12-21-picker-group-alignment`.

### Website alignment, overlap and theme/RTL contrast fixes — 2026-12-21

Audited the built website across desktop (`1440×900`), tablet (`900×800`) and mobile (`390×844`) viewports in light/dark themes and EN/FR/AR (including RTL), and fixed the confirmed visual, alignment and contrast defects without changing app behavior or touching the uncommitted durable-clock work:

- **Arabic dark mode / RTL (`index.css`):** Removed global `!important` color-forcing rules under `html.dark [dir="rtl"]` and `word-break: break-word` / inherited text-fill overrides under `[dir="rtl"] *` that turned `.web-primary` buttons white-on-white, lime pills white-on-lime, and broke short numbers (`01`, `6420`) mid-number.
- **Explicit `surface-soft` role (`website.css`, `docs/FRONTEND-ARCHITECTURE.md`):** Added `.surface-soft` (`--web-soft`) and replaced misused `.surface-accent` on translucent containers/badges/buttons in `TrackerSetup`, `TrackerSelection`, `Tracker`, `TrackerTemplateEditor`, `ExerciseEvidenceHighlights`, `PlateCalculator`, and `Journal` so nested buttons/text remain legible in both themes.
- **Clock timer inputs (`Clock.tsx`, `website.css`):** Added `input.clock-time-input` (matching `.web-surface input:not(...)` specificity), `dir="ltr"` on the `MM:SS` flex group, and accessible labels so the global `16px !important` anti-zoom rule no longer crushes timer inputs.
- **Home, Tour, Active Session, Selection & Tablet/Mobile polish (`WebExperience.tsx`, `website.css`, `ExerciseGroupSelector.tsx`, `SpotlightButton.tsx`):** Turned Home's Next Planned Workout card into a spaced horizontal `.web-next-planned` flex panel; removed stray hairline dividers on inline Tour/Selection text buttons; prevented `01` wrapping and centered `+ Add Exercises` / `Reorder` in `WebSession`; added spacing above set labels and inside finish-confirmation buttons; widened the desktop muscle selector column to `220px`; centered `Privacy Policy` in the tablet side rail; added responsive font scaling on narrow mobile bottom nav labels (`<=420px`); centered `SpotlightButton` content; aligned `Account` label-input spacing and hid empty status height; switched `Privacy` list padding to logical `ps-5` without all-green body text; switched `TrackerSelection` search padding/icon to logical `start-0 ps-4` / `ps-11 pe-4`.
- **Journal cards & chart (`Journal.tsx`):** Moved Edit/Save/Delete and Share/Delete card actions into normal-flow flex rows so they never overlap titles, `TOTAL VOLUME`, or body weight on mobile/RTL; aligned the `Body Metrics` right column cleanly; made `VolumeChart` full-width with undistorted HTML `[data-chart-point]` dots and `<bdi>`-wrapped dates so Arabic dates render cleanly alongside the left-to-right plot.
- **Tests:** Added `tests/browser/website-alignment.spec.ts` (6 regressions) and updated `tests/browser/refinements.spec.ts` line 261 to assert `[data-chart-point]` instead of `svg circle`.

Verification:
- `npm run check` passed (typecheck, lint, **66/66** unit tests, production build; existing large-chunk advisory).
- Targeted Chromium (`refinements.spec.ts`, `website-alignment.spec.ts`, `rtl.spec.ts`, `theme-polish.spec.ts`): **32/32 passed**.
- Mobile WebKit (`--grep-invert "failed finish preserves session"`): **55/55 passed**.
- Earlier full Chromium run (107 tests) passed 103/107: 1 was the updated `svg circle` chart assertion (now green) and 3 were `completion-safety.spec.ts` failures caused by the **pre-existing uncommitted `hooks/useDurableClock.ts`** removing `neuroLift_workout_active` instead of writing `'false'`.
- Visual screenshot re-check passed for desktop/tablet/mobile light/dark and EN/FR/AR including updated `Clock` timer inputs and `Journal` Arabic dates.
- **Preserved untouched (unstaged):** `contexts/ClockContext.tsx` and `hooks/useDurableClock.ts`. Installed native Android/iOS binaries were **not** rebuilt for this website-focused fix.
- Checkpoint: `checkpoint-2026-12-21-website-alignment-contrast` (verify remote push result via `git ls-remote`).

### Native build 25/23 and final regression results — 2026-10-28

- Android **1.3.22 / 25** compiled successfully with release web assets/public
  HTTPS API and debug signing for sideload testing. Packaged manifest verified.
  `builds/android/NeuroLift-1.3.22-build25-android-test.apk`
  SHA-256: `a35cb8207cce5b1e85c387f0a56f6be9ab6463596562386a6ee63949feb8976c`.
- iOS **1.3.22 / 23** compiled from a fresh derived-data folder using pinned cached
  packages, signing disabled. Simulator-only, not an installable physical IPA.
  `builds/ios/NeuroLift-1.3.22-build23-ios-simulator.app`
  App executable SHA-256: `63b760c4920e66caae858993a41f858b27cc7a28cecfb1297e5c020e3e7ffd0d`.
  Installed over the existing iPhone 17 app and launched successfully. Screenshot
  shows the preserved dark-theme Home and Resume workout entry with safe areas.
  Native input testing is blocked: CUA coordinate clicks repeatedly returned
  `noWindowsAvailable`, including after re-binding and raising the window. No
  complete native workout/navigation/notification test is claimed.

The superseded Android24/iOS22 artifacts were moved to macOS Trash with Oct 28
suffixes and are recoverable. Newest build folders now contain only build25/23.
Physical testing belongs to the owner; see `docs/DEVICE-ACCEPTANCE.md`.

Final verification: 66 unit tests, types/lint/build, all **98 persistence tests**
and all **202 UI browser tests** passed. The initial UI run had four failures in
two tests across both engines: assertions expected empty draft arrays recreated
by mount effects. They now require removed completed-session keys; all associated
UI/history assertions remain, and the full suite passed after this correction.
Native assets validated for both platforms. PostgreSQL validation remains blocked
by the absent local server/engine; no hosted database was changed.

Production storage remains legacy. New recovery/upgrade controls are gated to
the initialized-database path; these binaries do NOT activate record migration.
Shared draft-save/editor protections are active. Clock-effect persistence and
full canonical-runtime acceptance remain before a default switch, in addition to
PostgreSQL and real-device record-sync acceptance. This is not a completed rollout.
Checkpoint: `checkpoint-2026-10-28-recovery-editor-native-builds`.

### Account recovery and editor acceptance — 2026-10-28

Added explicit old-cache reconciliation in staged database mode. Account sync
offers an export-first recovery flow after server 426. The repository archives
the old cache in the same transaction as the enrollment checkpoint, rejects stale
export generations, downloads resumably, preserves local-only records and marks
different server values (including deletions) for explicit per-record choice.
Missing local records do not delete server data. The archive and checkpoint roll
back together on failure. A separate export-first account upgrade control is
available only to clean, synchronized staged-database accounts; older-client
incompatibility is explained before consent. No live account was migrated.

Workout, journal, planner and nutrition screens hold background refresh while
editing. Leaving releases the hold and retries synchronization. Late downloads
cannot remount an unfinished form; database conflict checks still reject stale
same-key writes. A real-app test preserves a typed measurement during a second
connection's update and applies that update after leaving the editor.

Session muscle/exercise selections, phase and routine metadata now queue writes
in event handlers rather than delayed React effects. Stale handlers cannot write
into a different account. Empty exercise state is removed rather than resurrected
after finish. Backup round-trip and failed-restore rollback have browser coverage.

Verification: see final regression and native-build entry above. Production
bootstrap remains `false` (legacy storage).

Still open: clock-state effect persistence and comprehensive canonical runtime
acceptance before default activation; PostgreSQL concurrency/load/restore evidence.
Docker CLI exists but no engine/socket or Docker.app was available, and no local
PostgreSQL binary was found. Hosted databases were not touched. The owner will
perform physical Samsung/iPhone testing; simulator evidence is separate.

### Fresh-device record joining — 2026-10-27

The staged IndexedDB account-sync path now handles a migrated server's 426
snapshot rejection. A clean, empty, version-zero account gets a durable `join`
checkpoint; it pulls records without calling server migration or writing a
snapshot. Interrupted pages resume after a real page reload. Later local edits
survive and overlapping server values become explicit conflicts. Guest workspaces
and device-only drafts remain separate. Old checkpoints without a mode still use
the original upgrade protocol.

Existing account caches, nonzero versions and dirty workspaces are blocked without
mutation. They are NOT automatically reconciled by this change. A legacy-storage
client stays legacy and reports 426 safely. Production `bootstrap(root, false)` is
unchanged; no live account was migrated and no new native artifacts were built.
The latest binaries remain Android24/iOS22 documented below.

Verification: `npm run check` passed (65 unit tests, types, lint, production build).
All 84 real Chromium/mobile-WebKit persistence tests passed, including clean
history/routine/schedule restoration, interrupted join + reload + concurrent edits,
guest isolation, rejection of nonempty caches, and the production legacy guard.
The initial new rejection fixture used invalid nonnumeric account IDs; corrected
the fixture and reran the complete persistence suite successfully.
Full production-build browser regression passed: **202/202** Chromium and mobile
WebKit tests. This is browser/native-mode emulation, not physical-device evidence.

Remaining rollout gates: explicit existing-cache reconciliation and account opt-in,
full canonical-storage import/restore/unsaved-form/draft-effect acceptance,
PostgreSQL concurrency/load/restore evidence and real two-device acceptance.
This completes the empty fresh-device join, not the whole architecture rollout.
Checkpoint: `checkpoint-2026-10-27-fresh-device-join`.

### Resumable enrollment and authentication isolation — 2026-10-27

The previously pending native-build commit `4a0a2fd` and its checkpoint are now
verified on GitHub. The first retry pushed successfully but its verification timed
out; a later ls-remote confirmed both references at the exact commit.

Added a staged explicit enrollment entry point: a clean snapshot checkpoint is
committed before the server migration request. Lost responses replay the server's
idempotent migration; pull pages/cursors persist independently and resume after
reopening. Finalization atomically installs record mode, preserves the device
draft, merges later local edits against the checkpoint, and retains same-record
conflicts. Incomplete pulls or transaction failures cannot partially activate.
Only an explicit server version-rejection permits clearing an untouched enrollment
checkpoint; it does not discard edits. Legacy snapshot application is blocked
while enrolling or in record mode. Account sync resumes an existing checkpoint;
online/foreground/pending-enrollment retries do not create a new one implicitly.

Tests exercise interrupted pages, lost migration responses, later local edits,
conflicts, failed finalization, rejection, expired authentication and account
switch during an upload. Expired tokens leave operations durable; a late response
does not acknowledge the outgoing account's queue or modify the new account.

Production initialization is STILL legacy and no live account was migrated.
Remaining rollout work includes fresh-device joining of an already-migrated
account, user-facing opt-in/recovery routing, comprehensive canonical-storage
upgrade/import/unsaved-form acceptance, PostgreSQL concurrency/load and real-device
two-account/two-device testing. Older status sections below are historical.
The Oct 26 Android24/iOS22 artifacts predate this additional gated enrollment code;
they remain the latest test binaries, not binaries containing this new checkpoint.
Checkpoint: `checkpoint-2026-10-27-resumable-record-enrollment`.
Verification: `npm run check` passed (types, lint, 65 unit tests and production
build); all **76** real Chromium/WebKit persistence tests passed. The full 202-test
browser suite last passed at the preceding native/offline checkpoint; it was not
re-run wholesale for this gated enrollment-only change. No backend model changes.

### Rebuilt native artifacts and green offline regression — 2026-10-26

Current artifacts (ignored by Git; source is checkpointed):
- Android **1.3.21 / 24**: `builds/android/NeuroLift-1.3.21-build24-android-test.apk`.
  SHA-256 `b6c9d03e9214e545af9115743af2ff5c286cf91f3bf0eecb340987a3b3ba193a`.
  Gradle assembleDebug succeeded; packaged manifest confirms version/SDK values;
  release WebView assets and public HTTPS API configuration verified. Debug-signed
  sideload test build, not a store-signed release. No physical Android run this turn.
- iOS **1.3.21 / 22**: `builds/ios/NeuroLift-1.3.21-build22-ios-simulator.app`.
  Executable SHA-256 `dd3ef75603095a865b2bdc29598d0bf7456248ad3ca487d0b8d1bdd2b93efc82`.
  Fresh derived-data build succeeded with signing disabled. GitHub dependency
  fetch timed out; rebuilt using existing package caches whose revisions exactly
  match Package.resolved, with package updates disabled. Installed and launched
  on the existing iPhone 17 simulator without erasing data; Home and the previous
  draft's Resume entry rendered. This is a launch smoke test, not a full native
  workout/account-sync acceptance run or an installable physical-iPhone IPA.

Old Android build23 and iOS build21 artifacts were moved to macOS Trash with
2026-10-26 suffixes (recoverable); build folders contain only the latest artifacts.
Native apps retain legacy storage/snapshot mode, just like the website. New record
sync remains staged until the enrollment and migration acceptance gates pass.

The PWA test now uses an isolated origin that drops connections; Chromium also
uses its offline toggle. WebKit no longer depends on the toggle that bypassed SW
interception and caused an internal navigation error. Assertions still cover
reload, cached exercise images, no cached API data, failed API requests and new-tab
reopening. No app offline code was changed for this test fix. Independent
verify-offline.mjs also passed on both engines. Final full browser run: **202/202
passed**; typecheck/lint passed. Previous stage: 65 unit, 64 persistence and 16
Django tests passed. Real airplane-mode/device testing remains separate.

Checkpoint: `checkpoint-2026-10-26-native-builds-offline-tests`.

### Staged record-sync client — 2026-10-26

Implemented the durable record outbox in the training database transaction,
immutable upload IDs/retries, baseline revisions, tombstones, atomic pull/cursor
application, queued post-send edits, and explicit per-record conflict decisions
retaining both versions. Added account transport and localized comparison UI;
record-mode accounts never use snapshots. Online/foreground events and visible
pending-work retries resume sync. Recovery export includes outbox/conflict data.

Default production bootstrap remains legacy. The attachment API requires a full
matching server baseline and unchanged generation; automatic/resumable enrollment
is NOT implemented. Do not manually migrate a live account to test this yet.
Remaining: interrupted enrollment/recovery, full canonical-storage acceptance,
expired-auth/account-switch upload scenarios, live two-device acceptance,
PostgreSQL concurrency/load and backup restoration. No production-scale claim.

During verification an intermittent WebKit startup edit failed (55 remained
instead of 60). Guarded delayed navigation focus against stealing focus from an
already engaged control; 10 repeated WebKit edit/finish runs then passed. Tracker
set edits now clone nested data before mutation. Broader regression results and
native artifact status are recorded below after completion.

Read-only hosted checks: /api/health/ returned 200 with status ok;
/api/records/changes/ returned 401 without credentials, confirming the route is
deployed and protected, not confirming authenticated live migration.
Verification: types/lint/build and 65 unit tests passed; all 64 persistence/browser
checks passed. The existing full browser suite passed 201/202; only the previously
known automated WebKit PWA offline-reload internal error remains. All 16 Django
API tests passed on SQLite; no migration drift. PostgreSQL is not installed on
this machine and no hosted load test was run.
Checkpoint: `checkpoint-2026-10-26-record-sync-client`.

### Explicit migration reconciliation — 2026-10-26

Database schema 2 adds owner-isolated recovery archives. When the old workspace
changes after migration, startup offers an explicit database/older-storage choice
only after recovery export. The choice atomically archives both versions and
records the accepted source; the original migration source stays immutable.
Generation checks reject stale choices, and transaction failure rolls everything
back. Recovery export includes previous archives; explicit account-cache deletion
also removes that account's archives. No automatic merging or default activation.

Verification: types/lint/build and 65 unit tests passed; database recovery tests
cover both choices, reopening, stale-choice rejection and injected rollback in
Chromium and WebKit. The startup export/choice flow is also browser-tested.
Checkpoint: `checkpoint-2026-10-26-migration-reconciliation`.
Client record outbox/conflict UI, full rollout acceptance, hosted PostgreSQL/load
verification and fresh native builds remain outstanding.

### Additive Django record-sync foundation — 2026-10-26

Added migration 0002, account-mode/cursor fields, account-keyed TrainingRecord and
SyncReceipt models, and authenticated migrate/operation/changes endpoints. Snapshot
mode stays the default. An explicit version-checked migration preserves the old
snapshot and blocks legacy GET/PUT with 426. Operations enforce record revisions,
immutable operation IDs, atomic receipt/cursor/record writes, tombstones, account
isolation, pagination and preview size limits. See `docs/RECORD-SYNC.md` for the
wire contract and rollout constraints.

Verification: all 16 Django API tests passed on local SQLite; makemigrations
--check --dry-run reports no model drift. No live account was opted in, no hosted
database was manually migrated, and PostgreSQL concurrency/load was not measured.
The client does NOT use record sync yet: persistent outbox, conflict-resolution UI,
transactional cursor application, upgrade/restore acceptance and native rebuilds
remain required. Receipt growth/retention and multi-record batches are not solved.
Do not claim end-to-end record sync or full architecture completion.

Checkpoint: `checkpoint-2026-10-26-record-sync-server`. GitHub/Render deployment
status must be verified independently; a push is not evidence of hosted migration.

### Startup recovery and whole-app migration canary — 2026-10-26

Resumed the Oct 25 edits after the approval service's usage-limit interruption.
Production bootstrap now catches unreadable workspace startup and offers localized
retry/recovery export without deleting data. The shared bootstrap's structured
storage argument remains FALSE in index.tsx; the full-app test harness enables
it explicitly. Recovery export can inspect a previously created database even
when initialization failed, retaining the raw legacy source separately.

Active exercise updates now enqueue persistence in the input handler, before
React effects, with stable entry IDs retained across reorder and a captured-owner
guard. This does not make IndexedDB synchronous or eliminate process termination
before transaction commit. Account switches are serialized and drain outgoing
writes before refreshing the target workspace. Other draft/clock state still has
effect-driven persistence; full migration acceptance remains incomplete.

Checks: types/lint/build and 65 unit tests passed; 40 persistence tests passed.
The new full-app canary edits a restored workout, finishes it, reloads on IndexedDB
and checks that the original localStorage source is unchanged. Startup corruption
exports the raw source without opening the workout. An initial WebKit timing
failure produced the pre-edit volume; the test now explicitly waits for the edit
to appear in the storage view before finishing (not a claimed product-bug fix).
Repeated canary runs passed 12/12. Full existing browser suite: 201/202 passed;
only the known WebKit PWA offline-reload internal error remains. Native artifacts
are unchanged. Checkpoint: `checkpoint-2026-10-26-startup-migration-canary`.

Still required: explicit changed-source reconciliation/restore acceptance, full
runtime migration coverage and default activation, client record outbox/conflict
UI, PostgreSQL concurrency/load evidence, and Android/iOS rebuilds/device checks.

### Durable UI actions and recovery — 2026-10-25

Further stage 3b implementation; production storage remains localStorage (no
bootstrap activation yet). Journal save/delete/template actions, nutrition
add/reset, onboarding/goals, rest-duration selection, weekly scheduling and
session reset now wait for writes before success/closing UI. A shared explicit
action guard prevents duplicate submissions and reports failures. Journal set
edits no longer mutate nested React state objects in place. Continuous typing is
still optimistic and must be represented by the persistence status, not success.

Added multi-key atomic writes. Draft core fields and clock fields now persist in
groups; calorie-day rollover is atomic. Template deletion removes scheduled
references in the same write. Clearing demo data is atomic across its collections
and schedule. Same-value writes wait for pending persistence rather than pretending
an optimistic value is already durable. Deferred cross-tab notifications are
retained while writes are pending and refreshed after the queue drains.

Added localized saving/recovery UI for the staged DB path, plus user-initiated
recovery export containing this owner's original workspace, durable database
snapshot and pending storage view. It excludes unrelated localStorage keys and
does not modify or automatically restore anything. Recovery files are explicitly
not normal importable backups. Shared file export supports browser download and
native cache/share paths; native sharing is not newly device-tested.

Checks: types/lint/build and 64 unit tests passed; 36 Chromium/WebKit persistence
tests passed, including downloaded recovery JSON and phone-width layout. The
isolated test harness needed the same viewport meta as the application; that was
fixed after its initial mobile-WebKit sizing assertion failed. Full browser suite:
201/202 passed. The only failure is the previously documented WebKit PWA offline
reload internal browser error; Chromium offline and the remaining flows passed.
This is not physical-device or complete Safari-offline acceptance.

Remaining before activation: boot-time failure/reconciliation UI (the notice only
covers initialized DB), full upgraded-app fixtures and recovery/import acceptance,
scope-transition races, record-ID lifecycle during reorder, and pending refresh
under sustained edits. React draft/timer effects still have a pre-effect crash
window; grouped writes reduce transaction fragmentation but do not eliminate it.
Record sync/outbox, operational acceptance and native rebuilds remain pending.
No hosted schema or installed application data migrated. APK 23/iOS simulator 21
remain unchanged. Checkpoint: `checkpoint-2026-10-25-durable-ui-recovery`.

### Async storage integration checkpoint — 2026-10-25

Stage 3b is in progress, NOT fully enabled. The workspace facade now offers an
explicit IndexedDB initialization path, normalized hydrated reads, serialized
durable-write promises, failure state and flush barriers. Production bootstrap
does not invoke it: current apps still use localStorage and snapshot sync.
Finish/reset, storage CRUD, backup import/export, scope switches and sync callers
now await persistence where integrated. Sign-in changes the workspace before
publishing the new authentication state. Remote application checks captured owner.

Added atomic workspace patches with same-key conflict rejection, unrelated-key
merge, explicit empty/deleted collection tracking and immutable legacy source.
Normalized queued views prevent migration-generated IDs causing false conflicts.
Stale sync acknowledgements cannot clear other-tab changes. Failed initialization
does not expose an unhydrated database; queued failure blocks subsequent writes.
Duplicate completion cannot report success from an optimistic, uncommitted record.

Verification: types/lint/build and 61 unit tests passed; 32 real IndexedDB tests
passed across Chromium/WebKit. All 40 targeted completion/refinement browser
tests passed after correcting an intermediate render introduced by the async
conversion: UI cleanup and summary transition must remain synchronous together
after the durable commit. Initial run caught eight reopen failures; the corrected
run passed without weakening assertions. No native build, hosted schema migration or physical-device
acceptance performed. Android APK 23 and iOS simulator build 21 remain unchanged.

Next: finish direct UI mutations (Journal, nutrition, schedules, preferences,
onboarding and draft/timer effects), saving/recovery UI, pending cross-tab refresh,
full migration/import fixtures and end-to-end acceptance BEFORE activation.
Then record-level Django sync/outbox/tombstones, operational recovery and native
rebuilds. The whole architecture request remains incomplete. Never interpret this
checkpoint as permission to enable incomplete persistence or claim all stages done.

Checkpoint: `checkpoint-2026-10-25-async-storage-adapter` (verify remote on recovery).

### IndexedDB migration foundation — 2026-10-25

Stage 3a implemented, NOT activated in the running app: pure validated migration
candidate builder plus typed IndexedDB adapter with account-keyed records, drafts
and metadata. Keeps an immutable copy of the source workspace in the transaction,
leaves localStorage/legacy IndexedDB untouched, preserves existing IDs and values,
assigns deterministic missing exercise/set IDs, and rejects corrupt data. A repeat
of the same migration is a no-op; changed source requires explicit reconciliation.
Draft writes use revision checks; two tabs cannot silently overwrite the same
revision. Completion is transactional across history/draft/clocks/metadata and
idempotent across connections. Shared completion normalization preserves the
existing production path without duplicating validation rules.

The migration candidate is only exercised by tests; there is no app import or
activation flag yet. Canonical data remains localStorage and cloud sync remains
snapshots. No outbox, hosted schema/API, native binary or personal data changed.
Do NOT describe stage 3 or the whole architecture as complete. Next is stage 3b:
all async runtime mutation paths and initialization/subscription/error handling,
including journal, schedules, preferences, backup restore, account deletion and
snapshot application, followed by complete upgrade/rollback acceptance. Candidate
source reconciliation and IndexedDB-unavailable/upgrade-blocked UX remain to wire.

Checks: `npm run check` passed (61 unit tests, types, lint, build); all **16** real
Chromium/mobile-WebKit persistence checks passed. Cases include reload durability,
account isolation, source preservation, migration abort/retry, changed-source
rejection, two-tab revision races, completion retries and rollback after history
insertion. Quota/abort failures were injected, not actual device-disk exhaustion.
Added `npm run test:persistence`, a separate Vite harness/config, and CI coverage
with Chromium/WebKit. Initial test-run fixture-import and lint issues were fixed
before the passing run. Current UI completion/refinement recheck: **40/40 passed**
across Chromium and mobile WebKit. The full suite was not repeated this stage;
the previously recorded WebKit offline-reload limitation remains unresolved.

Checkpoint: `checkpoint-2026-10-25-indexeddb-foundation` (verify remote refs on
recovery). APK 23/iOS simulator 21 remain unchanged; no physical-device, hosted
deployment, live account or native compilation acceptance claimed in this stage.

### Data architecture migration started — 2026-10-25

**First implementation checkpoint complete; overall architecture migration is NOT
complete.** `workoutCompletion.ts` now assigns a stable ID to active sessions
(including restored legacy drafts), rejects stale owner/session callbacks, refuses
to overwrite unreadable history, and commits history + draft/workout-clock removal
+ snapshot dirty marker in one localStorage write. Retrying the same ID does not
duplicate or overwrite history and cannot clear a newer session. Tracker guards
concurrent finish taps, copies the submission's sets, stops clocks/shows success
only after commit, and surfaces a localized error on failure. Discard now clears
draft keys in one write too. Existing snapshot API and saved record formats remain
compatible; localStorage is still canonical and there is no record outbox yet.

Verification: `npm run check` passed (55 unit tests, typecheck, lint, build).
Targeted Chromium/mobile-WebKit completion + refinement suite: 40/40 passed.
Final full browser run: **201/202 passed**, with only the previously recorded
WebKit PWA offline reload internal browser error. Synthetic web/Android/iOS modes
verified injected completion-write failure, intact session/timer, reload, retry,
one saved workout and clean next startup. Added synthetic legacy workspace fixture
and unit coverage for retry, quota failure, corrupt history, account/session
switches, ID preservation and backup compatibility. No new physical-device,
hosted account/email/sync, deployment or native build verification. Installed APK
23 and iOS simulator build 21 remain unchanged and do NOT contain this stage.

Next: stage 3 structured IndexedDB migration, including all Journal/planner/import
and account mutation paths (inventory in DATA-ARCHITECTURE.md). Then additive Django
record APIs, old-client compatibility gate, queued record sync, restore/operational
testing and final native rebuilds. Do not label these remaining stages complete or
silently enable a write-behind database mirror. Cross-tab races and immediate
process termination before existing draft React effects persist remain outside the
first completion checkpoint; stage 3 must address them with transactional writes.

Contract checkpoint `18e466e` / `checkpoint-2026-10-25-data-contract` was pushed and
remote branch/tag equality verified. Completion checkpoint:
`checkpoint-2026-10-25-atomic-completion` (verify remote refs on recovery).

Owner approved the six-stage architecture plan. Current source and remote main
matched `755300d` at start; working tree was clean. Added
`docs/DATA-ARCHITECTURE.md` with lifecycle/data ownership invariants, compatibility
gates, failure matrix and rollout boundaries; AGENTS now requires it for data work.
No database format, backend API, hosted service or native binary changed in this
documentation checkpoint. The code stage and its current evidence are recorded
above; the earlier contract-only commit made no runtime changes.

### Refactor completed and native artifacts refreshed — 2026-10-17

Completed the approved incremental refactor: verified legacy cleanup/archive, shared draft cleanup, centralized interface copy and stronger types, focused Tracker screens/draft/template hooks, explicit surface styles, and isolated card gestures. Each implementation stage was tested, committed, tagged and pushed; remote main/tag equality was verified. See the stage notes below and `docs/FRONTEND-ARCHITECTURE.md`. AGENTS.md carries the owner's future-code conventions. This does not imply that all technical debt is gone or future refactoring will never be needed.

Final verification: typecheck/lint/build and **43 unit tests passed**; full browser run **195/196 passed**. The single failure is the same pre-refactor mobile-WebKit PWA offline reload `WebKit encountered an internal error`; Chromium offline passed. Do not report full offline WebKit acceptance. The explicit-style audit matched computed styles on all 48 sampled screen/theme/size combinations; targeted stage suites are listed below. No physical-device, live account/email/sync, Vercel deployment or fresh native interaction acceptance was performed.

Android **1.3.20 / code 23** Debug APK and iOS **1.3.20 / build 21** unsigned Debug simulator app compiled successfully. Both HTTPS release-asset checks passed; each compiled bundle's public web assets match synchronized sources byte-for-byte. Android signature matches previous test builds (`add900865013fc4048db8f680d45933ec247ccf6296dcba4e4fe7651bc0d9d19`). APK SHA-256: `df0f8a26f6630c090942aea5f6e319f3340b07bc5b39c7a57124be526c8f4c12`. Build paths are in the current table below. The previous APK 22 and simulator app 20 were moved to `/private/tmp/neurolift-pre-refactor-builds.6ug1Lo/` for temporary recovery, not destroyed; temporary storage is not a durable backup. Latest native products remain gitignored, not GitHub release uploads. Installed apps require installing the new build; iOS simulator app cannot be installed on an iPhone.

Final checkpoint: `checkpoint-2026-10-17-refactor-builds` (verify remote refs on recovery). Next acceptance: owner Samsung swipes/reorder/templates/finish/reset and notifications, physical iPhone keyboard/scroll/rest alerts, and separately investigate/confirm Safari offline cold reopening. No behavior tuning was bundled into the swipe extraction.

### Incremental refactor — stage 1, 2026-10-17

Stage 6 completed: extracted `useExerciseCardSwipe` from WebSession, preserving the existing thresholds, animation timing, scroll footprint, cancellation/unmount guard, RTL direction and input-click suppression. The hook accepts index/count/selection callbacks and owns no workout data or page navigation. Quality check passed (43 unit tests); all 84 gesture/refinement/phone Chromium/WebKit checks passed. Physical-phone gesture confirmation remains pending; this is a behavior-preserving extraction, not new gesture tuning. Checkpoint: checkpoint-2026-10-17-swipe-controller. Final full-suite/native verification follows.

Stage 5 completed: replaced all utility-name substring selectors in website.css with explicit surface roles, added the roles to existing class branches (including account class constants), and documented ownership/style conventions in docs/FRONTEND-ARCHITECTURE.md. Preserved priority over old utility declarations rather than silently changing their appearance. Added a guard against reintroducing substring theme selectors. Quality check passed (43 unit tests); all 94 theme/phone/gym/dialog/website Chromium/WebKit checks passed. Before/after computed styles matched exactly for all 48 sampled combinations (eight destinations × light/dark × 390/820/1440 widths); dark phone and light desktop workout screenshots visually checked. Temporary audit files are in /tmp, not durable test artifacts. Checkpoint: checkpoint-2026-10-17-explicit-themes. Native artifacts unchanged.

Stage 4 completed: extracted TrackerSetup, TrackerSelection, TrackerTemplatePicker, TrackerTemplateEditor and TrackerReorderDialog with explicit props; active workout remains WebSession. Device-local draft initialization/persistence now belongs to useSessionDraft; saved routine CRUD belongs to useWorkoutTemplates. ClockContext remains the single timer owner (no duplicate rest timer hook). Source formatted for readability; storage keys and UI markup preserved. Added three rendered-hook tests and enabled `.test.tsx` discovery. Quality check passed (42 unit tests), all 102 Chromium/mobile-WebKit workout, picker, dialog and refinement cases passed. Checkpoint: checkpoint-2026-10-17-tracker-modules. Native artifacts still unchanged.

Stage 3 completed: centralized 150 EN/FR/AR interface messages in typed `utils/interfaceCopy.ts`, consumed through `hooks/useCopy.ts`; removed repeated local language helpers and UI-text ternaries (locale/direction logic remains). Preserved interpolation via numbered placeholders; added translation parity and phase-guard tests. Removed Tracker's unsafe phase/history/set-field casts and narrowed Journal numeric editing while retaining duration/distance fields. Quality check passed (39 unit tests); all 54 browser language/tour/refinement checks passed. Checkpoint: checkpoint-2026-10-17-interface-copy. Native binaries unchanged.

Stage 2 completed: shared `clearSessionDraft` removes the complete device-local draft key set, including active template name and picker state. Tracker finish and reset share in-memory cleanup while retaining their distinct save/summary vs discard/navigation semantics. Upgrade recovery uses the same key list. Added two tests for complete/idempotent cleanup and workspace isolation; history, templates, schedules and preferences remain intact. Quality check passed (36 unit tests), plus all 34 Chromium/WebKit refinement cases. No new native artifacts. Checkpoint: checkpoint-2026-10-17-session-cleanup.

Owner approved the seven-stage behavior-preserving refactor and maintainability rules for future work. Added these rules to AGENTS.md. Removed unreachable legacy branches in App, Tracker, planner, journal and shared dialogs; removed verified unused old screens/onboarding components. Preserved active plate calculation, journal demo-data cleanup, PWA status, native bridges and saved-data formats. Archived eleven historical root guides under docs/archive, preserving their contents; updated README links. Removed unused direct PostCSS-plugin dependencies (Vite uses @tailwindcss/vite).

Baseline: quality check passed (34 unit tests/types/lint/build); browser run 195/196 passed. WebKit offline reload failed with an internal browser error before edits, separately from the sandbox launch restriction resolved by running browser tests with launch permission. Cleanup: quality check passed; 193/194 browser regressions initially passed with the PWA case excluded on both engines. The mobile-WebKit Nutrition case exposed a two-pixel overflow; explicitly constrained the calorie input and prevented button shrinking, rebuilt and reran that case successfully. Existing APK 22/iOS simulator 20 are unchanged and do not contain refactored source. No physical-device, deployment or offline-WebKit acceptance claim. Subsequent stages: shared session cleanup, localization/types, tracker extraction, explicit styles, isolated swipe controller. Checkpoint: checkpoint-2026-10-17-refactor-cleanup; verify remote refs.

### Compact session history and rest picker — 2026-10-15

Replaced the large active-workout Last Session panel with a collapsed-by-default Previous session disclosure beneath the exercise title. Opening it reveals the date, previous set values and optional whole-exercise copy action. Per-set historical references/copy actions remain visible, today’s values stay untouched until explicitly copied, and the repetitive reference-only paragraph is removed. A new exercise resets the disclosure closed. Set-menu outside-click dismissal now targets only set menus, not the history disclosure.

Replaced the Android-looking native rest select with shared `RestDurationPicker`: compact clock/time trigger, accessible modal, five duration tiles (1:00, 1:30, 2:00, 3:00, 5:00), lime selected state, seconds labels and Close. Choosing an option immediately saves the same rest-duration preference and closes; Close without choosing leaves it unchanged. EN/FR/AR text, dark/light palettes, keyboard buttons and existing modal focus/Escape behavior are retained.

Verification: quality check passed (types/lint, 34 unit tests, production build); **76 Chromium/mobile-WebKit regressions passed**, plus **6** explicit dark/light rest-picker rechecks. Verified collapsed history, opening date/sets/copy action, per-set reference behavior, rest selection/reopen/reload persistence, and existing swipe/reorder/workout flows. Initial rest reload tests incorrectly reset their workspace on every navigation; fixed the test seed to preserve saved storage and reran successfully. Dark and light rest-picker screenshots visually reviewed. Both native compilations and release checks passed; packaged public assets match synchronized source byte-for-byte. Android signer matches previous test builds. No new physical-device or native interaction test is claimed.

Latest: Android **1.3.19/code 22**, APK SHA-256 `0c0fb959fba372c8e3bd2cc5b139da7531d6081e1974c022c0a844f19a6cdc86`; iOS **1.3.19/build 20**, unsigned simulator app. Previous Android 21/iOS 19 moved to `/private/tmp/neurolift-pre-compact-history.U2KtuJ/` for temporary recovery. Source checkpoint: `checkpoint-2026-10-15-workout-controls` (verify remote refs). Builds remain local, not GitHub releases; installed devices require updated binaries. No claim of verified Vercel deployment.

### Whole-card swipe coverage — 2026-10-15

Completed the owner's follow-up: horizontal swipes may now start anywhere in the exercise card, including weight/repetition fields, set buttons and menus. Removed the interactive-element exclusion that made the middle of the card feel unresponsive. A horizontal drag suppresses its subsequent pointer click so it cannot accidentally complete a set or activate a control. A fresh tap resets suppression; keyboard activation remains available. Zero-distance taps no longer start a spring-back animation that would temporarily block navigation. Existing vertical-scroll intent, animated card-only movement, cancellation and data preservation remain.

Verification before interruption: `npm run check` passed (types/lint/build and 34 unit tests); **70 Chromium/mobile-WebKit regressions passed**, including swipes beginning on middle-card inputs/buttons, accidental click prevention, and normal editing/tapping afterward. Both native compilations and release-asset checks passed. Packaged APK and iOS simulator public assets matched synchronized source byte-for-byte; APK signature matches previous builds. These are automated browser/build checks, not physical-phone acceptance. On continuation, verified the saved build files and APK hash; temporary build logs were no longer present. No source changes beyond documentation were needed.

Latest builds are Android **1.3.18/code 21** and iOS **1.3.18/build 19 simulator-only app**. APK SHA-256: `20ff60bc8d8b852315555805b0b6ac5233e4330ee5feb52cb9f1950b59b3ecc9`. Previous Android 20/iOS 18 moved to `/private/tmp/neurolift-pre-whole-card.4Yvz0P/` for temporary recovery. Local artifacts are not GitHub release uploads. Prepared source checkpoint: `checkpoint-2026-10-15-whole-card-swipe`; verify remote references on recovery. Phones need the rebuilt binary; pushing alone does not update an installed app or certify Vercel deployment.

### Finger-following exercise card swipe — 2026-10-14

Owner clarified that the active card must visibly follow the finger, not merely change exercise after release. WebSession now translates only the exercise editor during a horizontally locked touch gesture; completion slides it out and brings the next/previous card in from the opposite side. Short/cancelled gestures spring back, first/last exercise edges resist overswiping, vertical intent locks to scrolling, multitouch cancels, and input/button/menu interactions do not initiate swipes. Container clips horizontal overflow. Existing scroll-footprint preservation, stored sets, RTL direction and reduced-motion preference are retained. Next/Previous remain optional accessible controls. Concurrent transitions are guarded and animations cancelled on unmount.

Verification: `npm run check` passed (typecheck, lint, 34 unit tests, production build); **64 Chromium/mobile-WebKit regressions passed**, including finger-following offset, fixed surrounding header, no horizontal page overflow, cancelled swipe return, preserved data/scroll, reorder and templates. Synthetic browser gestures are not physical-phone acceptance. Both native asset checks and native compilations passed; public assets in APK and simulator app compare byte-for-byte with synchronized source. No new native interaction or physical-device test is claimed.

Latest artifacts: Android **1.3.17/code 20**, SHA-256 `3ca5fa14d776dad6ad75bd4941cf5ce2b0b39853645229e9582a889f0f840d1a`, same debug signer as prior APK; iOS **1.3.17/build 18**, unsigned simulator app only. Previous Android 19/iOS 17 artifacts moved to `/private/tmp/neurolift-pre-card-swipe.6ivLQP/` for temporary recovery, not destroyed. Local artifacts are not GitHub release uploads. Prepared source checkpoint: `checkpoint-2026-10-14-card-swipe`; verify remote refs on recovery. Install the new binary to receive the animation on a phone; pushing source alone does not update installed apps or prove Vercel deployment.

### Gym workflow, media and rebuilds — 2026-10-14

Workout search now searches only the currently browsed muscle (across its areas), not the global library. Reordering has a touch/mouse drag handle, animated movement, edge auto-scroll, persistent selected-card highlighting and retained keyboard up/down buttons; Apply commits and Cancel discards the temporary order. Fixed theme specificity that overrode the highlight. Active-card horizontal swipes and Previous/Next no longer call scrollIntoView; the editor retains its height to prevent scroll clamping when switching to a shorter exercise. Short transitions respect reduced motion; vertical scrolling and pinch zoom remain available. Logged sets are preserved. Removed template heading accent bars and the form-cue glow; shared modal focus restoration no longer scrolls the page. The large horizontal stripe in the owner's screenshot was already absent from current source; fresh template screenshots confirm the unobstructed heading, and rebuilding replaces stale installed assets.

Added visually reviewed start/finish pairs for Tricep Extension Machine and Neutral Grip Cable Row. Coverage **170/231**, **61 missing** listed in `docs/MISSING-EXERCISE-IMAGES.md`. Rejected underhand barbell-row candidate because both upstream frames are identical. No AI/unclear-license media added. Attribution and pinned checksums retained.

Final template-specific recheck: **6/6** passed across Chromium/WebKit and web/Android/iOS modes, including delete confirmation, absence of heading decorations, and cancel preserving the template. Save/delete screenshots visually reviewed. Older artifacts were moved, not destroyed, to the temporary recovery path below.

Verification: `npm run check` passed (types, lint, 34 unit tests, production build); **89 Chromium** and **42 selected mobile WebKit** browser regressions passed, including all three platform modes for scoped search, drag/highlight/apply, swipe scroll position, preserved sets and clean template heading. An initial WebKit run overlapped native asset generation and had three page-load failures; the entire 42-test run passed after rebuilding a stable website bundle. New synthetic-touch tests initially missed required identifiers and drag tests measured during layout animation; corrected the tests to use valid events/stable targets. Visual template review passed. No new physical-phone gesture or notification acceptance, native instrumentation, or native simulator interaction test is claimed in this step.

Both native release-asset checks and compilations passed. Android **1.3.16/code 19** APK and iOS **1.3.16/build 17 simulator-only app** contain these fixes; packaged public assets match synchronized source byte-for-byte. Android signature matches Build 18 for in-place upgrades. APK SHA-256: `555e653b16dff5e0cbe0f31566ef58d87cba1e71f99519f61f392341b18a71c4`. Previous Android 18/iOS 16 artifacts moved to `/private/tmp/neurolift-pre-gym-fixes.EAV4fb/` for temporary recovery; only latest artifacts remain in their build folders. Builds are local, not GitHub release uploads. Installed devices must receive the new binary. Source checkpoint prepared: `checkpoint-2026-10-14-gym-flow`; verify remote refs when recovering. Pushing source does not itself verify the Vercel deployment.

### GitHub exercise-image research — 2026-10-14

Owner requested deeper GitHub research for missing demonstrations. See `docs/MEDIA-RESEARCH-2026-10-14.md` for source/license findings, concrete candidate aliases and rejected mismatches. Recount: 231 unique exercises, 168 demonstrated, 63 missing. No application media changes or rebuilds in this research step. Two strong overlooked photo candidates are underhand barbell rows and machine triceps extensions; visual verification still required. RepDB has relevant start/peak illustrations but AI provenance and redistribution conditions need discussion; GymVisual-derived forks do not automatically grant downstream media rights. Documentation recovery tag: `checkpoint-2026-10-14-media-research`.

### Per-exercise finish screen and both rebuilds — 2026-10-14

Shared finish screen now leads with an exercise breakdown: completed set details, weight × reps volume, and comparison against the latest previous non-demo session for that same exercise. Historical references are fetched before saving the current workout. Uncompleted exercises/sets do not appear in the breakdown. Bodyweight sets show reps, timed sets show seconds; incompatible reference types are not compared. Session duration/overall volume remain below the breakdown. EN/FR/AR labels included. Changes are shared by website, Android and iOS; no hosting purchase or live account test was performed.

Verification: typecheck/lint/build, 34 unit tests and 100 browser checks passed; six finish-screen checks reran successfully with screenshots (three platform modes in Chromium and iPhone WebKit). Visually reviewed iPhone-sized finish layout. Both release-asset checks and native compilations passed. Android API 36 instrumentation: 4/4 passed. APK signature matches previous debug builds; version 1.3.15/code 18. iOS version 1.3.15/build 16: bundled public files match synchronized assets, installed without deleting existing data and launch/Home smoke checked on iPhone 17/iOS 26.5. Physical device, native full-workout summary, offline cold-launch and audible notifications were not newly certified.

Latest Android APK SHA-256: `c4d385328a33a05441af23038ee9c80fccb8029f23048b4031de8e0fab657e85`. Both new artifacts include prior repeat-workout improvements. Previous Android 17/iOS 15 artifacts moved to `/private/tmp/neurolift-pre-summary-builds-2026-10-14/` for temporary recovery (not durable backup); only latest versions remain in each build folder. Recovery source tag: `checkpoint-2026-10-14-workout-summary`. Builds remain local, not GitHub release attachments. Pushing source does not update installed apps or prove Vercel deployment success.

### iOS refresh — 2026-10-14

Repeat-workout source was pushed as `5d29afb`, with verified tag `checkpoint-2026-10-13-repeat-workouts`. iOS now has **1.3.14 / build 15**, including that change and lazy-loaded screens. Native release-asset verification and Debug simulator compilation passed; compiled public assets match synchronized source byte-for-byte. Installed over the existing iPhone 17 / iOS 26.5 simulator app without clearing data. Visually checked Home, preserved workout draft/resume and the loaded exercise library. Notifications were declined during this smoke check. Automated native scroll input did not establish a result; do not equate this with the user's previously confirmed scrolling being broken. No fresh physical iPhone, keyboard, notification audio, network-isolated cold-launch or full native workout acceptance is claimed.

Artifact: `builds/ios/NeuroLift-1.3.14-build15-ios-simulator.app`; executable-only SHA-256 `8701a6472f7c728393a9500c119f9646f7486e94fbf1e0b5bfee3d8ec7ad4373`. Old simulator build 14 moved to `/private/tmp/neurolift-ios-build14-recovery-2026-10-14/` (temporary, not durable backup). Android APK remains Build 17 and does **not** include the repeat-workout change until rebuilt. Source recovery stamp for this iOS refresh: `checkpoint-2026-10-14-ios-build15`. Live account tests remain with the owner; no new hosting purchases or Live Activity scope were added.

### Repeat-workout refinement — 2026-10-13

Owner requested smoother repeat workouts followed by an updated iOS build; live account/sync tests remain the owner's task. Shared web/Android/iOS session editor now shows the previous session date and a reference beside each set. New routines still start blank. Optional per-set or whole-exercise copying fills only empty rows, preserves planned set count/IDs and never marks sets complete or overwrites entered values. Missing historical rows are explicit; timed references are displayed but not copied into rep fields. Existing edit/reorder/next-previous controls remain available.

Verification: `npm run check` passed (32 unit tests, types/lint/build). Isolated-port browser run passed 100/101; the sole failure was an ambiguous “All exercises” test locator in newly included mobile WebKit exercise-picker coverage. Corrected to exact matching, then all 7 WebKit picker tests passed. Thus all 74 Chromium and 27 selected mobile WebKit cases passed across the original run and targeted rerun, including three-platform fresh-template/per-set-copy/reload tests. This is browser-mode coverage, not a physical-device claim. Source checkpoint: `checkpoint-2026-10-13-repeat-workouts`. Android Build 17 and iOS Build 14 do not yet include this change; iOS rebuild is the next requested step.

### Standing publishing policy and Build 17 source checkpoint

The owner now requests a commit, push and recovery stamp after each meaningful completed, verified change. `AGENTS.md` records this standing workflow. This synchronization's annotated source checkpoint is `checkpoint-2026-10-13-android-build17`: lazy-loaded destinations, Android 1.3.13/build 17 versioning, build/lint exclusions, updated platform/preview documentation and continuity instructions. Verify the remote branch and tag when recovering; a local tag alone is not proof of a successful push. Publish only the intended branch and new checkpoint, never the local backup branch described below. APKs remain local ignored artifacts, not files in GitHub source history.

### Android Build 17 — 2026-10-13

The owner confirmed `/Users/rahalabdelilah/Desktop/NeuroLift` as the permanent working checkout on this Mac; AGENTS.md now records this. Rebuilt Android from this checkout, including the React.lazy/Suspense bundle changes in App.tsx included in the source checkpoint above. Android is now **1.3.13 / versionCode 17**. iOS remains **1.3.12 / build 14** and was not rebuilt in this session.

Build 17 includes all six split destinations (Account, Clock, Journal, Nutrition, Privacy, ProgramPlanner). Main JS bundle is 536.87 kB (158.87 kB gzip), and all 338 packaged web files were compared byte-for-byte with the freshly synchronized Android assets. HTTPS preview API and release asset checks passed. APK signing verification passed and its certificate matches Build 16, allowing an in-place update.

Fresh verification in the Desktop checkout: TypeScript, lint, 29 unit tests, 71 Chromium browser tests on a dedicated preview port, Android compilation, and all 4 native instrumentation tests on API 36 passed. Native tests cover the existing workout/notification bridge; physical Samsung acceptance and audible playback are still owner checks. Fixed the tooling exclusion for `builds/**`: lint had been scanning the copied, compiled iOS app. First native attempt lacked synchronized Capacitor files; the next compiled successfully but had no emulator connected. After asset preparation and starting the existing emulator, the final native run passed.

Latest APK: `builds/android/NeuroLift-1.3.13-build17-android-test.apk`; SHA-256 `7c344e492e5cbfa8b6741db391ca215e695e71cd73d1a3fc67274bc16123e883`. Previous Build 16 was moved out of the builds folder to temporary recovery storage `/private/tmp/neurolift-build16.6ajEYe/NeuroLift-1.3.12-build16-android-test.apk`; temporary storage is not a durable backup. Only Build 17 remains in `builds/android/`.

The rebuild initially left its source/documentation changes uncommitted; the owner's subsequent standing publishing request includes them in the source checkpoint above. The older evening-session statement below that no new APK includes lazy loading is historical and superseded by this section.

### Session — 2026-10-13 evening (Antigravity IDE, new account)

**Checkout consolidation.** Working checkout is now `/Users/rahalabdelilah/Desktop/NeuroLift` (IDE workspace). It was stale (2 local iOS commits + 1 uncommitted `Package.swift` edit, 23 commits behind). Preserved as branch `backup/desktop-local-2026-10-13` (`5559d9d`) and `git stash` entry `desktop-local-Package.swift-2026-10-13`; `main` was then reset to `origin/main` (`ea85753`). Those old iOS overscroll/Dynamic-Island changes predate and are superseded by later iOS work; review before reusing. The legacy root `.env` (old Firebase `VITE_*` names, no longer used; removed upstream in `f9a0e45`) exists only in that backup branch. Other copies left untouched: `~/Documents/NeuroLift` (stale at `620816e`, 9 uncommitted files) and the Codex checkout `~/Documents/Codex/2026-10-01/fet/work/NeuroLift` (at `ea85753` with this file's recheck note below and personal iOS signing overrides; its recheck note was carried over here). A local `backend/.env` was created from `.env.example` for tests (gitignored).

**Live preview check (read-only, no accounts created, no email sent).** Website https://myneurolift.vercel.app returns 200 and serves the exact `ea85753` bundle (`index-BOxbo6fy.js`, matching a local build). `/api/health/` via Vercel proxy → `{"status":"ok"}` after a ~42 s Render cold start; direct Render health 200. Unauthenticated `/api/auth/me/` and `/api/snapshot/` → 401. CORS allows `capacitor://localhost`. Client timeout is 90 s (`utils/authService.ts`), so the observed cold start is within it. Signup, verification/reset email delivery and two-device sync were **not** exercised live — owner test with a disposable account matching the Resend account address.

**Implemented (local, not committed/pushed at time of writing).**
- `App.tsx`: `React.lazy` + `Suspense` for ProgramPlanner, Nutrition, Journal, Clock, Account, Privacy (Home and Tracker stay eager). Main chunk 606 kB → 537 kB (gzip 176 → 159 kB). Service worker precache 328 → 334 files, so split chunks remain offline; native builds bundle them locally. Still above Vite's 500 kB advisory: remaining weight is Tracker (~118 kB source), `exerciseMedia.json`, `translations.ts` — core, not split.
- Stale docs corrected selectively: `docs/PLATFORM-LAYOUT.md` (modern UI now includes iOS; tag published; Android-only Back dispatch), `docs/PREVIEW-SETUP.md` (provisioned status, 90 s timeout), `docs/MOBILE.md` (versions 1.3.12 / 16 Android, 14 iOS).

**Verification this session (Desktop checkout, Node 24.17, Python 3.14.6).** `npm run check` passed (typecheck, lint, 29 unit tests, build) before and after the change; `npm run test:browser` 71/71 Chromium and WebKit config 49/49 passed before and after; `backend/manage.py test api` 8/8 passed. Not done: Android/iOS native rebuild, instrumentation or asset verification for the lazy-loading change; no new APK; physical devices untested.

**Next steps.** (1) Owner physical tests of build16 (Samsung countdown/sound/battery, iPhone keyboard/alert tap). (2) Owner live account test: signup → verification email → web + Android login → two-device sync/conflict → reset → deletion. (3) Rebuild native assets/APK including lazy-loading before the next device build. (4) iOS Live Activity only after design approval. (5) Further bundle work optional (e.g. lazy-load `exerciseMedia.json`), low priority.

### Local builds — location and retention policy (2026-10-13)

All local builds now live in the git-ignored `builds/` folder of the working checkout. **Keep only the latest build per platform:** when a new build is produced, delete the previous one in the same folder and update this section. Builds are not in Git or a GitHub Release; transfer them separately if migrating machines.

| Platform | Current build | Path | Notes |
| --- | --- | --- | --- |
| Android | 1.3.25 / 28 (debug-signed test APK, HTTPS preview API) | `/Users/rahalabdelilah/Desktop/NeuroLift/builds/android/NeuroLift-1.3.25-build28-android-test.apk` | SHA-256 `75bdbe9b66c3393e4df4353c7f01b5c621257ba5fe2b2a6b15074a366e6a4a6b` (20.8 MB). Full 684 TalktoFit 3D catalog, polished FR/AR names, PWA update-banner fix. |
| iOS | 1.3.25 / 26 (unsigned Debug **simulator** app) | `/Users/rahalabdelilah/Desktop/NeuroLift/builds/ios/NeuroLift-1.3.25-build26-ios-simulator.app` | Executable SHA-256 `6ad55906c6559e4461f625429433cc1494ca292ce5f7f13a3cc210d87fb0e511`. Simulator only; full 684 TalktoFit 3D catalog with polished FR/AR names. |

Cleanup done 2026-10-13: deleted 13 older APKs from the old Codex `outputs/` folder and the Xcode derived-data folders `work/ios-rest-build` and `work/ios-tour-build` (~1.5 GB). APK paths in older sections below are historical and those files no longer exist. Use an Xcode derived-data path under `builds/` (or the default DerivedData) for future iOS builds, then copy only the final `.app` into `builds/ios/`.

### Verification recheck — 2026-10-13

Rechecked committed fix `ea85753` (previous turn verified pushed to GitHub). No new application changes were needed by the checks run. Fresh results: TypeScript passed; 29 unit tests passed; 17 Chromium dialog/workout regressions passed; 10 WebKit dialog/phone regressions passed; all 4 Android native instrumentation tests passed on API 36. Native asset checks passed for both platforms. The supplied 1.3.12/build16 APK exactly matches the tested APK (SHA-256 `e3e32266832c500526ce266af1e41f7b1295065136a9f5973c28321cabb285d4`).

Native iOS launch/navigation and Rest alerts in Settings were visually rechecked. Automated simulator drag/key navigation did not reliably reach the template form, so this recheck does not certify the native software-keyboard fix; the visual-viewport regression passed in WebKit. Physical Samsung countdown presentation, audible three-tone playback and physical iPhone keyboard acceptance remain unverified. Temporary muscle-selection changes were restored. This recheck note is local; no new application commit/push was made.

### Latest implementation — workout dialogs and notification polish

Owner authorized fixing the two audit findings plus notification/timer polish and pushing. This section supersedes the unresolved/local-only audit notes below.

- Shared Tracker tutorial is mounted outside the selection branch: active View details now opens the demo without changing logged sets.
- Shared Modal follows visual viewport height and offset, constraining its scrollable panel above software keyboards rather than relying only on layout viewport/dvh.
- Removed Android/iOS notification panels from Workout. First-session permission offer remains; optional enable/disable/retry controls now live in Settings. Website does not expose unavailable native controls.
- Android rest card has an explicit, larger RemoteViews Chronometer in collapsed/expanded notification content. Android renders ticks while the WebView sleeps; existing deadline, extension, cancellation, private visibility and alarm guards remain.
- Foreground timer sound is three short tones, with audio context primed by user interaction. Background Android/iOS rest alerts use an original bundled three-tone WAV. Android sound uses a new immutable channel version and preserves prior mute. System volume, Focus, notification settings and battery/alarm restrictions still apply.

Verification: typecheck/lint/build passed; 29 unit tests, 71 Chromium regressions and 49 mobile WebKit regressions passed. The new regressions exercise active details and visual-only keyboard shrink/offset on all platform modes. Android native build/asset checks passed; instrumentation checks cover the actual custom countdown, notification sound channel, bridge/set completion, tap routing, Settings toggle and active details (final run recorded in the session result). iOS Debug simulator build/asset checks passed; custom WAV is present in the compiled bundle, rebuilt app installed and native Settings shows Rest alerts. Browser keyboard geometry is not proof of physical-device keyboard behavior. Simulator input automation remains limited; audible native three-beep playback, physical Samsung rendering/battery behavior and physical iPhone acceptance remain owner tests. iOS still has ordinary rest-finished alerts, not a persistent countdown/Live Activity.

New local test APK (moved 2026-10-13; see Local builds section): `/Users/rahalabdelilah/Desktop/NeuroLift/builds/android/NeuroLift-1.3.12-build16-android-test.apk`. iOS version 1.3.12/build 14. Native builds bundle the HTTPS preview API. Source/tests/docs are prepared for the owner-requested GitHub push; generated products and personal iOS signing overrides remain excluded. Installed phones must receive the rebuilt binary; pushing source does not update them.

Final Android emulator run: **4/4 native tests passed**, including active View details, large countdown view, background sound channel, notification tap and turning the feature off from Settings. The first Settings test clicked before async permission status arrived; it now waits for the granted state.

### Latest inspection — iOS simulator audit

Owner requested inspecting iOS and comparing issues with Android/website. Audit of pushed baseline `8417fb7` found two unresolved issues; see `docs/IOS-AUDIT-2026-10-13.md` for reproducible steps and evidence limits. No application fix or push was authorized/performed in this audit.

1. Active-workout View details opens no dialog. Confirmed manually in native iOS/local web, all browser platform modes and a temporary native Android instrumented test. Tutorial Modal is mounted only in Tracker's selection branch. Fix shared rendering before another release.
2. iOS template dialog Save/Cancel are crowded/obscured by the software keyboard. Shared portal lacks visual-viewport sizing. Visual-only keyboard models fail across modes; layout-resize models pass. Android uses adjustResize, so an equivalent native Android keyboard defect is not established; mobile Safari remains susceptible and needs device confirmation.

Positive native iOS observations: guest onboarding/selection; logging a real 20 kg × 8 set; scheduled background rest banner and Lock Screen delivery; restart preserved the workout; finishing produced 160 kg volume; Save as Template succeeded after keyboard dismissal. A sample workout and Audit template remain locally. Original Medium text size restored. Native swipe automation and notification tap routing remain inconclusive; don't misreport them as passes or app failures.

Current inspection results: existing suites 65 Chromium + 43 WebKit passes; 6 added session passes + 6 intentional details failures; keyboard model 6 passes + 6 intentional visual-only failures; one native Android diagnostic failure (expected dialog 1, actual 0). Temporary test source removed after checking; generated diagnostics retained under untracked `work/`. This handover/audit documentation is local pending a later requested push.

### GitHub synchronization — 2026-10-13

Owner requested pushing all recent application work. The synchronization commit includes the gym-session fixes, Android notification plugin/tests, iOS stage-one rest alerts, Android Back fix, reorder feedback, cleaned dialogs, documentation and native version numbers (Android 1.3.11 / 15; iOS 1.3.11 / 13). Historical “local/unpushed” notes below describe the state before this commit; these source files are now included in the handover commit. Confirm successful publication from remote branch equality and the session's push result.

Excluded: generated `work/` products and the owner's local iOS Debug signing overrides (personal development team and Debug bundle ID). These overrides remain in the original checkout; GitHub uses the existing generic `com.neurolift.app` identity with no personal team. On another Mac, select your own team for physical-device builds. Existing APKs remain in the machine's `outputs/` directory, not in Git or a GitHub Release; rebuild from source or transfer the APK separately. (Superseded 2026-10-13: only the latest APK is kept, in `builds/android/`.)

Verification immediately before this synchronization is recorded in the dialog section below (27 unit tests, 19 related browser regressions, visual checks, Android/iOS compile and asset passes). No new source changes were made during the synchronization. Remaining priorities: physical Samsung acceptance, actual iOS background-alert/tap testing, stage-two Live Activity, and live service/email/CI verification.

### Latest UI fix — remove dialog top strips

Owner's Samsung screenshot showed an oversized lime strip above the exercise title. Removed the horizontal top-accent elements from Tracker tutorial/set-edit/template save/load/edit/delete/reset dialogs, legacy confirmation/import/streak dialogs and PlateCalculator. Kept functional controls and small title accents. Also scoped the general `.web-surface > div > div` page-spacing rule to non-modal surfaces: its padding was inflating the otherwise thin decorative strips and disturbing dialog header layout. Shared changes apply to website, Android and iOS.

`npm run check` passed (27 unit tests, typecheck, lint, build; existing large-chunk advisory). One-off browser verification reproduced Dumbbell Shoulder Press tutorial from selection on desktop light/Chromium, Android dark/Chromium and iOS dark/WebKit: no top strip, correct title and functioning close button; Android screenshot visually inspected. All 19 existing refinement/theme browser regressions passed. Android debug build and asset verification passed. New APK: `/Users/rahalabdelilah/Documents/Codex/2026-10-01/fet/outputs/NeuroLift-1.3.11-build15-android-test.apk` (1.3.11 / 15). iOS version 1.3.11 / 13; Debug simulator compilation and asset verification passed. Changes remain local and unpushed; installed physical apps need this rebuilt version.

### Latest refinement — exercise reorder feedback across platforms

The owner approved animating and highlighting the exercise just moved in the reorder menu on website, Android and iOS. Shared Tracker modal now uses stable exercise-name keys and Framer Motion position layout (220 ms); the moved card receives the theme's lime background/outline for 1.5 seconds. Feedback follows the exercise through repeated moves and resets when the modal closes. Reduced-motion preference disables sliding but retains the highlight. Arrow controls have localized accessible labels and a live status announces the new position. Apply/Cancel still govern saved ordering; set data is preserved.

The rebuilt iOS app was installed and launched on the existing iPhone 17 simulator successfully, preserving its data. Native visual interaction on hardware remains for owner confirmation.

`npm run check` passed (typecheck, lint, 27 unit tests, web build; existing bundle-size advisory). A one-off Playwright check passed for desktop web/Chromium, Android phone layout/Chromium and iOS phone layout/WebKit with reduced motion: correct moved-card highlight, repeated moves, Apply/Cancel and set preservation. This is browser-layout verification; no new physical-device pass is claimed. Android asset checks and debug compilation passed. New Android APK: `/Users/rahalabdelilah/Documents/Codex/2026-10-01/fet/outputs/NeuroLift-1.3.10-build14-android-test.apk`. Native iOS version incremented to 1.3.10 / build 12; pre-existing signing settings preserved. iOS asset verification and Debug simulator compilation passed. All recent application changes remain local and unpushed.

### Latest Android gym feedback — back gesture

Owner's Samsung S25 back gesture left the workout for Home. Modern App navigation handled page history but skipped Tracker's internal phases. Fixed locally: App dismisses the top overlay first, then sends a cancelable `neurolift-screen-back` event; Tracker consumes active → selection → setup without clearing exercises, logged sets or timers. At setup normal destination-history navigation resumes. Website browser Back and iOS native navigation are not changed by this Android dispatch.

Typecheck/lint passed; all 11 targeted `refinements.spec.ts` browser tests passed against rebuilt assets, including preservation of a completed set through the two back steps. First run against stale dist failed; rebuilt run passed. Android asset verification and Gradle debug compilation passed. New local APK: `/Users/rahalabdelilah/Documents/Codex/2026-10-01/fet/outputs/NeuroLift-1.3.9-build13-android-test.apk` (1.3.9 / 13), superseding build12 for Samsung testing. Actual S25 gesture still needs owner confirmation; browser test dispatches the screen event, not a physical gesture. Not pushed to GitHub. Includes prior Android notification/gym work; platform-gated iOS notification source is present but inactive on Android.

### Latest session update — iOS rest alerts

The continuity-only commit `69ea426` was successfully pushed to `origin/main`; the application changes below remain local. After reviewing generated Android/iOS concept images, the owner authorized starting iOS notifications. Stage one is now implemented via the existing Capacitor LocalNotifications plugin, not a new Swift extension: `utils/iosRestNotification.ts`, `hooks/useIOSRestNotification.ts`, `components/web/IOSRestNotificationControl.tsx`, integrated in App/Tracker/WebSession. See `docs/IOS-REST-NOTIFICATIONS.md`.

This adds opt-in EN/FR/AR rest alerts, absolute-deadline scheduling/replacement, skip/finish/disable cleanup, account-switch handling and tap-to-workout. No persistent card, Live Activity or Dynamic Island is implemented yet. Android behavior is preserved. Earlier statements below saying “no iOS notification feature” refer to the preceding Android-only snapshot and are superseded by this update.

The resulting Debug app was installed over the existing app (no data erase) and launched successfully on the iPhone 17 / iOS 26.5 simulator. This is a launch smoke check only, not observed notification delivery. Next: exercise the actual permission/background-alert/tap flow, then physical-device confirmation, before proceeding to the Live Activity extension.

Current-session checks: `npm run check` passed (27 unit tests, typecheck, lint, build; existing large-bundle warning); 64 Chromium browser regressions passed. iOS assets synchronized with the HTTPS preview API and `node scripts/verify-native.mjs ios` passed. Unsigned Debug simulator compilation succeeded using Xcode with `-derivedDataPath work/ios-rest-build`. Actual iOS alert delivery and physical iPhone testing remain pending; do not describe compilation as delivery verification. The iOS project still carries the owner's pre-existing development signing configuration and build 11; increment before distributing a new device build.

## 1. Snapshot and evidence boundaries

- Repository: https://github.com/hitokiribatosai/NeuroLift ; working branch `main`.
- Application baseline at this review: `b0a87f1` (`Fix workout tracking, routine history and mobile journal layout`). This initial continuity commit adds documentation only; see **local-only work** below.
- Owner plans to change Codex accounts around October 15–16, 2026. Maintain these files after meaningful work, not just on the final day. No scheduled automation has been created.
- Source/configuration and Git status were inspected for this handover. Earlier test outcomes are labeled historical below; live hosting, inbox delivery and remote CI were not reverified in this documentation session.
- The 2026-10-13 synchronization includes latest application source. A clone does not include the local APK or personal iOS signing overrides; see synchronization notes above.
- Initial documentation push status must be confirmed from the actual Git command result; do not infer it from this file's existence. Check `git status -sb` and remote branch equality on recovery.

## 2. Project and product intent

NeuroLift is a workout planner/tracker, exercise library and training journal for desktop/mobile web (PWA), Android and iOS. Gym users can choose multiple muscles/exercises, log real sets, save reusable routines, plan a week, review progress and optionally sync records through accounts. Guest/local use must remain useful offline.

Owner preferences: no AI coach or AI-dependent product; training-focused branding; modern, clear shared design with platform-adapted navigation; evidence links rather than claims that an exercise is universally “scientifically proven.” Local development first, temporary zero-cost preview infrastructure, paid production infrastructure only after discussion. No advertising implementation is approved by this record.

## 3. Stack and architecture

| Area | Source / responsibility |
| --- | --- |
| Frontend | React 19, TypeScript 5.8, Vite 6, Tailwind 4, Framer Motion; `App.tsx` hash destinations and providers |
| Modern UI | `components/web/WebExperience.tsx`, `WebSession.tsx`, `website.css`; `utils/interfacePlatform.ts` enables modern UI for web, Android **and iOS** |
| Training | `components/features/Tracker.tsx`, `ProgramPlanner.tsx`, `Journal.tsx`; utilities for templates, schedules, validation, history, substitutions and plate calculations |
| Content | `utils/exerciseData.ts`, `exerciseMedia.json`, `exerciseEvidence.ts`, `trainingEvidence.ts`, `formCues.ts`; bundled media and attribution in `public/exercises/` |
| Account/storage | `utils/authService.ts`, `workspace.ts`, `sync.ts`, `validateBackup.ts`, `dataManager.ts`; `components/features/Account.tsx` |
| Preferences/tour | `contexts/` for language/theme/font/gym mode/clock; `components/web/GuidedTour.tsx` |
| Offline | `scripts/build-sw.mjs`, `sw-template.js`, `utils/sw-registration.ts`; cache app assets, not API responses |
| Native | Capacitor 8 (core/android/ios pinned 8.5.3); `android/`, `ios/`, `capacitor.config.ts`; iOS Swift Package Manager, not CocoaPods |
| Backend | Python, Django 5.2 LTS, Gunicorn, WhiteNoise, django-cors-headers, psycopg; `backend/config/`, `backend/api/` |
| Database | SQLite for simple local development, PostgreSQL for hosted use; User, hashed AccessToken digest, versioned Snapshot, RateBucket models |
| Quality/deployment | Vitest, Playwright Chromium/WebKit, ESLint, TypeScript, Django tests; `.github/workflows/ci.yml`, `render.yaml`, Docker Compose |

Data flow: UI writes the current workspace; signed-in sync exchanges a versioned account snapshot with Django. Passwords use Django hashing, not plaintext. Tokens remain in memory, so reload requires login again for sync. Guest and account caches are separate. Themes, active workout drafts, clocks and UI preferences are device-local. Account snapshots include history/templates/journal/nutrition/profile. Conflicting versions require a user choice; this is not real-time record-level merging. Limits documented in development guide: 1.5 MB snapshot / 5,000 records per collection. Cache is not app-encrypted.

## 4. Implemented baseline

- Responsive modern UI, mobile bottom navigation, safe-area/keyboard handling, light/dark themes, EN/FR/AR, RTL and text-size controls. Native/browser tests do not guarantee every physical device layout.
- Multi-muscle/subgroup exercise selection, available two-frame demonstrations, external video links, research references and honest missing-media fallbacks. Existing docs report 168 demonstrated exercise names; not recounted during this handover. Preserve media attribution/licenses and avoid inaccurate name-only substitutions.
- Workout sets, weights/reps, rest timers, previous performance, history, saved templates, weekly routines and progress insights. Starting a template is intended to start a new session rather than mark previous sets complete.
- Optional welcome/quick tour and guided first real workout, skip/back and replay from Settings; tour is device-local and does not create dummy user workouts.
- Django registration, explicit email verification, password reset, expiring bearer sessions, account deletion, snapshot sync/conflicts; backup import/export with validation; guest offline use.
- Prior `b0a87f1` fixes cover workout tracking, routine naming/history, mobile journal and progress issues. Inspect its diff/tests for exact behavior instead of reimplementing from chat descriptions.
- Native build preparation, release asset checks, dependency patches and CI definitions exist. Store publication and production certification are **not** complete.

## 5. Earlier local-only work — historical migration gap

At the initial documentation-only setup, these were uncommitted. The 2026-10-13 synchronization now includes the appropriate source changes; generated files and personal signing overrides remain excluded:

1. Gym feedback fixes: clear finished-session selections/picker search before a fresh workout; swipe plus Previous/Next within the set card; outside-tap/Escape closes per-set menus. Files: `Tracker.tsx`, `WebSession.tsx`, `website.css`, `tests/browser/refinements.spec.ts`.
2. **Android-only workout notification**, requested before any iOS equivalent:
   - Ongoing quiet card shows current exercise/muscle/next set; set completion changes it to a system chronometer countdown. Background rest completion can alert once; tap returns to Workout; finish/reset/disable clears card/alarm.
   - Native plugin files under `android/app/src/main/java/com/neurolift/app/`: `WorkoutNotificationPlugin.java`, `WorkoutNotifications.java`, `WorkoutRestReceiver.java`; registration in `MainActivity.java`, manifest permissions/receiver.
   - Bridge `utils/androidWorkoutNotification.ts`, global `hooks/useAndroidWorkoutNotification.ts` wired in `App.tsx`, `components/web/AndroidWorkoutNotificationControl.tsx` inside WebSession.
   - Native tests in `android/app/src/androidTest/java/com/neurolift/app/WorkoutNotificationsTest.java`, corrected sample test app ID; unit snapshot tests in `tests/unit/androidWorkoutNotification.test.ts`.
   - Design: opt-in notifications; native AlarmManager with optional exact-alarm access; inexact fallback. No foreground service/per-second JS polling. Private lock-screen content. No iOS implementation.
   - Android version **1.3.8 / build 12**, debug-signed testing APK built with HTTPS preview API. Notification details/limits in local-only `docs/android-workout-notifications.md`.
3. `ios/App/App.xcodeproj/project.pbxproj` has pre-existing local signing/Xcode formatting and version changes (**1.3.7 / build 11**, personal development team/debug bundle). Preserve and review separately; do not blindly publish personal signing configuration. No iOS notification feature added.
4. Untracked `work/` contains generated native build products/dependency checkouts. **Do not `git add .` or publish it.**

Current-machine paths (not portable; updated 2026-10-13):
- Checkout: `/Users/rahalabdelilah/Desktop/NeuroLift` (previous Codex checkout `/Users/rahalabdelilah/Documents/Codex/2026-10-01/fet/work/NeuroLift` is no longer the working copy)
- Builds: see **Local builds** section near the top (`builds/android/`, `builds/ios/`). The build12 APK previously listed here was deleted.

## 6. Verification ledger

Reported/observed in the preceding development work on this local snapshot, not rerun by this documentation-only setup:

| Check | Actual recorded outcome / limits |
| --- | --- |
| Typecheck, lint, unit tests | Passed; 22 unit tests |
| Web build / native asset preparation | Passed; existing large-JS-chunk advisory |
| Chromium browser regressions | 64 passed |
| Earlier gym-fix WebKit regression | 42 passed; not a fresh run after notification integration |
| Android instrumented suite | Final run: 4 passed on API 36 emulator, `BUILD SUCCESSFUL` |
| Android asset check / diff whitespace | Passed immediately before APK handoff |
| Backend, live auth/email, remote CI | Not retested for notification work or this documentation setup |
| Physical Samsung notification/battery behavior | Still needs owner testing |
| New iOS build/notification testing | Not performed for Android-only notification change |

Native test cleanup was corrected to restore storage without reloading a finishing activity, wait for activity destruction and await asynchronous notification cancellation. Production code also handles JS observing rest expiry before the native alarm, avoiding loss of the background alert. Native tests exercise the WebView bridge, notification tap, set completion, countdown, stale/extended alarms and cancellation.

## 7. Development, configuration and builds

Use Node 24.15+ (see `package.json` engines), Python 3.13+, Java 21 / Android SDK 36. iOS requires macOS and full compatible Xcode (guide targets 26+). Use lockfiles; do not upgrade dependencies casually.

```sh
npm ci
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
cp backend/.env.example backend/.env  # only if it does not already exist
backend/.venv/bin/python backend/manage.py migrate
backend/.venv/bin/python backend/manage.py runserver
# Separate terminal:
npm run dev
```

Frontend localhost:3000 proxies `/api` to Django localhost:8000. Local console email is the default; Docker Compose provides local Postgres/Mailpit. See `docs/DEVELOPMENT.md` for Windows commands and sync behavior.

```sh
npm run check
npm run test:browser
npx playwright test --config playwright.webkit.config.ts
backend/.venv/bin/python backend/manage.py test api
```

Native preview preparation:

```sh
VITE_API_URL=https://neurolift-api-preview.onrender.com/api npm run android:build
# From android/, with JAVA_HOME and ANDROID_HOME configured:
bash gradlew :app:assembleDebug
bash gradlew :app:connectedDebugAndroidTest
# iOS when requested:
VITE_API_URL=https://neurolift-api-preview.onrender.com/api npm run ios:build
npm run ios:open
```

The npm native `:build` command prepares release-safe web assets; it is NOT itself a signed APK/IPA distribution build. Open `ios/App/App.xcodeproj`. Use unsigned simulator builds for initial verification; physical iPhone requires the owner's signing/provisioning. Use `:app:` prefixes for Android instrumentation to avoid unrelated dependency test projects. Existing Mac tools: Java at `/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home`, SDK at `/Users/rahalabdelilah/Library/Android/sdk`, AVD `NeuroLift_API_36`. Recheck availability on another account/machine.

Config names only: frontend `VITE_API_URL` is public; backend `DJANGO_SECRET_KEY`, `DATABASE_URL`, `RESEND_API_KEY` are secrets and must never be VITE variables. Backend also needs correct `DJANGO_ALLOWED_HOSTS`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `EMAIL_BACKEND`, `DEFAULT_FROM_EMAIL`, debug/proxy settings. Preserve existing local env files; never print/commit their contents.

## 8. Hosting and limitations

- Public website supplied by owner: https://myneurolift.vercel.app ; preview API used in build12: https://neurolift-api-preview.onrender.com/api . Earlier conversation records Render deployment work with Neon PostgreSQL and Resend email. Current uptime/configuration/delivery were **not** inspected during this setup.
- Some older documents are stale: `docs/PREVIEW-SETUP.md` says nothing provisioned, `docs/PLATFORM-LAYOUT.md` says iOS legacy-only, and `docs/MOBILE.md` lists old build numbers. Source and this dated status take precedence; verify before relying on any readiness claim.
- Email without an owner-verified sender domain remains restricted in the documented Resend test setup. A Gmail inbox is not a verified sending domain. Owner authorized a recipient in chat, but do not expose personal addresses here or assume actual inbox delivery succeeded.
- Native binaries require rebuild/reinstallation; pushing GitHub or deploying Vercel never updates an installed APK/IPA automatically.
- Free preview services can sleep/timeout and have quotas. No production uptime, backups/restore rehearsal, monitoring or public email-readiness is certified.
- Android countdown works natively, but exact background alerts require optional Alarms & reminders access on newer Android. Battery-saving policies need Samsung testing. Force-stop prevents alarms; reboot clears them until app reopening. System controls card dimensions and expansion.
- iOS simulator tests are not physical iPhone acceptance. Owner has Samsung and may use brother's iPhone. Preserve portrait/keyboard/safe-area priorities; do not mistake long-press text selection for proof that swipe scrolling is broken.
- Persistent secure native login, Universal/App Links, production signing/store submission, privacy/support publication, verified public email and operational backups are remaining release work; no ad SDK is integrated.
- Self-hosting was discussed, not implemented; do not migrate providers without user direction.

## 9. Prioritized next steps

1. Before account migration, verify current remote commit IDs and read the synchronization notes; preserve local APKs and configure signing on the next Mac. Use “Prepare handover” after subsequent work. Keep generated builds and credentials out of Git.
2. Owner tests Build 17 on Samsung: notification permission denied/allowed, background/lock screen countdown, rest extension/skip/end/reset, tap navigation, offline secondary pages and battery saver; reproduce and fix actual failures.
3. Verify the three gym fixes on physical device and preserve workout history/templates across upgrade; export a backup first. Don't uninstall to troubleshoot casually.
4. Rebuild/test iOS shared fixes when requested; add an iOS live-workout notification only after separate design/authorization. No Dynamic Island capability is currently claimed.
5. Recheck live website/backend, verification/reset and two-device sync/conflict/offline recovery. Resolve verified sender/domain and production gates before public launch.
6. Update stale guides selectively, investigate bundle size/accessibility/localization gaps, and continue prioritizing real gym feedback over extra features.

## 10. Recovery and handover checklist

Read `AGENTS.md` → this file → `git status -sb`, `git log -5 --oneline`, `git remote -v` → relevant code/tests. Compare local-only list with actual files; a clone may legitimately lack those changes. Summarize verified status and wait for the next task. For “Prepare handover,” follow the commit/push procedure in `AGENTS.md` and report exact commit/branch/push status plus anything still local. Never interpret a historical test pass as a current deployment guarantee.

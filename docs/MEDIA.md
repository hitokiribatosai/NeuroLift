# Exercise media & catalog

Source:
- https://github.com/cihataykas/talktofit-3d-exercises at `8fc05f3660be8f147a9da154aa6e653af374ee83` (MIT License; gym machine meshes from https://github.com/devteamdrew/gym3d under MIT License)

## Licenses and attribution

- TalktoFit 3D Exercises license: `public/exercises/talktofit/LICENSE.txt` (MIT)
- gym3d equipment meshes license: `public/exercises/talktofit/gym3d-LICENSE.txt` (MIT)

The app credits TalktoFit 3D Exercises and gym3d beside every 3D demonstration.

## Unified 684-exercise catalog

As of 2027-01-01, all previous bundled 2D photos (`free-exercise-db`) and
white-line SVG drawings (`workout-guide`) have been removed and replaced with
the complete **684-exercise** catalog from TalktoFit 3D Exercises:

- **Single source of truth:** `utils/exerciseCatalog.json` holds all 684
  exercises with `id`, localized `en`/`fr`/`ar` names, `group`, `subGroup`
  (natural anatomy order, e.g. `Upper Chest → Middle Chest → Lower Chest`),
  `equipment` (`machines`, `dumbbells`, `barbells`, `cables`, `bodyweight`),
  weighted `muscles` (all 22 unique muscle labels localized in EN/FR/AR), and
  `mistakes`.
- **Legacy compatibility:** `utils/legacyExerciseAliases.json` preserves mapping
  from historical saved workout/template names (e.g. `Incline Dumbbell Press`,
  `Back Squat`, `Pull-ups`) so older user logs still resolve muscle groups and
  open the matching 3D demonstration without altering saved names.
- **Science-backed organization (`utils/exerciseEvidence.ts`):** **18**
  exercises are linked to peer-reviewed PubMed training/biomechanics studies
  across Chest, Back, Shoulders, Legs, and Arms (15 direct studies, 3 related
  movements). Both the Exercise Library (`ProgramPlanner.tsx`) and catalog
  ordering sort direct-study exercises first, then related-movement exercises,
  then alphabetical.

## 3D interactive demonstrations

The WebGL player (`utils/exercise3dPlayer/`) is vendored from TalktoFit 3D
Exercises at commit `8fc05f3660be8f147a9da154aa6e653af374ee83` and lazy-loaded
via `components/ui/Exercise3DViewer.tsx` so `three` stays in its own async chunk
and does not bloat initial app startup.

Because the full upstream `data/` directory is ~294 MB, 3D clips, rigs,
equipment meshes and skin textures are loaded on demand from the immutable
pinned jsDelivr CDN URL (overridable via `VITE_3D_DATA_URL`) instead of being
bundled into Git or the APK. The service worker runtime-caches fetched files
from that pinned CDN prefix in a dedicated `neurolift-3d-8fc05f36` cache so
viewed 3D demonstrations work offline on repeat opens without inflating the
upfront precache (currently 29 built files for web).

Library cards and Home preview shortcuts use lightweight 3D wireframe tiles
instead of WebGL canvases to avoid exhausting browser WebGL contexts. Inside the
exercise details modal (both Library and active workout), every exercise opens
in the interactive 3D viewer with play/pause, speed (`0.5×`/`1×`), male/female
body switch, muscle highlighting, and common-mistake comparison. If WebGL or
the network fails (for example, offline before first view), the viewer displays
an honest unavailable notice with a `Retry 3D` button.

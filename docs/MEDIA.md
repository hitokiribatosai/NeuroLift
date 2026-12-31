# Exercise media

Sources:
- https://github.com/cihataykas/talktofit-3d-exercises at `8fc05f3660be8f147a9da154aa6e653af374ee83` (MIT License; gym machine meshes from https://github.com/devteamdrew/gym3d under MIT License)
- https://github.com/yuhonas/free-exercise-db at `f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5` (Unlicense)
- https://github.com/bryllim/workout-guide at `aac599224bb9780305239607ef98540b7e0ce389` (CC BY-SA 4.0 visual assets)

## Licenses and attribution

- TalktoFit 3D Exercises license: `public/exercises/talktofit/LICENSE.txt` (MIT)
- gym3d equipment meshes license: `public/exercises/talktofit/gym3d-LICENSE.txt` (MIT)
- Free Exercise DB license: `public/exercises/LICENSE.txt` (Unlicense)
- Workout Guide asset license and attribution: `public/exercises/workout-guide/` (Bryl Lim and, where noted upstream, Everkinetic; CC BY-SA 4.0)

The app credits each demonstration beside its viewer or images, and names the
upstream source movement when it differs from NeuroLift's catalog title. Do not
substitute a similar-looking exercise with a materially different grip,
equipment or movement path.

## 3D interactive demonstrations (TalktoFit)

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
upfront precache or caching API responses.

Library cards keep lightweight static 2D thumbnails (`public/exercises/`) or a
clean 3D wireframe placeholder to avoid exhausting browser WebGL contexts.
Inside the exercise details modal (both Library and active workout), matched
exercises open in the interactive 3D viewer with play/pause, speed (`0.5×`/`1×`),
male/female body switch, muscle highlighting, common mistake comparison, and a
`2D` toggle when a bundled fallback exists. If WebGL or the network fails (for
example, offline before first view), the viewer automatically falls back to the
bundled 2-frame demo or displays an honest unavailable notice with a retry
button.

## 2D bundled demonstrations

Run `node scripts/import-exercise-media.mjs` to reproduce the 2D asset import.
Only exact names and explicit aliases are used. The manifest
(`utils/exerciseMedia.json`) records source names, pinned revisions, local paths
and SHA-256 checksums. Two stills cannot show every part of a movement; playback
is opt-in and can be paused.

## Coverage

The catalog currently contains 240 entries (231 distinct exercise names):
- **170** distinct exercises have curated interactive **3D** demonstrations (`utils/exercise3dMedia.json`)
- **170** distinct exercises have bundled **2D** two-frame references (`utils/exerciseMedia.json`)
- **191** distinct exercises total have a demonstration (3D ∪ 2D), including **21** exercises newly covered by 3D that previously lacked 2D images
- **18** exercises remain 2D-only where TalktoFit lacks an accurate movement/equipment match
- **40** exercises currently have neither and show an honest text fallback

Research highlights are a separate, manually curated subset of bundled demos
and distinguish direct exercise trials from related movement evidence. A study
link is not a claim that an exercise is universally best or guaranteed to
produce a particular result.

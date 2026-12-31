#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

# This is the single command list used locally and by the read-only PR gate.
set -x
node council/test.mjs
node council/test-live.mjs
node --check scripts/council-foundry.mjs
node scripts/test-council-foundry.mjs
node scripts/test-cycling.mjs
node scripts/test-country-lanes.mjs
node scripts/test-living-day.mjs
node scripts/test-remi-briefing.mjs
node scripts/test-plaza-lights.mjs
node scripts/test-year-book.mjs
node scripts/test-year-sky.mjs
node scripts/test-year-supper.mjs
node --check assets/year-album.js
node --check assets/year-prints.js
node scripts/test-observatory.mjs
node --check assets/atelier-parlor.js
node --check scripts/observatory-mcp.mjs
node scripts/test-town-evening.mjs
python3 scripts/test_house_garden.py
node scripts/test-house-garden.mjs
node scripts/smoke.mjs
node scripts/test-visual-governor.mjs
node scripts/test-graphics-quality.mjs
node scripts/test-house-batches.mjs
node scripts/test-commute-prefetch.mjs
node scripts/test-ambient-sync.mjs
node --check assets/graphics-picker.js
node scripts/test-town-sound.mjs
node scripts/test-peer-visibility.mjs
node scripts/test-portable-town.mjs
node scripts/test-homecoming.mjs
node scripts/test-journey.mjs
node scripts/test-gallery.mjs
python3 scripts/test_collect_traffic.py
python3 scripts/test_city_state.py
python3 scripts/validate_city_state.py
python3 scripts/test_fork_lineage.py
python3 scripts/test_resident_profiles.py
python3 scripts/validate_resident_profiles.py
node scripts/test-city-time.mjs
node scripts/test-session-footprints.mjs
node scripts/test-traveler-actions.mjs
node --check scripts/starless-foundry.mjs
node --check assets/starless-scene.js
node scripts/test-starless-episode.mjs
node scripts/test-neighbor-talk.mjs
node scripts/test-resident-plans.mjs
node scripts/test-town-daybook.mjs
node scripts/test-friend-book.mjs
node scripts/test-town-gpu.mjs
node scripts/test-village-dispatch.mjs
node scripts/test-resident-rhythm.mjs
node scripts/test-rin-homeward.mjs
node --check assets/flower-trail.js
node --check assets/living-edition.js
node scripts/test-town-clock.mjs
node scripts/test-town-meeting.mjs
node scripts/test-remi.mjs
node --check assets/remi-model.js
node scripts/test-remi-model.mjs
node --check assets/town-art.js
node --check assets/town-fauna.js
node --check assets/town-scholars.js
node --check assets/town-dusk.js
node scripts/test-town-art.mjs
node --check scripts/remi-foundry.mjs
node scripts/test-trio-memory.mjs
node scripts/test-trio-life.mjs
node scripts/test-trio-poses.mjs
node --check assets/trio-notebook.js
node scripts/test-seventh-house.mjs
node scripts/test-seventh-seals.mjs
node scripts/test-seventh-walks.mjs
node scripts/test-trio-celebration.mjs
node scripts/test-town-film.mjs
node scripts/test-mail-route.mjs
node scripts/test-lagoon-book.mjs
node scripts/test-lagoon-fish.mjs
node scripts/test-lagoon-row.mjs
node scripts/test-lagoon-sky.mjs
node scripts/test-lagoon-bird.mjs
node scripts/test-lagoon-ranking.mjs
node scripts/test-lagoon-room.mjs
node scripts/test-lagoon-streak.mjs
node scripts/test-lantern-season.mjs
node scripts/test-lantern-album.mjs
node scripts/test-lantern-room.mjs
node --check scripts/dev-lantern-room.mjs
node --check scripts/test-lantern-browser.mjs
for source in assets/lagoon*.js assets/lantern*.js scripts/lagoon-*.mjs scripts/lantern-browser-cases.mjs; do
  node --check "$source"
done
for source in assets/mail-*.js scripts/mail-browser-cases.mjs; do
  node --check "$source"
done
node cloudflare-taxi/test/seventh.test.mjs
node --check assets/seventh-post.js
node --check assets/seventh-runtime.js
node --check assets/seventh-lights.js
node --check assets/seventh-rooms.js
node --check scripts/seventh-browser-cases.mjs
node cloudflare-taxi/test/trio-budget.test.mjs
node cloudflare-taxi/test/starless.test.mjs
node --check assets/street-life.js
node --check assets/traveler-gestures.js
node --check assets/scarf-cat.js
node --check assets/alley-props.js
node scripts/test-procedural-surfaces.mjs
node scripts/test-fork-lineage.mjs
node scripts/test-public-town-cache.mjs
node scripts/test-repository-atelier-chat.mjs
node scripts/test-repository-blueprint.mjs
node scripts/test-repository-exhibit.mjs
node scripts/test-issue-code-scout.mjs
node scripts/test-zone-classifier.mjs
node scripts/test-city-card.mjs
node scripts/test-city-card-worker.mjs
node --check cloudflare-card/src/index.js
node --check cloudflare-card/scripts/build-generic-card.mjs
node --check cloudflare-card/scripts/measure-cpu.mjs
node --check cloudflare-card/test/render-png.local.mjs
python3 -m py_compile cloudflare-card/scripts/build_glyphs.py
node scripts/validate-lore-fragments.mjs
node --check scholars.js
node --check cloudflare-taxi/src/grounded.js
node --check cloudflare-taxi/src/taxi-boundary.js
node --check assets/repo-route.js
node --check assets/contribution-quests.js
node --check assets/issue-code-scout.js
node scripts/test-first-visit.mjs
node scripts/test-gitber-search.mjs
node scripts/test-discovery-ui.mjs
node scripts/test-readable-town.mjs
node --check scripts/test-first-visit-browser.mjs
node --check scripts/readable-town-browser-cases.mjs
node --check scripts/repository-exhibit-browser-cases.mjs
node --check scripts/repository-exhibit-fixtures.mjs
node --check scripts/discovery-browser-cases.mjs
node --check scripts/gallery-browser-cases.mjs
node --check scripts/outdoor-hud-browser-cases.mjs
node --check scripts/graphics-browser-cases.mjs
node --check scripts/workshop-browser-cases.mjs

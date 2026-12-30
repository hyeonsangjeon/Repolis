# The village collection

The static site serves one vertex-painted town kit per visit. A phone, tablet
or low-end device uses `assets/town/village-small.glb`. Other devices use
`assets/town/village.glb`. Rémi and the workshop load separately by the canal.
To edit the models, run Blender 5.3.1 from the repository root.

```sh
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_town.py
node scripts/test-town-art.mjs
```

Use `-- --out /tmp/study --groups people animals` for a partial study.
The game accepts only complete kits. Each Python module makes a collection.
Keep rigid pivots at the origin in +Y up, +Z forward game coordinates.
Three.js poses the parts, applies clothing colors and seasonal details, and
keeps the original walking surfaces, collisions and interaction targets.
Cottages and landings have their own local coordinates. House trim adapts
to the data-driven walls, floor count and front door.

* `P` and `S` cover the traveler, guests, residents and scholars. `A` is the
  animal rig. Preserve joint names, eye draw ranges and handedness.
* `C` and `H` cover cottages and repository houses. `L` and `O` add landmark
  reliefs, council members, telescope parts and tree lights.
* `T`, `M`, `X` and `V` cover planting, street furniture, market stalls, the
  taxi and the canal. `D` adds strings of lamps. Night glass and ledge snow
  use the existing toon pass and the mask in `assets/town-dusk.js`.
* `W` adds the World Tree’s seasonal crown, pendants and spring. The three
  channels of `W_Crown` store volume, edge and star masks. Edit those masks
  in `town_arbor.py` and the seasonal colors in `assets/world-tree/arbor.js`.
  Each crown and pendant shares an anchor on the existing branch rig.
  Gold highlights, new shoots and rose blossoms follow dated house events.
  Public towns without these events retain the aggregate growth model.
* `H_Arc`, `H_Awning` and `H_Lace` are cast into the existing house trim
  within its byte budget. Keep the repository sign clear in every style.
  `V_Paddle` and `V_Rosette` are the moving fittings for the rowing game.

When renaming parts update the callers and both manifests in
`assets/town-art.js`. Keep the version on its imports consistent across the
main page and lazy modules so all borrowers see one cache. Bump the GLB URL
revision when replacing a published model. The library owns the source
geometry through page teardown. Dispose of per-visitor recolors, labels and
working copies when their final consumer leaves. Keep shared attributes alive.

Compare `?dbg=1&citySeason=winter` with `?dbg=1&citySeason=winter&townArt=off`.
Inspect `__townArt()` for the chosen file, bytes and part names. If the model
is incomplete, fails to decode or misses its 3.5 second deadline, the game
keeps the procedural models for that visit. The workshop browser group checks
one download per kit and repeated workshop cleanup. The mail and lagoon
groups cover the nearby crossings.

For an optional editable portrait of the cast, run

```sh
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/portrait.py -- --out /tmp/portrait --render
```

The portrait has its own camera and lights. The browser renders the playable
models directly.

# Rémi’s canal workshop

The town serves one of the two checked-in canal GLBs directly. Blender is only needed to change the art.
From the repository root, with Blender 5.3.1 and its bundled glTF exporter, run

```sh
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_remi.py -- --scene /tmp/Remi.blend
node scripts/test-remi-model.mjs
```

Omit `--scene` to skip the editable winter portrait. To inspect a draft without
overwriting the shipped files, pass `--out /tmp/remi-draft`. The script starts
with an empty file for each export. Run it in a separate Blender process.

## Editing the scene

* `atelier_mesh.py` takes town coordinates (+Y up, +Z front) and builds named
  meshes in Blender space. Group rigid details under one `Paint.part` per
  moving pivot. The compact path reduces subdivisions and bevels. `shade`
  bakes local occlusion into the vertex paint.
* `remi_character.py` shares one head pivot across five expressions.
  The editable scene shows `Eyes`. Hide it before revealing another face.
  The game selects one index range on the combined face mesh.
* `remi_house.py` keeps the clock hands, glass and snow separate. The town
  sets the time in Korea, selects the season and supplies the localized sign,
  flower bed, festive lights and contact shadows.
* `remi_bicycle.py` defines the rear axle. `repair` in `build_remi.py` solves
  the wrench and mitten positions from that axle. The character starts at
  (1.18, 0, 5.07), yaw 2.06 radians, in shop coordinates. Keep the repair
  mark in `placeCanalShop` in sync. Scrub frames 32–109 at 24 fps for the
  three strokes. The saved studio camera, lettering, lights and floor stay
  out of both game exports.

## In the town

Open Map → Rémi’s workshop. When Rémi is home, open the workshop and
choose **Watch Rémi fix the bike**. Walking, tapping the scene or pressing
Escape returns control. Reduced motion keeps the follow camera in place.
On a failed decode or timeout the original procedural model takes over.

When changing the GLBs, update the asset query in `assets/remi-model.js` and
the corresponding module queries. Check the [workshop browser cases](../../docs/first-visit-evidence/README.md)
and run `bash scripts/check-hermetic.sh`. Compare both sizes at the same
camera position, season and time of day.

## The Repository Atelier

Run `blender -b --factory-startup -P scripts/blender/build_parlor.py` from
the repository root to rebuild both versions of the window and reading nook.
The first room visit loads one parlor GLB. Each later house reuses its
`WinterGarden` and `HouseEnamel` meshes, tinting the enamel for the language.
The original room remains usable during loading and on download failure.
Keep both exports vertex-painted and self-contained. Check their budgets
with `node scripts/test-plaza-lights.mjs` and exercise the workshop browser
group to check lazy loading, including an incomplete outdoor model.

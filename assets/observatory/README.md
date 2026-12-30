# Stargazer’s Observatory

Walk to the east deck or take the taxi. Open **Tonight** to pick a city and a
local time. A ring marks the horizon. Hold north at the top and look up so
east is on the left. Select a figure to highlight its stars. The first option
favours bright, high anchors with the entire figure above 8°. The ↓ indicator
means the anchor is below the selected horizon.

- **Tonight** selects 15 minutes after the Sun descends through −12°, or now
  if already dark. Without a crossing in 24 hours the clock stays at now.
  **See then** jumps to the highest dark sample of the anchor over the next
  24 hours, sampled every 30 minutes and requiring altitude ≥10°.
- **Light the village sky** stages the complete figure, including any stars
  below the real horizon. The effect uses one line batch and one points batch.
  Tap, Esc or the end of the nine-second show restores the previous view.
- **GitHub** groups the current town's projects by language or topic in pages
  of up to 12. Stars indicate GitHub stars. Select a point to route to its
  house. **Trails** keeps the original night watch, repository constellation
  and scholar notebook.
- Both postcard buttons create a local PNG. Location mode prints “Here” and
  the selected local time without coordinates.

## Observation limits and sources

The observer is at sea level. The browser applies the selected city's IANA
time zone, or its device zone for GPS. Terrain, sky glow, cloud and precise
stellar proper motion are outside the model. A moon icon depicts the phase
schematically. Phase illumination uses the cosine of elongation in ecliptic
longitude. Rise and set times look ahead 48 hours. A dash means no crossing
was found within the search window. Meteor shower dates are rough annual
guides based on [NASA's major streams](https://science.nasa.gov/solar-system/meteors-meteorites/facts/).

[Hipparcos and Tycho Catalogues](https://cdsarc.cds.unistra.fr/viz-bin/cat/I/239)
(ESA, 1997), table I/239/hip_main via CDS VizieR, supplies 123 bright stars.
The HIP keys in `stars.js` identify the subset. RAICRS and DEICRS are rounded
to 0.001° at epoch J1991.25, with Johnson V magnitude. The 21 stick figures
and asterisms are simplified guides. The app rotates each direction to the
equator of date and projects it onto the observer's horizon.

[Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19 by Don
Cross is MIT licensed. The copyright and license are in `astronomy.js`.
The page imports the 56 KiB subset only when the deck opens. To reproduce
the vendored file, use these optional maintainer commands in a scratch folder.
The game needs no build or npm installation.

```sh
npm pack astronomy-engine@2.1.19 --ignore-scripts
tar xzf astronomy-engine-2.1.19.tgz
echo "export {Observer,Horizon,Equator,Rotation_EQJ_EQD,RotateVector,Vector,EquatorFromVector,MoonPhase,SearchRiseSet,SearchMoonQuarter,SearchAltitude} from './package/esm/astronomy.js';" > slim.js
npx --yes esbuild@0.28.2 slim.js --bundle --format=esm --minify --legal-comments=inline --outfile=astronomy.js
```

The npm tarball SHA-256 is `605e9e9ebd0a364f1c5b556f10c1f163e4b8aa63b97ada1ab72e960d73189cdd`.
The vendored module SHA-256 is `a2bc9ae8c4b883748f4fd1a848e5d016524d933f3fca5d8b2d05f4a119172930`.

## Optional services

Opening the deck needs only local files. The sky chart uses no storage.
Each external feature has a separate control.

- **Use location** requests one browser fix and keeps the coordinates in
  the active visit. Exact coordinates are never sent by the app.
- **Get area forecast** sends latitude and longitude rounded to whole degrees
  to [Open-Meteo](https://open-meteo.com/en/docs) (CC BY 4.0). It ranks dark
  hours in the next 24 real hours by cloud cover plus rain probability.
- **Load image** uses the read-only `nasa_sky_plate` tool to look up one of
  twenty public NASA image IDs and display a credited preview linked to
  [NASA Images](https://images.nasa.gov/). The browser calls the tool in
  process. For an MCP client, run `node scripts/observatory-mcp.mjs` from the
  repository root. The adapter speaks JSON-RPC over stdio and accepts only
  a listed ID. No arbitrary URLs, API keys or observer information are used.
- **Ask Vega** is available on the online canonical town in Foundry mode.
  Only an explicit question invokes the existing scholar persona chat.
  The request includes the selected figure name, question, language and
  standard app instance and town identifiers. It omits observer coordinates,
  selected time and chat history. AI replies are separate from local astronomy
  calculations and the NASA tool.

## Maintenance

Run `node scripts/test-observatory.mjs` for the fixed-clock fixtures and
compressed-mesh checks. To regenerate the hand-authored hinged dome use
`blender -b --factory-startup --python-exit-code 1 -P scripts/blender/build_observatory.py`
from the repository root. It has three vertex-painted meshes with no textures.
The visitor can still observe if that optional model fails to load.

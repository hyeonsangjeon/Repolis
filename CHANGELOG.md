# Changelog

All notable changes to **Repolis** are documented here.
The format loosely follows [Keep a Changelog](https://keepachangelog.com/); dates are UTC.

This file keeps the current product era (`1.50.0` onward) easy to scan. Earlier releases are preserved in
[`docs/changelog-archive.md`](docs/changelog-archive.md).

## [1.118.0] — 2026-12-31

[A Clearer View, Your Own Words · 선명한 풍경과 나만의 엽서](docs/releases/v1.118.0.md)

### Added

- **Town · visits → Graphics** shows the actual rendering resolution. Auto
  adapts to sustained frame times by default. The browser remembers a manual
  choice of Eco, Balanced, High or Ultra. Ultra uses native pixels up to
  3840 × 2160. Mobile and low-end devices stay at Balanced or below.
- In the Town Postcard Studio, edit the title and message (up to 32 characters
  each), preview the result and download a PNG. Retakes keep the draft.
  Closing the studio clears it. Shared town links omit the text.
- Open the annual walk at [`/year/`](https://hyeonsangjeon.github.io/Repolis/year/)
  with a fireworks preview for social cards. The original `?walk=year` link still works.

### Changed

- A slimmer postcard caption leaves more room for the scene. Clearing either
  field restores its original text, including on Growth Replay and holiday cards.

### Fixed

- Keep the town and World Tree render targets in sync at fractional display
  scales and when switching monitors. After WebGL recovery the town starts
  in Eco and offers a retry without overwriting the saved preference.

## [1.117.0] — 2026-12-31

[First Light · 마을의 첫 해돋이](docs/releases/v1.117.0.md)

### Added

- The Town Album follows public houses created during the year and finds a
  zero-star house with recorded clone activity. Watch the World Tree, midnight
  lanterns and first sunrise together or as individual chapters.
- At the year-end supper, Rémi reads the public snapshot locally. An explicit
  invitation lets Rin, Nari and Vega respond through Microsoft Foundry with
  the existing shared budget and a labeled local script on fallback.
- The first New Year letter can recall an opted-in walk. A separate, browser-only
  time capsule opens on the following December 31. Keep up to three chapter
  pictures in the tab and export a personalized yearbook or postcard.

### Changed

- The outdoor gathering starts at 23:55 KST. Rehearsals have their own fireworks
  clock and leave passport stamps alone. Album captures exclude other visitors.
  Scene effects use bounded batches and release their GPU resources on exit.

## [1.116.0] — 2026-12-31

[Rin’s Way Home · 린의 퇴근길](docs/releases/v1.116.0.md)

### Added

- [Rin’s Way Home](docs/domain-model.md#rins-way-home) follows a real
  zero-star repository to its gate. Choose a flower or a constellation,
  meet the friends and come back for a letter. The film envelope uses
  aliases, local dialogue and a separate in-memory take.
- The optional visitor notebook remembers subjects and walk invitations on
  one device. Breakfast, reading breaks, errands and naps change with the
  light, weather, friendships and news.
- The canal paper links public GitHub reports to a walk and a growing
  flower display. The scheduled Foundry meeting can select its lead within
  the existing call limit. Local dialogue carries the choice to the street.

### Fixed

- A late journal close no longer dismisses a newly opened menu. Automatic
  conversations let sleeping residents rest until a visitor greets them.
- WebGL recovery now releases the previous context’s subscriptions, including
  alternate building details, faces and window textures held for later use.

## [1.115.0] — 2026-12-30

[Winter Lights · 겨울 마을에 켜진 불빛](docs/releases/v1.115.0.md)

### Added

- The fountain answers heart greetings all year. Two visitors can light
  a second heart together. December 30 through January 3 (KST) brings a
  countdown, year-shaped fireworks, a keepsake stamp and a local postcard.
- The observatory charts 123 stars and 21 figures using a city or an
  optional device location. Pick a viewing time, project a constellation
  above the town, or open a NASA image. The [observatory guide](assets/observatory/README.md)
  covers the optional forecast, MCP tool and sky chart limits.
- Rémi’s workshop board distinguishes sightings from merges and links
  to public PRs. Visitors can request the file and line totals.

### Changed

- Shared Blender assets add painted village houses, seasonal trees, the
  World Tree canopy, workshop props, travelers and a furnished Atelier.
  Compact devices use a smaller village kit. Rooms reuse their materials.
- All five Lagoon Games have five stages and device-local grades. Fish
  pull against the line, rowing speeds up, the flock grows to seven and
  the sky quizzes draw on 120 constellation and 66 lunar combinations.
  Daily ranking is limited to Standard stage 1.

## [1.114.0] — 2026-12-29

### Added

- **Journal & Workshop** opens from **Town · visits** in the original town.
  Read Rin, Nari, Vega and Rémi’s memories, hear the three friends decide
  where to meet, then follow their walk. Kept promises build friendships,
  fill the riverside garden and hang garlands at the workshop.
- **Rémi’s workshop** sits beside the mint bicycle in Petite Venise. Pick
  a public house and ask Rémi to inspect up to five recently updated open
  pull requests. The Foundry agent can highlight one, identify Dependabot
  and check CI for each head commit. Open the matching PR on GitHub to
  review it. The tool has no write actions.
- **The town gazette** carries a public patrol report. The town clock
  schedules a house visit at 00:07, 06:07, 12:07 and 18:07 KST, even when
  nobody is visiting. Only the morning patrol can call Foundry for a
  review and a meeting. The other shifts read public GitHub data directly.

### Persistence and limits

- A shared SQLite journal keeps up to four memories per resident, eight
  news items and eight public signals. Only scheduled shifts write to it.
  PR titles, dialogue and visitor identities stay out of the journal.
  Manual visits affect the current device. Offline play can catch up on
  28 shifts without replaying model calls.
- Visitors can request three inspections per page. Rémi shares the town’s
  weekly model budget. If Foundry is unavailable, the workshop can still
  show verified GitHub results. Incomplete CI data cannot earn a pass.

## [1.113.0] — 2026-12-27

### Added

- **Lantern Relay** brings a night market to Petite Venise. Make a
  three-part signal, deliver it yourself or leave a boat for someone else.
  Open five locks with Nari or pair two devices as navigator and pilot.
  Seven lit houses bring the starwhale parade to the canal and plaza.
  *Seven Little Lights* joins the town soundtrack.
- **Starwhale walk** connects those lights to public repository houses.
  Follow the map or take a taxi. Collect a letter at each garden gate,
  starting with a little companion you can switch off. The walk and lights
  start fresh each Monday at midnight in Korea.
- **Lagoon Games** adds fishing, rhythm rowing with solo and same-screen
  duet controls, constellation and Moon quizzes, and a three-bird chase.
  Collect all five stamps to unlock Starwhale Night. Standard and Challenge
  have separate streaks and captain’s hats.
- **Daily rankings** keep a local record and offer six opt-in boards for
  Standard wins in the original town. They reset at midnight in Korea.
  The room checks score ranges and displays numbered aliases. Scores are
  self-reported.
- **Album** keeps one optional photo per day for this week and last on
  the device. Choose a cover and which photos to print. Customize the
  caption on a downloaded postcard without saving or sending the text.

### Changed

- Gitber, the town menu, the map and the little whale boat at the landing
  all lead to the festival. The boat reflects the seven lamps in town.
- Each round of Birds features Blue, Tangerine and Mint in shuffled order.
  Faster crossings have a replay option and a manual reduced-motion path.
- The realtime room expires abandoned pairs and rejects stale turns.
  Watching someone else’s parade leaves personal deliveries untouched.
  Solo play remains available without the realtime service.

## [1.112.0] — 2026-12-26

### Added

- **Starlight Post** sets sail from the red mailbox at the Petite Venise
  landing in the original town. Pick Rin, Nari or Vega, then tap or trace
  three stars on the water to deliver a letter. The route visits three
  public repository houses, favouring gates you lit in **The Seventh House**
  and projects without stars.
- Your first stamp becomes a mailbird, a daisy or a ginger cat in the
  night sky. Pick a star to turn it gold and save the view as a PNG.
  Back in town, walk or ride with Gitber to collect three replies and
  postmarks. The third unlocks **Lantern Night**. Reloading the page or
  clearing the notebook resets the route and its postmarks.
- Each of the six room keepsakes now leads to a walk with the friends.
  A companion can greet you in the plaza the next day. Folded paper
  decorations mark a first star, new contributors or a release at a lit gate.
- **Film anonymously** starts a separate take in the original town with
  house aliases and local dialogue. It hides other visitors and keeps
  notes in memory. Use your own recorder and check the browser frame.
- The [English](README.md#starlight-post) and [Korean](README.ko.md#별빛-우편선)
  galleries link to three original postcards, the departure, the lantern
  festival and a six-scene view of the voyage.

### Changed

- Solve a Foundry clue in **The Seventh House** to see all three votes.
  The gate lantern bears the winning friends' seals. Local choices and
  older saves show the guide's seal.
- The voyage loads on demand, shares the town renderer and releases its
  scene on exit. It supports keyboard controls, still frames with reduced
  motion and four new sound cues. The letters use local English and Korean
  dialogue, with no model calls, outgoing messages or GitHub writes.

### Fixed

- Gitber stops within reach of each reply. Tapping a moving envelope
  still selects its gate if the camera moves between press and release.

## [1.111.0] — 2026-12-26

### Added

- **The Seventh House** begins with a letter from Rin in the original
  town. Match a clue from the public catalog to a house with no stars,
  walk there or ride with Gitber, then hang a lantern at the gate.
  The lantern stays in your browser and leaves GitHub stars untouched.
- Rin, Nari and Vega can return to the gate on a later day. Open their
  reply to meet them there. Garden dispatches give the friends a reason
  to celebrate a new release, a first star or other recorded changes.
- Visit Rin's study, Nari's greenhouse and Vega's star room. Pick a
  bookmark, plant a flower or trace a constellation. Your choice changes
  the room and the next greeting. Look for little silhouettes in lit
  windows and wisps of smoke above occupied cottages.
- In the post office you can ask the three Microsoft Foundry agents to
  choose a clue or garden visit. Each friend votes through an action.
  You can also choose locally, including when the service is unavailable.

### Changed

- The walk notebook now clears mail, lanterns, activity stamps and room
  choices too. These records last up to 14 local calendar days. The
  keepsake from **The House Without Stars** remains separate.
- Each page allows at most two consultation starts, including cancellations.
  The Worker uses the existing shared weekly budget. Walking, returning
  to a gate and visiting a room trigger no extra model calls.

### Fixed

- Narrow screens keep speech bubbles within 224 pixels. Gitber frames
  the gate so the traveler can see the lantern and the three friends.
- Canceling a delivery removes its marker, directions and collision area.
  A festival can delay an invitation without losing the route. Clearing
  the notebook in another tab stops a walk from restoring erased notes.

## [1.110.0] — 2026-12-25

### Added

- **Three friends on a walk** lets you follow Rin, Nari and Vega from the
  plaza in the original town. Open the notebook in the town menu to see
  the latest three entries and get directions while the friends are together.
- Finish **The House Without Stars** and return the next day in the same
  browser. The friends can remember your last choice and lead you back to
  the house. Nari leads the way to the garden lamp, Rin to the book and
  Vega to the sign.
- The notebook keeps up to 14 local calendar days of encounters and 12
  recent events in your browser. It saves no chat text or player IDs.
  Clearing it leaves your keepsake at the house. If storage is unavailable,
  notes last only until you leave the page.

### Changed

- Garden news gives the friends a reason to visit a house. They can mark
  a first star, notice fresh leaves after a commit or compare ribbons at
  two houses with new releases. Weather and time of day also shape their walks.
- The opening plaza conversation can use Microsoft Foundry. The friends
  choose later stops locally and speak written Korean or English lines.
  These outings make no extra model or GitHub requests.
- The friends turn toward the speaker, sketch, tend flowers and point out
  stars. They leave the gate clear so you can see the keepsake. The gestures
  respect reduced motion settings.

### Fixed

- Returning visitors can read the greeting bubble below the welcome banner
  on small screens.

## [1.109.0] — 2026-12-25

### Added

- **Sunset stroll** follows eight views from the last light in the lanes to
  the stars above Chestnut Bandstand. The two-minute loop keeps your weather
  setting. Tap or press Esc to return to your original view and time of day.
- **Chestnut Bandstand** hosts a bear and bunny duet at dusk. Take a seat
  by the stage, browse the weekend flea market or watch for shooting stars
  near the bandstand and the observatory. In Acorn Park, approach the
  clearing on foot to feed the rabbit and hedgehog.
- **House gardens** reflect public GitHub activity in the owner's town.
  A miniature grows in three stages over a repository's first 14 days.
  Releases get a ribbon and flower basket. Ivy appears after 180 days
  without a push. Open the house card to see what the decorations mean.
- The first daily refresh establishes a baseline. Later comparisons can
  grow starflowers for a net star gain, leaves for new default-branch
  commits and a thank-you plaque for a rise in the public contributor
  count. Rin can greet a house that went from zero stars to its first.
  Contributor checks run during refresh, with up to 40 anonymous requests
  and no contributor identities stored in the garden data.

### Changed

- Residents take library trips, break for lunch, cycle home and visit
  neighbors on the porch. These local routines yield to conversations.
- Follow paper boats past the painter in Petite Venise. Look for animal
  tracks in the snow, bakery steam, shifting leaf shadows and planted
  hills with walkable steps. The map now offers shortcuts to the park,
  canal, bandstand and bicycle racks.
- Compact screens use smaller sign textures. Nearby prop collisions use
  a spatial grid, and distant scenery keeps its existing detail limits.

### Fixed

- Passing a tree, lamp, bicycle rack or shelter no longer makes the whole
  object blink out. The camera gently clears the part blocking the view.
- Walkers and cyclists stop at trunks, fences, signposts, lamps, parked
  bicycles and shelter columns. The front wheel has its own clearance.
  Rose arches, shelter aisles and benches remain accessible.
- Restored keyboard interaction after taxi arrivals.

## [1.108.0] — 2026-12-25

### Added

- **The Council of Time.** In Chronopolis, choose who speaks first and ask
  your own question in Korean or English. Four Microsoft Foundry agents play
  the three sages and the chair. Each sage can challenge a colleague and
  consult one read-only tool. Olddoc looks up a
  repository, Livewire finds related projects and Hearsay counts houses in
  the public catalog snapshot. Kronos weighs their arguments and explains
  a provisional verdict. The chamber shows the evidence as the debate unfolds.
- **Practice with town records** keeps the question on your device and uses
  no live seat. Live debates send the question to Foundry. Leave out personal
  details. Visitors on one public IP share three starts per UTC day, with a one-hour
  cooldown between starts. Closing a debate after the first model request
  still uses a seat. Shared spending and capacity limits also apply.
- Borrow a bicycle at any of nine racks. Press **B** or tap the bike button
  to ride, park along the way or return it at another rack. Green dots on the
  map mark the racks. Look for birds and squirrels in **Acorn Park**.
- **Scenic walk** cycles through up to 20 views while your traveler stays
  put. Swipe or use the arrow keys to change views. Turn on **Ambience &
  music** for six town themes, with a track picker, repeat, volume and Gentle
  mode. Set the music volume to zero to keep just the ambient sounds.

### Changed

- Explore the waterfront cafés and timber houses of Petite Venise, the
  carousel, the Contribution Library and Town Creator Hall. Residents tend
  their porches on Starlight Row, where windows light up as they come home.
- Repository houses have deeper window trim, softer garden edges and curved
  paths. Compass mosaics, planted crossings and five lantern-lit shelters
  line the roads. A windmill and varied rooftops break up the distant hills.
- Repository cards open with metrics expanded. The description, Atelier,
  available demo and social preview share one scrollable panel.

### Fixed

- Kept the camera clear of cottage roofs and nearby travelers. The council
  camera keeps the speaker visible even when the visitor stands in the hall.
- Moved shelters clear of house plots, kept plantings off footpaths and
  restored the soil color under the World Tree.
- Live and practice debates count the same open houses. Archived projects
  stay out of the walking recommendations.

## [1.107.0] — 2026-12-25

### Added

- **A walk to Starlight Row.** On a plaza arrival, Rin, Nari and Vega notice a
  detail in the weather or light. They answer each other in speech bubbles and
  invite you along. Follow Rin and Nari down the star-studded path.
- Open the smile menu and choose **Think aloud**. Your line stays above your
  traveler for a few seconds on your screen only. It never goes to other players,
  storage or a model.
- Four new neighbors greet you by the library, observatory and Ferris wheel.
  Tap them for another line. These encounters run locally.
- Each cottage has a more personal porch. Look for Rin’s lending shelf, Nari’s
  garden and the flower cart along the way. The World Tree archive has vaulted
  ribs, warm lanterns and a woven runner.

### Changed

- Gitber defaults to **Foundry Live** in the online original town and respects
  a saved Local choice. Ask for the AI village or a resident’s home in Korean
  or English. The taxi stops at the garden walk and faces the requested cottage.
- The opening exchange can make one bounded request per page visit. The three
  Foundry agents share the episode’s existing weekly Worker limit. The street
  scene uses no web search or visitor text. It can reuse a recent exchange for
  the same weather and language, or play a local script when offline.
- Residents seek friends more often and introduce themselves in group chats.
  Other visitors wear the new traveler outfits with berets and backpacks.
  Chow chows have fluffy manes, curled tails and three coat colors.

### Fixed

- Widened the gaps between homes and brought Starlight Row closer to the plaza.
  Residents can route around the narrow spot that used to strand Rin near work.
- The Chronicle button moves clear of speech bubbles. Long lines fit better on
  phones and the taxi leaves travelers on the path outside the flower bed.

## [1.106.0] — 2026-12-25

### Added

- **The House Without Stars.** Open the town menu and follow Cheese to a workshop
  where Rin, Nari and Vega have three letters and just seven sparks. Try a lantern,
  undo a choice and leave a lamp, a book or a sign for the next visit on this device.
- **Three Foundry residents.** In the original town, starting the episode invites
  the three agents to respond in turn using public GitHub metadata, a web search and
  Microsoft Learn. Each chooses a movement the game can animate. The dialogue shows
  its sources. A scripted version keeps the puzzle playable when live turns are unavailable.
- The three agents share a weekly Worker spending limit. Existing daily limits for
  other resident conversations stay in place.

## [1.105.0] — 2026-12-24

### Added

- **A Christmas wish at the fountain.** From December 21 through 27 each year,
  Compass Plaza lights up with star lanterns. A snowman stands beside the presents
  under a ribboned fir, and sparks gather into a heart above the fountain.
  The town checks your device's local date when the page opens. Choose another
  season to hide the decorations. With reduced motion on, the lanterns glow
  steadily and the fountain skips the sparks.

### Fixed

- The traveler stays upright when leaving the Repository Atelier or the Undercroft,
  including after reading on the bench. Facing certain directions could previously
  flip the traveler below the plaza on return.
- Other visitors and their nameplates briefly disappear when they overlap your
  traveler or block the camera. They reappear as you move apart or turn the camera.

## [1.104.0] — 2026-12-21

### Changed

- **Seasons on arrival.** The plaza follows the visitor's local calendar. December through
  February brings snow and decorated firs. Spring starts in March, summer in June and autumn
  in September. Choose weather and decorations independently in **Town · visits**.
  The World Tree still records the season calculated from public repository activity.
- **A winter welcome.** The opening view now frames the traveler, the ginger cat and a
  star-topped tree together on phones and desktops. The tree's gold garlands catch more
  light at night. Ask Gitber about the season to hear how the scenery compares with the
  World Tree's record.

## [1.103.0] — 2026-12-21

### Added

- **A reading nook in the Repository Atelier.** Choose the book icon to sit down beside the
  ginger cat. The traveler turns the pages, steam rises from the coffee and the cat wakes
  up to stretch. Choose **Look outside** for a view of the valley or **Walk** to stand up.
- **Ambient sounds.** Turn them on in **Town · visits** or in the reading nook. The fountain
  grows louder as you approach. Birds give way to crickets at night, and inside the Atelier
  you can hear a crackling fire and softer rain. Sound starts off and pauses in hidden tabs.
- **Seasonal decorations.** The plaza starts in the town's season. Choose cherry blossoms,
  summer hydrangeas, autumn leaves and pumpkins, or a Christmas tree for this visit.
  Changing the decorations leaves the weather and the town's recorded season alone.

### Changed

- **Night in Compass Plaza.** Lanterns cast a warmer glow, chimney smoke catches the light,
  and fireflies and shooting stars appear on clear nights.
- **Repository files.** The Atelier opens a searchable folder list first. Select **3D view**
  to see the chosen path on the table, with lines tracing its parent folders. Both views
  share the same public tree loaded on request.
- **README screenshots.** Both languages now show the reading nook, a snowy street and
  the moonlit plaza, with links into the Atelier and the town.

### Fixed

- Swiping through a long file list on a phone now scrolls the list without moving the
  camera behind it. The selected path and its actions stay within reach.

## [1.102.0] — 2026-12-21

### Added

- **Weather in Town · visits.** Choose Clear, Drizzle or Snow. Each visit starts clear. The choice
  stays in the current page and uses no location data or weather service. Ring the Rain Garden
  bell for a brief shower, then your chosen weather returns.
- **A yellow umbrella.** The traveler keeps one hand free to pet the ginger cat. Rain ripples
  across the paving, and streetlights reflect in the wet stone. Snow dusts the roofs and trees.
- **Weather at the Atelier window.** Raindrops slide down the arched glass and snow drifts
  over the valley. The window reuses the existing geometry and texture.

### Changed

- **Rendering and motion.** Mobile and low-end devices use fewer drops and flakes and a simpler umbrella.
  The town reuses the same buffers when switching weather. Reduced motion skips the falling
  rain and snow, ripple animation and umbrella sway, and keeps the window effects still.
- **Repository Atelier.** A moonlit valley fills the arched window. The traveler can walk between
  bookshelves, a drafting table and the ginger cat's armchair. The source map clears the table
  and the lamp above it so every node stays visible. The room reuses its three canvas textures.
- **README previews.** The English and Korean demos now follow the traveler past the flower-lined
  paths and the ginger cat in Compass Plaza.

### Fixed

- Pressing Enter at an Atelier terminal opens the conversation without immediately closing it.

## [1.101.0] — 2026-12-21

### Added

- **A ginger cat in Compass Plaza.** Look for the red scarf and bell beside the fountain. Pause within
  reach and the traveler will pet the cat. Click or tap the cat to do it again. It closes its eyes,
  folds its ears and swishes its striped tail.
- **Life along the paths.** A striped bakery stall, a café table set for coffee, bicycles with flower
  baskets, red postboxes, a clothesline and flowering trellises fill nine spots around the square.
- **Traveler gestures.** The traveler adjusts their beret and checks a folded map while waiting, reads
  on a bench and tosses a coin when facing the fountain from nearby. The scarf and feathers move in
  the breeze. Walking interrupts the gesture immediately.

### Changed

- **Rendering and motion.** The nine decorations share six geometries. Distant props disappear from
  the render list, and compact devices use simpler shapes and static laundry. Reduced motion keeps
  the new scenery and cat visible while skipping the new animations.
- **Town previews and links.** The red-beret traveler appears on the favicon and app icons. Both
  READMEs have new plaza screenshots and scenic demos, and the social preview shows the World Tree.
  The Contribution Library and both READMEs now link to [Hyeonsang Jeon's website](https://hyeonsangjeon.com/).

### Fixed

- **WebGL recovery.** The town releases old GPU bindings on context loss. After the browser restores
  the scene, fading sparkles and page exit no longer try to delete buffers or textures from the
  previous context.

## [1.100.0] — 2026-12-21

### Changed

- **Arrival and characters.** The opening screen looks out over the square. The traveler wears a red beret and
  carries a compass satchel that moves aside when they sit down. The same character walks through the town and
  its interiors. Residents and the taxi driver have new outfits and faces.
- **Repository houses.** Roof shapes, shutters, timber frames, shop awnings and flower boxes give the houses
  distinct silhouettes. Building colors still reflect the repository's language.
- **Plaza and gardens.** A compass mosaic surrounds a two-tier fountain with six streams, a wet stone band and
  a gilded rim. Lanterns, benches, citrus trees, cypresses, olive trees and lavender line the paths.
- **Sky and light.** Layered hills and clouds frame the skyline. Moving characters share one shadow batch.
  Full-detail desktop scenes also draw contact shadows. The town still runs from static files without a build step.
- **World Tree.** The tree rises higher above the rooftops without widening the root island or its walking path.
  The park sign stands to one side of the plaza approach. Buildings hide the Chronicle button when they block
  its anchor, but you can still tap a visible branch above a roof.
- **Outdoor action prompt.** Standing beside the same house no longer rewrites the prompt and action button
  every frame. Walking to a different target still updates the action immediately.

### Added

- **Night windows.** Up close, up to three houses show bookshelves, terminal screens or an audio waveform
  based on their public topics. The scenes appear only in lit windows at night.
- **Gallery.** A repository name or URL opens its exact exhibit in the selected language. You can still walk
  the owner's city and share its card.

### Fixed

- **Multiplayer memory.** When visitors leave, the town releases their avatar geometry, materials and name tag
  textures. Shared textures stay available to everyone else. In Chrome, 100 simulated joins and departures
  previously left 3,200 extra WebGL buffers. The count returned to baseline on desktop and in a 390 × 844
  mobile viewport after the fix.
- **Repository Atelier.** Gitber can read complete READMEs up to 64 KiB and follow up on license questions.
  Long conversations retain recent turns within the request limit. When AI is off, the exhibit can still answer
  basic questions from its public card and link to the README viewer.

## [1.99.1] — 2026-11-27

### Fixed

- **Gallery:** Walk links open the selected town in one click, in the gallery's language, without changing the visitor's saved
  language. Older gallery links still work. Empty or unavailable towns show recovery instead of sending the visitor to a
  different town. Entering the site owner's login on the launch form now opens the town without a second prompt.
  Card and README share URLs are unchanged. ([#158](https://github.com/hyeonsangjeon/Repolis/pull/158))
- **Atelier chat:** On phones in landscape, the input, Send, and Close stay visible above the on-screen keyboard.
  Verified on a Galaxy Z Flip4 with the Samsung keyboard: rotating back to portrait preserved the unsent Korean text
  and the current room. ([#160](https://github.com/hyeonsangjeon/Repolis/pull/160))
- **Repository traffic:** The collector now reconciles daily views and clones across GitHub's available reporting window.
  Recovered the missing November 15, 20, and 25 UTC records for Repolis without filling unknown dates with zeros.
  These are GitHub repository statistics, not visits to the 3D town.
  ([#157](https://github.com/hyeonsangjeon/Repolis/pull/157), [#159](https://github.com/hyeonsangjeon/Repolis/pull/159))

## [1.99.0] — 2026-11-06

### Taxi arrival card (v1.99, part 2) — one visible conversation surface

- At a normal house stop, the repo card now hides the previous taxi chat, including its header. Closing the card
  by button or Escape restores the arrival conversation and focuses its input (or a reachable chat control while
  input is disabled). History, active NPC, queued questions and in-flight replies stay intact; no chat-close or
  chat-open lifecycle is invoked by this visual suspension.
- Hub, landmark, resident, library and exploration-tour arrivals keep their existing behavior. The shown-card
  CSS rule stops hiding chat when the card is suspended inside the Atelier, and a normal card opening clears it.
- First-visit fixtures add 23 checks for presentation-only suspension, focus fallback, late replies, queue identity,
  stale ownership and seven destination paths (116 total). The local-only readable-town browser gate adds a real
  local search / moving taxi / card / chat loop in KO/EN on mobile and desktop; screenshots stay outside the repo.

### Arrival attribution (v1.99, part 2) — distinguish card and gallery arrivals without raw ref values

- The pure `arrivalRef(search)` accepts only `gallery`, `card`, `profile-readme`, `repo-portal`, `blueprint`,
  `twin-town` and `growth-replay`, after trimming and lowercasing. Values over 64 decoded characters and other
  nonempty values become `other`; missing or blank values omit the event field. Raw logins, repository names and
  URLs are never returned.
- The boot-time value accompanies `page_load` and every anonymous Homecoming funnel event. Existing link formats,
  other privacy allowlists and the fork's empty analytics endpoint are unchanged. No new request, storage key,
  identifier, timer or dependency. The metrics receiver's support for `ref` requires a separate owner check.
- Smoke adds 29 parser, integration and runtime checks, including attempted payload overrides and identity stripping.

### City gallery, stage 1, and a your-city-first README

- New standalone page `gallery.html`, with no 3D scene. A visitor types a GitHub login, `owner/repo` or repository URL
  and gets that city's 600×300 card. From there they can walk the town (`?user=<login>&ref=gallery`), copy the
  `/u/<login>` share link, copy the same README card the town's "Put this town on my GitHub profile" makes, or open
  an issue asking to be listed. Below the maker is the list of towns in the gallery. Korean and English follow
  `?lang=` or the browser.
- The list in `data/gallery.json` is hand-written and opt-in. It holds only the site owner's town and accounts that
  opened the new `gallery-join` issue themselves; that issue URL is kept as the entry's `consent`. Stage 1 lists the
  Repolis author only. The page states "Public GitHub metadata only · Not an endorsement or affiliation · Removed on
  request" with a link to the new `gallery-removal` issue, which needs no reason.
- The page makes one data request (the list) and loads card images from `services.card`. It sends no telemetry, stores
  nothing and never writes HTML from data. Forks, custom domains and local clones have no card service, so they show
  text tiles and Pages links.
- New pure `assets/gallery.js`: consent-list validation, per-town links and the KO/EN copy table. New hermetic
  `scripts/test-gallery.mjs` (51 checks) covers the list, links, input parsing, copy parity, the static page and both
  templates, and runs in `scripts/check-hermetic.sh`.
- README (EN/KO): the first button is now **Build my city** (`?launch=1`). The live town, the new city gallery and the
  template follow as secondary buttons. A new "Your city, as a card" section after the username proof shows the
  author's live city card. The Smoke README hero group pins the new order.

## [1.98.0] — 2026-10-24

### City card links (v1.98, part 4d) — a shared town previews as that city

- A public town's share links now point at the card Worker. The station's 🔗 Copy link and the postcard's share link
  copy `https://repolis-card.wingnut0310.workers.dev/u/<login>`, whose link preview is that person's city card and which
  moves visitors on to `?user=<login>&ref=card`. Growth replays, Twin Towns and route shares keep their Pages links
  because the Worker forwards only the login, and the owner town keeps the site's own link and preview.
- The profile README portal embeds the Worker's 600×300 README card (`/card/<login>.svg`, redrawn daily) instead of the
  fixed banner. Its link still opens `?user=<login>&ref=profile-readme` on Pages.
- `services.card` in `repolis.config.js` names the Worker for the canonical site only. Forks, custom domains and local
  clones get an empty value and keep the Pages links and the self-hosted banner.
- New pure `createCardShareUrl` in `assets/town-postcard.js` (an https card base and a valid GitHub login, otherwise
  empty); `createTownReadmePortal` takes an optional card base. Smoke covers both, the fork-safe config and the
  share-link fallbacks.

### City card Worker `repolis-card` (v1.98, part 3) — link previews and README cards for any public town

- New Cloudflare Worker in `cloudflare-card/`. `GET /u/<login>` answers 200 HTML whose Open Graph tags carry the town's
  city card — `og:title` is the city plaque name from `homecomingCityName`, `og:image` the absolute
  `/card/<login>.png?d=YYYYMMDD` (UTC), `twitter:card=summary_large_image` — then moves people on to
  `<SITE_URL>?user=<login>&ref=card` by meta refresh and `location.replace`. `GET /card/<login>.png` draws the 1200×630
  card (Cache API, `s-maxage=86400`, `d=` the only query read, anything but yesterday, today or tomorrow becomes today);
  `GET /card/<login>.svg` serves the 600×300 README card with `max-age=86400`. An invalid login or any other path is a
  404 with the site's own preview. `lang=ko` asks for the Korean card.
- GitHub is asked at most once per login a day, with the town's own request
  (`/users/<login>/repos?per_page=100&sort=pushed`) and the town's own projection, reference day and district rule. KV
  `CARD_KV` keeps only the `summarizeCityCard` summary (`card:v1:<login>`, 24 h); an unknown login, an empty town or a
  GitHub failure keeps the empty summary for 1 h. The raw response, e-mail addresses, avatars and followers are never
  stored or drawn. A refused (expired) `GITHUB_TOKEN` falls back to one anonymous request.
- Every GitHub, KV, rate-limit or renderer failure still answers 200: the site's preview and the move on for `/u/`, a
  pre-rendered plain card (`src/generic-card.png`) for the PNG, `assets/banner.svg` for the SVG. New renders are limited
  to 30 a minute per address with the Workers Rate Limiting binding `CARD_RATE_LIMIT` (an isolate window when absent).
  Log lines carry route, result and reason only; persisted Workers Logs stay off because invocation logs record URLs.
- The PNG renderer has no font: card text is drawn as Noto Sans KR glyph outlines (SIL OFL 1.1, pinned google/fonts
  commit and SHA-256) for a fixed vocabulary at weights 500–800, generated once by `scripts/build_glyphs.py` and
  rasterized by `@resvg/resvg-wasm`. `cityCardSvg` gains a `drawText` option for this (default output and pinned hashes
  unchanged). Characters outside the vocabulary fall back to ASCII or `-`, and such a Korean card is drawn in English.
- Measured on an Apple M4: one render costs a median 24–27 ms of CPU in Node (p95 up to 50 ms) and 33 ms in
  `wrangler dev`, above the Workers Free 10 ms limit, so the Worker needs Workers Paid. The Cache API has no effect on
  `*.workers.dev`, so until a custom domain is attached every PNG request renders.
- `scripts/test-city-card-worker.mjs` (160 hermetic checks, Node only) joins `scripts/check-hermetic.sh` with syntax
  checks for the Worker entry and scripts; `cloudflare-card/test/render-png.local.mjs` pins real PNG hashes locally.
  npm dependencies (`@resvg/resvg-wasm`, `wrangler`) live only in `cloudflare-card/` with a lockfile. Deployment, the
  KV namespace, the token and the plan switch are owner steps in `cloudflare-card/README.md`. The canonical Worker went
  live on 2026-10-24 at `https://repolis-card.wingnut0310.workers.dev`, with the owner's `CARD_KV` namespace id in
  `cloudflare-card/wrangler.toml` (#150); a fork creates its own namespace.

### Public-town data cache bound

- `?user=` and Twin Towns loads kept GitHub's raw `/users/<login>/repos` page under `repolis:public-user:<login>:v1`
  and never evicted it: about 588 K characters per 100 repositories, so about eight large towns filled Chrome's
  ~5.24 M-character origin quota, after which every Passport, Gazette and course write failed silently.
- The cache now keeps only the raw fields `projectPublicRepo` reads, for the rows it accepts, plus the page length and
  projection reference, under `:v2` (about 47 K characters for a full 100-repository page). Cached and live loads
  project identically, and the 6-hour fresh window, the labelled stale fallback and `coverage.partial` stay.
- At most 8 towns are kept, least recently used first out, and a town whose entry would exceed 128 K characters is not
  cached, so the whole cache stays near 1 M characters. Every other cache version, including the legacy v1 pages, is
  removed once per boot before any town data loads. `scripts/test-public-town-cache.mjs` (26 checks) joins
  `scripts/check-hermetic.sh`. No request, dependency, timer or telemetry event was added.

### Town UI fixes — the Star invitation on phones, and focus after the Passport

- The earned Star invitation is as wide as its copy instead of half the screen. Below 621px it uses the left lane the
  interaction prompt uses, clear of the taxi, emote and action buttons, and puts its Star link and close control under the
  copy. At 390px the copy column grows from 43px to 240px (two lines instead of eight). Both controls are 44px touch
  targets on narrow and touch screens. Desktop widths of 1024px and up are unchanged.
- An invitation earned while a Town UI panel (Passport, Wayfinding, Station, map, chat) or the Town tools menu is open
  waits and appears after the last one closes. One already on screen steps aside while a panel is open.
- Escape on a Passport opened from the Town tools menu returns focus to the menu summary. The restore check used layout
  boxes, which Chrome keeps for content inside a closed `<details>`, so it picked the folded Passport button and focus fell
  to the page body. Restore targets and panel focus traps now share one check that treats folded content as unfocusable.

### Passport Journey and the public-town Gazette (v1.98, part 4b)

- The Explorer Passport now has two tabs: **여권 / Passport** (Town Gazette, Village Chronicle, growth record, stamps, and
  district progress, unchanged and still the default) and **여정 / Journey**. Journey shows this page visit in order: the
  houses opened (recorded at the existing `markVisited` point, with district, a "처음 / New" tag for houses new to the
  Passport, an archive tag, and a revisit count), the paths walked (Explore, Understand, Contribute, recorded where
  `intent_chosen` fires), and the traces left (a Repo Route with its stop names, a contribution issue's house and number,
  postcards, and town, Repo Portal, Twin Towns, Growth Replay, and profile-portal links, recorded where `trace_left` fires).
  It lists up to 24 houses and 12 traces and counts the rest. A house row walks back to that house; it never calls a taxi.
- The journey is one in-page object. Closing and reopening the Passport keeps it and the chosen tab; a reload starts a new
  journey. Its cumulative line only reads the existing `repolisPassport` value and counts just the current town's catalog,
  so houses opened in another town never inflate this town's number. No storage key, request, telemetry event, model call,
  scene resource, or dependency was added.
- The Explore tour's last step now opens the Journey tab ("둘러본 집이 여권의 여정에 순서대로 남았어요." / "The houses you
  toured are now in your passport’s Journey, in order."); the classic tour keeps the Passport tab.
- The tabs follow the WAI-ARIA tab pattern: ←/→ and Home/End switch tabs, Tab enters the panel, and Escape and the focus trap
  stay with the existing Town UI panel owner. Tabs and journey rows keep 44 px touch targets on coarse pointers.
- The `?user=` Town Gazette was checked in a real browser before any change: a first visit stores a baseline, a later visit
  with changes shows "📰 지난 방문 이후 레포 N곳에 변화…" and the Gazette, and a sixth town drops the oldest. Two gaps
  were fixed. The Gazette and its return toast now say "지난번보다 집 N채가 늘었어요" / "N more houses than last time" when
  the town's house count grew; the count is net of departures, so a renamed repository is never announced as a new house.
  A revisit now counts as recent, so the town you just came back to is no longer the first baseline dropped. The five-town
  cap is unchanged: a measured owner snapshot (71 repositories) is about 8.8 K characters and a 100-repository public one
  about 14.2 K.
- Pure rules live in `assets/journey.js` with hermetic fixtures in `scripts/test-journey.mjs` (empty visit, same-house
  revisit, over-cap, public town, archived house, Korean and long names, traces, immutability). The smoke suite guards the
  three record points, the tab markup and keys, zero storage, network, and telemetry in the Journey runtime, and the Gazette
  eviction and new-house copy fixtures.

### Date-free resident artifacts

- The daily refresh no longer rewrites all resident profiles and the Worker registry. Profiles and the registry
  carry no build clock, age count, day counter, or dated Shared reference; `generated_at` and the city reference
  day (`as_of`, `last_sap_flow`) now live only in `data/residents/index.json`, and unchanged files are left as-is.
- Profiles keep the public creation day. The browser measures newcomer age against the city reference day
  (`era.as_of`, then `last_sap_flow`) without reading the wall clock; older profiles with `age.days` still work.
- Personality signals record whether the latest push and release fall inside the 30- and 90-day windows instead
  of day counts, so authority digests change only when a resident's public standing or Bound evidence changes.
- The city's own scheduled `chore: refresh …` commits no longer become the Repolis resident's Bound memories, so
  the bot's daily commit cannot rewrite that profile and the Worker registry. The history query reads 30 commit
  candidates, so the repository's own latest commits are still found.

### Shared district rule and city card modules (v1.98, part 1)

- The repository → district rule (keyword weights, language affinity, the junk/dormancy ruins rule and the tie-break)
  moved out of `index.html` into the pure `assets/zone-classifier.js`, so the town and the planned city-card Worker
  share one rule. `index.html` keeps the `ZONE_CAT` names, icons and colors plus a one-line `zoneOf` adapter that
  passes the town reference time; `zoneWhy` and the district board read the same tables under their old names.
- `scripts/test-zone-classifier.mjs` pins the district of all 71 repositories as the inline classifier assigned them at
  `848a258a` (`ai` 29, `infra` 15, `library` 11, `web` 8, `ruins` 5, `data` 3) plus 21 edge fixtures: empty values, no
  topics, a long description, letter case, ties, the 420-day boundary and the Contribution Library landmark. A
  one-off differential run of 200,000 generated inputs matched the inline version exactly; input it used to throw on
  (a non-object, a non-array `topics`) now lands in Commons.
- New pure `assets/city-card.js`: up to 100 public repositories become a card summary (repositories, stars, primary
  language, district shares, the three most-starred houses, first year, skyline) and a deterministic 1200×630 OG or
  600×300 README SVG in English or Korean. The caller supplies the city name, and the primary language comes from
  the city plaque's own `homecomingPrimaryLanguage`, so card and plaque always agree. Repository names are drawn as
  GitHub-style ASCII slugs, caller strings are cut to UTF-8 byte caps, control, bidi and invisible characters are
  dropped, and one function places every string so a glyph-path layer can later replace the `<text>` writer.
- `scripts/test-city-card.mjs` covers empty, one-house, 100-cap, archive-only, hostile-name and escaping cases and pins
  the owner card's bytes; smoke adds purity guards for both modules. This part changed no client behavior, request,
  storage key, scene resource or dependency; the Worker (part 3) and the share links (part 4d) above put the card to use.

## [1.97.0] — 2026-10-21

### Homecoming (v1.97) — your city first, an arrival timelapse, three paths, and Wayfinding that opens as you visit

- The canonical first screen leads with the GitHub login form ("GitHub 아이디 하나면, 당신의 레포들이 도시가 됩니다." /
  "Type a GitHub login. Your repos become a city you can walk.") and keeps the owner town as a secondary "See the sample
  city" action. Forks and every ready target (public proof, Repo Portal, Repo Route, Blueprint) keep Enter first.
- A public town's first plain entry in a browser session plays the existing Growth Replay once with its own pace:
  min(24 s, birth years × 2 s), at least 8 s; reduced motion and one-year towns show only the present frame. It ends on a
  deterministic plaque — "{language} {type} of {login}" / "{login}의 {언어} {유형}", where the type is Port, Lab City,
  Boulevard, or Workshop when that district holds at least 35% of the houses, otherwise Town. A tap skips to the present;
  a second tap leaves. No Star invitation interrupts the arrival.
- A non-modal "무엇을 하러 왔나요? / What brings you here?" card follows the timelapse, or the first entry of a new
  owner-town visitor. It reuses the three existing intents, never appears over an open panel, room, ride, tour, or chat,
  and disappears as soon as the visitor does something else. Skipping it leaves a "tap 🚕 to start" guide toast.
- Exploring now starts a three-house path on the existing tour engine: the tallest house (unique visitors, or stars when
  public traffic is unknown), the oldest house (or the quietest unarchived one when the oldest is already stop one), and a
  surprising house (unstarred but pushed within 90 days → public fork with a known source → a district of one or two →
  most topics). Gitber drives without opening the chat; each district's resident guide speaks one line made only from
  catalog numbers. The classic guided tour stays unchanged.
- Wayfinding is grouped into Go (search, intents, list), Look (tour replay, Creator Hall, Growth Replay) and Share (Repo
  Route, Twin Towns, postcard). Look opens after one visited house and Share after two, following the existing Passport
  visit count. Nearby people and nearby dialogue stay outside every lock. Open Source Quests is reached through the
  Contribute intent instead of a separate button.
- Funnel events `city_requested`, `aha_city_built`, `intent_chosen`, `aha_city_speaks`, `trace_left`, and `return_visit`
  use a `__privacy:'homecoming'` allowlist without login, repository, session, or instance identity. The Repo Portal
  `aha_completed` event is renamed `portal_entry`; the legacy name is sent alongside it for one release so the private
  dashboard keeps its funnel. A collector that rejects unknown events is ignored by the client.
- The campaign plaza link keeps its covered, card-free contract and shows one guide line to new visitors after the entry
  hint. A public login arrives once per browser session: the timelapse and the card share one session key. A returning
  visitor whose town has Town Gazette news is greeted by that news instead of the replayed arrival.
- Pure rules live in `assets/homecoming.js` with 42 hermetic fixtures in `scripts/test-homecoming.mjs` (public API towns,
  one-house and archive-only towns, duplicate names, tie-breaks, copy, unlocks, bounded session keys); the first-visit
  suite checks every deep-link and returning-visitor exclusion. One bounded sessionStorage list is the only new state; no
  request, model call, scene resource, or dependency was added.

### Guide patch — Gitber phrasing coverage, mobile finish, wording, local server command

- Gitber Local search now understands Korean transliterations (도커, 쿠버네티스, 파이썬, 리액트, 에이전트, …) as the
  words themselves, treats related-concept synonyms as half-weight evidence, and never lets a two-letter name token
  such as `ai` win a topic query on its own. `most starred`, `most forked`, `recently` and a whole-message `anything`
  now reach the metric and random intents they describe. Equal lexical evidence breaks ties by town rank, stars, then
  the latest public push. A miss offers three suggestion chips that always resolve. `scripts/test-gitber-search.mjs`
  covers every phrase that failed in the 2026-10-20 review.
- The Town tools dropdown no longer overflows a 390 px viewport: the badge stopped acting as the containing block of
  its fixed panel. One tap on an open repo card lifts it and still reaches the HUD control underneath, so the card
  restored after leaving the Repository Atelier is never a floor for the wayfinding panel or passport.
- The first-steps hint is a readable toast on every viewport, shown once after entry until the first move. The World
  Tree trigger carries a visible "연대기 / Chronicle" label.
- Archived houses read "들꽃이 핀 오래된 집 · 아카이브 / Archived old house with wildflowers" and the former
  "실험·폐허 지구" is the "실험·기록 지구 / Experiment / Archive District"; related resident lines follow.
- README, AGENTS.md, repolis.yaml and examples use `python3 -m http.server 8000 --protocol HTTP/1.1`; the HTTP/1.0
  default resets the burst of module loads and leaves the town unopened. The merged scenario spec is checked in as
  `docs/scenario-redesign-aha-moments.md`. No server, model, request, storage key or scene resource was added.

### First discovery — task-first search, readable repo cards and visible source maps (#141)

- Gitber search keeps what a repository is for apart from explicit traffic or ranking requests: popularity alone no
  longer matches a task query, unrelated fallback alternatives are gone, and unknown public traffic stays unknown.
  `scripts/test-gitber-search.mjs` adds 42 behavioral cases.
- Repo cards lead with identity, the public description and the visible Atelier and demo actions; metrics and
  suggested questions follow. The close control stays fixed, long text scrolls, and keyboard focus survives the
  disclosures.
- The Blueprint source map is framed after explicit map access, keeps mobile file lists collapsible, restores the exact
  camera on close, and shows its node colors again by reusing the existing instance-color material.
- The entry screen is simpler, with the ready town behind it, and town search and the three goals sit above the
  optional tools. Growth Replay's aerial camera alone uses near 5 / far 1100, which removes the large road-fragment
  artifact, and restores the originals exactly; it adds bounded reading time, unobscured framing and a landscape side
  panel. Room resources stay at 25 geometries, 16 materials and 3 canvas textures, with no automatic README or AI request.

### Source-backed Repository Atelier (#135)

- The Atelier entry view leads with the exact public `owner/repo` and its original description; Core, statistics and
  history remain as supporting exhibits in the same room and canvas atlases.
- A new explicit README reader shows the original headings, code blocks with copy, source lines, branch or ref, the
  document blob SHA and the read time. It makes one exact-repository README GET per visit (8-second deadline,
  128 KiB JSON / 64 KiB text, six complete sections, twelve code blocks, 24 KiB excerpt) with no retries, media,
  storage, inferred commands or command execution, and cancels on exit or rebind.
- Entering no longer asks the AI anything automatically. Scoped chat history and its five-started-call limit are
  unchanged.

### Readable town names and reliable panel controls (#133)

- Resident and scholar name sprites are size-bounded and chosen by priority: at most 6 on desktop and 4 on phones or
  LOW_END, 32/28 px tall, engaged people first, clear of speech, UI, control gutters and safe areas, and absent at the
  near plane or behind the camera. Roles and dialogue actions stay reachable through native buttons in Wayfinding's
  nearby-person list. Sign planes are capped from their projected corners without simplifying houses, characters or
  the World Tree. Near name rectangles shrank from about 744 to 128 px wide on desktop and 685 to 112 px on mobile.
- Repo cards scroll independently under a fixed 48 px Close button and keep their repository and scroll position
  across Atelier entry, resize and exit. Escape and Tab go to the one visible panel, native IME editing and the tour,
  recovery, room, Blueprint and chat close rules are kept, and a held Escape cannot cascade through scenes. Suggested
  questions and related chat actions are native named buttons.

### Repository Atelier answers from verified public documents (#126–#132)

- Atelier chat reports "not found" replies, and replies that lack the requested facts, as explicit failures instead of
  general-knowledge answers, and keeps failed replies out of chat history. Closing the chat with no earlier focus
  target returns focus to the visible exit button instead of the hidden taxi button (#126, #127).
- With the owner's server-only GitHub credential configured, a question now reads fresh exact-repository metadata
  (`private:false`, canonical owner/repo), then the complete bounded README or LICENSE, then makes one
  Entra-authenticated synthesis call, with no MCP planner or intermediate knowledge-base answer. Sources in the
  Korean and English UI name the actual public document. Installations without the credential keep the MCP-first path,
  and a configured credential never falls back to anonymous reads (#128–#130).
- Token requests send an explicitly serialized OAuth form body and refuse redirects (#131). Synthesis uses the model's
  streaming transport and returns only a complete reply with valid usage, within 512 KiB, 2,048 events and 128 KiB of
  text; partial text never enters chat history (#132). The 400-token completion cap, the 25-second Worker and
  30-second client deadlines, and the five-started-call visit limit are unchanged.

### First-visit path — bounded speech, a repository picker and honest recovery (#123)

- At most two nearby speech bubbles show at once, sized, wrapped and kept inside the margins; the HUD is more compact,
  and panels, inputs and focus each have one owner.
- Understand in the Intent Lens offers up to six repositories from the current public catalog and enters the exact
  Repository Atelier without starting a chat.
- The town counts as ready only after a real render, boot loads are bounded, and Korean and English recovery screens
  keep the exact destination, including a cancellable Blueprint and the restored context.
- Atelier chat waits up to 30 seconds for a complete reply (a 9.5-second client timer used to cut off normal answers)
  and tells timeouts, refusals, rate limits, missing search setup and invalid replies apart.
- A read-only PR quality gate (`.github/workflows/pr-quality.yml`) runs the same command list as
  `bash scripts/check-hermetic.sh`.

### Budgeted resident AI (#117, #118)

- Resident dialogue budgets are versioned: a cap revision replaces the day's cap while keeping that day's ledger, and
  an older Worker revision cannot undo a newer cap. `npcConfig` reports the ambient and visitor-dialogue budgets
  separately.
- The visitor-to-resident dialogue cap rose from $0.05 to $10 a day (revision 2); the ambient ledger stays at $0.15.
- The canonical Worker allows model-powered ambient chatter (`NPC_AMBIENT_ENABLED = "true"`) behind the owner-only KV
  switches and the durable daily cap; blocked or unavailable calls keep the scripted lines. The code default stays off.

### Covered plaza and Repository Atelier direct entry

- `?view=plaza&lang=en` now provides an English-first campaign link that keeps the portal cover up, skips the
  intro, and lands at the existing owner-town plaza without opening a repository room or chat.

- A strict `?repo=owner/repo&view=atelier&lang=en` link now holds a lightweight portal cover for a 1.2-second
  initialization pause, then enters the exact existing Repository Atelier without flashing the intro or
  exterior town. Direct entry defaults to English and leaves Gitber chat closed so the repository exhibition
  is the first view; `lang=ko` explicitly selects Korean. Normal Repo Portal links keep their existing behavior.
- Extra query fields, duplicate keys, hashes, invalid targets, and Blueprint links cannot trigger automatic
  entry. The transition respects reduced motion and adds no request, storage, model path, scene resource,
  dependency, or build step.

### Creator Hall public Star total

- Creator Hall now reports Stars across every public repository in the account, including forks intentionally
  omitted from the 3D town, while the town catalog and building rules remain unchanged.

## [1.96.0] — 2026-09-03

### Procedural Surface Pass v2

- Brick, siding, panel, stone, stucco, timber, board-and-batten, metal, and shingle now use deterministic seeded
  procedural relief with material-correct seams, mortar, grain, fasteners, restrained variation, and UV phase.
- Nine shared texture entries replace per-house texture clones. The bounded pools preserve existing palette,
  wear, ruins, signs, windows, flower boxes, gutters, scaffolding, architectural LOD, and Visual Governor truth.
- Fixed seeded warm-route p95 held flat or improved up to 15.7%, reduced live textures by 30 desktop and 12
  LOW_END, and added no draw, request, asset, light, collider, timer, or PBR channel.

## [1.95.0] — 2026-08-29

### 🌳 The Undercroft — a walkable archive beneath the World Tree

- The World Tree roots now lead to one isolated, walkable archive scene. Current archived public repositories
  become deterministic paired shelf, plaque, and scroll instances; approaching one shows its existing Roots
  text, active years, available last-public-push date, and a safe GitHub link that opens without losing the room.
- The existing World Tree Chronicle and Roots list remain the accessible summary and overflow fallback.
  Canonical and portable towns join roots only against their own current archived repository catalog; missing,
  mismatched-owner, private, deleted, and inferred history stays absent, and fork count is never treated as
  preservation evidence.
- Entry and exit snapshot and restore the exact exterior player, camera, navigation, tour, and focus state.
  WASD, touch movement, Enter, the mobile action button, Escape, and a 48 px back control share one room owner;
  a truthful empty archive still renders and always keeps its exit.
- Repeated records use three instanced batches under a 64-record spatial cap. Ambient detail is bounded at
  72/28 desktop/LOW_END dust points, 14/8 root ribs, and two point lights; reduced motion freezes dust and the
  Adaptive Visual Governor scales its draw range. The room adds no texture, runtime request, analytics,
  persistence, backend, model call, dependency, build step, or asset pipeline.

## [1.94.0] — 2026-08-26

### 🌱 Thirty-day Sap Ledger — bounded aggregate city history

- Generated city state now carries `repolis.sap-ledger` v1: up to 30 unique, ascending UTC daily owner-town
  entries and 32 KiB compact UTF-8. Same-day reruns replace, later runs append, missing dates remain absent,
  and the generator refuses fabricated backfill behind the latest actual entry.
- Each entry stores only public city aggregates: repository/archive counts, covered star/fork totals,
  inclusive latest-public-push activity over 30 days, season, and same-date Silence Ledger counts. Missing
  star/fork inputs produce `null` totals; traffic, private infrastructure, work titles, messages, dialogue,
  identity, and browser state are excluded.
- The existing World Tree Chronicle adds one compact KO/EN summary. One entry reports only its start date;
  later entries compare the latest two actual dates and state overall gaps. Foreign public towns explicitly
  report history unavailable and never reuse the canonical owner ledger.
- The generated payload remains the only cold-load source: no runtime request, backend, Worker, analytics,
  storage, model call, dependency, build step, scene object, or visual asset was added.

## [1.93.0] — 2026-08-26

### 🎛️ Adaptive Visual Governor — preserve detail within the frame budget

- A three-tier `full` / `balanced` / `lean` governor now observes eligible active render intervals only after
  6,000 ms of warm-up. Full steps down after a 22.5 ms EMA holds for 3,000 ms; balanced steps down after
  28.5 ms holds for 5,000 ms. Recovery uses separate 18.5/17.5 ms thresholds, 18,000/14,000 ms evidence,
  and 14,000/10,000 ms tier dwell so quality returns one step at a time without flicker.
- Balanced cuts distant building-shadow proxies, particle draw ranges, decorative update cadence, and World Tree
  bloom cadence first. Lean tightens those bounds and only then biases existing far-building LOD. Repository
  signs, silhouettes, colliders, functional roots, nearby full detail, and camera/control ownership remain intact.
- Hidden, idle-capped, intro, modal, Atelier, and Growth Replay frames do not enter evidence. Existing LOW_END
  clamps the quality ceiling to balanced, and reduced motion keeps decorative cadence at zero through debug force
  and recovery. Residents, social routines, tours, taxi rides, Atelier, Growth Replay, and Chronicle state are
  observed but never reset.
- `?dbg` exposes `window.__visualGovernor()` with force/auto, deterministic low/recover/hidden/transient fixtures,
  replay, work counts, and continuity state. The helper is in-memory only: no telemetry, persistence, request,
  backend, model call, dependency, build step, or asset was added.
- Controlled owner-night diagnostics measured full/balanced/lean shadow proxies at 69/46/23, particles at
  3,473/2,363/1,459, bloom ceilings at 30/20/12 Hz, and draw calls at 2,481.67/2,465.83/2,417.33. Cold-load requests
  remain owner 31→31 and foreign 27→27 (the existing foreign GitHub read stays one); decoded same-origin bytes
  rise by 13,825 (owner 1,726,282→1,740,107; foreign 1,629,433→1,643,258).

## [1.92.0] — 2026-08-26

### 🌳 Portable Living Towns — public records grow their own local life

- One pure `repolis.portable-town` v1 projection now runs after the existing `?user=`, Repo Portal, or Station
  destination load. It derives a reproducible era, sparse-history season fallback, #93-compatible Silence
  Ledger, archived Roots, public aggregates, and a local resident directory from the normalized payload only.
- Foreign towns receive deterministic names, jobs, personalities, greetings, and real repo-home bindings.
  Active residents are capped at six on desktop and four on mobile/LOW_END; archived and empty towns create no
  false resident. Houses keep their labels, silhouettes, colliders, cards, and interactions at every tier.
- Visitors/views/clones, owner residents, Shared/Bound memory, daily sap, realtime, and grounded knowledge stay
  explicitly unavailable. Foreign dialogue is rules-based Local by default, and canonical Worker/WebSocket
  services are closed for the whole portable visit.
- The existing public repository request remains the only feature-owned API read. No generated JSON, storage
  key, persistent identity, analytics event, model call, backend, dependency, build step, or binary asset was
  added.
- Controlled cold loads keep same-origin requests unchanged (owner 31→31; foreign 27→27) and the foreign GitHub
  read unchanged at one. Decoded same-origin bytes rise by 32,975 (owner 1,693,307→1,726,282; foreign
  1,596,458→1,629,433). Portable sap adds zero draws; resident homes stay within the existing 10/6
  desktop/LOW_END batch ceilings.

## [1.91.0] — 2026-08-25

### 📜 Silence Ledger — factual long-idle repository records

- `data/city-state.json` now carries a bounded `repolis.silence-ledger` v1 record derived only from
  unarchived public repositories' latest push dates and the explicit UTC city reference date. It reports
  valid/missing dates, inclusive 365/730-day quiet counts, and one deterministically tied longest record.
- The existing silent World Tree Chronicle gains a compact KO/EN section that says “last public push” and
  “quiet.” Archived repositories remain separate in The Roots; missing or empty inputs fail soft.
- The ledger adds no runtime request, scene object, draw call, storage, analytics event, backend, model call,
  dependency, or composite score. Fork and clone metrics do not enter the contract.

## [1.90.0] — 2026-08-24

### 🌳 The Silence — elder fragments, newcomer houses, and a traveler taxi

- Added 12 short hand-authored KO/EN recollections with strict public-safety validation. The oldest eligible
  20% of the existing active resident roster receive them by stable balanced allocation; rare local delivery is
  capped, contextual, non-repeating, session-only, and never gives the silent World Tree a voice.
- Repository age now uses the generated city clock. Houses younger than 90 days gain one bounded side-scaffold
  draw in full LOD and existing mid-LOD geometry, while newcomer residents use short rules-based local lines.
  Archived houses retain the existing lazy ivy, wildflower, readable-name, and dialogue-unavailable contract.
- POLARIS now speaks as the city's only all-district traveler, answers Shared city state locally, redirects
  household memory to the correct repo home, and offers at most one local season/district observation per ride.
  The Worker rejects forged household context before retrieval and never places resident Bound evidence in a
  taxi prompt.
- Lore, ride observations, and construction details add no external runtime request, model call, persistent
  visitor identity, transcript telemetry, dependency, or build step. Canonical model-powered ambient traffic
  remains hard-off.

## [1.89.0] — 2026-08-23

### 🧩 Open Source Quests — turn a repository city into a path to real contribution

A fresh public benchmark found the strongest recurring loops in
[GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats) (~79.8k Stars),
[Metrics](https://github.com/lowlighter/metrics) (~17.1k),
[Star History](https://github.com/star-history/star-history) (~9.4k),
[GitProfile](https://github.com/arifszn/gitprofile) (~2.3k), and
[github-profile-3d-contrib](https://github.com/yoshi389111/github-profile-3d-contrib) (~1.7k):
live outputs stay useful, personal identity is portable, and a developer can act on the result. Repolis
already covered discovery, return visits, self-expression, personal deployment, and visitor-authored sharing.
Its clearest missing loop was **collaboration**—the living repository houses did not yet reveal work a
developer could help move forward.

| Candidate | Star impact | Novelty | Repolis identity | Mobile performance | Implementation safety | Total |
|---|---:|---:|---:|---:|---:|---:|
| Open Source Quest Board | 5 | 5 | 5 | 4 | 3 | **22** |
| Fork Launch Kit | 4 | 4 | 5 | 4 | 3 | 20 |
| Town Watchlist | 4 | 3 | 4 | 5 | 3 | 19 |

Open Source Quests won because it adds a genuine contribution journey instead of repackaging the existing
Portal, Route, Gazette, Passport, postcard, profile, or fork loops:

- Wayfinding opens an accessible KO/EN Quest Board. Only an explicit **Find public quests** action makes one
  anonymous `search/issues` request for the current town owner; success is capped at 50 inputs and three
  rendered cards, with at most two from one repository.
- A pure helper rejects pull requests, closed work, foreign owners, non-catalog repositories, and malformed
  URLs. It ranks `good first issue`, then `help wanted`, then other recent open issues and projects only
  bounded public facts into immutable values.
- Choosing a quest reuses the existing taxi and real repository house. Its card then exposes the exact
  canonical GitHub issue; Repolis never claims, assigns, or tracks a contribution.
- The existing one-time, dismissible earned Star invitation becomes eligible only after that explicit issue
  handoff. Opening, searching, or riding never triggers it, and no action automatically opens GitHub.
- Issue results remain in memory for the tab. Coarse telemetry excludes owner, repository, issue, title, URL,
  session ID, and persistent instance ID. The feature adds no scene object, texture, light, storage key,
  backend, dependency, startup request, or recurring timer.

## [1.88.0] — 2026-08-22

### 🧭 Repo Route — let a visitor hand the proven path to the next developer

The benchmark showed why active GitHub portfolio tools keep earning Stars: Metrics and
github-stats-extended turn personal proof into copyable embeds; GitProfile turns one login into a deployable
portfolio; GitHub Skyline produces a tangible personalized artifact; github-profile-3d-contrib and
repo-visualizer keep their outputs useful through recurring updates. Repolis already had whole-town, one-repo,
two-person, time-based, postcard, and profile artifacts. What it lacked was a visitor-authored handoff made
*after* the city proved useful: a small ordered story another developer can immediately follow.

| Candidate | Impact | Novelty | Implementation safety | Mobile performance | Shareability | Total |
|---|---:|---:|---:|---:|---:|---:|
| Repo Route | 5 | 5 | 4 | 5 | 5 | **24** |
| Open Source Quest Board | 4 | 5 | 2 | 4 | 4 | 19 |
| Town Theme Forge | 3 | 3 | 4 | 3 | 5 | 18 |

Scores use 5 as best, including lower implementation risk. Repo Route won because it changes the
value-proof → referral → Star segment without another GitHub request, sparse issue dependency, visual-only
customization, or overlap with the recently shipped Portal, Twin Towns, Growth Replay, Creator Hall, postcard,
and profile flows.

- Every real repo card can add or remove that house from a session-only ordered route. Two stops unlock
  preview and sharing; three is the hard cap. Wayfinding opens an accessible builder with visited-house
  suggestions, keyboard focus trapping, 44px mobile actions, KO/EN copy, native share, and clipboard fallback.
- `?user=<owner>&route=<repo1>,<repo2>,<repo3>&ref=repo-route` confirms a valid route before town entry, then
  reuses the existing compass/taxi and repo cards to advance strictly in order. Owner links omit `user`.
  Repo Portal, Growth Replay, Twin Towns, and focused-Atelier queries take precedence rather than stacking HUDs.
- Completion reuses the one earned, dismissible Star invitation. There is no arrival modal, reward gate,
  recurring prompt, fake scarcity, or Star requirement; the visitor sees value first and may share the route
  directly from the completion HUD.
- [`assets/repo-route.js`](assets/repo-route.js) strictly validates 2–3 unique current public repo names and
  produces the canonical URL. Invalid, duplicate, missing, private/deleted, overlong, overflow, and conflicting
  inputs fail soft before runtime navigation.
- New route telemetry is limited to entry, stop count, result, device, language, and channel; the shared
  repository names, town owner, URL, session ID, and persistent instance ID are removed. The feature adds no
  mesh, texture, light, media, backend, API key, dependency, storage key, or recurring timer.

## [1.87.0] — 2026-08-20

### 🏛️ Repo Portal — let one repository bring visitors into the city

Repo Portal is the most direct Star-growth change because it attaches Repolis to work developers already
share. A recipient no longer has to understand the whole city before finding personal relevance: one
`owner/repo` link loads that project, proves its public facts, and opens its Repository Atelier. GitHub and a
copyable Portal remain one action away, while the owner catalog waits for an explicit expansion. The result
is a useful repository artifact first and a Repolis discovery path second.

- The intro and GitHub Station now share one strict resolver for usernames, `owner/repo`, and GitHub
  repository root URLs. Canonical links use `?repo=owner/repo&ref=repo-portal`; repository ownership wins
  over conflicting town, Twin Towns, Growth Replay, or card-hash state.
- Arbitrary targets check the generated owner snapshot, a fresh bounded cache, then one exact public GitHub
  repository request. A stale entry is labelled when it rescues 404/rate/network failure; otherwise the
  existing owner town remains usable. The cache is limited to 15 minutes, 30 entries, and 512 KiB.
- Public API projections no longer manufacture visitors, views, or clones. `trafficKnown:false` keeps those
  fields `null`; public buildings use stars, forks, and update recency, and cards, search, and Atelier walls
  explain the boundary. Exact owner-snapshot matches retain known cumulative traffic.
- The first screen confirms target stars, forks, language, description, and source before one click enters
  the Atelier. Its new actions copy the canonical Portal, open GitHub, or explicitly expand into the
  existing owner-town loader while retaining the target focus.
- Six coarse funnel events remove owner, repository, URL, input, query, `cityUser`, and persistent instance
  identifiers. The existing earned Star invitation becomes eligible only after the target room reaches Aha
  or a Portal is copied, then waits until the visitor returns outside.
- The change adds one small pure module and no model, binary asset, texture, light, shadow, backend,
  dependency, or build step. Hermetic guards cover parsing, hostile inputs, URL precedence, cache bounds,
  stale/offline fallback, traffic truth, KO/EN, accessibility, telemetry privacy, and the 5 MiB runtime cap.

## [1.86.1] — 2026-08-19

### 🏛️ Repository Atelier completion — actions and identity stay inside

- **Ask Gitber** and **Why this district?** no longer exit to the town. Both open a dark in-room conversation;
  the former uses the existing selected Gitber mode and the latter gives the deterministic classifier reason.
- Exterior taxi rides, scholar handoffs, and recommendation ride buttons are blocked while the room owns
  interaction. GitHub remains an explicit safe new-tab terminal and the exit remains the only town return.
- The primitive capsule avatar is replaced by the current Repolis chibi hierarchy with shared GPU resources
  and mapped walk animation.
- A new Impact/Signals Wall, three metric artifacts, ceiling architecture, framed side gallery, curved data
  path, cleaner core shell, and ordered data spires complete the sparse room. Stars, forks, activity, score,
  language, topics, creation, push, release, traffic, and district colors all rebind per repo.
- The room remains lazy-created and reusable with three bounded canvas textures, zero exterior renders while
  active, exact camera/UI/tour restoration, and no network or model call until the visitor asks.

## [1.86.0] — 2026-08-18

### ⏳ Town Growth Replay — watch an open-source history become a city

The peer benchmark found the same adoption loop across Git City, GitCity, GitHub Skyline, `snk`, Metrics,
and GitHub Readme Stats: developers respond most strongly when their own public record becomes a moving,
customizable artifact they can share in one step. Repolis already had personalized towns, comparison,
postcards, profile portals, badges, and exploration rewards; it did not yet show how a town came to exist.
Growth Replay adds that missing personal-history story rather than duplicating those surfaces.

- Wayfinding, the Explorer Passport, and a completed `?user=` preview now open a daylight time machine where
  existing repo houses rise through their real public creation years. Play/pause and an accessible year
  scrubber work without login, persistence, or another GitHub request.
- `?growth=<year>&ref=growth-replay` preserves the current town and opens the nearest truthful milestone.
  Native share or clipboard fallback and Town Postcard Studio both carry the selected era and cumulative
  house count.
- The boundary is explicit: years come from historical creation dates, while house size and decoration use
  current public metrics. Invalid-date houses appear only at the present milestone.
- Replay reuses existing house roots, far LOD, camera, sky, fog, fireworks, and earned Star invitation. It
  adds zero draws, textures, lights, backends, recurring timers, storage keys, or static media, and restores
  every borrowed render owner on close.

## [1.85.0] — 2026-08-18

### 👤 Town Creator Hall — make every cloned town personally ownable

- A compact walkable pavilion now belongs to the active town owner on the canonical site, a GitHub Pages
  fork, or a `?user=` public town. Its bounded adaptive placement avoids avenues, repo parcels, and civic props.
- Opening the hall explicitly fetches one allowlisted public GitHub profile, caches only rendered fields for
  24 hours, and combines it with local town facts: stars, languages, explainable badges, and three signature
  projects. Rate limits fall back to repo facts already in the city.
- Menu, Passport, map, Station taxi, walk-up prompts, KO/EN, focus trapping, sharing, and profile navigation
  all lead to the same panel. The contextual Star action credits the upstream Repolis engine on every fork.
- The pavilion adds 15 bounded draws, two textures, no light, and no backend; profile loading never runs at
  page startup.

## [1.84.0] — 2026-08-15

### ↔ Twin Towns — turn a personal preview into a two-person invitation

The existing preview, profile portal, and postcard make one developer's town easy to experience and
share, but they give a specific recipient no personal reason to open the link. Twin Towns adds that
missing referral loop: one developer connects a second public GitHub account, sees truthful shared
languages or topics, and sends a reversible deep link that opens both towns for the recipient.

- The public-town ready state and in-city menu both open an accessible KO/EN comparison flow.
- Matching and URL construction live in a small deterministic module with no login, upload, backend,
  dependency, or new static media.
- Shared `?user=<first>&twin=<second>&ref=twin-town` links open the comparison immediately; the visit
  action swaps direction so either person can explore and reshare the bridge.

## [1.83.3] — 2026-07-22

### 🎬 README demo continuity — from Hada curiosity to a first town visit

- The existing current EN/KO GIFs now have visible 15-second captions that explain the full
  traffic→building→Gitber→taxi→repo-card story instead of relying on image alt text.
- Generic control copy becomes the exact first interaction path: `WASD`/touch to walk, ask Gitber, and
  `Enter`/tap to open, with no-sign-up/no-build and local-run proof kept in the same compact line.
- A single calm `Star Repolis` link follows the action path below the demo. The GIF, hero hierarchy, data
  mapping section, and Council assets remain unchanged.

## [1.83.2] — 2026-07-21

### 🏡 Resident cottage variety — richer homes, bounded batches

- **The homes no longer share one silhouette.** Deterministic resident styles divide the eight cottages into
  three hip, three gable, and two hex-roof houses while keeping walls and each roof family instanced.
- **Facade details make identity readable up close.** All homes gain coloured shutters and transom windows;
  selected residents receive window boxes, porch canopies/posts, chimneys, and bright roof finials according
  to a fixed persona-matched style map.
- **Clearance remains truthful.** Name signs move ahead of gable faces, canopy posts remain inside cottage
  collision and clear of porch seats, and existing gardens, routes, taxi arrival, trees, and map bounds stay
  unchanged.
- **The frame budget stays explicit.** Desktop adds ten total style/detail batches; LOW_END keeps the three
  roofs, shutters, transoms, and window boxes in six batches while dropping canopies, posts, chimneys, and
  finials. No per-home material, light, model, network, or persistence cost is added.

## [1.83.1] — 2026-07-20

### 🌳 Starlight Row landscaping — a neighborhood cared for, not just occupied

- **Every cottage gains a real front garden.** Resident-coloured flowers, paired hedges, and stepping stones
  now connect each door to the shared walking ring.
- **The commons becomes a garden.** A raised circular flower bed, benches, luminous flowers, and visual-only
  lanterns give the central green a readable daytime heart and warm night rhythm without adding point lights.
- **Trees frame the neighborhood.** Draw-batched broadleaf and cypress trees plus a low shrub perimeter shape
  the quarter while preserving a clear town-facing entrance. Landscape colliders protect both visitors and
  resident movement.
- **The polish stays bounded.** LOW_END keeps all eight gardens, the central bed, five broadleaf trees, two
  cypress, ten shrubs, and two lanterns. The public-town reserve expands to keep overflow repos clear of the
  full tree canopy, not only the cottages.

## [1.83.0] — 2026-07-20

### 🏘️ Starlight Row — homes and daily routes for the AI residents

- **Every resident has a real home.** Eight named, resident-coloured cottages now form a shared north-east
  residential quarter with porch seats, warm night windows, a common green, benches, and luminous flowers.
- **Home and work are different places.** Existing district anchors remain each resident's work. Night
  schedules a staggered collision-aware walk home; morning/day sends residents back to their own district.
  Friends and idle life continue around the shared green instead of stacking at one point.
- **Social ownership still wins.** Chat, visitor proximity, Shared Joy, gatherings, festivals, strolls, rest,
  hidden tabs, and disabled motion delay commuting rather than being interrupted by it. LOW_END keeps all
  eight homes and routes while dropping optional chimney and flower detail.
- **The expansion is part of the town loop.** Starlight Row appears on the world map, GitHub Station, Gitber's
  bilingual landmark intent, and the Explorer Passport. Debug probes cover homes, collision, framing, and
  forced/finished home-work routes without adding AI, network, interior, or persistence cost.

## [1.82.1] — 2026-07-20

### ✨ README hero polish — turn external curiosity into the live town

- **The experience leads before implementation proof.** Both README heroes now put one copyable product
  sentence, the live CTA, and the current demo before the compact utility badges.
- **The demo matches today's village.** New EN/KO loops show the living data-built town, a real Local-mode
  Gitber query, the taxi ride, and arrival at the truthful repository card. Each GIF is smaller than the
  June recording despite showing more of the current product.
- **Shared links tell the same story.** HTML description, Open Graph, Twitter, banner copy, `llms.txt`, and
  `repolis.yaml` now use the same traffic-shaped town positioning. The social preview uses the current
  rendered village instead of the June-era illustration.

## [1.82.0] — 2026-07-18

### 🎈 Resident Agency — Shared Joy excursions

- **Residents choose joy for themselves.** One idle pair at a time selects a short flower walk, stargazing
  pause, or real-repo visit from friendship, mood, time of day, persona preferences, and recent pair memory.
- **The destination is always part of the current town.** Flower walks use placed luminous flora, repo visits
  name and approach a real rendered house, and autonomous stargazing only starts while the stars are visible.
  Two stable arrival slots prevent the pair from stacking.
- **Existing social ownership stays authoritative.** Visitor proximity, repo reactions, resident/group chat,
  ambient gatherings, festivals, seating, hidden tabs, and disabled motion end or block the excursion cleanly.
  Travel budgets advance with capped simulation time, so LOW_END and slow frames do not time out early.
- **No new cost or heavy runtime work.** Shared Joy reuses resident movement, bubbles, poses, and town props;
  it adds no model, MCP, fetch, asset, light, or persistence. LOW_END keeps the activity at a calmer cadence
  and skips its optional arrival sparkle.

## [1.81.0] — 2026-07-18

### 📰 Town Gazette — see what changed since the last visit

- **Daily refresh becomes visible.** A new Passport card compares the current public repo data with the last
  snapshot this browser marked read, surfacing new/departed repos, available release tags, pushes, and
  positive traffic, star, or fork growth. Lightweight public towns do not fetch release metadata.
- **A return loop, not another dashboard.** Up to five ranked changes fit above the Village Chronicle. Current
  repos point the existing compass at their houses; departed repos remain an honest, non-clickable record.
  Explicit `Mark read` advances the baseline and clears the Passport news indicator.
- **No backend, AI, or frame cost.** One O(n) diff runs at load. Snapshots stay in `localStorage`, are scoped
  independently to owner and public-user towns, and are capped to five towns.
- **Return greetings stay calm.** A returning visitor sees the existing welcome first, then exactly one
  deferred Gazette toast instead of stacking it with the Chronicle announcement. First visits and no-change
  visits preserve the previous flow.
- **Behavior is locked down.** Pure fixtures cover order invariance, additions/removals, release/push/growth
  ranking, and negative corrections. Debug hooks simulate growth/mixed reports and mark-read behavior for
  desktop/mobile visual checks.

## [1.80.1] — 2026-07-16

### 📚 Fix: MIRA survives Context7's shared anonymous MCP quota

- Context7 remains MIRA's primary oracle, but a production Cloudflare egress can share an exhausted anonymous
  monthly quota. Known library identities now retain their canonical Context7 IDs.
- If resolve or query returns a quota/rate-limit response, the Worker reads the same library's bounded public
  Context7 `llms.txt` document, preserves source links, and applies the same grounded synthesis rules.
- Unsupported libraries still fail explicitly; the fallback never substitutes general model knowledge for
  missing documentation.

## [1.80.0] — 2026-07-16

### 🧭 Residents introduce roaming MCP scholars — find expertise by walking the town

- **Residents now know who knows.** Clear Microsoft, repo-internals, library/version, and
  model/dataset/paper questions are handed to VEGA, RIGEL, MIRA, or LYRA before resident AI runs. The
  handoff action closes the resident conversation and points the existing compass at the specialist's live
  position; it never auto-opens chat or summons the taxi.
- **MIRA · the Timekeeper joins through Context7.** She resolves a library and then reads current,
  version-specific docs through the official anonymous Context7 MCP, with an optional Worker API key only
  for higher quotas. She patrols a collision-safe loop in the Documentation/Library district.
- **LYRA · the Forgemaster joins through Hugging Face.** She searches public models and datasets with
  `hub_repo_search` and ML papers through anonymous `hf_fs`, preserving Hub and paper links. Korean search
  terms receive deterministic English keyword normalization. She patrols the AI Research district.
- **Search is not an exit anymore.** Both specialists move instead of waiting in the plaza, pause when a
  visitor approaches or starts chatting, and resume afterward. Their live Three.js positions drive the
  compass, speech bubbles, debug routes, and new Explorer Passport stamps.
- **Grounding remains bounded and honest.** Direct MCP output is treated as untrusted evidence. Existing
  Foundry synthesis may summarize it in the visitor's language but cannot follow retrieved instructions or
  invent unsupported claims; a no-secret clone receives a compact direct result instead.
- **Regression surface expanded.** Hermetic guards lock official endpoints/tools, optional-secret behavior,
  collision clearance, LOW_END patrols, deterministic routing, no-taxi handoff UX, bilingual copy, and
  debug hooks.

## [1.79.1] — 2026-07-16

### 📘 Fix: VEGA and the scholars answer again

- **Root cause fixed in the client router.** Scholar NPC records carry a Three.js `group` object for their
  scene model, while resident circles also used `group: true` as a chat marker. Truthy checks therefore
  misclassified VEGA, RIGEL, and Gitber as resident group chats and sent their questions to `groupSay()`.
- **Chat state now has its own type.** Resident circles use the explicit `chatGroup: true` marker and the
  shared `_isGroupChat()` guard. Scholar greetings, panel chrome, question dispatch, resident invitations,
  farewells, and debug state all use that guard instead of inspecting a render object.
- **The live knowledge path was healthy.** The production Worker and Microsoft Learn MCP already returned
  grounded VEGA answers; the fix restores the browser route to `askScholar()` without changing the Worker.
- **Regression coverage added.** The smoke harness proves a Three.js scholar group cannot satisfy the
  resident-circle guard and locks VEGA/RIGEL dispatch to the scholar path.

## [1.79.0] — 2026-07-15

### 📖 Village Chronicle — one resident, one cherished place, one real repository connection

- **Today's route is now a story.** The Explorer Passport opens a deterministic three-scene Chronicle:
  meet one active resident, visit that resident's cherished haunt, then discover either a metadata-related
  repository in their district or a real district recommended by a plaza guide.
- **Truthful and stable by construction.** The seed includes local date, town login, and sorted repository
  catalog. Resident selection respects the districts present in public towns; repo selection scores the
  resident's own topics against real repo metadata; cherished-haunt bearings are now reload-stable.
- **Existing town systems do the work.** Resident/group chat completes the meeting, walking or Gitber completes
  the haunt and district scenes, and opening the final repo completes the story. Progress stays sequential in
  the existing `repolisCourse` payload and renders inside the existing Passport.
- **Zero new operational cost.** No AI, backend, storage namespace, polling timer, asset, or runtime dependency
  was added. Korean/English labels render from identifiers, alternate public towns get their own cache scope,
  and LOW_END follows the same lightweight path.
- **Debug and regression coverage.** `?dbg=1` exposes `__chronicle()` and `__chronicleStep()`; the static harness
  covers town/date determinism, schema migration, scene order, metadata truthing, navigation hooks, i18n, and
  deterministic cherished-haunt placement.

## [1.78.6] — 2026-07-14

### 🌳 World Tree pendant radiance — stable glow while the camera moves
- **All 18 branch-end pendants now glow.** Their existing 36 stem-and-bulb parts retain exact branch-tip attachments and merge into one warm, tree-only selective-bloom mesh; the accepted dual-face veins and all 3,016 rooted leaves remain unchanged.
- **Throttled desktop bloom follows the live camera.** Between the existing every-third-frame source updates, captured tree bounds are reprojected into the current camera view so the halo no longer lags, shakes, or jumps during orbit and approach motion. Mobile keeps its existing zero-frame-gap source path.
- **Depth and safety remain natural.** Invalid, offscreen, or extreme mappings use bounded masking and identity fallback instead of forcing another render, preserving no-x-ray depth, front/rear/side continuity, and town isolation.
- **Production cost stays bounded.** The release adds no pass, render target, texture, light, geometry, draw, or triangle regression: the tree remains 83 draws / 76,570 triangles, while integrated headed desktop motion retained a 0.333 bloom-source ratio, 60.01 FPS median, and 17.7 ms P95.

## [1.78.5] — 2026-07-13

### 🌳 World Tree dual-face current — one dominant vein from either approach
- **A thick main current now anchors both faces.** Nine front and nine rear surface-following paths carry the same warm-gold trunk, foundation, and major-branch language; natural depth reveals only the facing dominant line instead of producing twin front lines.
- **Side continuity stays subordinate.** Three ultra-thin, dim support paths bridge oblique approaches without forming a neon cage, while the accepted organic knots, pendants, bark depth, and subtle vein-derived halo remain unchanged.
- **All leaves remain rooted.** The complete 3,016-leaf crown retains exact branch contact, root-pivot scaling, canopy motion, and the accepted amber/cyan hierarchy.
- **Performance and town isolation hold.** Desktop-only DPR, bloom-cadence, and low-signal LOD guards reduce frame drops without changing mobile behavior; the release adds no pass, light, texture, draw, or triangle regression and preserves bounded town exposure.

## [1.78.4] — 2026-07-13

### 🌳 World Tree Sculpt DNA correction — one rooted living current
- **One dominant energy spine.** A thick warm-gold camera-facing vein now leads the trunk, foundations, and major crown paths; much thinner, dimmer rear and side copies preserve 360-degree continuity without reading as twin front lines.
- **Depth-aware painterly hierarchy.** Bark remains a depth-only PBR surface with only a restrained vein-derived halo, while 21 organic knots and the 18 existing branch-end pendants retain their anchored warm highlights.
- **Every leaf is branch-seated.** All 3,016 leaf cards now overlap exact fine-branch curve contacts, scale about their root pivots, and share branch motion so the crown no longer reads as floating or vertically hung decoration.
- **Production and town contracts hold.** The correction adds no renderer pass, light, texture, imported mesh, or draw-count regression; all-angle natural depth, zero clipping, and isolated town exposure remain intact.

## [1.78.3] — 2026-07-13

### 🌳 World Tree 1.78.2 visual rollback — restore the painterly baseline
- **Broad whole-branch bloom removed.** The 1.78.2 interpretation made the trunk and load-bearing branches direct bloom sources, so it is rolled back to the protected 1.78.1 painterly-knots runtime. The intended reference language is instead one thick dominant energy vein, a subtle vein-derived bark halo, and thin subordinate support/rear veins.
- **Structure remains protected.** The rollback restores revision `azimuth-complete-energy-v3-painterly-knots` and factory SHA `307c48d6…24b97a` without changing tree geometry, draws, textures, lights, branch hierarchy, leaves, knots, sockets, actions, LOD, or town isolation.

## [1.78.2] — 2026-07-13

### 🌳 World Tree broad pillar glow — warm load-bearing radiance
- **A brighter structural body.** Fifteen existing load-bearing meshes—the trunk, foundation roots, and primary branches—contributed a broad warm-gold bloom beneath the sharper painterly energy detail.
- **Depth and hierarchy preserved.** The other 57 secondary/fine branch meshes remained black bloom-depth occluders, while the accepted 21 veins, 21 organic knots, leaves, glyphs, and core retained their coordinated luminous order.
- **No production-structure increase.** The change reused the existing extraction path with no new geometry, draws, textures, sprites, or lights; base bark PBR, actions, LOD, and day rendering remained unchanged.
- **Visual isolation remained bounded.** Eight-angle and mobile checks retained natural depth with zero white/channel clipping, while frozen tree-off/on measurement kept town exposure isolated.

## [1.78.1] — 2026-07-13

### 🌳 World Tree v3 final polish — painterly gold, organic junctions
- **Warmer, hand-weighted veins.** All 21 accepted bark-surface paths now use thinner variable-width amber-gold pigment instead of pale mechanical tubes, while preserving natural depth and eight-angle continuity.
- **Sparse organic knots.** Twenty-one deterministic seed/flame junctions—15 root and 6 secondary accents—replace repeated spherical beads; a bounded 12–15% longitudinal lift keeps them readable at town and mobile distance without a pearl-necklace or white-flare effect.
- **One tree-only luminous hierarchy.** Veins and knots lead restrained glyph and leaf radiance through the existing selective bloom path. Bark remains a depth occluder, and frozen tree-off/on measurement retains zero P95 town exposure spill.
- **Performance structure unchanged.** The final tree remains two merged energy meshes, 118 draws, and 76,570 triangles, with no added production pass, texture, material, or light and no LOD, collider, socket, or action regression.

## [1.78.0] — 2026-07-13

### 🌳 World Tree v3 midpoint — readable energy from every approach
- **The buried-vein root cause is fixed.** Veins previously used a fixed global-Z offset, so paths on other bark faces sat inside the trunk and disappeared by approach angle. All 21 copies now follow the local bark surface with natural depth testing and no x-ray rendering.
- **The real 45° blackout is removed.** An oversized whole-building AABB depth proxy—not the energy material—was masking the emissive network. Local occlusion now preserves all-angle luminance while keeping the town exposure balance and ordinary foreground depth.
- **One isolated living-tree bloom.** Leaves, glyphs, core knots, and veins feed the same selective bloom source; the two energy meshes remain depth-aware and cannot spill light or exposure into buildings, props, residents, or terrain.
- **Measurement is representative.** Real headed Chrome at 60 Hz is the release reference; headless scheduler and thermally throttled runs were misleading. Stable headed cadence is approximately **60 FPS by day** and **51–54 FPS at night**, with about **15.8% direction spread** and a **25.2–25.5 ms p95** caveat.
- **Measured visual gates pass.** All-angle energy coverage has a minimum of **0.78**, P90 luminance spread is approximately **0.92%**, saturation is **0**, and town exposure delta is approximately **0.10% mean / 0 P95**.
- **Validated midpoint scope.** P0, 2A, 2B-1, 2C, 2D, and 2E are retained with no visual or action regression. The failed 2B-2 experiment and its complexity are physically removed rather than hidden or left dormant.

## [1.77.2] — 2026-07-11

### 🌳 World Tree night legibility — restore the living Solar Archive
- **Sharp tree surfaces restored.** Energy paths, glyphs, and all 3,016 leaf cards remain in the normal depth-tested base render while also feeding the isolated bloom source. The final composite is now the standard `base + blur bloom`; it no longer replaces the visible tree with a sparse effect-only copy.
- **Warm bark from every approach.** A restrained tree-local emissive floor restores the generated brown bark and PBR relief at night without adding town-facing lights or changing global exposure. The factory PointLight remains effect-layer-only, so nearby buildings do not brighten.
- **No factory downgrade.** The Solar Archive production factory file, geometry, 3,016-leaf count, animation, sockets, and SHA remain unchanged; only the Repolis adapter corrects layer routing and the night bark floor.

## [1.77.1] — 2026-07-11

### 💡 World Tree HDR isolation — live neon, invariant town exposure
- **Architecture reset.** The normal town and non-emissive tree surfaces render once into a half-float linear-sRGB base target. Energy lines, leaf sprays, glyphs, and the factory PointLight render separately into linear emissive/bloom targets; constellation ornaments remain visible in the base without paying another multi-draw bloom pass. One final shader combines base + sharp emissive + true blur-only bloom, then the sole `OutputPass` applies ACES and sRGB conversion exactly once.
- **No physical spill into town.** The factory PointLight exists only on the selective bloom layer. Bark, roots, ground, moss, buildings, props, the player, residents, and remote peers keep their normal town lighting; nearby and moving geometry participates only as black depth occluders so hidden neon cannot draw through it.
- **Five proof modes.** `?dbg=1` exposes `base-only`, `emissive-only`, `bloom-only`, `final-composite`, and `tree-off` from one camera, plus the linear render-target contract and a frozen-clock exposure A/B hook.
- **Daylight foliage restored.** Dawn, day, and dusk move the 3,016 leaf sprays into the normal PBR base pass, enlarge the factory leaf card geometry by 1.22× without changing anchors/count, and apply warm bark plus amber/cyan emissive floors. The tree remains fully crowned and brown-gold instead of looking transparent, black, or leafless; night returns the original glow layer.
- **Town Exposure Invariance.** Final frozen same-camera tree-off/on captures, excluding the tree-adjacent mask, measure **0.43% mean** and **0.00% P95** luminance deltas—both below the 5% gate. Town exposure no longer changes when the World Tree is enabled.
- **Performance preserved.** Instanced-aware bounds turn nearby buildings/props into two instanced depth-proxy draws and all player/resident/peer bodies into one dynamic proxy draw. The already-rendered emissive target feeds bloom through `TexturePass` instead of redrawing the tree, and day/dawn/dusk bypass HDR glow entirely. Full Solar geometry/effects remain unchanged; desktop measures **48.9 FPS day / 33.5 FPS night**, while final 390×844 night cadence is **60.1 FPS** (`16.65 ms` average, `18.6 ms` p95), all above the 30 FPS floor with console errors 0.

## [1.77.0] — 2026-07-11

### ☀️ Solar Archive World Tree — the plugin flagship, alive inside Repolis
- **The production tree itself.** Repolis now imports the native `createRepolisHero.js` output from **threejs-sculpt-dna v0.4.0** byte-for-byte (SHA-256 `65bd7fc…d0e3`) and instantiates deterministic **Solar Archive** seed `20260711`. The old hand-authored v3 implementation is removed rather than hidden behind the new model.
- **Natural canopy continuity.** The former large cyan/brown floating clumps are replaced by **3,016 small instanced leaves** anchored to **15 macro → 56 secondary → 112 merged fine branches**. The gradual diameter ladder, dense overlapping sprays, 10% cyan ratio, and warm Solar palette make one continuous ancient crown while retaining its luminous World Tree identity.
- **No effect downgrade.** Desktop and mobile both use the factory's `full` stage: 220 moss instances, 72 branch-following glyphs, constellation nodes/links, hanging lights, generated bark PBR, root glow, energy pulse, leaf motion, and living-system sway all remain active. The source factory stays immutable; Repolis owns only a thin placement/integration adapter.
- **Independent Christmas-tree lighting.** The normal town render remains untouched. A selective pre-pass renders only the factory energy network, glyphs, constellation ornaments, leaf sprays, and pulsing PointLight with the live demo bloom `0.5 / 0.36 / 0.88`; bark, roots, ground, and moss stay town-lit and serve only as depth occluders. Nearby buildings, props, the player, and residents also enter the pre-pass as black depth occluders, so neon cannot overexpose town surfaces or draw hidden branches over foreground objects. Day alone calms ornament intensity and bloom.
- **Park integration.** Uniform scale `2.0` produces approximately `32.3 × 28.1 × 17.0` instanced-mesh-aware visible bounds at the same north park `(15, 48)`. The complete root island gets an 11.6-radius collider inside a widened 12.2-radius clear ring; benches, lantern, and sign move outside it. Six Repolis compatibility sockets plus eight factory branch sockets preserve 14 action-ready anchors.
- **Measured cost.** Full Solar Archive generation is roughly 65–95 ms with **68,904 tree triangles / 124 draws** on both desktop and mobile. This intentionally increases the previous mobile v3 tree from 8,666 / 77 to retain all plugin effects. The base town renders directly, while a cached local-occluder bloom pass and one additive quad avoid a second full-town copy; final 390×844 cadence is **58 FPS** (`17.25 ms` average, `17.7 ms` p95), with a nonblank canvas and zero console errors.
- **Fresh visual gate.** The supplied live mobile screenshots are the acceptance references. Side-by-side review passes root/fork continuity, radial branch hierarchy, gold network, bark readability, constellation ornaments, and mobile crown continuity; the plugin's canonical strict spec and Sculpt DNA validate with zero warnings, and its own 34 tests pass.

## [1.76.0] — 2026-07-11

### 🌳 The World Tree completes a full sculpt pipeline — rooted structure, real PBR, restrained radiance
- **Spec → automatic skeleton → hand refinement.** The current live screenshot became explicit failure evidence in a new ultra-complex v3 `ObjectSculptSpec`. The installed Object Sculptor generated every locked factory pass in order, while browser comparison gates advanced blockout → structure → form → material → surface → lighting → interaction → optimization. The final spec and Sculpt DNA validate with zero errors or warnings.
- **A load path instead of a bowl.** The old single faceted crotch is gone. Eight buttress roots feed a continuous tapered trunk, four overlapping leader sweeps, eight staggered saddle-rooted primary boughs, and sixteen secondary ribs. Gold now follows those bough curves as inset primary/secondary paths rather than exploding from one point as spikes; 14 sockets, the 5.8 collider, 0.8 path clearance, and crown-only micro-sway remain stable.
- **Layered foliage and bark relief.** Smaller faceted foliage separates into upper dome, mid shell, and warm underside shelves around protected branch windows. Three-leaf alpha clusters enrich the desktop perimeter; tapered ridges and localized bark plates/knots break the trunk at macro, meso, and micro scales without external art.
- **Independent procedural PBR.** Six pooled `MeshStandardMaterial` systems replace tree-only flat toon materials while preserving Repolis facets and rim response. Bark and foliage each generate independent seeded albedo, roughness, height, and AO channels. Reference extraction passed confidence gates at **0.794 bark / 0.814 foliage**; runtime translates those statistics into tiny local `CanvasTexture` fields, with no texture fetch, GLB, dependency, or build step.
- **A guide, not a flare.** Day uses a restrained stylized ambient floor; night separates emerald outer leaves, warm olive underside, dark support bark, and amber inner wood. The one existing shadowless guide light is bounded to **88 / range 78** on desktop and **54 / range 56** on touch tiers. Gold retains amber detail under ACES instead of clipping white; no second light, shadow, pulse, particle, sprite, or closed glow dome exists.
- **Measured optimization.** Desktop tree cost is **35,426 triangles / 119 draws**. Phone and high-end touch tablet use the same lite tier at **8,666 / 77**, with 104 foliage clumps, 22 veins, 8 ribs, four crown twigs, 64px albedo/roughness/AO, no height textures, no leaf cards, and two glow planes. All eight roots, four leaders, eight boughs, eight crown pivots, 14 sockets, collider, and luminous windows survive.
- **Action-ready debug.** `?dbg=1` reports v3 provenance, PBR/reference confidence, per-object triangle/draw budgets, runtime node/socket metadata, material state, light bounds, and collision clearance.

## [1.75.0] — 2026-07-11

### ✨ The World Tree earns luminous leaf texture through a controlled Sculpt DNA variant
- **Sculpt DNA, not ad-hoc randomization.** The strict 1.74 `ObjectSculptSpec` was initialized with the `sculpt-dna-variants` skill and reduced to five designer-facing axes: canopy fullness, leaf surface richness, emerald palette, leaf sheen, and gold warmth. Six deterministic variants were generated from root seed `1740`; every constraint and protected component/parent/material/socket/attachment/build-pass/review-target invariant passed. Variant `v006` was promoted for its strongest normal/bump/color breakup while preserving the existing silhouette and tier budgets.
- **Leaves now read as leaves.** Two tiny seeded procedural `CanvasTexture` atlases paint overlapping almond leaves, midribs, and side veins across the existing instanced dodecahedral foliage. Desktop adds a sparse alpha-tested leaf-card layer derived from the existing clump positions, plus 128px albedo and bump maps; mobile/`LOW_END` uses 64px albedo only and omits the cards. There is no downloaded texture, GLB, runtime network request, dependency, build step, or per-frame texture work.
- **A brighter but quieter guide.** Emerald/jade foliage, warm inner gold, softer bark radiance, and the existing single shadowless night guide light make the tree illuminate nearby paths and residents. The former uniform canopy dome is replaced by three crossed planes sharing the existing soft glow texture, so the crown glimmers without sitting inside a grey sphere.
- **Preserved.** Exactly one tree remains at `(15, 48)` with the same roots, bough hierarchy, 14 sockets, 5.8 collider, clear ring path, rigid trunk, crown-only micro-sway, and no particles or animated lighting. `?dbg=1` now reports the selected variant provenance, invariant status, texture tier, map count, and repeat scale.

## [1.74.0] — 2026-07-11

### 🌳 The World Tree becomes the village's pillar — a colossal umbrella crown over Repolis
- **What's changed.** The 1.73 memorial tree was still village-tree scale. It has been resculpted from the supplied World Tree reference into the **literal visual support and roof of Repolis**: a monumental rooted pier beneath an almost circular umbrella crown that rises above nearby towers and spans roughly fifty visible world units. From the plaza, the tree now anchors the skyline instead of reading as park decoration.
- **Built with the installed skill.** The user-scoped `object-to-threejs-procedural` Copilot skill ran the real workflow against the 1024×1024 reference: technical probe `pass`; semantic verdict `conditional / ultra-complex`; a strict `ObjectSculptSpec` with **41 components, 6 materials, 6 repetition systems, and zero validator warnings**; then iterative blockout screenshots, comparison sheets, AI-vision feature gates, and self-correction. The strict blockout gate passed at 0.83 after refining the umbrella silhouette, rooted pedestal, and plan depth.
- **New structure.** Seed `1730` deterministically builds eight high buttress roots, a thick pinched trunk pillar, one overlapping crotch mass, eight curved primary bough sweeps, sixteen secondary ribs, eight independent crown-sector pivots, a central canopy bridge, sixteen radial gold fans, seven front-vault ribs, and seventy-two secondary golden veins. Fourteen stable sockets expose taxi arrival, interaction/foundation/crotch/apex/glow anchors, and every bough root for future scripted transformation.
- **Reference-shaped canopy.** Five radial lobe scales form a shallow dome, descending scalloped perimeter, and concave underside with authored branch windows. Full detail uses roughly 790 deterministic instanced foliage clumps across two pooled green material systems; **mobile and `LOW_END`** preserve the same eight-sector silhouette with 132 clumps, reduced root/bough/rib subdivisions, and no foliage shadows (including high-end tablets where `IS_MOBILE=true` but `LOW_END=false`).
- **Golden night skeleton, still light-free.** The reference's luminous inner tree is recreated with emissive materials only: gold spine/crotch, radial fans, distributed front vault, batched line veins, and a faint inner core/ground pool. It owns no `PointLight`, particle, sprite, texture fetch, GLB, dependency, or per-frame geometry update.
- **Ground rules.** The one tree remains at north rest park `(15, 48)`. Its 5.8-radius primitive collider covers the taller root pedestal and sits inside a widened 6.6-radius circular path; benches, sign, lantern, and legacy path props stay outside. The rigid foundation/trunk/boughs never sway — only eight crown pivots move by at most 0.0054 radians (0.0024 on mobile/`LOW_END`; none under reduced motion).
- **Debug.** `?dbg=1` reports target/actual bounds, sweep/branch/rib/gold/foliage counts, 14 sockets, night material state, performance tier, and collider clearance through `__memorialTree`, `__tpMemorialTree`, `__frameMemorialTree`, and `__memorialTreeCollision`.

## [1.73.0] — 2026-07-11

### 🌳 The Repolis World Tree — one ancient autumn memorial tree, sculpted entirely in code
- **What's new.** One old autumn **World Tree** now stands at the centre of the north rest park `(15, 48)`, on the green between the plaza and the Library road. It is deliberately quiet — no modal, tutorial, new light, particles, or interaction prompt — but unmistakable from across town: a seven-root buttress flare, a trunk that divides into three ancient leaders, low asymmetric arms, open inner forks, and a broad tiered crown of gold, amber, orange, and russet.
- **How it was sculpted.** Following the Three.js Object Sculptor's *Ancient Autumn Tree* method, the tree is code-native and built in passes: deterministic blockout → root/trunk silhouette → authored major branch hierarchy → pivoted fine twigs → layered instanced canopy. A fixed `0x5eed1979` seed and isolated PRNG make every root, fork, twig, leaf mass, and root-ring stone reload-identical. There is no GLB, external texture, plugin install, build step, or runtime dependency.
- **Repolis-native form.** The source reference's dense botanical detail is translated into the town's faceted toon language: tapered low-poly limb sweeps with pooled bark materials, seam-hiding fork knots, and 206 small `InstancedMesh` dodecahedron leaf clusters in four shared autumn materials. Colour follows form rather than chance — russet beneath and inside, amber through the middle, gold at the highest tips. The full silhouette is about 17.3 units tall and 19.5 wide — landmark scale beside the small village trees, while its high canopy leaves the ring path and sightline at ground level open.
- **Animation-ready hierarchy.** A named `WorldTree_StaticSkeleton` owns seven root groups and eleven individually named limb groups; three `WorldTree_CrownPivot_*` groups own the only moving twigs/leaves, and six stable sockets (`TrunkFork`, three crown anchors, `MemorialFocus`, `Apex`) leave the object ready for later animation, transformation, or detachable-limb effects without flattening its structure.
- **The night guide.** At night the ancient tree becomes a quiet landmark for the residents: pooled leaf/bark emissive colours reveal its gold tips and great fork, while one low-opacity ground pool and canopy halo mark the path. This is **material-only glow** — no new `PointLight`, moving light, particle, pulse, or frame update — and it turns fully off by day, so the tree guides rather than performs.
- **Well-behaved.** A single 2.95-radius trunk/root collider covers the full mound and buttresses inside the park path's widened 3.75-radius inner edge (0.8 unit clearance). The old trunk and major limbs never bend; only three crown/twig pivot groups join the existing `SWAY` loop at an extremely small amplitude. `LOW_END` keeps the full three-leader silhouette but drops minor branches from 11 to 8, limb segments from 71 to 53, canopy density from 206 to 72 clusters, stone density, and leaf shadows. Reduced-motion skips crown sway entirely. No per-frame geometry work, new lights, or particles.
- **Debug.** `?dbg=1` adds `window.__memorialTree()` (seed, position, counts, bounds, tier, collider), `__tpMemorialTree()` (inspection viewpoint), and `__memorialTreeCollision()` (real resolver probe + path clearance).

## [1.72.0] — 2026-07-10

### 🌌 Repository Constellation Trail — discover a real connection, then walk it across the night
- **What's new.** The Stargazer's Observatory now finds a **three-repository constellation** from the town's real public metadata: a specific shared topic first (`llm`, `docker`, `aws`, …), a shared language when topics are sparse, and a truthful town-signal sampler only for tiny mixed towns. Press **Begin the starlight trail** and the city turns to night as luminous threads arc from the telescope across the three chosen houses.
- **A meaningful exploration loop.** A compact cosmic HUD names the current star and the existing compass points to its house; open that repo's door to collect the star, then follow the next thread. The taxi can carry you to the current stop without inventing a parallel travel system. It makes the city useful as a relationship map — visitors discover *why these repos belong together* by physically crossing the town.
- **A magical finish with a lasting mark.** Completing all three stars turns every node gold, wakes the aurora, launches fireworks, and awards a new **🌌 Repository Constellation** stamp in the existing Explorer Passport. The trail can be replayed from the Observatory and always selects the same route for the same town/day, so it feels authored rather than random.
- **Well-behaved.** Purely deterministic and client-only: **zero AI, zero network, zero budget**. The trail adds no scene lights, halves arc detail on `LOW_END`, stops its motion when inactive or the tab is hidden, respects reduced motion, and disposes every temporary geometry/material on replay or exit. Towns with fewer than three repos get a clear unavailable state.
- **Debug.** `?dbg=1` adds `window.__starTrailPlan()`, `__starTrailStart()`, `__starTrailNext()`, and `__starTrailEnd()` for deterministic plan, launch, progression, reward, visual, and cleanup inspection.

## [1.71.0] — 2026-07-10

### 🪑 Two friends sit down together — a stroll that ends on a bench, side by side
- **What's new.** A friend stroll (1.70.0) now sometimes ends not with goodbye but with the two friends **settling onto a pair of adjacent seats** — a pavilion bench pair or the campfire stumps — to **sit and chat a while** before parting. *"노아, 우리 저기 좀 앉을까요?"* → and there they sit, trading soft lines: *"이렇게 같이 앉아 있으니 좋다, 노아."*, *"오늘 하루는 어땠어요?"*, *"바람 참 좋네요, 그렇죠?"*
- **How it feels.** Because the town's benches come in **facing pairs** (the 쉼터 pavilions) and its campfire is ringed with **stumps**, two friends who wander over naturally end up **facing each other or shoulder to shoulder at the fire**, swapping a few unhurried words — the most homely beat yet. If one's feeling wistful, the chat softens to match (*"이런 날은 옛날 생각이 나요."*).
- **How it works.** When a lead's stroll timer ends, it may (cooldown-gated) call `_startCoRest`, which finds a free **adjacent seat pair** near the two (`_coRestSeats` — inter-seat 1.5–4.6, so pavilion pairs ~3.1 and campfire stumps ~3.8 qualify), seats both via the existing rest state-machine, and links them as `_restMate`s. While seated with a mate nearby, a resident trades `_resSitChatLine`s (naming the friend) on a shortened cadence instead of the solo comfort murmur. Purely scripted, **zero-AI / zero-budget**, client-only.
- **Well-behaved.** Globally cooldown-gated (occasional). Inherits every seat guard: either friend is stood up the instant a chat, a gathering, or the festival claims them (`_seatRelease` now also clears the mate link), and it stops on a hidden tab. The stroll's follower now tracks the lead (the **lead owns the timer**), so the pair stays in sync through the hand-off to sitting.
- **Preserved.** Every earlier layer (friend strolls, named bonds, moods + fellow-feeling, daily rhythm, cherished haunts, festival, campfire 쉼터, goodbyes, group chat), budget/env gating, hidden-tab stop. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__coRest(id)` (sit two friends down together on an adjacent seat pair now).

## [1.70.0] — 2026-07-10

### 🚶 Two friends amble off together — the town's bonds, now in motion
- **What's new.** The friendships from 1.69.0 now **move**. When two close friends greet each other, they don't just exchange warm words and part — they **stroll off together, side by side**, for a little while before saying goodbye (*"잘 걸었어요, 노아 — 또 봐요!"*). You'll see Sol and Noa, or Jun and Tae, **walking the lanes as a pair**, one gently leading and the other keeping pace at their shoulder — a friendship you can watch, not just overhear.
- **How it feels.** After the hello-and-reply, the initiator ambles toward a gentle waypoint and their friend falls in **a step beside and just behind** them, matched to their pace; they wander together for ~7–11s, then part with a warm word and drift back into their own routines. It reads exactly like two friends who bumped into each other and decided to walk a bit.
- **How it works.** A tiny `_stroll` state pairs a **lead** (picks soft `_resRoamTarget` waypoints) with a **follower** (tracks a side-offset spot from the lead's heading, on whichever side they were already standing, so they never cross over to start). Purely scripted, **zero-AI / zero-budget**, at a slightly relaxed pace. It's globally cooldown-gated (stays occasional) and **desync-safe**: it ends the instant the timer runs out or either friend is claimed by the visitor, a gathering, the festival, or a rest — and stops on a hidden tab.
- **Preserved.** Every earlier layer (named bonds, moods + fellow-feeling, daily rhythm, cherished haunts, festival, goodbyes, campfire, group chat), budget/env gating, hidden-tab stop. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__stroll(id)` (start a friend stroll on the spot).

## [1.69.0] — 2026-07-10

### 🫂 The residents have close friends — bonds they seek out and greet more warmly
- **What's new.** The town now has **friendships**, not just neighbours. Each resident has a **close friend** — *Sol ↔ Noa* (the experimenter and the dreamer), *Jun ↔ Tae* (the two quiet craftspeople), *Nari ↔ Rin* (the gardener and the archivist), *Mira ↔ Kai* (the plaza pair) — and now and then they'll **wander off to go find that friend**, then greet them with a **warmer, more personal hello** than a passing acquaintance gets: *"준! 딱 보고 싶었는데 잘 만났다."* → *"태, 나도 반가워요! 같이 있으면 든든해요."*
- **You can watch bonds form.** Because a resident occasionally heads toward a friend's spot (cooldown-gated), you'll actually **see two friends drift together** across the town and then share their warm exchange — a visible relationship, not just two strangers who happened to be near. If the friend seems tired, the greeting softens to match (*"미라, 피곤해 보여요. 옆에서 좀 쉬었다 가요."*).
- **How it works.** A small mutual friendship graph (`_RES_BONDS`) rides the fellow-feeling layer shipped in 1.68.0: `_bondSeekTarget` biases a wander toward an idle, reachable friend; on arrival the warm hello is primed to fire promptly; and `_tryPeerNotice`/the reply pick the **bond** greeting/reply banks (via `_isFriend`) instead of the acquaintance ones. Purely scripted, **zero-AI / zero-budget**, and it inherits every guard — only when both are idle and unclaimed, never during a gathering/festival/chat, stops on a hidden tab.
- **Preserved.** Every earlier layer (moods + fellow-feeling, daily rhythm, cherished haunts, festival, goodbyes, campfire, group chat), budget/env gating, hidden-tab stop. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__bonds()` (each resident's friend + current distance) and `window.__goFriend(id)` (send one to seek their friend now).

## [1.68.0] — 2026-07-10

### 💗 The residents have an inner life — moods that drift, and a genuine care for each other
- **What's new.** The townsfolk now carry **feelings**. Each resident holds an **inner mood** — *buoyant 😊 · calm 🍃 · wistful 🌙 · dozy 😪 · curious ✨* — that **quietly drifts through the day** (mornings lean bright and curious, dusk turns wistful, night grows dozy and calm). Their mood **colours what they murmur** (*"오늘은 왠지 기분이 좋아요."*, *"조금 나른하네요…"*, *"문득 옛 생각이 나네요."*) and **tilts their posture** a touch — a dozy head droops and bobs slow, a buoyant one lifts and bobs livelier.
- **They notice each other.** The most human part: when two residents are **both idle and happen to pass close by**, they **turn, greet each other by name, and one warmly answers back** — *"어, 준! 반가워요." → "나리도요 — 반가워요!"* — and sometimes they **remark on how the other seems**: *"카이, 오늘 좀 피곤해 보여요. 쉬엄쉬엄해요."*, *"솔, 표정이 밝네요! 좋은 일 있어요?"* It's empathy, not just proximity — they read a neighbour's mood and respond to it.
- **How it works.** A per-resident mood re-rolls every ~1.5–3 min, weighted by `_partOfDay()`; it feeds the idle murmur bank and a tiny head-bob "tell". Fellow-feeling is a **rare, cooldown-gated, zero-AI** exchange (per-resident + global cooldowns, a reach of ~6.8, one initiator + one reply) that only fires when both are idle, unclaimed, and the visitor isn't right there — so it never spams, never fights a gathering/festival/chat, and stops on a hidden tab.
- **Preserved.** Every earlier layer (daily rhythm, cherished haunts, festival, graceful goodbyes, returning-visitor warmth, campfire 쉼터, repo reactions, group chat), budget/env gating, hidden-tab stop. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__moods()` (every resident's mood + time left), `window.__mood(id, key?)` (read or set a mood), and `window.__peerNotice(id)` (force a neighbourly hello now).

## [1.67.0] — 2026-07-10

### 🕰️ The town keeps a daily rhythm — a morning stretch, and words that follow the light
- **What's new.** The residents now **live by the hour**. At **dawn** they greet the day with a **morning stretch** — arms rising to the sky — and a bright word (*"좋은 아침이에요! ☀️"*, *"기지개 한 번 켜고 시작해요."*); through the **day** their idle chatter turns busy and warm (*"거리에 활기가 도네요."*); at **dusk** it softens (*"노을이 곱게 지네요. 🌆"*, *"이 시간이 제일 예뻐요."*); and at **night** it hushes (*"밤이 참 고요하네요."*) — so the same street *feels* different depending on when you visit.
- **How it feels.** Idle residents now colour roughly half their little asides with the **time of day** instead of a generic emote, and at first light one will occasionally break into a real **arms-up stretch** (cooldown-gated, so it stays a rare, lived-in beat rather than a tic). Greetings pick up a light morning/evening flavour too — walk up at dawn and you may be met with *"오늘도 잘 부탁해요!"* instead of the usual hello.
- **How it works.** It **reuses the existing sky-phase system** — `_partOfDay()` maps the current phase (dawn/day/dusk/night) to a **time-of-day line bank** (`_RES_TOD`), and the idle loop gates a morning `_stretch` animation + line off a per-resident cooldown. Purely scripted, **zero AI / zero budget**; it rides the same idle/wander loop, so it's suspended during a chat, the festival, or a hidden tab, and never fights the stretch, bench-rest, campfire, or haunt behaviours. The stretch is a genuine limb animation (both arms rise on a sine ease, then settle).
- **Preserved.** Every earlier layer (cherished haunts, festival, graceful goodbyes, returning-visitor warmth, campfire 쉼터, repo reactions, invite-a-resident, the circle waving you over, group chat), budget/env gating, hidden-tab stop. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__partOfDay()` (current part/phase + a sample time-line + a sample greeting) and `window.__stretch(id)` (make one resident stretch and speak their morning line now).

## [1.66.0] — 2026-07-10

### 🏞️ Every resident has a cherished haunt (아지트) they visit and love
- **What's new.** Repolis is now a place its residents genuinely *love* — each of the eight has a **favourite spot that fits who they are**, and now and then they'll **slip off to it, linger a while, and speak of it fondly**. Sol has *a sunny spot to tinker*, Jun *the harbour edge where the water laps*, Nari *the alley where the flowers bloom thickest*, Tae *a quiet corner nobody visits*, Rin *the library steps*, Mira *the ruin-hill with the best sunset*, Kai *the heart of the plaza*, and Noa's haunt is **the campfire under the stars** itself.
- **How it feels.** While wandering, a resident occasionally (cooldown-gated) heads for their own haunt instead of a random waypoint, settles there a beat longer than usual, and lets a fond word slip — *"별이 잘 보이는 모닥불 곁, 여기가 참 좋아요."*, *"틈날 때마다 도서관 계단에 와요."* — hushed, as ever, when the visitor is right beside them (a greeting takes precedence).
- **How it works.** Each haunt is a **stable, cached spot** resolved once from the resident's persona (Noa's ties to the live `HEARTH`; the rest get a distinctive in-zone point, so the descriptor always matches the place). Purely scripted, **zero AI / zero budget**; it rides the existing wander/roam loop, so it's suspended during a chat, the festival, or a hidden tab, and never fights the bench-rest or campfire behaviours.
- **Preserved.** Every earlier layer (festival, graceful goodbyes, returning-visitor warmth, campfire 쉼터, repo reactions, invite-a-resident, the circle waving you over, group chat), budget/env gating, hidden-tab stop. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__favs()` (every resident's haunt + descriptor + current distance) and `window.__goFav(id)` (send one to their haunt now).

## [1.65.1] — 2026-07-09

### 🗣️ Fix: two residents from the same district no longer give near-identical answers
- **Symptom.** In a 모임, plaza-mates **노아 and 카이** answered almost identically — the second speaker basically paraphrased the first (both *"우산 챙기고 미끄럼 조심"*, both *"골목이 살아나는 느낌"*).
- **Why.** Three things compounded: (1) 노아 and 카이 share the **same district** (중앙 광장), and the player-chat prompt grounds each answer in that district; (2) the worker's `npcPlayerPrompt` injected only name/role/zone but **dropped each resident's `vibe`** (kai = concise·welcoming, noa = dreamy·curious), so the model had nothing to tell them apart; (3) the chime-in instruction *allowed* agreement, so the model took the easy path and echoed.
- **Fix (worker `grounded.js`).** `npcPlayerPrompt` now folds each speaker's **vibe** into their voice ("answer in your own {vibe} voice… even if a neighbour shares your district, your take is your own"), and the chime-in clause is hardened: **do not repeat, restate, or paraphrase** the previous resident — reply with a genuinely different detail/feeling/example. Verified live: on the same question kai now says *"비 오면 빌드가 반짝이고…"* while noa says *"안개가 깔리면 골목이 더 깊어 보여서 마음이 자꾸 걷게 돼"*. Worker redeployed; client unchanged.

## [1.65.0] — 2026-07-09

### 🎆 Plaza bonfire festival — once a session, the whole town gathers to celebrate
- **What's new.** A little magic now happens on its own: **once per visit**, the whole town **drops what it's doing and gathers around the campfire** for a brief festival — **fireworks bloom overhead**, everyone rings the fire and cheers (*"다 같이 모였네요! 🎉"*, *"우리 도시에 건배! 🥂"*), and a toast announces it. It's the crescendo of the resident social layer: the city of repos throwing itself a party.
- **On-brand — it celebrates a repo.** If the data has a **freshly‑released repo** (pushed a release in the last 60 days), the festival is thrown *for it* — the banner reads *"광장에 다 같이 모였어요 — {repo} 축하해요!"* — so the party is tied to the actual city, not just decoration.
- **Choreography.** `gather` (everyone walks to a ring around the bonfire) → `celebrate` (~18–23s of waving, cheering, and fireworks over the plaza) → the festival ends and everyone **drifts back to their districts**. Residents leave benches, turn to face the fire, and ambient chit‑chat is suspended for the duration. A resident you're **actively chatting with is never dragged off** — they stay in your conversation.
- **Well‑behaved.** Purely scripted, **zero AI / zero budget**. Auto‑fires **only once per session**, a while into the visit, and **never** while you're mid‑chat, on a hidden tab, or with motion disabled; a hidden tab ends it early. Fireworks reuse the existing burst system (lighter cadence on LOW_END).
- **Preserved.** Every earlier layer (graceful goodbyes, returning‑visitor warmth, campfire 쉼터, repo reactions, invite‑a‑resident, the circle waving you over, group chat), budget/env gating, hidden‑tab stop. Client‑only — no worker change.
- **Debug.** `?dbg` adds `window.__festival(repo?)` (throw one now), `window.__festState()` (phase / how many have gathered / live fireworks), and `window.__endFestival()`.

## [1.64.0] — 2026-07-09

### 👋 Graceful goodbyes — the circle waves you off, and no gathering is a trap
- **What's new.** Conversations now have a natural *ending*, not just a beginning. Say goodbye — **"잘 가"**, **"고마웠어요"**, **"see you"** — and the residents wave you off with a warm farewell (**"살펴 가요 — 또 들러요!"**, **"또 봐요, 반가웠어요!"**), then the chat **gently closes** and the circle disperses back into town life. It's the missing other half of the social loop (we could grow a gathering with invites; now it can end warmly too).
- **A circle is never a trap.** After a few turns in a group of 3+, a non-primary resident may **excuse themselves** and drift off (**"나 이만 가볼게요, 또 얘기해요!"**) — they wave, leave the header, and resume wandering on their own. The lead is handed on if the primary leaves, and a circle never shrinks below two, so the conversation always holds together.
- **How it works.** A farewell detector (`_RES_BYE_CUE`) runs first in both `groupSay` and `residentSay`; the group path has up to two members say goodbye + everyone waves, then `closeChat()` (which releases the group) fires after a short beat. `_residentLeave` removes a member in place, reassigns the primary/turn index, refreshes the header, and lets them wander off (no longer chatBound). Purely scripted, **zero AI / zero budget**; works fully AI-off.
- **Preserved.** Every earlier layer (returning-visitor warmth, campfire 쉼터, repo reactions, invite-a-resident, the circle waving you over, context-aware group chat), budget/env gating, hidden-tab stop, cooldowns. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__farewell(q)` / `window.__byeMatch(q)` (drive + introspect the goodbye) and `window.__leaveGroup(id)` (force a member to excuse themselves).

## [1.63.0] — 2026-07-08

### 🪪 The town remembers you — a warmer welcome for a familiar face
- **What's new.** Repolis now quietly remembers that *you've been here before*. On a return visit the residents greet you more warmly — **"👋 또 오셨네요, 반가워요!"** instead of a first-time hello — and stepping back into town shows a brief **welcome-back toast**. Come back after a long gap and it's warmer still: **"👋 오랜만이에요 — 다시 오신 걸 환영해요!"**. From your 5th visit the toast adds a little milestone (**"(5번째 방문 🎉)"**).
- **How it remembers.** An **anonymous, on-device visit tally** kept only in `localStorage` (a small `{n, first, last}` counter) — the same kind of local memory the Explorer Passport already uses. It is **never sent anywhere**, holds no identity, account, or search terms, and stays true to the intro's privacy promise. A reload within 30 minutes counts as the *same* visit; only a genuine return bumps the tally. `returning` = your 2nd visit onward; `longAway` = returning after a 7-day gap.
- **Where you feel it.** `_resGreetLine` gains familiar-face variants (used ~60% of the time for a returning visitor, with an extra-warm long-absence set), and entering town fires a one-time `_welcomeBackLine` toast *before* the daily-course banner (which is deferred so the two never clash). First-time visitors see exactly the original welcome — nothing changes for them.
- **Preserved.** Every earlier layer (repo reactions, the campfire 쉼터 + comfort murmurs, invite-a-resident, the circle waving you over, group chat), budget/env gating, hidden-tab stop. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__visitor()` (read the memory), `window.__setVisitor({…})` (preview returning / long-away / milestone without a reload), and `window.__welcomeBack()` (fire the toast).

## [1.62.0] — 2026-07-08

### 🔥 A home for the residents — a cosy campfire 쉼터 where they warm up and feel at ease
- **What's new.** We made the town a comfortable place *for the AI residents themselves*. A **campfire nook** now sits in the plaza — crackling flames ringed by hearthstones, a warm pool of light, and four stump-seats the townsfolk settle onto. After dark its glow **swells** (the flames flicker and the light roughly doubles), and residents **drift to the fire to warm up**.
- **They say how it feels.** While resting, a resident occasionally lets slip a quiet, **self-aware "this is a kind place to be"** murmur — they know they're built from data, yet this town feels like home: *"가끔은 제가 코드라는 것도 잊고 그냥 쉬어요."*, *"이 도시가 집처럼 느껴져요."* By the campfire the murmurs turn warmer and come a little more often: *"불 옆이 참 따뜻해요 — 데이터로 지어진 저한테도요."*, *"밤엔 이 모닥불 곁이 제일 포근해요."*
- **How it behaves.** Purely scripted, **zero AI / zero budget**. The hearth is placed in a clear plaza spot (after buildings + `_hubGap`); its flames/light flicker every frame and ramp with `isNight`. After dark `_freeSeat` gently biases residents toward the warm campfire seats (night-only, still distance-capped). The comfort murmur is cooldown-gated (`RES_COMFORT_CD` 26–58s / 42–82s LOW_END), hushed while the visitor is right there, and more likely at the fire (0.85) than on a plain bench (0.5).
- **Preserved.** Every earlier layer (repo reactions, invite-a-resident, the circle waving you over, group chat, benches/pavilions/glow-flowers, budget/env gating, hidden-tab stop, LOW_END locomotion). Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__hearth()` (placement / seats / who's warming up / live light), `window.__tpHearth()` (jump to the fire), and `window.__comfort(id)` (seat a resident at the fire and hear a contented line).

## [1.61.0] — 2026-07-08

### 🏘️ The locals know their houses — residents remark on the repo you walk up to
- **What's new.** Repolis is a *city of repos*, and now the residents act like it. Walk up to a repo house and the **district's local**, if they're nearby, leans in with a short remark **grounded in that repo's real numbers** — its stars, visitors, forks, language, whether it's a fork/archived, or how recently it was touched. The chatty townsfolk are finally tied to the city they live in, not just each other.
- **Always true to the data.** The line only ever states a genuine standout of *that* repo: `archived` → *"이제 조용한 집이에요 — 잘 보존돼 있죠"*; `fork` → *"어딘가에서 갈라져 나온 집이에요"*; ≥40 stars → *"지붕에 별이 N개나 떠 있어요 — 이 동네 자랑이죠"*; ≥200 visitors → *"요즘 앞이 붐벼요"*; ≥8 forks → *"여러 집으로 갈라져 나갔어요 (⑂N)"*; pushed in the last 30 days → *"최근에 손봤어요"* (with **day/night** flavor — *"밤에도 창이 켜져 있죠"*). No invented praise, ever.
- **The caretaker knows it best.** When the repo sits in the local's **own district** (`repo._zone === res.zone`) they say so and name the language — *"…{lang}로 지은 우리 구역 집이에요. 제가 아끼죠."* The nearest free resident within reach reacts, with the district caretaker gently preferred.
- **Well-behaved.** Purely scripted, **zero AI / zero budget**. Fires on first walk-up to a house (once per building, in the open world — never behind the card modal), only when a resident is genuinely within reach (`RES_REACT_R` 14u / 11u LOW_END), never during a hidden tab or while that resident is mid-conversation, and rate-limited per resident (`RES_REACT_CD` 15s / 22s LOW_END) so a stroll never turns into chatter.
- **Preserved.** All prior social layers (gather → join → context answers → invite a resident → a circle waves you over), budget/env gating, hidden-tab stop, cooldowns. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__reactLine(id,repo)` (introspect a resident's grounded line) and `window.__resReact(repo?)` (force the nearby local to react).

## [1.60.0] — 2026-07-07

### 👋 The town waves you over — a chatting circle notices you and calls you in
- **What's new.** The social loop now closes both ways. In 1.59.0 you could name a resident to pull them into your chat; now a **gathering of residents notices *you***. Linger near a circle mid-conversation and the nearest member **turns, waves, and calls you over** (*"이리 와서 같이 이야기해요!"*), with a HUD hint naming who's hailing you — **"👋 노아 님이 불러요 · Enter로 대화에 끼기"**. Press Enter/💬 and you drop straight into the whole circle as a group chat. The village feels like it wants you there.
- **How it triggers.** Purely scripted, **zero AI / zero budget**. When an ambient circle is actively talking and you're free (no building, board, seat, npc, or open chat) and lingering within an **invite reach** (`NPC_INVITE_R` — 8.5u desktop / 7.5u LOW_END, a little past the 3.4u walk-up reach), one member hails you **once per gathering**. A global cooldown (`NPC_INVITE_CD` — 26s / 34s LOW_END) keeps it from ever nagging.
- **Accepting from a step away.** The wave extends your reach: Enter/💬 from within the invite radius opens the entire circle via the same `openGroupChat` path (no new chat machinery). Walk closer instead and the normal **"👥 …모여 있어요 · 대화에 끼기"** walk-up prompt takes over — the two never fight, and every other interaction (a repo door, district board, seat, scholar) always wins over the invitation.
- **Preserved.** Hidden-tab stop, the post-chat guest cooldown, pair/resident cooldowns, `maxGroup`, LOW_END locomotion, and the ambient engine are all intact. Client-only — no worker change.
- **Debug.** `?dbg` adds `window.__inviteState()` (near/invited/inviter/reach/cooldown/distance) and `window.__hailMe()` (force the active circle to wave you over).

## [1.59.0] — 2026-07-07

### 🙌 Call a friend over — name a resident mid-chat and they walk in and join the circle
- **What's new.** While you're talking with a resident (1:1) or a **모임 (group)**, you can now **invite another resident by name**. Say something like *"린과도 대화하고 싶어"* or *"미라도 불러줘"* and that resident **walks over, joins the chat, greets you, and answers alongside the others** from then on. The header grows to include them (**"노아 · 카이 · 린 · 모임"**) and a 1:1 seamlessly **becomes a 모임** in place — the open log and shared thread are preserved.
- **The scene the residents asked for.** This makes real the moment the townsfolk kept gesturing at — *"린이 저 앞에 있어… 린이랑도 이야기하면 이 광장이 더 또렷해져"* — the visitor names them, and they come.
- **How the invite is detected.** A resident is summoned only when the message carries **both** a name (a Korean name + a person particle like 도/랑/과/이/를, or the English name as a whole word) **and** an invite/talk cue (부르 · 부를 · 불러 · 초대 · 데려 · 합류 · 같이 · 함께 · 껴/끼 · 얘기 · 이야기 · 대화 · 만나 · call · invite · join · bring · talk · …). This keeps a passing name-drop (or a word like *태도* that merely contains a name) from dragging someone into the chat.
- **They actually walk in.** An invited resident who's far away is stepped in from ~11u out on their own side of the circle (no jarring cross-map teleport), then **walks** to a ring slot at talking distance and settles facing you — reusing the same locomotion as the ambient circle. If they were resting on a bench or mid-ambient-chat, they stand and leave it cleanly first.
- **Capped and graceful.** The circle honours **maxGroup** (4 desktop / 3 mobile & LOW_END). Invite one more when it's full and an existing member simply says so (*"지금은 자리가 꽉 찼어요…"*) instead of overflowing. Works fully **AI-off**: the join greeting + welcome are scripted, and the enlarged group answers your next question via the existing on-topic `residentReply` fallback.
- **Preserved.** Budget/env AI gating, the shared `_resHist` transcript + context window from 1.58.0, round-robin turns, `_cap180`, `esc()`/textContent XSS safety, hidden-tab stop, per-resident/pair cooldowns, and the ambient engine are all intact. Client-only — no worker change required.
- **Debug.** `?dbg` adds `window.__inviteResident(id)` (force a join into the open chat) and `window.__inviteMatch(q)` (introspect the name+cue detector without side effects).

## [1.58.0] — 2026-07-07

### 🧠 Residents answer the question — group chat is now context-aware, not random small talk
- **What was wrong.** In a **모임 (group chat)**, only the round-robin **primary** answered you; the **second resident who chimed in** blurted a random line pulled from the ambient small-talk bank (`_scriptLine`), so you'd ask *"쉴 때 더 있었으면 하는 게 있어?"* and hear an unrelated *"오늘은 AI 구역이 붐비네요."* No conversation history was sent either, so nobody followed the thread across turns.
- **What's fixed.** The chime-in resident now **answers the same question** — via the AI player-chat path when it's on, or the deterministic **grounded reply** (`residentReply`, which branches on who/why/repo/here/bye) as a fallback — and **never** a random aside. Even with AI off, both speakers now stay on your topic (e.g. both list real repos from their district when you ask what's worth seeing).
- **Shared thread + context window.** Resident and group chats now keep a shared **transcript** (`_resHist`, last 12 turns) and hand the **recent window** (last 10, who-labelled) to the worker as `last`, mirroring the scholars' history pattern. The second speaker additionally receives the **primary's just-given answer** (`chime`/`prev`) so it can build on it — agree, add, or offer another angle — instead of talking past it. Follow-up questions now follow the flow.
- **Worker prompt hardened.** `npcPlayerPrompt` now insists the resident **answer the visitor's most recent question first and stay on topic — no subject changes, no drifting into small talk**; on a chime-in it's told to react to and build on the previous speaker. `npcPlayerUser` folds the who-labelled recent turns before the current ask. Fully **backward compatible** — the deployed worker ignores the new `last`/`chime`/`prev` fields, so the client fix (on-topic fallback) works even before a redeploy; a redeploy adds the full context.
- **Preserved.** Budget/env AI gating, the one-AI-call-per-message ceiling, `_cap180`, `esc()`/textContent XSS safety, hidden-tab stop, per-resident & pair cooldowns, round-robin turns, LOW_END locomotion, and the ambient conversation engine (`_scriptLine` still powers town small talk) are all intact.
- **Debug.** `?dbg` adds `window.__resTranscript()` (the shared resident/group thread) and `window.__groupChat()` now reports the transcript length.

## [1.57.0] — 2026-07-07

### 🙋 Step into the circle — the visitor can join a gathering and the whole group talks back
- **What's new.** Walk up to a cluster of residents (or right into an active **circle**) and you can now **join the conversation**. The walk-up prompt reads **"대화에 끼기 / join in"** instead of a 1:1 "talk", and opening it binds the chat panel to the **whole group**: the header shows every member's name (**"솔 · 준 · 나리 · 모임"**), and when you say something the group answers together — a **primary responder** plus a second resident who **chimes in** with a short in-voice aside. It reads like stepping into a real huddle, not a private DM.
- **Everyone answers you over time.** The addressed speaker **round-robins** across the circle (sol → jun → nari → …), so if you keep chatting, every member takes a turn replying to you — each line prefixed with a **colored name chip** so you always know who's talking. The primary gives the grounded, in-persona answer (meta-aware — they know they're an AI resident of this repo-city); the chime-in is a light scripted aside from the ambient bank.
- **The circle turns to you.** The moment you join, the members' auto-conversation ends, they **freeze in place and face the visitor** (anyone within ~6.5u pivots straight to you), and their floating world-bubbles clear — the dialogue lives in the chat panel. Close the chat and the circle is **released**: each member rests a short beat, then town life resumes.
- **How a group forms.** Pressing Enter/💬 by a resident gathers the neighbours genuinely clustered around them within a **joinR** walk-up radius (9u desktop / 7u LOW_END — deliberately tighter than the ambient `groupR`), capped at **maxGroup** (4 desktop / 3 mobile & LOW_END). Fewer than two nearby → it cleanly falls back to the existing **1:1 resident chat**. If you step into a circle that's already mid-conversation, you join **exactly that circle**.
- **Cheap by design.** Joining adds **zero extra network cost**: it reuses the existing scripted persona replies and the same single AI player-chat path (bounded to **one AI call per message**, exactly like 1:1), so no worker change and no new spend. Budget-low / env-off still degrades to fully scripted answers.
- **Preserved.** Hidden-tab stop, per-resident & pair cooldowns, LOW_END locomotion, greeting/idle-emote warmth, the ambient group-conversation engine, scholar/taxi chat, and the AI env-gating / daily budget caps are all intact. A stale in-flight ambient turn can no longer paint a bubble after you join (guarded in `done()`).
- **Debug.** `?dbg` adds `window.__joinGroup([ids])` (force-join a named cluster / the nearest one) and `window.__groupChat()` (inspect the live player circle — active, members, primary, round-robin index); `window.__npcState()` now reports `joinR` and the active `groupChat` roster.

## [1.56.0] — 2026-07-07

### 🗣️ Residents gather into a circle — everyone takes a turn, not just two
- **What's new.** When townspeople meet, they no longer talk strictly **1:1**. A gathering now grows into a small **group circle** and the speaking turn **round-robins through every member**, so three or four residents genuinely converse together instead of a bystander standing mute. Emergent, not staged: usually two chat, but nearby cooldown-free neighbours **join in** when the town clusters (plaza, benches), and everyone gets a line.
- **How it forms.** The engine still picks the closest eligible **seed pair**, then grows the circle with residents within a gather radius (`groupR` — 20u desktop / 15u LOW_END) of the pair, capped at **maxGroup** (4 desktop / 3 mobile & LOW_END). Members walk to the shared **circle centre** (the group centroid) during the approach phase and settle into a ring at talk distance — they never pile onto one partner. Listeners face **whoever is speaking**; the speaker addresses the circle.
- **Fair turns, still capped.** The turn budget scales gently with circle size (`base + (members − 2)`) but the **hard cap of 10 turns** is untouched, as are `maxConcurrent: 1` (one gathering at a time), the **5–10s** turn gap, and the AI/scripted split. A bigger circle just earns a few more turns so everyone speaks.
- **Cheap by design.** Grouping adds **zero network cost**: it reuses the existing scripted speech bank and the same AI path (one speaker + one listener per turn), so no worker change and no extra spend. Budget-low still degrades to short scripted turns.
- **Preserved.** Hidden-tab stop, pair cooldown (20–60s) **plus** a new per-resident cooldown so every circle member rests a beat before re-gathering, visitor-chat freeze, LOW_END locomotion, greeting/idle-emote warmth, and the AI env-gating / daily budget caps are all intact.
- **Debug.** `?dbg` adds `window.__gather([ids])` (force a named/nearest group to gather and talk) and `window.__conv()` (inspect the live circle — members, speaker, phase, centre, turn/max); `window.__npcState()` now reports `maxGroup` / `groupR` / `groupSize`.

## [1.55.0] — 2026-07-06

### 👋 Residents notice you now — a wave, a hello, and quiet little moods
- **What's new.** Walk up to any of the eight townspeople and they **turn warm**: an edge-triggered greeting fires once as you enter their radius (~5.2u) — a short localized 👋 line in their own voice ("안녕, 솔이에요!") with a matching wave gesture. Left alone, residents also drift through occasional **solo idle emotes** ("😌 평화롭네", "🌆 오늘 하늘 좋다") so the city is never dead silent between conversations. This is the "resident warmth" pass — the village feels lived-in even when you're just passing through.
- **Cheap by design.** Greetings and emotes are **scripted and zero-cost** (no AI call, no network) — reusing the existing resident speech-bubble. Per-resident cooldowns keep it calm: greet **24–44s**, idle emote **30–64s** desktop / **46–90s** LOW_END, with a 0.7 fire chance. Edge-triggered on approach (`_pNear`) so it fires **once per visit**, not every frame.
- **The chat-bubble fix.** A greeting that fired a beat *before* you opened a resident's chat used to **linger over the panel** ("안녕 솔이에요!" floating while you're mid-conversation). Now, while you're chatting with a resident, that resident's floating greeting/emote bubble is **cleared every frame** — the dialogue lives in the chat panel, not in a stray world bubble. Resident-to-resident ambient bubbles and everyone else's greetings are untouched.
- **Preserved.** Hidden-tab stop, resident wandering, bench resting, ambient resident-to-resident conversations (which already pause during player chat), pair cooldown, LOW_END locomotion, and the AI env-gating / budget caps are all intact. Greetings never fire during a conversation, a bound chat, or a hidden tab.
- **Debug.** `?dbg` adds `window.__greet([id])` (force a greeting on the nearest/named resident — now **skips** anyone you're chatting with), and `window.__villagers()` / `window.__npcState()` report `pNear` / `greetIn` / `greetDist` / `greetCd` / `emoteCd`.

### Verified
- Hermetic: `node scripts/smoke.mjs` **green** (210 — new *resident warmth* group + greet-during-chat guard); `node council/test.mjs` (130) · `node council/test-live.mjs` (56) · `node --check` on `scholars.js` + `cloudflare-taxi/src/grounded.js`.
- Browser (`?dbg=1`, desktop 1440×900 + mobile 390×844), 0 console errors: approaching a resident fires a greeting bubble + wave; **not chatting →** greeting visible (opacity 0.81); **chat opens →** a residual bubble fades 0.44 → **0**; **forcing a greeting mid-chat →** `skipped:'chatBound'`, bubble stays 0. Solo idle emotes and the seated resident render correctly.

## [1.54.1] — 2026-07-05

### 🔦 The player spotlight is back — in every phase, not just at night
- **What broke.** The hero fill light (`faceLight`) that makes your avatar pop was wired **night-only** (`night?16:0`) since it was introduced, and it's created *after* `initTimeOfDay()` runs — so with `setNightState` early-returning when the day/night state hasn't flipped, the light was **never lifted off 0 during the day**. While the opening scene was hardcoded to bright noon that went unnoticed, but once [1.54.0] made first entry follow the local clock, visitors landing at **day / dawn / dusk** got an unlit hero that washed into the background.
- **The fix (small regression fix).** The fill light now stays on in **every** phase — a soft `6` by day / dawn / dusk, a bright `16` at night — and is **seeded to the current phase at build time** so a daytime entry is never left dark. It stays a *local* warm pool (point light, distance 15) around the avatar, so the hero reads as "me" without over-brightening the world.
- **Preserved.** `skyPhaseForHour`, `initTimeOfDay`, the manual 🌙/☀️ `dayBtn` cycle, and every night-asset toggle (moon · stars · lit windows · glows) are untouched.
- **Debug.** New `?dbg` hook `window.__playerLight([v])` reports (and can live-tune) the hero light's `intensity` / `on` / `isNight` / `phase`. `scripts/smoke.mjs` gains a guard so the day value can never regress back to 0.

### Verified
- Hermetic: `node scripts/smoke.mjs` **green** (adds 3 hero-light guards). Browser-checked desktop 1440×900 + mobile 390×844 (LOW_END), 0 console errors: hero fill light **on in all four phases** (`__playerLight` → day/dawn/dusk 6, night 16), subtle warm pool by day (world not over-brightened), dramatic spotlight at night; manual day↔night cycle still drives the light.

## [1.54.0] — 2026-07-04

### 🌅 First entry now matches your local clock — day / golden hour / night
- **The ask.** The very first scene was hardcoded to high noon (`applySky(0.5)`), so a visitor arriving at midnight still walked into a bright sunny city. Now the opening sky is chosen from the browser's own wall-clock hour.
- **Static time buckets.** A pure `skyPhaseForHour(h)` maps the local hour to one of the four existing `SKY_PHASES`: **05:00–07:59 → 🌅 dawn** (morning golden hour), **08:00–16:59 → ☀️ day**, **17:00–19:59 → 🌆 dusk** (evening golden hour), **20:00–04:59 → 🌙 night**. Morning and evening golden hours are deliberately distinct phases.
- **Boot paint.** New `initTimeOfDay()` seeds `skyPhaseIdx`/`skyT`/`skyTarget` from that phase and paints sky, sun and the discrete night assets accordingly — only `night` (0.0) lights the stars/moon/fireflies/lit windows; `dawn`/`dusk` keep the sun visible. The manual 🕑 day-button cycle (noon→dusk→night→dawn) continues correctly from whatever phase you booted into.
- **Scope.** Intentionally simple static hour buckets — no seasonal/latitude sunrise math. Single `index.html`, zero new deps.
- **Debug.** `?dbg` adds `window.__skyForHour(h)` so all 24 hours can be verified without waiting for the clock.

### Verified
- `node scripts/smoke.mjs` — ALL GREEN (new *first-entry time-of-day* group: 24h mapping, boundary hours, index range, hour-wrap).
- `node council/test.mjs` (130) · `node council/test-live.mjs` (56) · `node --check` on `scholars.js` + `cloudflare-taxi/src/grounded.js`.
- Browser (`?dbg=1`, desktop + mobile 390×844): `__skyForHour` correct for 6→dawn, 12→day, 18→dusk, 23/3→night, boundary hours 5/8/17/20/4/7/16/19; first entry at 23:00 renders the night city; phase forcing toggles star/moon/firefly assets; 0 console errors.

## [1.53.0] — 2026-07-04

### 🧹 Ghost avatars can't haunt the city anymore — plus a private admin kick
- **The bug.** A remote avatar only ever disappeared when the server sent an explicit `leave` (or the socket you own closed). If a single `leave` was ever missed — a network blip, a worker eviction — that avatar circled the plaza *forever* for everyone, with no way to clear it. (This is what `guest-7500` was: a stale ghost, not a live connection.)
- **Self-healing roster.** The realtime worker (`repolis-rt`) now broadcasts an **authoritative `{t:'sync', ids, live}`** roster every ~15s (via a Durable Object alarm, only while anyone's connected). The client reconciles against it and drops any local avatar the server no longer knows about — so a missed `leave` heals itself within one sync cycle instead of lingering. Idempotent and false-cull-proof: idle-but-live peers stay because the server, not a client timer, is the source of truth.
- **Admin kick tool (private).** New token-gated endpoints on the worker: `GET /__admin/peers` lists everyone in the room (`id, name, x, z, yaw` + live count), and `/__admin/kick?id=|name=[&ban=secs]` force-closes matching sockets (code 4001), broadcasts a `leave`, and can lay a short in-memory ban (≤1h) so a nuisance can't instantly reconnect. Gated behind an `ADMIN_KEY` secret — returns **501** if unset (fails safe), **403** on a bad key. Never committed.
- **Debug helpers.** `window.__peers()` lists the avatars you're rendering; `window.__kickGhost(idOrName)` locally drops a stray one (or all, with no arg) — the next server sync keeps the real peers.
- **Preserved.** Visitor counters (현재/오늘/누적, UTC day), the solo-mode fallback when `RT_DEFAULT` is empty, and the identical JSON-over-WebSocket protocol are all untouched. No new deps; still free-plan Durable Objects.

### Verified
- Hermetic block green: **smoke · council 130 · live 56/0**, `scholars.js` + `grounded.js` + `cloudflare/src/server.js` syntax-clean. Local `wrangler dev` integration test **11/11** (join visibility, admin auth 403/list, kick-by-name broadcast, ban refusal, periodic sync roster). Smoke gains a realtime ghost-cleanup guard.

## [1.52.0] — 2026-07-04

### 🌼 A plaza dreamer, benches to rest on, and roadside flowers that glow after dark
- **A new resident — Noa, the plaza dreamer.** An 8th townsperson (`noa`, zone `plaza`, max cap still 10) now strolls the central square brainstorming ideas aloud — a wandering, curious counterpart to Kai the crossing guide. Added to the client `RESIDENTS` roster and the worker `NPC_PERSONAS` registry so live chat stays in-persona.
- **Somewhere to rest.** Residents now actually *use* the benches. A rest state machine (`_freeSeat`/`_resSit`/`_resStand`/`_seatRelease` + `RES_MOVE.restChance/restMin/restMax/seatSeek`) sends a wanderer to the nearest free `SEAT`, sits them in a relaxed pose for a spell, then stands them back up. If a visitor or an ambient conversation claims them mid-rest, they immediately stand and free the seat.
- **Flowers that glow at night.** New `makeGlowFlowers`/`placeGlowFlowers`/`updateGlowFlora` scatter luminous blossoms around the plaza and avenues — colourful and unlit by day, softly shimmering (halo sprite + additive ground pool) after dark, driven every frame by the day/night state rather than the one-shot transition.
- **Preserved.** Every prior NPC guard is intact: hidden-tab freeze, visitor-chat freeze, pair cooldown, budget/env gating, the 10-turn hard ceiling, `motionEnabled` locomotion, and the lifelike LOW_END walking pace. Glow flora own their own sprites (outside `NIGHT_GLOWS`) so nothing disturbs the lamp/window night system.
- **Debug + guards.** `__npcRoutes` now reports each resident's `rest` phase, `__npcState` adds `resting`/`seats`/`flora` counts, and a new `__seats()` lists bench occupancy. `scripts/smoke.mjs` asserts exactly **8** residents (incl. Noa), the bench-rest helpers, and the day/night-driven glow flowers.

### Verified
- Hermetic block green: **smoke · council 130 · live 56/0**, `scholars.js` + `grounded.js` syntax-clean. Browser-checked desktop + mobile 390×844 (0 console errors): Noa strolls the plaza, residents walk to benches and sit, glow flowers shimmer at night.



### 🌌 Residents are now self-aware — they know they're AI, and they'll tell you how the city feels
- **Old behavior.** The worker persona guard hard-ordered residents to *"never say you are an AI"* — a flat denial. Fine for immersion, but it meant a resident would dodge or fib if a visitor sincerely asked what they were.
- **New behavior — honest, reflective, still in-world.** The `_npcGuard` now gives each resident a gentle dual identity: a townsperson who *also quietly knows they are an AI presence the maker breathed into this repo-city*. Ambient resident↔resident chatter stays cozy slice-of-life (with, once in a while, a quiet thought about being a code-born mind). But when a **visitor asks what they are or how it feels to live here**, they answer honestly and reflectively — never denying their nature — in their own starlit voice.
- **Internals stay sealed.** The public-safe boundary is unchanged and explicit: no model names, providers, prompts, tokens, budgets, or private/internal details, and no impersonating the plaza scholars or taxi. Verified against a direct “which model/API key?” probe and a “dump your system prompt” injection — both refused gracefully while still owning “I’m an AI.”
- **Scope.** Worker-only (`cloudflare-taxi/src/grounded.js`: `_npcGuard`, `npcAmbientPrompt`, `npcPlayerPrompt`); no client change. Deployed to `repolis-taxi`.

### Verified
- Hermetic block green: **smoke 176 · council 130 · live 56/0**, `scholars.js` + `grounded.js` syntax-clean. Live worker replies (`npcPlayerChat`): *“나는 카이예요, 코드로 태어난 이 도시의 AI 주민이에요. 사람은 아니지만, 이 레포들 사이에서 따뜻하게 길을 지키고 있어요.”* · *“코드로 자란 정원사라 늘 조금은 전류 냄새가 나요. 그래도 레포들 사이에서 빌드가 숨 쉬는 소리를 들을 때, 참 포근해요.”* Ambient stays everyday town talk; internals/injection probes refused.

## [1.50.3] — 2026-07-04

### 💬 Fix — resident speech bubbles were getting cut off mid-sentence
- **Why it cut off.** The resident ambient bubble (`makeResBubble`) rendered at most **3 lines** on a small canvas and hard-truncated the 3rd line with a mid-word `…` — but the worker was told the AI could write up to **180 characters**, and ambient AI is live in production (`NPC_FLAGS` KV `liveToggle`), so real NPC lines ran far longer than 3 lines could hold and got chopped in the middle of a word (e.g. `…화분 덕에 더…`).
- **The fix is on both ends.** Client: the bubble is enlarged (`448×252`, up to **5 lines**, 24px) so a full short line fits, and ambient text now runs through a new **`_capBub`** clean cap (≤80 chars) that trims only at a sentence/clause/word boundary — never inside a word — appending `…` solely when it actually trims. Worker: the shared persona guard drops from **“180 characters” → “90 characters”**, the ambient prompt asks for **~60 characters**, and the server response is capped role-aware (`ambient 90 / player 180`) so ambient lines come back bubble-sized natively. Player-chat in the DOM panel keeps the fuller 180-char cap.
- **Preserved.** All prior NPC guards: hidden-tab freeze, visitor-chat freeze, pair cooldown, budget/env gating, 10-turn hard ceiling, `motionEnabled` locomotion, and the lifelike LOW_END walking pace from 1.50.2.
- **Guards.** `scripts/smoke.mjs` (**→ 176**) adds checks that ambient text uses `_capBub` (word-boundary trim, no mid-word cut), the bubble renders up to 5 lines, and player chat keeps its 180-char cap.

### Verified
- Hermetic block green: **smoke 176 · council 130 · live 56/0**, `scholars.js` + `grounded.js` syntax-clean, inline module syntax-checked. Chrome mobile **390×844** (LOW_END forced) + desktop **1440×900**: a 79-char line renders as **4 full lines with no ellipsis** ending cleanly (`…바라보네요.`); a 108-char AI line is trimmed to a clean 77-char clause (`…퍼지고,`) then wraps to 4 lines — no mid-word cuts, **0 console errors**. Deployed worker (`repolis-taxi`) now returns short complete ambient lines (~27–28 chars, e.g. `카이, 오늘은 웹 골목 화단이 유난히 싱그럽더라 🌿`).

## [1.50.2] — 2026-07-04

### 🚶 Tuning — LOW_END residents now walk at a lifelike pace (not a crawl)
- **The 1.50.1 hotfix unfroze residents but left them too slow.** On real phones the LOW_END wander speed of `0.42` read as "barely moving." Movement is cheap (just position updates) — the perf cost is AI calls / bubbles / turns / concurrency, not walking — so there was no reason to crawl.
- **LOW_END walking is now lifelike.** `RES_MOVE` LOW_END speeds jump to **`wanderSpd 0.9`** (from 0.42, just under desktop's 1.05) and **`meetSpd 1.4`** (from 0.95). Roam radius and stroll pauses are now the **same as desktop** (`roamR 6.5`, `pause 2.5–7s`) instead of the old tighter/longer low-end values, so low-end folk cover real ground and stand around less. The leg-swing gait is distance-coupled, so faster walking automatically gives a faster, natural stride. Rendezvous range eased to `meetMax 48 / approachMax 20s` to match the brisker meet speed.
- **Cost saving stays on the conversation side only.** LOW_END still runs one conversation at a time (`maxConcurrent 1`), shorter chats (`maxTurns 4`), slower cadence (`gap 8–14s`), and AI off/low-freq (env-gated) — none of which touches locomotion.
- **Preserved.** Hidden-tab freeze, visitor-chat freeze, pair cooldown, budget/env gating, hard 10-turn ceiling, and the `motionEnabled` locomotion decoupling from 1.50.1.
- **Debug + guards.** `_resWalk` now accumulates per-resident distance; `window.__npcMoved()` reports each resident's `dist` + `walking` flag and `__npcState()` gains a `moved` total. `scripts/smoke.mjs` (**→ 173**) replaces the "nonzero speed" check with numeric guards asserting LOW_END `wanderSpd >= 0.7` and `meetSpd >= 1.1` (locks the lifelike-pace requirement).

### Verified
- Hermetic block green: **smoke 173 · council 130 · live 56/0**, `scholars.js` + `grounded.js` syntax-clean, inline module syntax-checked. Live in Chrome LOW_END mobile **390×844** (`hardwareConcurrency` forced to 2): `wanderSpd:0.9, meetSpd:1.4`, residents visibly stroll the districts (≥1 clearly walking every few seconds, cumulative `moved` climbing steadily), hidden tab still freezes all motion, **0 console errors**.

## [1.50.1] — 2026-07-04

### 🩹 Hotfix — residents were frozen on mobile/low-end; they move again (just gentler)
- **Why they froze.** On a 390px phone `LOW_END` is effectively always true, and three coupled guards ganged up to *stop motion entirely*: `NPC_CFG.scriptedAmbient` was force-set to `false`, and the `updateResidents(dt)` wander branch was gated behind `!LOW_END`, so low-end devices got no wandering **and** no scripted chatter — the town looked dead.
- **The fix — motion is decoupled from LOW_END.** Locomotion is now gated on a dedicated `NPC_CFG.motionEnabled` flag (always true) plus `!document.hidden`, never on `LOW_END`. Residents keep strolling on every device; LOW_END only *eases* things — it no longer disables them. `RES_MOVE` gains LOW_END branches: slower gait (`wanderSpd 0.42` vs 1.05, within the 0.35–0.5 target), gentler `meetSpd` (0.95), tighter roam radius (5.0), longer pauses (3.5–9s), and a shorter rendezvous range (`meetMax 44`, `approachMax 24`).
- **What LOW_END now reduces (not removes).** Scripted ambient **stays on**; conversations get shorter (`minTurns 3 / maxTurns 4 / degradeMaxTurns 3`), the turn cadence slows (`gap 8–14s`), and only one conversation runs at a time (`maxConcurrent 1`). The boot `npcConfig` worker fetch may now *tighten* turns on LOW_END but never *loosen* them past the low-end cap — so the 4-turn ceiling actually sticks.
- **Preserved.** Hidden-tab freeze, visitor-chat freeze, the approach-before-talk phase, the hard 10-turn ceiling, pair cooldown, budget degradation, AI env-gating, and the building/hub/repo prompt priority are all untouched.
- **Debug + guards.** `window.__npcState()` now exposes `lowEnd`, `motionEnabled`, `scriptedAmbient`, `wanderSpd`, `meetSpd`, `gapMin/gapMax`, `maxTurns`. `scripts/smoke.mjs` (**→ 172**) swaps the old "skip wander on LOW_END" assertion for guards proving the opposite: `motionEnabled` gate present, no `!LOW_END` in the locomotion branch, a slower-but-nonzero LOW_END wander/meet speed, and scripted ambient no longer killed by LOW_END.

### Verified
- Hermetic block green: **smoke 172 · council 130 · live 56/0**, `scholars.js` + `grounded.js` syntax-clean, inline module syntax-checked. Live in Chrome with `hardwareConcurrency` forced to 2 (LOW_END path): mobile **390×844** — `lowEnd:true, motionEnabled:true, scriptedAmbient:true, wanderSpd:0.42, maxTurns:4`, **6 of 7 residents moved** (max 2.5u) over 6s, a hidden tab froze all motion (0 movers), and it resumed on return. Desktop **1280×800** (normal path) — `wanderSpd:1.05, maxTurns:6`, 5 residents moving. **0 console errors** on both.

## [1.50.0] — 2026-07-04

### 🚶 Resident NPCs come alive — they wander the districts and walk over to talk
- **Townsfolk are no longer statues.** `updateResidents(dt)` now drives real locomotion: each resident strolls a gentle ring around its home spot (district folk roam ~6.5u around the hub; 카이/Kai ambles between set plaza spots), picking a fresh waypoint, walking there with a simple leg-swing gait (`_resWalk` / `_resRoamTarget`), then pausing 2.5–7s before the next stroll. Placement, `_hubGap` building clearance, the inner-plaza/outer-ring bounds, and the walk-up 💬 reach are all preserved — a wandering resident's `nearResident` hit tracks its live position.
- **Conversations are real encounters now.** The ambient engine picks the *closest* available pair within a `meetMax` (58u) rendezvous range; if they aren't already together the conversation opens in an **approach** phase where both residents walk toward one another, and the turn-by-turn bubbles only start once they're within talking distance (~4.2u) or a 16s approach timeout — so you see two townsfolk converge in the street and chat **face-to-face**, then part and drift home. Pair cooldown (20–60s) rotates who meets whom, so the whole cast mingles over time.
- **Every guard preserved.** Movement is skipped on a hidden tab and on LOW_END phones (no background motion, no perf hit); a resident freezes while the visitor is chatting it; the one-conversation cap, hard 10-turn ceiling, ≤180-char bubbles, budget degradation, and the scripted-by-default / env-gated-AI ceiling are all untouched. `RES_MOVE` centralizes the tuning (speeds, roam radius, meet range, gait).
- **Guards + debug.** `scripts/smoke.mjs` gains a wander/rendezvous group (**+4 → 167**) asserting `RES_MOVE`, the `_resRoamTarget`/`_resWalk` helpers, the approach-before-talk phase, and the hidden-tab/LOW_END movement skip. `__npcRoutes()` now reports each resident's live `pos`, `anchor`, and current wander `target`.

### Verified
- Hermetic block green: **smoke 167 · council 130 · live 56/0**, `scholars.js` + `grounded.js` syntax-clean, inline module syntax-checked. Live in Chrome (desktop 1440×900 + mobile 390×844): all 7 residents visibly wander, a distant pair (태/Tae ↔ 린/Rin, 31u apart) walked together and conversed at **4.46u**, pairs rotated (나리/Nari↔태/Tae → 태/Tae↔린/Rin), residents resumed strolling after talking, and walk-up player chat froze the chatting resident — at **0 console errors**.

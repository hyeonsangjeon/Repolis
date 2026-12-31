# Domain model — how Repolis turns data into a city

This is the conceptual model behind Repolis: the entities, how a repo becomes a building, how the
taxi/scholars answer, and how town modes work. For the operating contract (run/deploy/verify/rules)
see [`AGENTS.md`](../AGENTS.md); for narrative see [`README.md`](../README.md).

---

## 1. Entities

| Entity | Where it lives | Notes |
|---|---|---|
| **Repo** | one object in `repos.json` | The unit of the world — becomes one house. |
| **Repo Portal target** | one allowlisted public repo projection | A target-first house and Atelier reached through `?repo=owner/repo`. |
| **Repo Route** | ordered list of 2–3 current repo canonical names | A session-authored or shared path that advances only when its next real house opens. |
| **Contribution Quest** | one bounded projection of a current public GitHub issue | An explicit-read task connected to its current repository house and exact issue URL. |
| **City / Town** | derived in `index.html` at load | The whole 3D scene built from the `repos.json` array. |
| **District** | deterministic `zoneOf(repo)` result | A topic-shaped neighborhood with a hub, board, map destination, and progress. |
| **Resident** | generated `data/residents/` profile + bounded roster in `index.html` | A townsperson bound to one public repo building, with a Starlight cottage, social life, and server-authorized Bound memory. |
| **Elder fragment** | hand-authored `data/lore/fragments.json` | A short bilingual recollection allocated only to the oldest eligible 20% of the nine-resident active roster and delivered rarely in local life contexts. |
| **Exploration state** | browser `localStorage` | Passport visits, district progress, daily Village Chronicle, Town Gazette baselines, constellation completion, and the Maintainers' Night Watch stamp. |
| **Session footprint** | current-tab memory + one instanced mesh | A short local-player walking trace; never persisted, synchronized, or derived from residents/peers. |
| **Silence Ledger** | nested `data/city-state.json` projection | A bounded dated record of long-quiet unarchived public repos, separate from archived Roots. |
| **Thirty-day Sap Ledger** | nested `data/city-state.json` projection | Up to 30 actual UTC daily owner-town aggregate entries; same-day generation replaces and missing dates stay absent. |
| **Portable town projection** | pure runtime object from normalized public repos | The foreign town's deterministic era, season, Silence Ledger, Roots, public aggregates, unknown-value boundary, and local resident directory. |
| **Scholar (NPC)** | `scholars.js` (`window.SCHOLARS`) | A named star + myth + exactly one MCP knowledge source. |
| **Taxi** | the POLARIS scholar (`kind: taxi`) | The only all-district traveler; finds a repo, drives there, knows Shared city state, and redirects household memory to that home. |
| **Grounding Worker** | `cloudflare-taxi/` (`repolis-taxi`) | Server brain: KB retrieval + in-persona chat. |
| **Council** | `council/` | Separate deterministic debate→verdict engine. |

---

## 2. The Repo object (`repos.json`)

`repos.json` is an **array** of repo objects (generated — never hand-edit). Reliable keys:

| Key | Type | Meaning |
|---|---|---|
| `repo` | string | Repo name (the house's identity). |
| `desc` | string | Description. |
| `lang` | string | Primary language. |
| `topics` | string[] | GitHub topics (drives search + category logo). |
| `url` | string | GitHub URL. |
| `home` | string | Homepage URL, if any. |
| `stars` | number | ⭐ → gold-star roof ornaments. |
| `forks` | number | ⑂ → building **width** (lot size). |
| `fork` | boolean | Is this repo itself a fork? (mirror forks are filtered out upstream). |
| `lineage` | object | Present only for a proven included public fork: canonical public `source` owner/name and `url`. It is origin metadata, not an authorship or maintainer claim. |
| `views` | number | 📈 → **garden** / fence size. |
| `visitors` | number | 👁 unique visitors → building **height**. |
| `clones` | number | ⬇ → **ornamentation** (banners, gold trim). |
| `trafficKnown` | boolean | `true` for the generated owner snapshot; `false` for public API projections where views/visitors/clones stay `null`. |
| `size` | number | Repo size (KB). |
| `open_issues` | number | Shown as a live badge on the repo card. |
| `license` | string | Shown as a badge. |
| `archived` | boolean | Archived repos remain in place as warm, gentle ruins with their identity intact. |
| `default_branch` | string | e.g. `main`. |
| `release_tag` / `release_date` | string | Latest release badge. |
| `garden` | object | Optional daily baseline for a verified public house. Stores its public repository ID, a default-branch commit SHA and a contributor count when known, an unknown-star marker when needed, and unexpired observation dates. |
| `created` / `pushed` | string | Timestamps; `pushed` feeds night-glow recency and deterministic building wear. |
| `tracked` / `first_seen` | string | When the house was "built" (drives the *since YYYY-MM-DD* note). |
| `social` / `social_custom` | string/bool | Social-preview image for the card. |
| `score` | number | Ranking score (see §3). |
| `rank` | number | Final ordering → district + house tier. |

---

## 3. Metrics → architecture (the core idea)

**The data is the blueprint.** Traffic, not popularity, shapes the city:

| Signal | Becomes |
|---|---|
| 👁 unique visitors | building **height** |
| ⑂ forks | building **width** (lot size) |
| ⬇ clones | **ornamentation** (banners · gold trim) |
| 📈 views | **garden** · fence |
| ⭐ stars | **gold-star** roof ornaments |
| 🌙 recent push · clones · views | **window glow** at night |
| 🕰 latest push | **wear**: recent (≤90d), faded (91–365d), or mossed (>365d/unknown) |
| 🪜 creation age <90 generated-clock days | bounded side scaffolding + a local newcomer voice |
| 🏛 archived | a named **gentle ruin** with moss, vines, and wildflowers |

### House gardens

The generated owner's town uses the catalog's UTC day. A new house's miniature grows in three
stages on days 0–2, 3–6 and 7–13. A published release gets a ribbon and flower basket for 14 days.
After 180 days without a recorded push, ivy climbs the facade. Archived houses keep their ruins.

The first refresh establishes a baseline. Later builds compare the same public repository with
its previous snapshot, at most 30 days old. A net star gain flowers for 7 days. A rise from zero
also gives Rin a greeting once per visit. A new default-branch commit sprouts leaves for 5 days
when the previous SHA is still among the latest 30 commits. Scheduled refresh commits are skipped.
A net gain in public non-bot contributor count earns a thank-you plaque for 14 days.

The daily workflow enables `GARDEN_CONTRIBUTORS=1` for up to 40 anonymous GitHub requests per
build, one page per eligible house. Missing baselines and recent activity trigger checks.
Incomplete, failed or full (100-entry) pages cannot establish a gain. The garden stores no
contributor identifiers or personal details. Visitor browsers make no extra requests.

### Ranking and visibility

`scripts/build_repos.py` computes `score` and `rank` from visitors, clones, forks and stars. Rank chooses the house tier
(`cabin → cottage → house → villa → manor → portico mansion`), while the client-side deterministic
`zoneOf(repo)` classifier chooses a topic district from repository name, description, topics, and language.
Every active district receives a map region, walkable hub, board, and representative repositories.

The World Tree performance path does not replace these houses with bare boxes. Full models remain available
nearby; the one-draw architectural mid LOD combines textured walls and the authored roof with a deterministic
parcel/detail mesh (plot, hedge, path, framed live windows, shutters, sills, window boxes, drainage, and the
kind-specific entrance). The far visual keeps a low-poly parcel, while its separate shadow proxy remains only
the body/roof silhouette so decorative ground geometry cannot pollute the frozen town shadow map.

Counts are **cumulative since move-in day** (`first_seen`/`tracked`), because GitHub's traffic API only
keeps a rolling 14-day window — a daily collector accumulates the lifetime totals offline.

That mapping applies only when `trafficKnown` is true. GitHub's unauthenticated public repository endpoints
do not expose visitors, views, or clones. Repo Portal and `?user=` projections leave those fields `null`;
their architecture uses stars, forks, and update recency directly. Cards, search answers, and Atelier walls
state the boundary instead of presenting derived values as observed traffic.

---

## 4. Data pipeline

```
github-traffic-monitor (private, daily)        Repolis (public)
  └ cumulative traffic → data/logs/*.csv ──┐
                                           ├─▶ .github/workflows/refresh.yml (daily)
  gh api: owner's public repos (+ committed forks and bounded public source lookup) ─┘  └ scripts/build_repos.py
                                                         ├─▶ repos.json ─────────────────────┐
                                                         ├─▶ data/city-state.json ───────────┤
                                                         ├─▶ data/residents/index.json ──────┤
                                                         ├─▶ data/residents/{safe-slug}.json ┤
                                                         └─▶ generated Worker registry ──────┴─▶ index.html / Worker

  hand-authored data/lore/fragments.json ─ strict validator ─▶ active-roster elder allocation
```

- Only **public** repos appear (created repos + forks you actually committed to; mirror forks skipped).
- Only those included forks receive a bounded parent/source lookup. Private, deleted, inaccessible, self,
  malformed, or non-GitHub sources fail soft to no `lineage` field.
- Both outputs are generated together; `data/city-state.json` is validated against
  `data/city-state.schema.json` and fixture-tested before the refresh can commit.
- The daily Action commits `chore: refresh` to `main` — **always rebase before pushing** (see AGENTS.md rule 2).

### 4.1 Deterministic city state

`data/city-state.json` records the city's public, reproducible time state:

- `era` is founded on the oldest public repository creation date. The daily workflow injects its UTC
  run day as `as_of`, so quiet repositories continue to age; local builds without that explicit input
  fall back to the newest reproducible public source timestamp.
- `season` compares repositories pushed in the latest 30-day window with six preceding 30-day
  buckets. Sparse histories use the recorded recent-active share fallback. The value is one of
  `spring`, `summer`, `autumn`, or `winter`, with its inputs and reason stored beside it.
  The World Tree displays this activity record. Separately, `visitSeasonDefaults` uses the
  visitor's local month at page load for the scenery. Winter (December–February) starts with
  snow. Spring (March–May), summer (June–August) and autumn (September–November) start clear.
  From December 21 through 27 on that same local calendar, winter decorations include
  the Christmas lights and gifts. Choosing another season hides them until winter returns.
  Manual weather and decoration choices last for the page visit and leave the record unchanged.
- `silence` is a nested `repolis.silence-ledger` v1 projection scoped only to unarchived public
  repositories. It records the UTC city reference date, fixed `[365, 730]` day thresholds,
  repositories with and without a valid latest public push date, inclusive counts at each threshold,
  and at most one longest-quiet repository. Elapsed days compare UTC calendar dates and clamp future
  signals to zero. Longest-quiet ties sort by elapsed days descending, then repository name
  case-insensitively and finally exactly ascending. Invalid or missing dates count only as
  `without_push_date`; an empty scope produces zero counts and `longest: null`.
- `stats` contains only aggregates defensible from the current public catalog. Complete commit
  history is unavailable, so `commit_history.total` stays `null` rather than being estimated.
- `last_sap_flow` is that explicit UTC batch day or, for local fallback builds, the latest reproducible
  source timestamp. It is never an implicit wall-clock read inside the generator.
- `sap_ledger` is a nested `repolis.sap-ledger` v1 sequence beginning with the first generation after
  the feature ships. It retains at most 30 unique `reference_date` entries in ascending order and at most
  32 KiB of compact UTF-8. A rerun for an existing UTC date replaces that entry; a later date appends; the
  oldest actual entry is removed at the cap. An absent date stays absent, and the generator refuses to
  insert an unrecorded date behind the latest retained date.
- Each Sap Ledger entry records public repository and archived counts; public star/fork totals with
  known/missing repository coverage; latest-public-push coverage; repositories whose latest public push
  falls in the inclusive `[reference_date - 29 days, reference_date]` UTC window; the generated season
  and fallback flag; and same-date Silence Ledger counts for unarchived homes at inclusive 365/730-day
  thresholds. A star/fork total is `null`, never zero-filled, when any input value is missing or invalid.
- `roots` contains archived public repositories only, with active years and a one-line achievement
  derived from public metadata. It is correctly empty when the catalog has no archived repos.

The Undercroft joins those projected roots back to the current town's normalized archived repository
catalog. A spatial record exists only when town owner and repository name match and the current catalog
still marks the repository archived. It exposes the existing root text and years, current public
`created`/`pushed` dates when valid, and a canonical public GitHub URL. It does not reconstruct deleted
repositories, commit history, maintainers, or prior states, and fork count is not preservation evidence.
At most 64 records become instanced shelf/plaque/scroll sets in the walkable room; the complete Roots DOM
list remains the accessible and overflow fallback.

Fork and clone values never enter the Silence Ledger and cannot affect its counts or longest record.
That ledger is one current generated snapshot, not a commit timeline, abandonment claim, preservation
score, or statement about copies. The pure World Tree projection accepts the nested contract without
reading owner DOM, storage, the network, or the wall clock, so later public-town and daily-ledger work
can reuse the same bounded shape.

The Sap Ledger stores forks only as an allowed current public city aggregate. It never stores views,
visitors, clones, private infrastructure, issue or pull-request titles, commit messages, resident
dialogue, personal identifiers, or browser storage. Foreign public-town projections intentionally omit
`sap_ledger`; the Chronicle reports history unavailable and never substitutes the canonical owner's entries.

The owner town uses the generated artifact for a restrained static sky/fog/light palette. A foreign public
town never fetches or substitutes that artifact. After its existing explicit public-repository load, the pure
`repolis.portable-town` v1 projection builds the compatible runtime shape from the normalized payload:

- the newest valid public repository timestamp is the deterministic reference date (epoch fallback when none);
- era, season fallback, the nested Silence Ledger, public aggregates, and archived Roots follow the same
  date and tie semantics as the generated owner contract;
- daily sap flow, complete commit history, visitors, views, clones, Shared/Bound memory, owner residents,
  realtime, and grounded services remain unavailable rather than estimated;
- `?user=`, Repo Portal, and Station destinations all pass through this one post-load projection without a
  second GitHub request.

Buildings derive wear from that town's own reference date, while archived buildings preserve their footprint,
silhouette, nameplate, collision, and card identity. These effects require no additional runtime GitHub or LLM call.

### 4.2 Repository-bound resident profiles

The same daily public-data build emits one compact, schema-versioned profile per included repository.
Profiles keep only the public creation day; readers measure age against the city reference day that the
manifest alone carries. Job and personality come from bounded rules over language, topics, public
activity recency, releases, and the reported open-work count. At most three current public issue/PR titles
and four release/commit/issue/PR memories survive strict sanitization and byte caps; the city's own scheduled
refresh commits are never memories. Missing public history
stays empty with provenance rather than being invented. Archived profiles remain in data and the World Tree
Roots, but `dialogue_available=false` keeps them out of the active 3D roster.

`data/residents/index.json` is the only resident artifact fetched during owner-town boot. It contains paths,
hashes, public identity, and a deterministic nine-slot active roster; profile details lazy-load and hash-check
only when the visitor explicitly opens that resident's conversation. Missing, stale, unsupported, or fork-local
artifacts fail soft to the existing rules-based introduction and repo navigation. No resident feature calls the
GitHub API in the browser.

The active strategy deliberately reuses the existing nine named residents and binds them, in slot order, to
the nine highest-ranked non-archived repo buildings. It does **not** create one 3D character per profile.
Residents still own their Starlight cottage and porch seat, return there at night, and keep the existing social
simulation; their day/work anchor is the entrance of the bound repo building. Job color plus at most one tiny
desktop prop adds identity without changing labels, colliders, cottage batches, or LOW_END geometry.

Foreign towns do not load or copy that generated owner roster. The portable projection ranks only non-archived
houses from the normalized public payload and derives deterministic local names, jobs, personalities, greetings,
colors, props, and home bindings. Six visual slots are available on desktop and four on mobile/LOW_END. Their
profile shape contains public repository facts plus explicit `false` availability for concern titles,
Shared memory, and Bound memory; local dialogue can report open-issue counts and latest push dates but never
invent titles or household history. Realtime and the canonical grounding Worker remain closed for the visit.

The Worker imports a generated registry. The client sends only a resident id, a stable authority digest,
the bounded question, and at most six short history items. It never sends a repo name, profile JSON, Bound
memory, role, system text, or prompt. The server chooses the resident and Bound source, quotes sanitized public
evidence as untrusted data, and constructs the prompt. A question naming another repo returns a deterministic
redirect to that house before model planning. Profiles and the registry carry no build clock or day count,
so ordinary refreshes keep the authority digest and do not disable dialogue; a real Bound-source change,
including a personality crossing its push/release window, fails closed to local behavior until the Worker
registry is redeployed.

### 4.3 Elder lore and newcomer time

`data/lore/fragments.json` is intentionally hand-authored rather than generated. Its strict versioned contract
permits 10–15 short independent KO/EN lines, bounded context/tag lists, and optional variant or contradiction
groups. Runtime and CI reject HTML/control characters, instruction-shaped text, internal-service language,
duplicate IDs/lines, and oversized data.

“Active” means the existing generated `active_roster`, not all 68 public profiles. Allocation first requires a
matching non-archived manifest/profile entry and a valid public `created` date, then excludes repositories younger
than 90 days. It sorts by creation date and stable slug/id, takes `ceil(eligible × 0.2)` with a minimum of one and
maximum of the eligible count, and distributes the fragment set by stable hashed round-robin. In the 2026-08-24
snapshot, seven of nine active residents are eligible; Noa (`gotty-docker`) and Sol (`youtube-dl-nas`) are the two
elders and receive six fragments each. A missing/mismatched manifest, date, city state, or lore file yields no lore.

Delivery stays in memory for the tab: at most two fragments per session, one per elder, and one per context, after
an initial delay and global cooldown. Only an idle elder at a matching home/porch, World Tree vicinity, time,
season, or quiet context can speak. Seen fragment and variant IDs prevent repeats. There is no visitor identity,
saved timeline, transcript telemetry, model call, or production lore control. The World Tree itself remains silent.

Repository age uses the generated city reference clock (`last_sap_flow` / `era.as_of`), never reload wall time.
Young active houses get one low-poly merged scaffold draw in full LOD, folded into the existing mid-LOD detail
mesh, omitted from far LOD, and add no collider. LOW_END uses fewer scaffold parts. Archived ruins continue to
allocate their two ivy/wildflower batches only when an archived repo exists and remain dialogue-unavailable.

---

## 5. Scholars & the taxi (NPCs)

Each scholar in `scholars.js` is *a star + a myth + one MCP knowledge source*. Active scholars are drawn
in the night sky; POLARIS/VEGA/RIGEL stay around the plaza while MIRA and LYRA patrol their domain districts.

| Scholar | `kind` | Myth | Knowledge source (`ks` / `kb`) | Role |
|---|---|---|---|---|
| **POLARIS** · the Wayfinder | `taxi` | Hermes | `github-repos-mcp-ks` / `repolis-github-kb` | Finds a repo and **drives** you to its house. |
| **VEGA** · the Archivist | `msdocs` | Daidalos | `microsoft-learn-mcp-ks` / `repolis-mslearn-kb` | Answers Azure/.NET/Copilot from **Microsoft Learn**, with references. |
| **RIGEL** · the Cartographer | `deepwiki` | (Ariadne's thread) | DeepWiki MCP | Maps how a named public repo works (keyless). |
| **MIRA** · the Timekeeper | `context7` | Kairos | Context7 direct MCP | Reads current, version-specific library docs while patrolling the Library district. |
| **LYRA** · the Forgemaster | `huggingface` | Orpheus | Hugging Face direct MCP | Finds public models, datasets, and papers while patrolling the AI district. |

### How a scholar answers (two paths)

```
your question
  ├─▶ grounded path  — repo/docs question → KB retrieval via the scholar's MCP source
  │                     → answer synthesized by Azure AI Foundry gpt-5.4-mini, in your language,
  │                       WITH references (📚 참고한 문서 / Sources — a collapsible panel, default-collapsed)
  └─▶ starlit path    — off-topic / small-talk / KB miss → in-persona general chat (keyless Entra SP),
                        no repo pushed, marked "✦ how I answered · general knowledge"
```

The grounding Worker (`cloudflare-taxi/src/grounded.js`) supports two grounded paths: Azure AI Search KB
synthesis for POLARIS/VEGA, and direct public MCP adapters for RIGEL/MIRA/LYRA. Direct MCP text is treated
as untrusted evidence, optionally synthesized into the user's language, and always surfaced with references.
Off-topic chat still uses the starlit persona path.

Residents do not own MCP tools. `scholarHandoffKind()` recognizes only clear specialist intent, adds a
bilingual handoff action to resident or circle chat, and points the existing compass at the scholar's live
position. It never calls the taxi or opens the specialist chat automatically.

### Taxi search pipeline (client, in `index.html`)

```
question → ① intent agent (deterministic: landmarks, "most popular/cloned/forked/viewed", random)
         → ② inverted index over name·label·lang·desc·topics + synonyms → top-K shortlist
         → ③ ranking (name-hit ≫ token-hit ≫ substring, +topic, +popularity)
         → ④ LLM picks ONE from the shortlist (RAG) → "PICK: <repo>"
         → ⑤ remaining candidates become one-tap alternative chips
```

Three modes: **Local** (default, keyless, instant) · **WebLLM** (on-device WebGPU) ·
**🛰️ AI Foundry Live** (the Worker). Anything unconfigured → silent Local fallback.

Before any search or model path, taxi questions about a named household's memory are redirected to that repository
home; untargeted household-memory requests are refused. The server rejects forged profile/Bound payload fields and
constructs taxi prompts from Shared city state only. During physical travel, one deterministic local seasonal or
district observation may appear per ride. Navigation and observations never invoke the Worker. The generated
owner Shared/home registry is used only for an owner-town request; explicit public/portal foreign-town requests
fail closed to that town's local navigation rather than inheriting the owner's season or residents.

---

## 6. Town modes

| Mode | URL | Behavior |
|---|---|---|
| **Owner town** | bare URL | The generated owner snapshot from `repos.json`. The taxi + scholars are fully live. |
| **Plaza Direct Link** | `?view=plaza&lang=en` | Keeps a covered 1.2-second transition, then starts the existing English owner town at its plaza without the intro. |
| **Public town** | `?user=<login>` | Rebuilds the town from any public GitHub user's repos (cached in `localStorage`, stale-fallback). Cross-town taxi driving is disabled; a "go home" button returns to the owner city. |
| **Repo Portal** | `?repo=<owner>/<repo>&ref=repo-portal` | Resolves one public repo first, shows a compact proof, then opens its Atelier after one entry click. |
| **Atelier Direct Link** | `?repo=<owner>/<repo>&view=atelier&lang=en` | Keeps a covered 1.2-second initialization transition, then opens the exact English Repository Atelier without an intro, exterior-town, or auto-open chat step. |
| **Blueprint Deep Link** | `?repo=<owner>/<repo>&view=blueprint&path=<relative>&ref=blueprint` | Confirms one exact public repo/path before the existing bounded Blueprint request and restores only an exact projected node. |
| **Expanded owner town** | `?user=<owner>&focus=<repo>&ref=repo-portal` | Loads the existing public-town catalog only after explicit expansion, merges the target when needed, and opens the same Atelier. |
| **Repo Route entry** | `?user=<login>&route=<repo1>,<repo2>,<repo3>&ref=repo-route` | Confirms an ordered current-catalog route before entry, then guides the existing town one real house at a time. |

Public mode only activates for a **valid, non-owner** username; the bare URL always loads the owner city
unchanged. A valid `repo` query takes precedence over `user`, `twin`, `growth`, and repo-card hash state.

The Plaza Direct Link accepts only fixed `view=plaza` and optional `lang=en|ko`; omitted language defaults to
English. It reuses the normal owner-town start action after the same reduced-motion-safe covered transition,
adding no request, storage, scene, or alternate spawn logic.

---

## 7. The Kronos Council (separate subsystem)

`council/` is a self-contained **multi-agent debate → judge** engine, unrelated to the city build:
three peer sages (Olddoc · Livewire · Hearsay) argue, and the Chair **KRONOS** weighs claims by
`source × recency` for a **deterministic** verdict. Curated cases keep a math verdict; free-topic verdicts
are AI inference and wear a `⚡ unverified` badge. Its determinism is locked by
`node council/test.mjs` + `node council/test-live.mjs` — see [`COUNCIL_PATTERN.md`](../COUNCIL_PATTERN.md).

---

## 8. Village Chronicle

The daily Village Chronicle is a deterministic three-scene exploration loop stored in the existing
`repolisCourse` payload:

1. meet one resident who exists in the current town,
2. visit that resident's reload-stable cherished haunt,
3. discover either a metadata-related repo in their district or, for a plaza guide, a real active district.

Its seed includes the local date, public-town login, and sorted repository catalog. The payload stores
identifiers and completion keys rather than rendered text, so language switching remains live. Progress is
strictly sequential and reuses resident chat, the compass/Gitber ride, district hubs, repo cards, and the
Explorer Passport UI. It adds no AI call, backend, timer loop, or storage namespace.

---

## 9. Town Gazette

The Gazette compares a compact public-repo snapshot with the last snapshot explicitly marked read for the
same town. Canonical repo names make ordering irrelevant. It detects additions, removals, push timestamps,
positive visitor/view/clone/star/fork deltas, and release tags when the source provides them (owner data;
lightweight public towns do not fetch releases). Negative corrections are ignored.

Snapshots are local-only, capped to the five most recently visited owner/public towns, and never sent to a
backend. The comparison runs once at load. Gazette rows reuse compass navigation, while `Mark read` advances
the baseline and clears the Passport notification.

---

## 10. Town Growth Replay

Growth Replay uses only each repo's public `created` timestamp. The pure
[`assets/town-growth.js`](../assets/town-growth.js) helper deduplicates canonical repo names, rejects invalid
dates, groups houses by UTC creation year, and returns immutable cumulative milestones. Two or more distinct
birth years are required; unknown-date houses appear only in the present milestone.

The runtime hides or reveals existing house roots, animates only newly visible roots, forces the existing far
architectural LOD, and frames the visible bounds with reusable camera vectors. It adds no scene object, texture,
light, backend, recurring timer, or storage key. Closing restores house visibility, LOD ownership, camera,
fog, sky phase, player visibility, and navigation.

`?growth=<year>&ref=growth-replay` resolves to the latest real milestone at or before that year. Era postcards
capture the same visible houses and report their truthful cumulative count. Only repos that remain public
today can appear. The year is historical; house height, width, garden, ornaments, languages, topics, and all
other architecture still use **current** public metadata because Repolis does not possess historical metric
snapshots.

---

## 11. Repo Portal

[`assets/repo-portal.js`](../assets/repo-portal.js) is the pure contract for username/repository parsing,
query precedence, public repo projection, canonical share links, owner-town expansion links, and coarse
latency buckets. It has no DOM, storage, network, Three.js, or random dependency.

The runtime's target-first loader follows one bounded sequence:

1. exact owner `repos.json` match;
2. fresh 15-minute local cache;
3. one unauthenticated `GET /repos/{owner}/{repo}`;
4. explicitly labelled stale cache after failure;
5. the existing owner town as a usable fallback.

The Portal cache stores only projected public fields, uses LRU order, and is capped at 30 entries and 512
KiB. A 403/429 is not retried. The target mode creates one normal repo object, so district classification,
building construction, repo search, and Repository Atelier do not need a parallel rendering model.

The intro and GitHub Station share the parser. A repository resolves to
`?repo=owner/repo&ref=repo-portal`; entering hides unrelated proof actions and opens the bound Atelier. The
Atelier can copy the same published address, open GitHub, or navigate to an explicit `?user=&focus=`
expansion. Expansion is the only action that fetches the owner catalog before showing it.

Atelier Direct Links use the stricter `?repo=owner/repo&view=atelier&lang=en` shape; `lang=ko` is also valid,
and an omitted language defaults to English. Once the target and scene are ready, the loading cover becomes a
reduced-motion-safe portal for 1.2 seconds and invokes the existing entry path with automatic chat disabled.
The cover stays up until the interior transition owns the frame, so neither the intro nor exterior town flashes.
Extra query keys, duplicate keys, an invalid language, a hash, or a mismatched target disable automatic entry
and leave the ordinary Portal confirmation intact. The direct link adds no loader, GitHub request, storage,
scene resource, or model path of its own.

Blueprint Deep Links extend that same exact-repository boundary with fixed `view=blueprint`,
`ref=blueprint`, and one 512-byte-capped decoded relative path. The recipient confirmation starts no Tree
request. Its explicit Load action reuses Repository Blueprint's one request, validates the returned
projection's owner/repo, and restores exact DOM/3D focus only when the path exists. Missing or unavailable
paths remain unselected and never trigger guessing, crawling, or cross-repository substitution.

New Portal funnel events use a page-lifetime session ID and coarse enums only. They remove owner, repo, URL,
raw input, query text, `cityUser`, and persistent instance ID before the optional analytics sink. See
[`repo-portal-change-guide.md`](repo-portal-change-guide.md) for the full maintenance and QA contract.

---

## 12. Repo Route

[`assets/repo-route.js`](../assets/repo-route.js) is the pure URL and validation contract. A route contains
exactly two or three unique GitHub repository names, resolves case-insensitively to canonical names in the
town currently loaded, and rejects invalid, unknown, duplicate, overflow, and conflicting input. A valid
Repo Portal, focused Atelier, Growth Replay, or Twin Towns query wins instead of layering incompatible HUDs.

The builder is session-only. A card can add the house the visitor actually opened; Wayfinding can then add
other visited houses, remove stops, follow the order locally, or share one canonical URL. The recipient intro
shows the stop list before entry. Progress advances only when the current repo card opens; unrelated cards do
not skip stops. Completion reuses the existing earned Star invitation and bounded celebration.

The runtime adds no scene object, texture, light, fetch, backend, storage key, or timer. Route events are
allowlisted to entry, stop count, result, device, language, channel, and timestamp. Repository names, owner,
URL, query, session ID, and persistent instance ID do not leave through this feature's telemetry.

---

## 13. Open Source Quests

[`assets/contribution-quests.js`](../assets/contribution-quests.js) is the pure boundary between GitHub
Search data and the product. It validates the current town owner and catalog, excludes pull requests and
closed issues, requires a canonical `/owner/repo/issues/<number>` URL, trims untrusted text, caps labels, and
returns immutable projections. Ranking is deterministic: `good first issue`, then `help wanted`, then other
open issues; newer work wins within a tier. At most 50 API items are inspected, three quests are displayed,
and no repository can occupy more than two slots.

Opening Wayfinding or the Quest Board performs no request. Only **Find public quests** makes one anonymous
`GET /search/issues?q=user:<owner> is:issue is:open` request with a nine-second timeout. A successful result is
held in memory for the tab and is not refetched. Rate, network, and empty states stay inside the accessible
dialog. No login, token, issue mutation, proxy, cache, or new backend exists.

Selecting a quest closes the board and reuses the real taxi, house, and repo card. The exact GitHub issue
link appears on that card, so the journey remains city → repository → contribution rather than becoming
another issue list. Only clicking an issue link makes the existing earned Star invitation eligible; it still
waits until modal ownership clears and remains dismissible. Telemetry is limited to coarse entry, result,
count, tier, device, language, and channel values and removes all owner, repo, issue, URL, session, and
persistent instance identity.

The feature adds no Three.js object, texture, light, storage key, dependency, startup network request, or
recurring timer. Its only network work is the visitor-triggered public search.

### Issue-to-Code Scout

[`assets/issue-code-scout.js`](../assets/issue-code-scout.js) accepts only the current sanitized Quest and an
already explicitly loaded Repository Blueprint projection for the same exact owner/repo. It tokenizes the
issue title and labels, compares meaningful exact lexical evidence with existing path, basename, group, type,
and category metadata, deduplicates actual paths, and returns at most five deterministically ordered
candidates.

The Scout result is current-Atelier visit memory only. A repository rebind or Atelier exit clears it. Candidate
buttons call the existing exact Blueprint DOM/3D focus helper, so the already-bound GitHub path and Blueprint
link actions update without another request. Cross-repository or unsafe paths fail closed; generic or
zero-overlap input produces a factual no-match state with no selected path. Scout does not read issue bodies,
infer modification locations or ownership, add analytics, or claim runtime architecture.

---

## 14. Repository Atelier

Every non-library repo card can enter one lazy-created dedicated Three.js scene. The room is reused rather
than duplicated: three bounded canvas atlases redraw the History/Data, Impact/Signals, and Action walls, while
the core shape, metric artifacts, instanced architecture, path, colors, and lighting rebind from the selected
repo's current metadata. The visitor is a clone of the current Repolis chibi hierarchy with shared GPU
geometry/materials, not a separate placeholder character.

The room owns update, camera, input, and rendering until explicit exit; exterior simulation renders zero
frames during that time. Entry snapshots the exact exterior player, camera, navigation, modal, chat, and tour
state, and exit restores it idempotently.

Terminal ownership is explicit:

- **Open GitHub** is the only external action and opens a safe new tab.
- **Ask Gitber about this repo** opens the existing Local/WebLLM/grounded chat as a dark in-room panel.
- **Why this district?** renders the deterministic classifier explanation in the same panel.
- Taxi rides, scholar handoffs, and repo recommendation ride buttons are unavailable while the room owns
  interaction, so they cannot leak exterior state into the exhibition.

Entering or rebinding performs no fetch, model call, dynamic import, or backend work. Only an explicit Ask
turn may use the already selected Gitber mode.

---

## 15. Resident Agency — Shared Joy

Shared Joy is a single session-local pair state in the resident social layer. When no stronger owner is
active, a deterministic time-slice planner chooses two compatible idle residents, preferring named friends.
Persona preferences, current moods, time of day, and recent pair memory select one activity:

- a flower walk to an existing `GLOW_FLORA` patch,
- stargazing while the town's stars are visible, or
- a visit to a real rendered repo house.

The lifecycle is `go → enjoy → complete`. Participants travel to separate arrival slots, alternate scripted
bilingual lines, and reuse existing low-cost poses. LOW_END keeps the same behavior with a longer cadence,
shorter enjoyment, purposeful movement, and no arrival sparkle.

Shared Joy yields immediately to visitor proximity, repo reactions, resident/group chat, ambient gatherings,
festivals, seating, hidden tabs, or disabled motion. Travel timeout uses the same capped simulation delta as
resident movement. The state is not persisted and makes no AI, MCP, network, asset, or storage request.

---

## 16. Starlight Row — resident homes and routines

Starlight Row is a fixed civic landmark at `(130, 130)`, outside the repository rings but inside the
205-unit map and 215-unit player bounds. It contains one roster-bound cottage per resident. Shared instanced
walls, roofs, yards, doors, and windows keep the draw cost bounded; only bilingual name signs remain
individual. Cottage and sign colliders join both player collision and resident destination clearance.

Each live resident now carries two truthful anchors:

- `work`: the existing district/plaza spawn used by daytime wandering and cherished haunts,
- `home`: that resident's cottage porch in Starlight Row.

At the night boundary, free residents begin staggered collision-aware commutes home. After night, they return
to `work`. A resident already claimed by chat, Shared Joy, a gathering, festival, stroll, seat, visitor
proximity, hidden tab, or disabled motion waits until that owner releases them. At home, residents use their
own porch seat and deterministic sectors of the shared green, keeping the neighborhood social without
stacking. The schedule is session-local and deterministic; it adds no model, MCP, backend, or saved state.

The landscape is part of the same bounded quarter model. Each home receives resident-coloured instanced
flowers, hedges, and stepping stones. The central green contains a raised shared flower bed and visual-only
lanterns. Instanced broadleaf/cypress trees and shrubs form a perimeter with a deliberate entrance gap toward
town. Tree and home colliders share `RES_QUARTER_COLLIDERS`; overflow repository slots reserve the full
42-unit landscape clearing. LOW_END reduces counts rather than removing the garden structure.

Cottage identity is also deterministic. `RES_HOME_STYLES` maps residents to hip, gable, or hex roofs and
optional window boxes, canopies, and chimneys. Walls remain one instance batch; roofs use three batches;
shutters, transoms, boxes, canopies, posts, chimneys, and finials each use at most one additional batch.
LOW_END preserves roof/shutter/transom/box identity but omits the four optional exterior batches.

The quarter is reachable through Gitber landmark intent and GitHub Station, appears as `🏘️` on the world
map, and awards the local-only `homes` Explorer Passport stamp.

### Three friends on a walk

In the original owner town, Rin, Nari and Vega can continue their opening conversation on foot.
The existing `starlight` request carries only the language and street setting. When enabled, Foundry
provides three turns and action hints. Offline play uses a local exchange. The hints help choose who
leads the first walk. Automatic follow-up outings use local decisions and authored Korean or English
dialogue. An explicit consultation in the post office can choose a destination as described below.
There is no background model loop.

The friends meet at distinct stops, wait briefly for a trailing visitor and turn to face each speaker.
They yield to a personal chat, an episode or a ride. Once free, they can visit a house with verified
garden news or follow a weather or time-of-day cue. The public event day distinguishes two releases
at the same house. A first star needs a confirmed garden transition. No additional GitHub request
is made. Direct repository links and other people's towns skip this routine.

**Try the reunion.** Finish *The House Without Stars*, choose a lamp, book or sign, then return
on a later local day in the same browser. Stay in the plaza until the invitation. Open **Three friends
on a walk** in the menu for directions. After a stop on the starry path, Nari leads the group back
to the lamp, Rin to the book, or Vega to the sign. The trip requires a matching keepsake and note
from the previous visit. Reopening the page on the same day does not count as a new day.

The local notebook (`repolis.trio.v1`) retains up to 14 calendar days of encounters and 12 recent
events. It stores day labels, actor IDs, event types and optional public house slugs and event days.
No chat text or player identifiers are stored. Denied storage falls back to page memory. Clearing
the notebook leaves the separate Starless keepsake intact. The menu shows the latest three events.
In debug mode, `window.__trioWalk()` exposes the current stage, plan, participants and notebook snapshot.

### The Seventh House

Open **Menu → The Seventh House → A letter from Rin** in the original town. The title refers to
stories beyond the six slots on a GitHub profile. The game does not read anyone's pins or infer
which project ranks seventh.

1. Read the clue locally or ask the three friends to choose one. The ledger offers up to three
   different clues from rendered public houses with zero stars. A clone or view count must be known,
   tracked and positive. A release tag or a valid creation date can also identify a house. Clones
   can include automation. Opening mail fetches no extra GitHub data.
2. Match the clue, walk or take Gitber to the gate, then tap the envelope to hang a lantern.
   This changes the local scene only. It never writes a GitHub star. The friends come to visit.
   On a later local day their reply invites you back. If they went alone, the reply is still usable.
3. **Garden dispatch** uses the existing house news feed, including the public source day.
   It prefers a familiar lit house among events of the same kind. A first star requires a recorded
   transition. The news changes on catalog refresh, without a polling timer.
4. Open a friend's invitation or visit Rin and Nari on Starlight Row and Vega at the observatory.
   The chosen bookmark, flower or constellation appears in the room and changes the next greeting.
   Each heart represents one distinct shared activity with that friend (walk, light, room).

After you solve the address, a Foundry consultation reveals three final votes. The game
uses each friend's action to select a clue. Two matching votes win and Vega settles a
three-way tie. The [lantern](../assets/seventh-lights.js) carries the winning supporters'
seals, a quill for Rin, a leaf for Nari and a star for Vega. A local choice or an old
save shows only the guide. The optional ballot stores three clue types in speaking order.

### The next walk

Choose a keepsake indoors, return to town and tap the invitation or open the post office.
The friends walk to a [meeting place](../assets/seventh-walks.js) and talk there. Follow
the compass to join them. Completing a walk with the group marks that keepsake for the day.

| Host | Keepsake | Meeting place |
|---|---|---|
| Rin | Train ticket / pressed petal | Station / library |
| Nari | Daisy / poppy | Rain Garden / Acorn Park |
| Vega | Cat / bluebird constellation | Observatory / Starlight Row |

On the next local calendar day, a companion from the previous day can approach the
traveller in the square. An unfinished delivery takes priority. A first star, new
contributors or a release at yesterday's lit gate can take the friends back there.
The invitation checks the catalog's dated garden signals and ignores older news.
The [paper ornaments](../assets/trio-celebration.js) appear during the gathering and
are released when it ends. Missing a celebration leaves it available through the post
office. These walks, greetings and gestures run locally without additional model calls.

The `repolis.seventh.v1` record holds up to three local lamps, three completed reunions, 24 activity
stamps, 12 read markers and one route. The game ignores records older than 14 local calendar days,
unrecognized choices, and addresses outside the current catalog. Storage failures fall back to this
page. **Clear notebook** also erases this record. The original episode keeps its separate keepsake.
No generated dialogue, user text or visitor identifiers are recorded here.

The [room module](../assets/seventh-rooms.js) loads on first entry. One room uses the town renderer
while the exterior simulation and rendering pause. Closing the room releases the room's resources
and preserves the town camera and residents. Use `window.__seventh()` under `?dbg` to inspect the
route, remembered items, active gates and return visit. The local Chrome runner supports
`FIRST_VISIT_GROUP=seventh` with [the usual setup](first-visit-evidence/README.md).

### Starlight Post

Board at **Town · visits → Starlight Post** or at the Petite Venise landing in the
original town. The regular ferry stays available as a separate ride. Pick a friend
and tap or swipe over the three river stars in order. The keyboard shortcuts are
1–3 for a friend and Enter or Space for the next star. The first letter chooses
the constellation and the stamp on the PNG postcard. Rin brings a mailbird,
Nari a daisy and Vega a ginger cat. Tap a star in the finished constellation to
turn it gold, or focus the constellation and press Enter to cycle through its
stars. The selected star appears on the postcard for this viewing.

Before saving a postcard, you can write a line of up to 32 characters in the
caption field. Leave it empty or use the reset arrow for the original line.
The draft stays on the boat while you view the sky or open Letters. Replaying
the voyage or leaving the boat clears it. Only the downloaded PNG retains it.

The [address picker](../assets/mail-route.js) uses three distinct public houses
already built in town. It checks each friend's lit gate from The Seventh House
first, then favours zero-star projects. A tracked clone count, tracked view count,
release tag or creation date supplies each clue. Traffic requires a known positive
count. The numbers describe recorded events and do not identify visitors.
The dialogue is authored in Korean and English. The trip makes no model calls,
sends no mail and never changes GitHub.

After three deliveries open **Letters** on the boat or **Three replies** in town.
Choose an address for walking directions or its cab for a ride. At each gate, open
the reply and stamp it. Three postmarks unlock the floating lanterns. A replay
keeps stamps for unchanged friend and address pairs. One completed route lives in
page memory until reload or notebook reset. Only an explicit save exports a picture.

The [night scene](../assets/mail-scene.js) loads on demand, uses the existing renderer
and releases its own resources on exit. Reduced motion uses still frames between actions.
In `?dbg`, inspect `window.__mailBoat()` and `window.__mailReplies()`. Run
`node scripts/test-mail-route.mjs` for state transitions and `FIRST_VISIT_GROUP=mail`
with the [local browser runner](first-visit-evidence/README.md) for the playable route.

### Lagoon Games

Choose **Town · visits → Lagoon Games** or use the second departure at the
Petite Venise landing in the original town. Step off the ferry first. The pier
opens onto a wider canal with room to play. The ordinary ferry, Starlight Post
and the games share the landing and keep separate progress.

| Game | How to play | How to earn a stamp |
|---|---|---|
| Fishing | Pick a spot with 1–3 or tap it. Cast and wait for the bite. Hold the button or Space to reel. Release when the line tightens or the fish pulls hard. Reel again before too much slack builds up. | Catch and release one fish. Each spot has two species. Later stages add sudden dives, a false dip and a final pull. |
| Rowing | Pick Nari for solo play or share one screen. Match the gold arrow. In a duet use A/D and ←/→, or touch both sets of paddles together. The pace picks up after good strokes. Follow the arrow past floating logs in stages 4 and 5. | Make seven good strokes in eleven beats. Both players must press the indicated direction within 300 ms of one another. A wrong turn costs one beat. |
| Stars | Choose with a tap or 1–4. Follow the star patterns and identify a constellation, figure, member star or chart abbreviation. | Get at least two thirds right, starting with two of three. |
| Moon | Use the same four controls. Explore the phases after a reveal. Later questions ask about earlier and later phases and eclipse alignments. | Get at least two thirds right, starting with two of three. |
| Birds | Check the portrait and scarf. Tap an island or press its number (1–7). Each correct guess can bring another bird to the flock. Watch again repeats the same flight. | Find the bird in at least two of three flights. Each flight has a different target. |

Each sky round draws three to seven questions without repeating the correct
subject. The [quiz](../assets/lagoon-sky-quiz.js) has 120 combinations of
20 illustrated constellations and six tasks. The Moon bank has 64 phase
and time-step combinations plus two eclipse questions. These are learning
diagrams with north up on the Moon, independent of date and location.
See the [IAU constellation list](https://iauarchive.eso.org/public/themes/constellations/),
[NASA on Moon phases](https://science.nasa.gov/moon/moon-phases/) and
[NASA on eclipses](https://science.nasa.gov/eclipses/types/).

Open **Album** to pick a game or a fishing spot. Collected fish swim by the
pier. Tap the whale to greet it. All five stamps unlock **Starwhale Night**
and an optional PNG postcard with a line of up to 32 characters. The picture
and message stay out of the album and the network. Only the Save button
starts a download.

The [album](../assets/lagoon-book.js) keeps five stamps, five best scores and
six species IDs in this tab's `sessionStorage` under `repolis:lagoon:v1`. If
storage is unavailable, it uses page memory. Rowing partners share one screen.
The five minigames make no model calls. Anonymous filming omits both departures.

Open the pace button at the pier to choose **Standard**, **Challenge** or
**Practice**. Standard and Challenge each have [five stages](../assets/lagoon-levels.js)
per game. Win to unlock the next stage or choose an unlocked one in the pace
menu. Clear stage 5 to earn a crown on that game. The device keeps
up to 50 best stage ratings and six longest released fish in `localStorage`
under `repolis:lagoon:courses:v1`. A recorded length restores that fish to the
album on the next visit. Weight is a fictional estimate from length. Practice
replays stage 1 without changing the album, streaks, records or lanterns.

Standard and Challenge each have their own [win streak](../assets/lagoon-streak.js)
in this tab. Three consecutive wins earn a golden or coral captain’s hat for
the whale. A loss resets that streak and the hat stays unlocked. Challenge
tightens fishing and rowing timing, allows a single guess on each sky
question and speeds up the birds. A win in either mode lets you send a
lantern bearing that game’s stamp. **Only Standard stage 1** enters the daily
rankings so longer quizzes and harder courses keep separate scores.
Rowing partners share stage progress on the device. Solo and duet results
use different daily boards.

Open the trophy at the pier or **Daily rankings** after a win. Each board
starts fresh at midnight in Korea. Stamps and the album keep their own
lifetimes. A win counts on the day it finishes.

| Board | Higher place | Tie breaker |
|---|---|---|
| Fishing | Longest catch | More stars |
| Rowing, separate 1P and 2P boards | More perfect strokes | Longer streak |
| Stars and Moon, separate boards | More correct answers | More correct on the first try |
| Birds | More birds found | Fewer replays, counted up to 99 |

The [device log](../assets/lagoon-records.js) keeps up to ten wins per
board for the current day in `localStorage` under `repolis:lagoon:daily:v1`,
with a memory fallback. Open the board or tap Refresh to read the shared
top ten and your own place. **Post best** sends your best for that board
using a random daily browser token and a two-number score. Each browser
has one public place per board, including the duet. Equal records share
a place. The room assigns numbers for temporary nicknames. It never needs
your avatar name, GitHub login or postcard text to rank scores.

Only the [Cloudflare world room](../cloudflare/README.md#todays-lagoon-rankings)
offers this optional extension. Without a compatible connection you see
device scores. Reconnecting never publishes them automatically. Scores are
self-reported and checked against [game limits](../assets/lagoon-ranking.js).

Escape pauses or resumes play. The back arrow returns to the pier and the
exit button returns to town. Switching tabs pauses the round. Reduced motion
gives the player manual control of the bird flight, a longer bite window and
up to 28 seconds for rowing with a 500 ms duet window. Standard rowing
without reduced motion takes up to 20 seconds. The [lagoon](../assets/lagoon.js) borrows the existing renderer,
pauses the exterior and releases each game's scene and controls on exit. In
`?dbg`, inspect `window.__lagoon()`. Run `FIRST_VISIT_GROUP=lagoon,mail` with
the [local browser runner](first-visit-evidence/README.md) to check both routes.

### Lantern Relay

Choose **Town · visits → Lantern Relay** in the original town or tap the
whale boat by the Petite Venise bridge. The pier and Lagoon Games both have
a shortcut. Ask Gitber to take you to the night market to reach the dock.
Light seven different houses during a week starting Monday at midnight in
Korea. You can finish in one visit or spread the deliveries across seven nights.

- **Send a light** lets you make a three-part signal. Repeat it from memory
  on the same screen or put it on a boat for someone else. **Take a boat**
  fetches the landing, the shared lights and a reply if your boat arrived.
  A boat can wait through the day after launch. Daily rankings reset separately.
- **Locks** pairs a navigator who reads the chart and a pilot who steers.
  A mistake repeats that gate. Five gates light a house. Nari can guide one
  player through the same signs. The [shared room](../cloudflare/README.md#lantern-relay)
  handles postal deliveries and two-device wins. Solo lights stay on the device.
- **Ask the trio** uses local notes, earlier deliveries, game stamps and
  public activity. An explicit consultation on a configured town can use
  the existing Seventh House Foundry ballot. It shares that feature’s
  two starts per page and sends only language, weather or time, broad public
  cues and a recent-event category. The trio records personal deliveries.
  Another visitor’s delivery can light the street without adding a personal visit.
- The [seven addresses](../assets/lantern-season.js) point to public houses.
  Where traffic data is available, clone counts control up to three lit windows
  and views help grow up to six flowers. Recent activity adds an accent.
  A missing address keeps its place in the story without a route or invented
  traffic. A lantern does not award a GitHub star or change a repository.
- **Starwhale walk** is under the seven-light meter. Pick a lit house,
  walk or ride to the garden gate and open its letter. The first letter
  unlocks a little whale that can follow you on foot. Toggle it in the
  letter or on the walk list. Opening a letter records a weekly mark on
  this device, including at a house lit by others. It never creates a
  personal delivery. The walk clears with Monday’s new lights.
- **Stroll** visits the bakery, carousel, flower boat, lighthouse and stalls.
  When all seven lights are on, the whale returns. **Watch in town** follows
  it from the canal to the plaza. Reduced motion holds the view still.
  Tap to return early. The parade selects *Seven Little Lights* when sound
  is enabled and the player has not chosen to repeat a single track.
- **Album** holds one optional local picture per day for this week and
  the previous week. Each JPEG data URL is capped at 210,000 characters.
  Retaking a picture needs confirmation. You can choose a cover and leave
  pictures out of the print without deleting them. Last week’s album can
  be printed through Sunday. Older records clear on the next album read.
  The print selection and caption of up to 32 characters stay out of storage.
  Local week, journal and receipt keys use the `repolis:lantern:` prefix.
  With storage blocked, progress lasts for the page. Clearing the friends’
  notebook also clears the device’s week, pictures and receipt. The shared
  room retains its anonymous lights until the end of the week.

### Fountain Square at the turn of the year

Tap the fountain from nearby or send a heart by the water. Two visitors who
exchange hearts within four seconds light up a second heart. The lights
use one fixed point buffer shared with the [year show](../assets/year-turn.js).

The celebration uses Korea Standard Time. On December 30–31 and January 1–3,
**Town · visits** offers a short fireworks view and a seasonal postcard.
A tap or Escape restores your camera and time of day. Outdoors, the last ten
seconds of December 31 count down to midnight. January's first three days
also have a short hourly show near the fountain. The passport keeps just
the latest New Year stamp on the device. Reduced motion skips automatic
bursts and holds the manual composition still.

### Life by the canal

In the original town, open **Town · visits → Journal & Workshop**. Expand a
name for memories or listen to the friends, then follow their walk. Find
**Rémi’s workshop** on the map, ask the taxi or tap the mechanic beside the
mint bicycle on the west bank of Petite Venise. Direct repository, portable
town, replay and anonymous filming entries skip this feature.

The [day planner](../assets/resident-plans.js) has four shifts beginning at
00, 06, 12 and 18 KST. Rin fills the journal, Nari tends the canal garden,
Vega charts stars and Rémi looks after the lights. Their progress, a recent
partner, time of day and fresh events affect who proposes an outing. Rain
or snow in the device simulation can postpone an outdoor plan once. After
that the friends can meet indoors. A kept promise raises a pair’s bond up to
ten and advances planting or garlands up to three times each. Travelling,
talking to a visitor and existing story invitations can delay the 3D walk.

* The [town clock](../cloudflare-taxi/src/town-clock.js) saves a public
  SQLite edition for the original town. It samples dated house activity and
  recent public PRs, including merges. Only scheduled work can advance it.
  Server time does not assume the weather on any visitor’s screen.
* Each browser can read that edition. A manual conversation or inspection
  affects that device for the current shift. The next shared edition takes
  precedence when available. The [daybook](../assets/town-daybook.js) can
  simulate up to 28 missed shifts offline without replaying model calls.
  The local key `repolis:canal:daybook:v1` contains the bounded plans and
  a device-only flag. Clearing the friends’ notebook clears that key. When
  storage is blocked the current page retains the plans.
* A save holds at most four memories per resident, eight newspaper entries
  and eight public signals. Memories and articles age out after 30 days,
  signals after seven. The board holds links, PR titles and live lines in
  page memory. The saved record can include a public slug and PR number.
* [Rémi’s board](../assets/remi-briefing.js) groups today's PR sightings
  with yesterday's entries by public house and number. A sighting date
  records a patrol. A merge date follows GitHub's merge time. Choosing
  **Changes** makes an anonymous GET for that one public PR. The board
  shows its title, state, file count and line totals in the current view.
  This action uses no AI calls and stores no response.
* The workshop checks up to five recently updated open PRs for the chosen
  public house. It distinguishes verified Dependabot PRs and reads check
  runs and status contexts for each head. The button allows three manual
  attempts per page. The server enforces the weekly model budget. GitHub
  reads are read-only. A missing result never means all checks passed.
  See the [Worker guide](../cloudflare-taxi/README.md#rémi-and-the-town-clock)
  for agent verification, the scheduled patrol and fallback behavior.

### The canal paper and a visitor’s walks

**Town · visits → Journal & Workshop** opens three tabs. In **Journal**,
the time of day in the scene sets the residents’ habits. Try a morning visit
for tea or a late walk for a porch nap. Weather can send a reader indoors.
A worried mechanic, a friend saving half a roll and a postponed outing draw
on the same public schedule. The schedule runs on Korean time. A conversation
or a journey can interrupt a habit.

**Enable** in the journal turns on the optional [walk notebook](../assets/friend-book.js)
for this browser. Pick a name, choose a subject and walk now or agree to meet
tomorrow. The invitation lasts seven days from the next KST midnight. Walk
close enough to hear the friends at their destination to keep the appointment.
Rémi recommends a route while Rin, Nari and Vega take the walk.

The notebook keeps at most 24 entries for up to 42 KST days. Opening or
using the book prunes expired entries. A record contains a resident, day,
activity, subject and sometimes a public house name. A local keyword match
can remember a conversation topic. The notebook stores no chat text and
sends no entries to the Worker, chat prompts or newspaper. **Turn off & erase**
removes `repolis:canal:friends:v1`. If local storage is unavailable the notes
last for this visit. The daybook, letters and passport have separate lifetimes.

**Gazette** shows up to five [articles](../assets/village-dispatch.js) based
on the last seven days of public signals. Open a source on GitHub, follow
the map to its house or join the reporters. A shared morning edition can
carry an editorial choice made by the three Foundry agents. The captions
identify dialogue staged locally from those choices. A device edition
works offline and needs no model calls.

One signal plants a bud. A first star, contributor thank-you, merge or
release counts twice. At two points the flowers open and at three the
lanterns light up. The same pull request counts once across inspections
and a merge replaces earlier sightings. A gate can have up to three flower
tiles and two window boxes. The workshop displays the most developed boxes.
These decorations reflect recent activity and fade as the news ages.

### Rin’s Way Home

Open **Rin’s Way Home** in the journal or post office. Rémi looks for a
house with zero stars and observed clones, falling back to recorded views.
The clue makes no claim about the number of people or the profile’s actual
pins. An existing delivery takes priority. The friends wait for verified
evidence if no eligible house is available.

Walk or ride with Gitber, open the envelope at the gate and hang Nari’s
flower or Vega’s stars. That choice changes the scene, the conversation
at the gate and the return letter on a later KST day. The story uses local
dialogue and the existing Seventh House letter book. The visitor can
replay the light show or leave it early. Reduced motion holds a still view.

### Anonymous filming

In the original town select **Town · visits → Film anonymously · restart** or load
the exact query `?film=1`. This starts a fresh local take. Houses have aliases,
other visitors are absent and only the three friends' local dialogue is captioned.
The envelope button starts an isolated version of Rin’s Way Home. It shows
the type of evidence, hides exact traffic counts and uses a house alias.
The opening shot follows the group until manual input. With reduced motion, frame it
manually from the start. Drag to turn, move with WASD and leave with the close button
or Escape. The take uses separate in-memory notes and does not record video.

Use fullscreen or crop to the game viewport before recording. The page cannot hide
the browser address bar, tabs, notifications or recording overlays. Check the final
frames, audio, metadata and file name separately before sharing a recording.

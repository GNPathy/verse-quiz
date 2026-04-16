# 🏗️ Verse Explorer — Modular Architecture Design

> **Status:** Proposal — iterate before implementing  
> **Problem:** With 6–7 verses, a single bug fix (e.g., hint censoring, footer) requires editing every `index.html` and doing a separate `git push` for each repo.

---

## The Core Problem

```
Current state (spaghetti):
┌─────────────────────────────────────────┐
│  geography-quiz/index.html  (950 lines) │  ← bug fix here...
│  time-quiz/index.html       (942 lines) │  ← ...must copy here...
│  science-quiz/index.html    (940 lines) │  ← ...and here...
│  bio-quiz/index.html        (938 lines) │  ← ...and here too. 😩
└─────────────────────────────────────────┘
4 git repos × N bug fixes = chaos at scale
```

---

## Proposed Architecture: Monorepo + Shared Engine

### Key Principle
> **Shared code lives once. Verses provide config only.**

```
Desired state:
┌──────────────────────────────────────────────────┐
│  verse-quiz/  (ONE git repo → ONE GitHub Pages)  │
│  ├── shared/                                     │
│  │   ├── verse-engine.js   ← ALL game logic      │
│  │   ├── verse-styles.css  ← ALL shared CSS      │
│  │   └── verse-footer.js   ← footer generator    │
│  │                                               │
│  ├── Geography/                                  │
│  │   ├── index.html        ← ~80 lines (config)  │
│  │   ├── data/questions.json                     │
│  │   └── about.md                               │
│  │                                               │
│  ├── History/                                    │
│  │   ├── index.html        ← ~80 lines (config)  │
│  │   ├── data/questions.json                     │
│  │   └── about.md                               │
│  │                                               │
│  └── Science/  (new verse — just add a folder)  │
│      ├── index.html        ← ~80 lines (config)  │
│      └── data/questions.json                     │
└──────────────────────────────────────────────────┘
```

**Fix a bug once → push once → all verses updated instantly.**  
**Add a verse → create a folder → write a config → done.**

---

## What Goes Where

### `shared/verse-engine.js` — The Engine (~800 lines, written ONCE)
Contains ALL logic currently duplicated across verses:
- `drawPizzaBank()` — pizza rendering
- `fetchDynamicContext()` — Wikipedia hints + background
- `useHint()` — hint interaction
- `showQuestion()` — question rendering + keyboard nav
- `endRound()` — confetti, score display
- `renderHighScores()` — leaderboard
- `saveHighScoreAndEnd()` — localStorage save
- `startGlobal()` — OpenTDB API fetch
- `startLocal()` — offline DB fetch
- `startRound()`, `forceNextQuestion()`, etc.

### `shared/verse-styles.css` — Shared CSS (~180 lines, written ONCE)
Everything currently in `<style>`:
- `:root` CSS variables
- `.glass-panel`, `.mode-btn`, `.ans-btn`, `.sub-btn`
- `.pizza-pie` (with `@property --eaten`)
- `.flag-img`, `.initials-input`, `.btn-main`
- Mobile media queries

### `shared/verse-footer.js` — Footer Generator (~30 lines)
Dynamically renders the two-row footer based on which modules exist, automatically marking the current verse as active and others as links.

---

## What Stays In Each Verse's `index.html` (~80 lines)

Each verse's `index.html` becomes a **pure config file** — no logic:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>TimeVerse Explorer</title>
    <link rel="stylesheet" href="../shared/verse-styles.css">
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/..."></script>
</head>
<body>
    <!-- Shared HTML shell injected by engine -->
    <div id="app-root"></div>

    <script>
    // ── THE ONLY THING THAT CHANGES BETWEEN VERSES ──
    const VERSE_CONFIG = {
        name: "TimeVerse Explorer",
        emoji: "🕰️",
        byline: "Power your curiosity journey, one History question at a time",
        storageKey: "timeVerseHighScores",
        opentdbCategory: 23,
        feedbackEmail: "gaunt.apps@gmail.com",

        // Area 2: Visual Challenge DB (instead of flags)
        visualDB: [
            { a: "Colosseum", img: "...", opt: ["Colosseum", "Pantheon", ...] },
            { a: "Taj Mahal",  img: "...", opt: [...] },
            // ...
        ],

        // Area 3: Category grid labels
        regions: {
            "World": ["Wars", "People", "Events", "Inventions", "Culture"],
            "USA":   ["Wars", "People", "Events", "Inventions", "Culture"],
            "India": ["Wars", "People", "Events", "Inventions", "Culture"]
        },

        // Area 3: Display labels (optional override)
        subCategoryLabels: {
            "Wars": "Wars & Conflicts",
            "People": "People & Structures",
            // ...
        },

        // Search context suffix for Kiddle
        searchSuffix: "history facts",
    };
    </script>

    <script src="../shared/verse-engine.js"></script>
    <script src="../shared/verse-footer.js"></script>
</body>
</html>
```

---

## GitHub → GitHub Pages Migration

### Current (fragmented):
| Repo | URL |
|---|---|
| `GNPathy/geography-quiz` | `gnpathy.github.io/geography-quiz/` |
| `GNPathy/time-quiz` | `gnpathy.github.io/time-quiz/` |

### Proposed (unified):
| Repo | URL |
|---|---|
| `GNPathy/verse-quiz` | `gnpathy.github.io/verse-quiz/Geography/` |
| *(same repo)* | `gnpathy.github.io/verse-quiz/History/` |
| *(same repo)* | `gnpathy.github.io/verse-quiz/Science/` |

**One repo. One push. All verses.**

> ⚠️ **Migration impact:** The old URLs (`geography-quiz`, `time-quiz`) would break. Need to either:
> - (A) Add GitHub redirect pages in the old repos pointing to new URLs, OR
> - (B) Rename the new repo to something that preserves one of the old URLs

---

## Migration Plan (When Ready)

### Core Migration Requirements
1. **URL Preservation:** The current URLs for both Geography (`https://gnpathy.github.io/geography-quiz/`) and Time/History (`https://gnpathy.github.io/time-quiz/`) **cannot change**. We will achieve this via redirect stubs in the legacy repos to ensure a seamless experience.
2. **Simplified Backend Architecture:** The backend structure on GitHub must be incredibly simple and easy to scale. Building new verse-quizzes (like FunVerse) should only require a lightweight configuration file and a data file, with absolutely no duplicated game logic.
3. **Immediate Priority:** Launch "Fun-Verse" for your grandson before the end of the month as the primary test case for this new simplified architecture.

### Execution Steps
1. Create `GNPathy/verse-quiz` repo on GitHub
2. Extract shared engine from `Geography/index.html` → `shared/verse-engine.js`
3. Extract shared styles → `shared/verse-styles.css`
4. Slim down `Geography/index.html` to config-only
5. Validate Geography fully works
6. Slim down `History/index.html` to config-only
7. Validate History fully works
8. Enable GitHub Pages on `verse-quiz` repo (from `main` branch `/root`)
9. Add redirect stubs to old `geography-quiz` and `time-quiz` repos
10. All future verses = just a new folder + config file

---

## 3. The Three-Area Lobby — Formal Definitions

Every module uses the same three-pillar lobby. Each area now has a **formal name** used consistently across all code and documentation:

| Area | Formal Name | Source | Planning Effort |
|---|---|---|---|
| **Area 1 (Left)** | 🌐 **Dynamic Global Trivia** | OpenTDB API (live, infinite) | ⭐ Trivial — just change category ID |
| **Area 2 (Middle)** | 🖼️ **Visual Area** | Curated offline `visualDB` array | ⭐⭐⭐ Medium — must find visual hook per subject |
| **Area 3 (Right)** | 📂 **Static Area** | `data/questions.json` (offline) | ⭐⭐⭐⭐⭐ High — requires 375–750 authored questions |

### Area 1 — 🌐 Dynamic Global Trivia
- Powered by **OpenTDB API**. Infinite replay value. Zero content authoring required.
- Difficulty maps: `novice → easy`, `intermediate → medium`, `expert → hard`.
- **Only change needed per verse:** update the OpenTDB `category` ID.

| Module | Category | ID |
|---|---|---|
| GeoVerse | Geography | `22` |
| TimeVerse | History | `23` |
| SciVerse | Science & Nature | `17` |
| BioVerse | Science & Nature | `17` |
| FunVerse | General Knowledge | `9` |

### Area 2 — 🖼️ Visual Area *(Medium planning effort)*
- The **creative heart** of each verse — must identify a compelling visual hook unique to the subject.
- Must be decided **before development starts** for each new verse.

| Module | Visual Hook | Source |
|---|---|---|
| 🌍 GeoVerse | Flag Challenge | Live RestCountries API |
| 🕰️ TimeVerse | History's Mysteries (monuments, portraits, empire maps) | Offline curated `visualDB` |
| 🌌 SciVerse | TBD (e.g., "Name this Element" / organism identification) | TBD |
| 🧬 BioVerse | TBD (e.g., anatomy diagrams / microscope slides) | TBD |
| 🥳 FunVerse | TBD (e.g., logo quiz / pop culture images) | TBD |

- Visual DB must contain **≥10 entries** to guarantee 2 unique rounds.
- Images must be sourced from Wikimedia Commons or other permissive licenses.

### Area 3 — 📂 Static Area *(Highest planning effort)*
- Requires authoring `data/questions.json`. No shortcuts.
- **Minimum viable scale:** 3 Regions × 5 Sub-categories × **10 questions** = 150 (testable, 2 rounds)
- **Good scale:** 3 Regions × 5 Sub-categories × **25 questions** = 375 (solid variety)
- **Target scale:** 3 Regions × 5 Sub-categories × **50 questions** = 750 (long-term goal)
- Each sub-category must span all 3 difficulty levels.
- The `c` (choices) array must always include the correct answer — engine shuffles client-side.
- Label the button in UI as `(Static / Limited DB)` to set player expectations.

---

## Open Questions

1. **URLs:** Old LinkedIn URLs preserved via redirect stubs — agreed ✅
2. **Timing:** Option B (soft publish TimeVerse + parallel monorepo build) — agreed ✅
3. **Old repos:** Become redirect stubs (never 404) — agreed ✅

---

## ✅ Agreed Migration Approach (April 2026)

After discussion, the following phased approach was agreed upon:

---

### 🔀 Rollout Strategy Options

Before committing to the migration timeline, two viable strategies were considered:

**Option A — Test & Refactor First, Then Scale**
- Publish TimeVerse broadly, gather real-world feedback.
- Refactor both Geography and History into the new monorepo architecture.
- Only then begin SciVerse — cleanly, on the new architecture from day one.
- *Pro:* Proven foundation before scaling. *Con:* Slower to grow the suite.

**Option B — Soft Publish + Parallel Build *(Preferred)***
- Publish TimeVerse to a small test group only.
- Begin the monorepo refactor AND SciVerse simultaneously.
- Launch multiple verses at once once the architecture is validated.
- *Pro:* Faster suite growth; can introduce 2–3 verses simultaneously.
- *Con:* Requires careful planning of Area 2 and Area 3 for each new verse upfront.

> **Decision:** Lean toward **Option B**. The primary bottleneck for each new verse is:
> - **Area 2:** Identifying the right visual hook for the subject domain.
> - **Area 3:** Authoring 3 × 5 × 25 = **375+ quality questions** per module.
> Area 1 is essentially free — just change the OpenTDB category ID.

---


### Phase 1 — Battle Test (Current)
- TimeVerse is live on `GNPathy/time-quiz`. Geography is live on `GNPathy/geography-quiz`.
- Test thoroughly. Fix bugs in each legacy repo independently while player count is still small.

### Phase 2 — Build the New Monorepo (In Parallel, Invisible to Users)
- Create `GNPathy/verse-quiz` — brand new repo, completely separate from legacy.
- Build `shared/verse-engine.js`, `shared/verse-styles.css`, `shared/verse-footer.js`.
- Port `Geography/` and `History/` as lean config-only `index.html` files.
- Enable GitHub Pages → new URLs become available:
  - `gnpathy.github.io/verse-quiz/Geography/`
  - `gnpathy.github.io/verse-quiz/History/`
- **Validate fully before touching any legacy repo.**

### Phase 3 — Flip the Legacy Repos to Redirect Stubs ✨
This is the key insight: **the old URLs keep working forever, but silently serve the new content.**

Replace `geography-quiz/index.html` (the entire file) with:
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>GeoVerse Explorer — Redirecting...</title>
    <!-- Instant redirect to the new rearchitected version -->
    <meta http-equiv="refresh" content="0; url=https://gnpathy.github.io/verse-quiz/Geography/">
    <link rel="canonical" href="https://gnpathy.github.io/verse-quiz/Geography/">
</head>
<body>
    <p>Redirecting to <a href="https://gnpathy.github.io/verse-quiz/Geography/">GeoVerse Explorer</a>...</p>
</body>
</html>
```
Do the same for `time-quiz/index.html` → points to `verse-quiz/History/`.

**Result:**
| Who visits | What happens |
|---|---|
| Old LinkedIn link `geography-quiz/` | Instant redirect → lands on new rearchitected Geography |
| New user at `verse-quiz/Geography/` | Lands directly on new Architecture |
| New user at `verse-quiz/` (root) | Can be a landing page / suite homepage |

### Phase 4 — All New Verses in Monorepo Only
- SciVerse, BioVerse, FunVerse built **exclusively** in `verse-quiz/`.
- No new standalone repos ever again.
- Legacy repos become permanent, zero-maintenance redirect stubs.

### Guiding Principles
- 🛡️ **Never break a live URL** — old URLs redirect, never 404.
- 🧪 **Test in isolation** — monorepo is invisible to users until Phase 3 flip.
- ♻️ **Legacy repos become redirect stubs**, not graveyards — lightweight, permanent, zero maintenance.
- 🐌 **No rush** — the refactor happens alongside, not instead of, new feature work.

---

*Created: April 2026*

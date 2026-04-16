# 🌐 Verse Explorer Suite — Master Product Framework

> **Location:** `verse-quiz/product-verse.md`  
> **Purpose:** Central design authority for all Verse Explorer modules. Every new module MUST inherit the standards and evolutions documented here before writing a single line of code.

---

## 1. Suite Overview

The **Verse Explorer Suite** is a kid-safe, privacy-first, browser-native educational quiz ecosystem. Each module targets a distinct academic subject while sharing a unified visual identity, game engine, scoring system, and UX contract.

| Module | Status | Folder | Subject | Area 2 Mode |
|---|---|---|---|---|
| 🌍 **GeoVerse Explorer** | ✅ Live | `Geography/` | World Geography | Random Flags Challenge |
| 🕰️ **TimeVerse Explorer** | ✅ Live | `History/` | World History | History's Mysteries (Mixed Visual) |
| 🌌 **SciVerse Explorer** | 🔜 Next | `Science/` | Science & Nature | TBD |
| 🧬 **BioVerse Explorer** | 🔜 Planned | `Biology/` | Biology & Life | TBD |
| 🥳 **FunVerse Explorer** | 🔜 Planned | `Fun/` | General Knowledge | TBD |

---

## 2. Shared Architecture Contract

Every module MUST follow this structure:

```
verse-quiz/
└── [Subject]/
    ├── index.html          ← Single-file app (ALL logic, styles, scripts)
    ├── about.md            ← Offline documentation
    ├── history-req.md      ← Module-specific requirements (or [subject]-req.md)
    ├── implementation_plan.md
    ├── walkthrough.md
    └── data/
        └── questions.json  ← Offline static database
```

### 2.1 Tech Stack (Non-negotiable)
- **Runtime:** Pure browser HTML/CSS/JS — zero build pipeline, zero backend
- **Fonts:** Google Fonts `Outfit` (300, 500, 700)
- **Confetti:** `canvas-confetti` via CDN (`cdn.jsdelivr.net/npm/canvas-confetti@1.6.0`)
- **Analytics:** Google Tag Manager (`G-HQT846PJ40`) — passive, no PII
- **Deployment:** GitHub Pages via `git push` (no local server required)

### 2.2 Color System (Non-negotiable)
All modules share the same exact CSS variables:
```css
:root {
    --bg-main: #0f172a;
    --bg-card: #1e293b;
    --primary: #38bdf8;
    --secondary: #818cf8;
    --accent: #fbbf24;
    --correct: #22c55e;
    --wrong: #ef4444;
    --text-light: #f8fafc;
    --text-dim: #94a3b8;
    --border: #334155;
}
```

### 2.3 localStorage Key Convention
Each module uses a **unique key** to prevent score bleed across modules:
- GeoVerse → `geoGridHighScores`
- TimeVerse → `timeVerseHighScores`
- SciVerse → `sciVerseHighScores`
- BioVerse → `bioVerseHighScores`
- FunVerse → `funVerseHighScores`

---

## 3. The Three-Area Lobby Layout

Every module MUST implement the same three-pillar lobby grid:

| Area | Label | Source | Notes |
|---|---|---|---|
| **Area 1 (Left)** | Random [Subject] Trivia | OpenTDB API (live) | Category ID varies per module |
| **Area 2 (Middle)** | Visual / Special Challenge | Module-specific | Curated offline `visualDB` array OR live API |
| **Area 3 (Right)** | Specific Categories | `data/questions.json` (offline) | Label with `(Static / Limited DB)` |

### OpenTDB Category ID Reference
| Module | Category | ID |
|---|---|---|
| GeoVerse | Geography | `22` |
| TimeVerse | History | `23` |
| SciVerse | Science & Nature | `17` |
| BioVerse | Science & Nature | `17` (filter by topic) |
| FunVerse | General Knowledge | `9` |

---

## 4. Scoring Engine (The Pizza System)

> ⚠️ Do NOT change this system. It is deeply embedded in the visual UX contract.

- Each question is worth **1.0 point maximum**
- Each hint taken deducts **−0.2 points** (1 pizza slice)
- Max **2 hints per question** = max penalty of −0.4/question
- Scores are stored as **`Number.toFixed(1)`** floats to prevent IEEE 754 float drift (e.g., `5.1999...` → `5.2`)
- The animated CSS **Pizza Tracker** (per-question) uses `--eaten` custom property, `conic-gradient` mask, and `-36deg` rotation to align slice cuts to the top
- The **Live Pizza Bank** header shows cumulative fractional score across all questions in a round
- The **Post-Round Screen** explicitly states: `X full pizzas` + `Y extra slices`

### Pizza CSS (copy verbatim)
```css
@property --eaten {
    syntax: '<percentage>';
    initial-value: 0%;
    inherits: false;
}
.pizza-pie {
    border-radius: 50%;
    background:
        radial-gradient(circle at 30% 30%, #ef4444 6px, transparent 7px),
        radial-gradient(circle at 70% 40%, #ef4444 6px, transparent 7px),
        radial-gradient(circle at 40% 70%, #ef4444 6px, transparent 7px),
        conic-gradient(from 0deg,
            rgba(0,0,0,0) 70deg, rgba(217,119,6,0.6) 71deg 73deg, rgba(0,0,0,0) 74deg,
            rgba(0,0,0,0) 142deg, rgba(217,119,6,0.6) 143deg 145deg, rgba(0,0,0,0) 146deg,
            rgba(0,0,0,0) 214deg, rgba(217,119,6,0.6) 215deg 217deg, rgba(0,0,0,0) 218deg,
            rgba(0,0,0,0) 286deg, rgba(217,119,6,0.6) 287deg 289deg, rgba(0,0,0,0) 290deg,
            rgba(0,0,0,0) 358deg, rgba(217,119,6,0.6) 359deg 360deg
        ),
        radial-gradient(circle at 50% 50%, #fbbf24 80%, #d97706 81%, #d97706 100%);
    -webkit-mask-image: conic-gradient(transparent var(--eaten), black var(--eaten));
    mask-image: conic-gradient(transparent var(--eaten), black var(--eaten));
    transition: --eaten 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 10px rgba(0,0,0,0.5);
    transform: rotate(-36deg);
}
```

---

## 5. Wikipedia Hint Engine

### 5.1 Required APIs
1. **Background Image:** `https://en.wikipedia.org/w/api.php?action=query&titles={answer}&prop=pageimages&pithumbsize=1200&origin=*`
   - Inject at `25% opacity` into `#dynamic-bg` fixed layer
2. **Hint Text:** `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exsentences=4&explaintext=1&titles={answer}&origin=*`

### 5.2 Race Condition Protection
Use `fetchIdCounter` — increment on every new question, check at every async resolution:
```js
fetchIdCounter++;
const myId = fetchIdCounter;
// ... later, in fetch callback:
if (myId !== fetchIdCounter) return; // stale, abort
```

### 5.3 Disambiguation Detection
```js
if (text.includes("may refer to:") || text.includes("may also refer to:")) {
    return showNoHintMsg();
}
```

### 5.4 Heading Strip
```js
text = text.split('\n==')[0].split('\n\n')[0];
```

### 5.5 Parenthetical Strip (prevents leaking translations)
```js
text = text.replace(/\s*\([^)]*\)/g, '');
```

### 5.6 Stem-Based Answer Censoring ✨ **(Evolution v2 — Apr 2026)**
> **Lesson learned:** Simple exact-match censoring left derived forms (e.g. "Hinduism" when answer is "Hindu") fully visible, effectively leaking the answer. Stem-based censoring solves this.

```js
let censoredText = text;
let answerWords = fetchKeyword.split(/[\s\-,]+/).filter(w => w.length > 3);
answerWords.push(fetchKeyword);
answerWords.forEach(word => {
    let escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let stem = escaped.length >= 5 ? escaped.substring(0, 5) : escaped;
    censoredText = censoredText.replace(new RegExp(stem + '[a-z]*', 'gi'), '____');
});
```

### 5.7 Smart Sentence Splitting ✨ **(Evolution v2 — Apr 2026)**
> **Lesson learned:** `split('. ')` broke at abbreviations like `U.S.` or `Mr.`, creating truncated hints like "He rose to fame as a U". Lookbehind regex fixes this.

```js
let sentences = censoredText
    .split(/(?<=[a-z0-9])\.\s+(?=[A-Z])/)
    .filter(s => s.trim().length > 15)
    .map(s => s.trim().replace(/\.?$/, '.'));
```

### 5.8 Numeric Answer Guard
If the answer is a pure number, skip Wikipedia fetch entirely and show `"No hints available for numerical questions!"`.

---

## 6. Kid-Safe Search ("Know More" / "Research It" Buttons)

### 6.1 URL Pattern
```js
const safeSearchUrl = `https://kiddle.co/s.php?q=${encodeURIComponent(searchQuery)}`;
```

### 6.2 Search Query Construction ✨ **(Evolution v2 — Apr 2026)**
> **Lesson learned:** Passing short or ambiguous answers like `"Tog II"` (a WWII tank) verbatim to Kiddle returned completely irrelevant results (cream cheese frosting recipe). Always append a subject context suffix.

```js
// For all non-flag questions, use:
searchQuery = `${item.a} history facts`;
// For SciVerse, use: `${item.a} science facts`
// For BioVerse, use: `${item.a} biology facts`
// Always append the module subject for context!
```

---

## 7. Confetti System

- Library: `canvas-confetti` CDN
- Triggered ONLY on `endRound()` if `totalScore > 0`
- Particle count is **proportional to score**: `Math.floor(totalScore * 50)`
- Zero score = zero confetti (intentional)

```js
if (totalScore > 0 && typeof confetti === 'function') {
    confetti({
        particleCount: Math.floor(totalScore * 50),
        spread: 120,
        origin: { y: 0.6 }
    });
}
```

---

## 8. Footer Layout (Standardized)

The footer MUST always render as **two rows**:

```
Row 1:  📧 Send Feedback  |  ✨ Thanks to Antigravity
Row 2:  Jump To:  🌍 GeoVerse  |  🕰️ TimeVerse  |  🌌 SciVerse*  |  🧬 BioVerse*  |  🥳 FunVerse*
Row 3:  * Arriving shortly  (italic, dim)
```

- Live modules = full colored clickable links (`../[Folder]/index.html`)
- Coming-soon modules = `font-style: italic; color: #64748b` (non-clickable spans)
- **Update ALL module footers** when a new module goes live

---

## 9. Offline `questions.json` Schema

```json
{
  "Region": {
    "SubCategory": [
      {
        "q": "Question text?",
        "a": "Correct Answer",
        "c": ["Correct Answer", "Wrong 1", "Wrong 2", "Wrong 3"],
        "difficulty": "novice | intermediate | expert"
      }
    ]
  }
}
```

### Rules:
- Minimum **10 questions per sub-category** to prevent repeats across 2 back-to-back rounds
- Include a mix of all 3 difficulty levels within each sub-category
- The `c` array MUST contain the correct answer — the engine shuffles it client-side
- Area 3 button must be labeled `(Static / Limited DB)` to set player expectations

---

## 10. Accuracy & Score Safety

> **Lesson learned (GeoVerse):** Accuracy was showing `0%` on round end due to a reference to an undefined variable in the calculation path.

```js
// CORRECT pattern — always calculate post-round accuracy safely:
let safeAcc = (totalQuestionsSeen > 0) ? Math.round((totalScore / totalQuestionsSeen) * 100) : 0;
```

---

## 11. Module Build Checklist

Use this checklist every time a new Verse module is started:

- `[ ]` Copy `Geography/index.html` → `[Subject]/index.html`
- `[ ]` Update `<title>`, `<h1>`, byline text
- `[ ]` Update `localStorage` key to `[subject]VerseHighScores`
- `[ ]` Update Area 1 OpenTDB category ID
- `[ ]` Replace Area 2 with subject-specific visual array or API
- `[ ]` Update Area 3 grid: region headers + 5 sub-category buttons per region
- `[ ]` Create `data/questions.json` with correct schema (min 10q/sub-cat)
- `[ ]` Update the footer "Jump To" row in ALL existing modules to include the new one
- `[ ]` Update `about.md` for the new module
- `[ ]` Write `[subject]-req.md` requirements doc
- `[ ]` Search/clean any remaining `GeoVerse` / Geography references in the new file
- `[ ]` Test all 3 game modes end-to-end
- `[ ]` Test hint system (stem-censoring, no disambiguation wall, no cut-off sentences)
- `[ ]` Test "Know More" / "Research It" Kiddle links point to meaningful results
- `[ ]` Verify leaderboard scores round to 1 decimal (`toFixed(1)`)
- `[ ]` Verify confetti fires correctly (non-zero score only)
- `[ ]` `git add`, `git commit`, `git push` to GitHub Pages

---

*Last updated: April 2026 — GeoVerse v1 + TimeVerse v1 complete*

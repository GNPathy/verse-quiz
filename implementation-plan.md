# Verse-Quiz Monorepo & FunVerse Implementation Plan

The objective is to establish the new Unified Monorepo Architecture for Verse Explorer. This will allow for simple, rapid scaling of new quizzes—including the immediate priority of launching "**FunVerse**" for your grandson—without breaking existing URLs.

## User Review Required

> [!IMPORTANT]
> - **Git Repositories:** Currently, `Geography` and `History` have their own `.git` folders inside the `verse-quiz/` directory. We're going to create a unified Git structure where `verse-quiz/` serves as the primary repository. Do you want me to initialize the `.git` at the `verse-quiz/` root and clean up the nested ones during the migration?
> - **FunVerse Content:** Area 1 (Dynamic OpenTDB Trivia) provides a great baseline. What visual focus (Area 2) and offline subsets (Area 3) do you envision for FunVerse to make it appropriate and fun for your grandson? 

## Proposed Changes

---

### Shared Engine Extraction & FunVerse Initiation

Extract existing logic into a modular engine to serve as the backbone for Geography, History, and FunVerse.

#### [NEW] [verse-engine.js](file:///wsl.localhost/Ubuntu-24.04/home/gautham/0-code/verse-quiz/shared/verse-engine.js)
The core JavaScript logic spanning OpenTDB fetches, scoring, visuals, and HTML rendering dynamically.

#### [NEW] [verse-styles.css](file:///wsl.localhost/Ubuntu-24.04/home/gautham/0-code/verse-quiz/shared/verse-styles.css)
The unified stylesheet for the `glass-panel` UI, pizza tracker, and mobile responsiveness.

#### [NEW] [verse-footer.js](file:///wsl.localhost/Ubuntu-24.04/home/gautham/0-code/verse-quiz/shared/verse-footer.js)
The component for rendering the module selector footer seamlessly across verses.

#### [NEW] [index.html](file:///wsl.localhost/Ubuntu-24.04/home/gautham/0-code/verse-quiz/FunVerse/index.html)
The new FunVerse configuration file utilizing the updated `shared/` architecture with unique styling options suitable for a younger audience.

---

### Migration of Legacy Verses

Transition `Geography` and `History` over to the new shared logic without risking URL downtime. 

#### [MODIFY] [index.html](file:///wsl.localhost/Ubuntu-24.04/home/gautham/0-code/verse-quiz/Geography/index.html)
Strip out the ~950 lines of duplicate logic and stylesheet elements, replacing it with the new lightweight configuration approach pointing to `shared/verse-engine.js`.

#### [MODIFY] [index.html](file:///wsl.localhost/Ubuntu-24.04/home/gautham/0-code/verse-quiz/History/index.html)
Mirror the Geography changes, isolating configurations for History and validating via the shared engine.

---

### Old Repository Redirection Strategy

To satisfy the explicit constraint that `geography-quiz` and `time-quiz` URLs cannot change, we will create redirect configurations.

> [!NOTE]
> Since we're executing this via `gh-pages`, once the primary `verse-quiz` architecture is complete and pushed to GitHub, we will create HTML `<meta http-equiv="refresh">` redirection files directly on the legacy `geography-quiz` and `time-quiz` Git repositories themselves so they silently route players to this new system.

## Verification Plan

### Automated Tests
- Thorough console validation to ensure that OpenTDB API interactions persist across FunVerse, History, and Geography instances after consolidation.
- Manual testing of responsive layouts across all instances under WSL to verify the CSS was transferred cleanly.

### Manual Verification
- We will deploy the `verse-quiz` codebase via GitHub Pages first.
- Navigate to the `verse-quiz/FunVerse` URL to test gameplay flow end-to-end.
- Ensure the separate GitHub repositories correctly route to the unified monorepo links for Geography and History.

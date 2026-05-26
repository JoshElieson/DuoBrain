# DuoBrain Architecture

> **Source of truth for all development.** Every Cursor agent working on this project must read this document before making changes. Do not rewrite major architecture without updating this file first.

---

## 1. Product Vision

DuoBrain is a daily two-player cooperative puzzle app for iPhone and Android. Each day, users receive one featured **Daily Duo** puzzle. Unlike solo puzzle apps such as Wordle or NYT Connections, DuoBrain requires two people to solve together—and each player sees different clues or partial information. Success depends on in-app communication: players must describe what they see, compare notes, and combine their asymmetric knowledge to reach the shared answer.

The product is designed as a **low-pressure daily ritual**, not an endless game. Users can pair with a random matched partner, invite a friend, reconnect with a previous favorite partner ("brain buddy"), or fall back to an AI/bot if no human is available. The tone is friendly, warm, and polished—social enough to feel human, calm enough for strangers to interact comfortably. DuoBrain is mentally engaging but makes **no unsupported medical or "brain health" claims**. Safety and comfort in stranger interactions are first-class product requirements, not afterthoughts.

---

## 2. Core User Experience

The primary user journey:

1. **Open app** — User lands on home or today's Daily Duo entry point.
2. **See today's Daily Duo** — Featured puzzle for the current calendar date, with brief context (title, difficulty hint, partner options).
3. **Choose how to play** — Random match, friend invite link, previous brain buddy, or wait for bot fallback if no human match.
4. **Enter matched puzzle room** — Both players (or player + bot) join a shared session tied to today's puzzle.
5. **Communicate through chat** — Text-only in MVP; players share what their private clues reveal.
6. **Solve puzzle together** — Combine asymmetric clues; either player can propose or both agree on final answer.
7. **See results** — Success/failure, time taken, optional recap of shared objective.
8. **Rate experience** — Post-game partner rating; optional safety report if needed.
9. **Add partner as brain buddy** — Optional favoriting for future daily play.
10. **Return tomorrow** — Habit loop: one puzzle per day, fresh partner or buddy choice.

The loop should feel like opening a daily newspaper puzzle with a friend—not grinding levels or competing on a leaderboard.

---

## 3. MVP Scope

### Included in first version

| Area | MVP behavior |
|------|----------------|
| **Account / auth** | Sign up, sign in, minimal profile (display name, language preference) |
| **Daily puzzle screen** | Today's puzzle metadata, entry into matchmaking or invite flow |
| **Matchmaking queue** | Join queue for random partner; basic matching rules |
| **Puzzle room** | Shared session UI for active daily puzzle |
| **Asymmetric clue display** | Player A vs Player B clue sets; clear "yours vs shared" UI |
| **Text chat** | In-room messaging between partners |
| **Timer** | Session elapsed time (and/or optional daily window if needed later) |
| **Submit final answer** | Single shared submission flow with validation |
| **Results screen** | Win/lose, time, lightweight recap |
| **Partner rating / safety report** | Post-game thumbs or stars + report/block path |
| **Friend / brain buddy system** | Invite link for friends; save favorite partners |
| **Bot fallback placeholder** | Deterministic or scripted bot if no human match within wait threshold |

### Explicitly NOT in first version

- Voice chat
- Video chat
- Large group puzzles (3+ players)
- Complex brain-health analytics or cognitive scoring dashboards
- Heavy gamification (streaks with pressure, battle passes, loot boxes)
- Multiple puzzle categories at launch (one daily format first)
- Public global chat or forums
- Dating-like profile browsing, photos, or "discover people" feeds

Future agents must not add these without explicit product instruction and an architecture.md update.

---

## 4. Recommended Tech Stack

| Layer | Choice | Why it fits |
|-------|--------|-------------|
| **Mobile framework** | **React Native with Expo** | Single codebase for iOS and Android; strong ecosystem for navigation, push (later), and OTA updates; TypeScript-first; fast iteration for a small team. Native modules available if needed later. Flutter is viable but Expo + RN aligns with common full-stack JS/TS hiring and Supabase/Firebase SDK maturity. |
| **Language** | **TypeScript** | Shared types across app, services, and backend helpers; catches entity/shape errors early; required for all core models. |
| **Backend / BaaS** | **Supabase** (preferred) or **Firebase** | Auth, Postgres/Firestore database, realtime subscriptions, and file storage in one platform. Realtime chat and matchmaking status map cleanly to Supabase Realtime or Firestore listeners. Final choice is an open question (see §15). |
| **Serverless / API layer** | **Supabase Edge Functions** or **Firebase Cloud Functions** | Matchmaking pairing logic, answer validation, block/report enforcement, and scheduled daily puzzle publish should not live only on the client. Keep this layer thin: validate, authorize, mutate, return. |
| **Push notifications** | **Expo Notifications** (Phase 10+) | Not required for initial scaffold; add for daily reminder and "partner found" later. |

### Why not pure native (Swift + Kotlin)?

Two separate codebases double UI and realtime integration work for a habit-loop social puzzle. RN/Expo is the practical default unless performance profiling on specific puzzle interactions proves insufficient—which is unlikely for text, cards, and chat.

---

## 5. App Architecture

Proposed repository layout under `/src`:

```
/src
  /app                 # Expo Router entry, root layout, global providers
  /navigation          # Nav types, linking config (if split from /app)
  /screens             # Route-level screen components (thin; compose features)
  /components          # Shared presentational UI (buttons, cards, typography)
  /features
    /auth              # Sign in/up, session bootstrap, auth guards
    /dailyPuzzle       # Today's puzzle listing, enter play flow
    /matchmaking       # Queue UI, partner-found states, bot-offer modal
    /puzzleRoom        # Room layout, clues, timer, submit answer
    /chat              # Message list, input, send/receive
    /friends           # Invite links, brain buddy list
    /profile           # Minimal user settings, language
    /safety            # Report, block, post-game rating UI
  /services            # API clients, Supabase/Firebase wrappers, matchmaking calls
  /types               # Shared TypeScript entities and DTOs
  /utils               # Pure helpers (dates, formatting, validation helpers)
  /theme               # Colors, spacing, typography tokens, dark/light if needed
  /state               # Global stores/contexts (auth, active session, matchmaking)
```

### Folder responsibilities

- **`/app` or `/navigation`** — Expo Router file-based routes or explicit navigator setup; wraps providers (auth, theme, query client if used).
- **`/screens`** — One screen per major route; wires feature hooks to layout; avoids business logic blobs.
- **`/components`** — Reusable dumb UI with no feature-specific imports.
- **`/features/*`** — Colocated hooks, subcomponents, and feature logic per domain. Prefer importing across features via `/services` and `/types`, not deep cross-feature component imports.
- **`/services`** — All network and realtime subscriptions; screens/features call services, not raw SDK calls scattered in UI.
- **`/types`** — `User`, `DailyPuzzle`, `PuzzleSession`, etc.—single source for entity shapes.
- **`/utils`** — Stateless functions only.
- **`/theme`** — Design tokens consumed by components; no hardcoded hex in feature code.
- **`/state`** — Minimal global state: authenticated user, active `PuzzleSession`, matchmaking queue status. Local UI state stays in components.

---

## 6. Data Model Draft

High-level entities and likely fields. Implement as TypeScript interfaces in `/src/types` and mirror in database schema.

### User

| Field | Notes |
|-------|--------|
| `id` | UUID, primary key |
| `displayName` | Public name in room; no full legal name required |
| `language` | e.g. `en`, `es` — used for matchmaking |
| `createdAt` | Account creation |
| `lastActiveAt` | For matchmaking freshness |
| `settings` | JSON: notifications opt-in, content preferences |

No public email, phone, or photo URL in MVP profiles.

### DailyPuzzle

| Field | Notes |
|-------|--------|
| `id` | UUID |
| `dateAvailable` | Calendar date key (one featured puzzle per day) |
| `title` | Short display title |
| `sharedPrompt` | Objective both players see |
| `playerAClues` | Clue set shown only to Player A |
| `playerBClues` | Clue set shown only to Player B |
| `answerValidation` | Normalized answer(s), validation rules (exact match, synonyms JSON, etc.) |
| `hintData` | Tiered hints if hint button used |
| `difficulty` | e.g. `easy` \| `medium` \| `hard` |
| `publishedAt` | When puzzle went live |

**Asymmetric clue rule:** Server returns only the clue set for the authenticated user's slot (`A` or `B`) in a session. Never send both sets to one client.

### PuzzleSession

| Field | Notes |
|-------|--------|
| `id` | UUID |
| `dailyPuzzleId` | FK → DailyPuzzle |
| `playerAId` | User or bot id |
| `playerBId` | User or bot id |
| `status` | `waiting` \| `active` \| `completed` \| `abandoned` |
| `startedAt` | Session start |
| `completedAt` | Nullable |
| `submittedAnswer` | Final submitted string |
| `isCorrect` | Boolean after validation |
| `playerASlot` / `playerBSlot` | Fixed at match time for clue routing |

### MatchmakingQueueEntry

| Field | Notes |
|-------|--------|
| `id` | UUID |
| `userId` | FK → User |
| `dailyPuzzleId` | Must match today's puzzle |
| `language` | Match criterion |
| `skillEstimate` | Optional numeric or bucket for future balancing |
| `status` | `searching` \| `matched` \| `cancelled` \| `expired` |
| `joinedAt` | Queue timestamp |
| `matchedSessionId` | Nullable FK → PuzzleSession |

### PuzzleMessage

| Field | Notes |
|-------|--------|
| `id` | UUID |
| `sessionId` | FK → PuzzleSession |
| `senderId` | User id (or `system` / `bot`) |
| `body` | Text content; filtered server-side |
| `createdAt` | Ordering |
| `type` | `user` \| `system` (e.g. "Partner joined") |

### BrainBuddyRelationship

| Field | Notes |
|-------|--------|
| `id` | UUID |
| `userId` | Owner who favorited |
| `buddyUserId` | FK → User |
| `createdAt` | When favorited |
| `lastPlayedTogetherAt` | Optional; for sorting |

Symmetric play invitation uses buddy link, not automatic mutual favorite unless both sides save.

### PartnerRating

| Field | Notes |
|-------|--------|
| `id` | UUID |
| `sessionId` | FK → PuzzleSession |
| `raterId` | User who rated |
| `rateeId` | Partner rated |
| `score` | e.g. 1–5 or thumbs up/down |
| `createdAt` | Post-game |

### SafetyReport

| Field | Notes |
|-------|--------|
| `id` | UUID |
| `reporterId` | FK → User |
| `reportedUserId` | FK → User |
| `sessionId` | Optional context |
| `reason` | Enum + optional free text |
| `createdAt` | For moderation queue |
| `status` | `open` \| `reviewed` \| `action_taken` |

Block list derived from reports or explicit block action (store `UserBlock`: `blockerId`, `blockedUserId`).

---

## 7. Realtime Requirements

These must update live for both partners in the same session (or queue UI for the searching user):

| Channel | Events |
|---------|--------|
| **Matchmaking** | Queue position/status, match found, session id assigned |
| **Presence** | Partner joined, partner left, disconnected/reconnecting |
| **Chat** | New `PuzzleMessage` rows |
| **Puzzle progress** | Optional: hint used, draft answer typing (defer typing indicators in MVP if needed) |
| **Submitted answer** | Submission locked, validation result |
| **Timer / session state** | Start time sync, completion, abandon |
| **Completion results** | Win/lose broadcast to both clients |

### Implementation principles

1. **Simple and reliable first** — Postgres changes + Supabase Realtime (or Firestore snapshots) before custom WebSocket servers.
2. **Server authoritative** — Timer start, answer validation, and session status transitions happen on backend; clients reflect state.
3. **Idempotent handlers** — Reconnecting client replays session + messages from API, then subscribes.
4. **Avoid clever optimistic UI** on submit answer until validation confirms—show clear pending/success/error states.

---

## 8. Matchmaking Logic

First-pass behavior (implement in serverless function, not client-only):

1. User selects **Daily Duo** and enters **matchmaking queue** with `dailyPuzzleId`, `language`, optional `skillEstimate`.
2. Matcher looks for another `searching` entry with same **puzzle date**, **language**, compatible **availability**, and optionally similar **skill bucket**.
3. On match: create `PuzzleSession`, assign `playerA` / `playerB` slots, mark both queue entries `matched`, notify both via realtime.
4. **Wait threshold** — If no match within configurable window (e.g. 30–90 seconds—open question), UI offers:
   - Continue waiting
   - **Invite friend** (deep link)
   - **Play with bot** (creates session with bot as partner)
5. **Brain buddy path** — User sends invite to buddy; buddy accepts → create session directly, skip random queue.
6. **Safety exclusions** — Do not pair users with active **block** or **pending severe report** relationship between them; enforce in matcher query.
7. **Brain buddies** — Optional priority queue or direct invite only in MVP; full "prefer buddies in random queue" can come later.

Rematching: after a session, random queue may pair same users again unless blocked; brain buddy is opt-in replay.

---

## 9. Puzzle Room Design

### Core constraint

Player A and Player B **must see different clue sets**. The UI must always make three layers obvious:

1. **Your clues** — Private information only you can see.
2. **Shared objective** — The prompt/goal both are working toward (`sharedPrompt`).
3. **Communication** — Chat is how private clues become shared knowledge.

Never blur "your clues" and "shared board" in the same visual treatment.

### Recommended layout (mobile portrait)

```
┌─────────────────────────────────────┐
│  [Title]              [Timer]  ● Partner online │
├─────────────────────────────────────┤
│  YOUR CLUES                         │
│  ┌─────────────────────────────┐   │
│  │ Clue 1                      │   │
│  │ Clue 2                      │   │
│  │ ...                         │   │
│  └─────────────────────────────┘   │
├─────────────────────────────────────┤
│  SHARED GOAL                        │
│  "Find the common connection..."    │
│  [ Answer input            ]        │
│  [ Hint ]              [ Submit ]   │
├─────────────────────────────────────┤
│  CHAT                               │
│  Partner: I see a list of colors... │
│  You: My card says...               │
│  [ Message input            ] [Send]│
└─────────────────────────────────────┘
```

- **Top bar** — Puzzle title, elapsed timer, partner status indicator (online / left).
- **Main area** — Scrollable private clues; label clearly: "Your clues".
- **Shared objective** — Fixed or sticky section with answer input.
- **Chat panel** — Collapsible on small screens if needed; default visible for cooperative play.
- **Hint button** — Consumes from `hintData`; sync hint usage if hints affect both players policy (define per puzzle).
- **Submit answer** — Requires confirmation; locks further edits; server validates against `answerValidation`.

Bot sessions use the same layout; bot messages appear in chat with clear `bot` styling.

---

## 10. Safety and Moderation Rules

Stranger matching requires safety by default:

| Rule | Requirement |
|------|-------------|
| **Chat modality** | Text only at launch |
| **Report / block** | Available during or after session; block prevents future rematch |
| **Post-game rating** | Lightweight signal for trust / moderation prioritization |
| **Profanity filter** | Client hint + **server rejection** of messages over line |
| **No contact harvesting** | No public email, phone, social handles, or location fields |
| **Anti-dating** | No profile photos, browsing strangers, or flirt-forward copy |
| **Minimal profiles** | Display name + language only in MVP |
| **Backend enforcement** | Blocks and reports stored server-side; matcher checks before every pairing |
| **Copy tone** | "Partner," "brain buddy," "today's duo"—not "match" in romantic sense |

Any new social feature must be reviewed against this section before shipping.

---

## 11. Design Direction

Visual identity: **clean, warm, modern mobile UI**—a friendly daily puzzle ritual, not a flashy "AI brain training" app.

- **Layout** — Soft rounded cards, generous padding, calm whitespace.
- **Typography** — Strong, readable sans-serif; clear hierarchy (title > clue > meta).
- **Color** — Calm palette (warm neutrals, one accent for primary actions); accessible contrast (WCAG AA minimum for body text).
- **Touch** — Large tap targets (44pt minimum), readable on small iPhones and mid-size Android.
- **Motion** — Subtle transitions; avoid distracting loops during puzzle focus.
- **Empty / waiting states** — Warm, reassuring copy ("Finding today's partner…") not anxiety-inducing countdowns unless short and optional.

Reference mood: NYT Games daily calm + cooperative board game clarity—not competitive esports or clinical medical apps.

---

## Web Compatibility Direction

DuoBrain is mobile-first for iPhone and Android, but the codebase should remain compatible with a future web version through Expo Web.

TODO (post-MVP, architecture-ready now):

- Friend invite should support a zero-install browser path: user invites a friend, friend taps link, and friend can join and play instantly in the browser.
- After that browser puzzle session, show a clear CTA to install/open the app for retention (example copy: "Get the app to play tomorrow's Duo.").
- Send a notification when each new Daily Duo is available so users know today's puzzle is live.
- Keep this as a future delivery target; do not build full web-first product before core mobile MVP is stable.

Future web goals:

- Let users play the Daily Duo in a browser
- Support invite links that open directly into a web puzzle room
- Allow users without the mobile app to try a puzzle with a friend
- Provide a public landing page for marketing and App Store links

Engineering rules:

- Keep core puzzle logic platform-agnostic
- Avoid native-only dependencies unless isolated
- Use Expo-compatible libraries
- Keep UI components responsive
- Separate app logic from presentation where practical
- Do not assume every user is on a small phone screen
- Treat mobile as the first-class experience, but do not block web support

---

## 12. State Management Philosophy

1. **Local UI state stays local** — Modal open, input draft, scroll position → component `useState` / `useReducer`.
2. **Centralize cross-screen concerns** — Auth session, active `PuzzleSession`, matchmaking status, realtime connection health → `/src/state` (React Context or lightweight store such as Zustand if complexity grows).
3. **Server state is separate** — Fetch session and messages from services; treat realtime as cache invalidation / patch, not the only source of truth.
4. **Do not overengineer** — No global Redux for MVP unless clear pain; start with Context + service hooks.
5. **Derived state** — Compute `isPlayerA`, `myClues`, `canSubmit` from session + user id in selectors/hooks, don't duplicate on client without sync rules.

---

## 13. Development Rules for Future Agents

**Mandatory:**

1. Read **`architecture.md`** before any non-trivial change.
2. Do **not** rewrite major architecture (stack, folder layout, entity model) without updating this file and explicit user approval.
3. Keep **components small and focused**; extract when a file exceeds ~200 lines or mixes UI + API + navigation.
4. Use **TypeScript types** from `/src/types` for all core entities; no `any` on public APIs.
5. Do **not** add features outside **MVP scope** (§3) unless explicitly instructed.
6. Preserve **mobile-first** layout and test on narrow widths.
7. **No unsupported medical/brain-health claims** in user-facing copy.
8. Prioritize **reliability** over flashy features (animations, complex optimistic UI).
9. Do **not** introduce voice/video chat unless explicitly requested.
10. Evaluate **stranger safety** for every social feature (chat, profiles, invites, notifications).
11. **Server validates** answers, blocks, reports, and clue access—never trust client-only checks for security rules.
12. **Clue asymmetry** — Never send `playerAClues` and `playerBClues` together to one client.
13. Build UI and logic with future **Expo Web** support in mind; do not implement the web app yet unless explicitly requested.
14. Do not use native-only APIs unless absolutely necessary; isolate platform-specific behavior behind service/adapter layers.
15. Keep core logic, data models, services, and state platform-agnostic; avoid hardcoding phone-only assumptions into business logic.
16. Design layouts to remain responsive for iPhone, Android phones, tablets, browser/mobile web, and desktop web.

---

## 14. Initial Implementation Roadmap

| Phase | Focus | Deliverable |
|-------|--------|-------------|
| **1** | Project setup and navigation | Expo + TypeScript scaffold, theme tokens, tab/stack shell, placeholder screens |
| **2** | Auth and user profile | Sign up/in, minimal profile, session persistence |
| **3** | Daily puzzle data model and static screen | `DailyPuzzle` types, seed/mock puzzle, today's puzzle UI (no multiplayer) |
| **4** | Puzzle room UI with mock data | Full room layout, mock clues A/B toggle for dev, chat UI stub |
| **5** | Realtime matchmaking | Queue join/leave, matcher function, session creation, partner-found flow |
| **6** | Realtime chat and session sync | Live messages, presence, timer sync, hint/submit stubs wired to backend |
| **7** | Results, ratings, and brain buddies | Results screen, `PartnerRating`, buddy favorite + invite link |
| **8** | Safety and reporting | Report/block, profanity filter, matcher exclusion rules, polish pass |
| **9** | Bot fallback prototype | Scripted bot partner when queue times out; clearly labeled in UI |
| **10** | App store readiness | Push notifications (daily nudge), icons/splash, store listings, error monitoring, privacy policy |

Phases are sequential unless noted; Phases 7–8 can overlap slightly after Phase 6 stabilizes.

---

## 15. Open Questions

Decisions deferred until product/engineering discussion:

| Question | Notes |
|----------|--------|
| **Supabase vs Firebase** | Supabase preferred for SQL + RLS + realtime; Firebase if team familiarity or specific Google integrations dominate. |
| **Exact puzzle format for launch** | Word association, grid, riddle chain, etc.—pick one template for MVP. |
| **Human-authored vs generated puzzles** | Editorial pipeline vs internal tooling + review. |
| **Bot fallback** | Deterministic script vs LLM-powered partner; MVP should start deterministic/simple. |
| **Monetization** | Free with ads, subscription, one-time purchase, or free indefinitely. |
| **Account before first play** | Guest play with upgrade vs forced sign-up at install. |
| **Matchmaking wait time** | Exact seconds before bot/invite offer; may vary by locale/time of day. |
| **Skill matching** | Whether MVP uses skill at all or pure random same-language pairing. |
| **Timezone / daily reset** | User local midnight vs global UTC puzzle drop (affects `dateAvailable`). |
| **Hint policy** | Per-player hints vs shared hint pool affecting both scores. |
| **Answer submission** | Both must confirm vs either player can submit final answer. |

When an open question is resolved, update this section and the relevant earlier sections—do not leave stale ambiguity in the doc.

---

*Last updated: project inception. DuoBrain — daily cooperative puzzles, built for clarity, safety, and habit.*

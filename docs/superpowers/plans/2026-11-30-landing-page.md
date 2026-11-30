# Goalitics Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Vite starter with the Goalitics home page: Arena Neon navbar, a Welcome page for visitors, and a My Teams page for logged-in users with tracked teams, all on sample data with a fake login.

**Architecture:** A single data module (`src/data/api.js`) answers every question the UI asks using rows copied from `server/db/data.sql`. Its functions return Promises so they can later be swapped for `fetch('/api/...')` without touching components. Auth state lives in a React context, mirrored to `localStorage`. `react-router` provides the routes.

**Tech Stack:** React 19, Vite 8, Tailwind v4 (`@tailwindcss/vite`, already configured), react-router, Vitest + jsdom + @testing-library/react + @testing-library/jest-dom.

**Spec:** `docs/superpowers/specs/2026-11-30-landing-page-design.md`

## Global Constraints

- Work in `client/` on branch `Anthony`. Don't touch `server/` or the SQL files.
- Colors: background `#0A0A14`, violet `#8B5CF6`, cyan `#06B6D4`, light violet `#A78BFA` / `#C4B5FD`, light cyan `#22D3EE`, text `#E5E7EB`, muted text `#9CA3AF`. Cards: `rgba(255,255,255,.05)` fill with a `rgba(139,92,246,.35)` border. Gradient accents go violet → cyan.
- Fonts: Russo One for headings, Chakra Petch (400 and 600) for body, loaded from Google Fonts in `index.html`.
- Visual reference: option C ("Arena Neon") in `.superpowers/brainstorm/20843-1796057849/content/visual-style.html`.
- Copy: hero headline "Every league. Every stat."; pitch line "Follow your teams and players across 22 sports, all in one place."; buttons "Get started" (opens login) and "Browse leagues" (links to `/leagues`); greeting "Welcome back, <username>".
- Nav links, in order: Leagues `/leagues`, Sports `/sports`, Teams `/teams`, Players `/players`. Each one shows a "Coming soon" placeholder page.
- The only valid seed password is `password123`.
- Units: "PTS" for Soccer (sport_id 1) and Ice Hockey (sport_id 5). "WINS" for every other sport.
- Use SVG icons, never emoji. Every interactive element gets a visible focus ring and `cursor-pointer`. The icon-only profile button needs an `aria-label`. Glow and transition effects are disabled under `prefers-reduced-motion`.
- Under 768px, the nav links collapse behind a menu button.

## Review Focus

1. **Wrong password, or a username that doesn't exist:** show "Invalid username or password" in the login form. The user stays logged out and nothing crashes. (Task 1 and Task 4 tests.)
2. **Corrupt or out-of-date `goalitics.user` value in localStorage:** treat the visitor as logged out, without crashing. (Task 2 test.)
3. **Missing logo file (image fails to load):** show a badge with the team's abbreviation in its colors. (Task 5 test.)
4. **Logged-in user with zero tracked teams:** show the Welcome page. No seed user is in this state, so the test uses an injected fixture. (Task 5 test.)
5. **Tracked team with no games or no league entry:** the card shows "No games yet" or "—" instead of crashing. Teams 12–14 and 19–24 have entries but no games. (Task 1 test.)

---

### Task 1: Test setup + sample data module

**Files:**
- Modify: `client/package.json`, `client/vite.config.js`
- Create: `client/src/test/setup.js`, `client/src/data/seed.js`, `client/src/data/api.js`
- Test: `client/src/data/api.test.js`

**Interfaces:**
- Produces, all in `api.js` and all returning Promises:
  - `login(username, password) → {id, username}`. Rejects with `Error('Invalid username or password')`.
  - `getTrackedTeams(userId) → Array<{id, name, league, logo, abbr, colors: [primary, secondary], position: number|null, value: number|null, unit: 'PTS'|'WINS', lastResult: string|null}>`
  - `getTrackedPlayers(userId) → Array<{id, name, team, statLabel, statValue}>`
  - `getWelcomeData() → {leagues: Array<{id, name, sport}>, results: Array<{id, date, home, away, homeScore, awayScore}>, topPlayers: Array<{id, name, team, goals}>}`
- Every function takes an optional last argument `db = seed`, so tests can inject fixtures.

- [ ] **Step 1: Install test tooling and the router**

Run: `cd client && npm i react-router && npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`

Add `"test": "vitest"` to the scripts. In `vite.config.js`, add `test: { environment: 'jsdom', setupFiles: './src/test/setup.js' }`. The setup file contains `import '@testing-library/jest-dom/vitest'`.

- [ ] **Step 2: Create `seed.js`**

Copy these tables' rows verbatim from `server/db/data.sql` as exported arrays of objects using the same column names: `sport`, `league`, `season`, `team`, `app_user` (leave out `password`), `league_entry`, `game`, `player`, `player_stat`, `user_tracks_team`, `user_tracks_player`.

Also add a client-only `teamStyle` map of `{ [team_id]: { abbr, colors: [primary, secondary] } }` for all 25 teams. Use the team's real colors, for example `1: {abbr:'MCI', colors:['#6CABDD','#1C2C5B']}` and `15: {abbr:'BOS', colors:['#007A33','#BA9653']}`.

- [ ] **Step 3: Write the failing tests in `api.test.js`**

```js
test('login accepts seed user with password123', async () => {
  expect(await login('alex_smith', 'password123')).toEqual({ id: 1, username: 'alex_smith' })
})
test('login rejects wrong password and unknown user', async () => {
  await expect(login('alex_smith', 'nope')).rejects.toThrow('Invalid username or password')
  await expect(login('ghost', 'password123')).rejects.toThrow('Invalid username or password')
})
test('tracked teams for alex_smith', async () => {
  const [city, celtics] = await getTrackedTeams(1)
  expect(city).toMatchObject({ name: 'Manchester City', league: 'Premier League', position: 1, value: 91, unit: 'PTS', lastResult: 'Manchester City 0–0 Arsenal', logo: '/logos/1.png', abbr: 'MCI' })
  expect(celtics).toMatchObject({ name: 'Boston Celtics', league: 'NBA', position: 1, value: 64, unit: 'WINS', lastResult: 'Boston Celtics 140–88 Golden State Warriors' })
})
test('team with entry but no games has null lastResult', async () => {
  const [yankees] = await getTrackedTeams(14) // liam_c tracks team 19
  expect(yankees).toMatchObject({ value: 82, unit: 'WINS', lastResult: null })
})
test('user with no tracked teams gets []', async () => {
  expect(await getTrackedTeams(99)).toEqual([])
})
test('tracked players use headline stat', async () => {
  expect(await getTrackedPlayers(1)).toEqual([
    { id: 1, name: 'Erling Haaland', team: 'Manchester City', statLabel: 'goals', statValue: 27 },
    { id: 21, name: 'Jayson Tatum', team: 'Boston Celtics', statLabel: 'ppg', statValue: 26.9 },
  ])
})
test('welcome data', async () => {
  const w = await getWelcomeData()
  expect(w.leagues.map(l => l.name)).toEqual(['Premier League', 'NBA', 'NFL'])
  expect(w.results).toHaveLength(3)
  expect(w.results[0]).toMatchObject({ date: '2024-04-21', home: 'Real Madrid', away: 'Barcelona', homeScore: 3, awayScore: 2 })
  expect(w.topPlayers.map(p => [p.name, p.goals])).toEqual([['Harry Kane', 36], ['Erling Haaland', 27], ['Lautaro Martinez', 24]])
})
```

- [ ] **Step 4: Run the tests to confirm they fail**

Run: `npm test -- --run src/data`. Expected: FAIL, because `api.js` doesn't exist yet.

- [ ] **Step 5: Implement `api.js`**

Rules:
- **Position and value** come from the team's `league_entry` in its latest season (the highest `season.year`). Position is the rank by points among that season's entries, 1-based. If the team has no entry, `position`, `value` and `league` are all `null`.
- **Unit** comes from the league's `sport_id`, following the Global Constraints rule.
- **lastResult** is the latest `game_date` the team played in, formatted as `"<home> <h>–<a> <away>"` with an en dash. It's `null` if the team has no games.
- **logo** is `/logos/<team_id>.png`.
- **Headline stat** is the first match in `['goals','ppg','home_runs','passing_touchdowns']`, falling back to the player's first stat. `statValue` is a Number.
- **Welcome leagues** are league_ids `[1, 7, 14]`. **Results** are the 3 most recent games by date. **Top players** are the top 3 by `goals`.

- [ ] **Step 6: Run the tests to confirm they pass**

Run: `npm test -- --run src/data`. Expected: all PASS.

- [ ] **Step 7: Commit**

`git add client && git commit -m "feat(client): sample data module mirroring seed data"`

---

### Task 2: Auth context

**Files:**
- Create: `client/src/auth/AuthContext.jsx`
- Test: `client/src/auth/AuthContext.test.jsx`

**Interfaces:**
- Consumes: `login` from Task 1.
- Produces: `<AuthProvider>` and `useAuth() → { user: {id, username}|null, login(username, password): Promise<void>, logout(): void }`. The user is stored under the localStorage key `goalitics.user`. Every localStorage read and write is wrapped in try/catch.

- [ ] **Step 1: Write the failing tests:**
  - (a) After `login('alex_smith','password123')`, `user.username === 'alex_smith'` and localStorage holds the user.
  - (b) After `logout()`, `user` is `null` and the key is removed.
  - (c) With `localStorage['goalitics.user'] = '{bad json'`, the provider mounts with `user === null` and doesn't throw.
  - (d) With a stored user that has no numeric `id`, `user === null`.

  Use `renderHook(() => useAuth(), { wrapper: AuthProvider })`.
- [ ] **Step 2: Run** `npm test -- --run src/auth`. Expected: FAIL.
- [ ] **Step 3: Implement `AuthContext.jsx`**
- [ ] **Step 4: Run** `npm test -- --run src/auth`. Expected: PASS.
- [ ] **Step 5: Commit** with the message `feat(client): auth context with persisted login`

---

### Task 3: Theme, app shell, navbar, placeholder routes

**Files:**
- Delete: `client/src/App.css`, `client/src/assets/` (hero.png, react.svg, vite.svg), `client/public/icons.svg`
- Modify:
  - `client/index.html`: title "Goalitics", Google Fonts `<link>` for Russo One and Chakra Petch 400/600
  - `client/src/index.css`: replace it entirely with `@import "tailwindcss";`, then a `@theme` block defining `--color-ink: #0A0A14`, `--color-violet: #8B5CF6`, `--color-cyan: #06B6D4`, `--color-muted: #9CA3AF`, `--font-display: "Russo One", sans-serif`, `--font-body: "Chakra Petch", sans-serif`, then a `body` rule using `bg-ink`, `text-[#E5E7EB]` and `font-body`
  - `client/src/main.jsx`: wrap the app in `BrowserRouter` and `AuthProvider`
  - `client/src/App.jsx`: `<Navbar/>` plus `<Routes>`. `/` renders a `Home` stub that outputs `<main/>`. The four nav paths render `<ComingSoon title="Leagues"/>` and so on.
  - `client/public/favicon.svg`: replace it with the Goalitics triangle mark from the mockup
- Create: `client/src/components/Navbar.jsx`, `client/src/components/Logo.jsx`, `client/src/pages/ComingSoon.jsx`
- Test: `client/src/components/Navbar.test.jsx`

**Interfaces:**
- Consumes: `useAuth` from Task 2.
- Produces: `<Navbar onLoginClick={() => void} />`. App owns the login dialog's open state and passes this callback; Task 4 adds the dialog.
- `<Logo />` is the gradient triangle plus the gradient "Goalitics" wordmark, linking to `/`.

- [ ] **Step 1: Write the failing tests.** Render inside `MemoryRouter` and `AuthProvider`.
  - The nav links Leagues, Sports, Teams and Players have hrefs `/leagues`, `/sports`, `/teams` and `/players`.
  - Logged out: a button with accessible name "Log in" exists, and clicking it calls `onLoginClick`.
  - Logged in as alex_smith: a button named "Account menu" shows the text "AS". Clicking it reveals "Log out", and clicking "Log out" brings back the "Log in" button.
  - A button named "Open menu" exists, for the mobile view.
- [ ] **Step 2: Run** `npm test -- --run src/components/Navbar`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Initials are the first letter of each `_`-separated part of the username, uppercased: `alex_smith` becomes "AS".
  - The active link uses `NavLink`, colored `#22D3EE`.
  - The mobile menu button is `md:hidden`. The link row is `hidden md:flex`, and while the menu is open, the links render in a stacked panel instead.
  - The navbar is sticky, with the translucent fill and the violet bottom border from the mockup.
- [ ] **Step 4: Run** the full suite with `npm test -- --run`. Expected: PASS. Then run `npm run lint`. Expected: no errors.
- [ ] **Step 5: Commit** with the message `feat(client): Arena Neon shell, navbar and routes`

---

### Task 4: Login dialog

**Files:**
- Create: `client/src/components/LoginDialog.jsx`
- Modify: `client/src/App.jsx`. Add an `open` state, render `<LoginDialog open onClose/>`, and pass `onLoginClick` to Navbar.
- Test: `client/src/components/LoginDialog.test.jsx`

**Interfaces:**
- Consumes: `useAuth().login`.
- Produces: `<LoginDialog open={bool} onClose={() => void} />`, built on the native `<dialog>` element with `showModal()`.

- [ ] **Step 1: Write the failing tests:**
  - The labelled inputs "Username" and "Password" exist.
  - Submitting `alex_smith` / `wrong` shows the text "Invalid username or password". `onClose` is not called.
  - Submitting `alex_smith` / `password123` calls `onClose`.
  - The submit button is disabled while the request is pending.
  - A hint line reads "Demo: any seed username, password password123".

  Note: jsdom lacks `showModal`. Stub it in `setup.js` with `HTMLDialogElement.prototype.showModal = function(){ this.open = true }` and the matching `close`.
- [ ] **Step 2: Run** `npm test -- --run src/components/LoginDialog`. Expected: FAIL.
- [ ] **Step 3: Implement.** Pressing Escape closes the dialog (native behavior). Focus starts in the Username input.
- [ ] **Step 4: Run** the full suite. Expected: PASS.
- [ ] **Step 5: Commit** with the message `feat(client): fake login dialog`

---

### Task 5: Home page (Welcome and My Teams)

**Files:**
- Create:
  - `client/src/pages/Home.jsx`: picks the view
  - `client/src/pages/Welcome.jsx`
  - `client/src/pages/MyTeams.jsx`
  - `client/src/components/TeamCard.jsx`
  - `client/src/components/TeamLogo.jsx`
- Modify: `client/src/App.jsx`. Replace the `Home` stub, and pass `onGetStarted` (the same callback that opens login) to Home.
- Test: `client/src/pages/Home.test.jsx`, `client/src/components/TeamLogo.test.jsx`

**Interfaces:**
- Consumes: `getTrackedTeams`, `getTrackedPlayers`, `getWelcomeData` from Task 1, and `useAuth` from Task 2.
- `Home` accepts an optional prop `api = { getTrackedTeams, getTrackedPlayers, getWelcomeData }` so tests can inject fixtures.
- `<TeamLogo team={{name, logo, abbr, colors}} size={40} />` renders an `<img alt="<name> logo">`. On the image's `onError`, it switches to an SVG shield in `colors` with the `abbr` text inside, and `role="img"` with the same accessible name.

- [ ] **Step 1: Write the failing tests.**
  - Logged out: the heading "Every league. Every stat." is shown, plus "Premier League" and "Harry Kane".
  - Logged in as alex_smith: "Welcome back, alex_smith", "Manchester City", "91", "PTS", "64", "WINS", "Erling Haaland".
  - Logged in, but the injected `api.getTrackedTeams` resolves to `[]`: the Welcome heading is shown.
  - A team with `lastResult: null` shows "No games yet". A team with `value: null` shows "—".
  - TeamLogo: firing `error` on the img replaces it with an element named "Manchester City logo" that contains the text "MCI".
- [ ] **Step 2: Run** `npm test -- --run src/pages src/components/TeamLogo`. Expected: FAIL.
- [ ] **Step 3: Implement.** Follow the mockup.
  - **Welcome:** the hero has radial violet and cyan glows. "Get started" calls `onGetStarted`. "Browse leagues" is a `Link` to `/leagues`. Below it, three cards: Popular leagues, Latest results, Top players.
  - **MyTeams:** a responsive grid of TeamCards, one column on mobile and two at `md` and up. The stat line reads `<value>` above `<unit> · <ordinal position>` (for example "1ST"), in cyan Russo One. Then a "Tracked players" row: name, team, `statValue statLabel`.
  - **Loading:** while loading, show skeleton cards of the same height so the content doesn't jump.
- [ ] **Step 4: Run** the full suite, then `npm run lint`. Expected: PASS and no errors.
- [ ] **Step 5: Commit** with the message `feat(client): welcome and my-teams home page`

---

### Task 6: Real team logos + visual check

**Files:**
- Create: `client/public/logos/1.png` … `client/public/logos/25.png` (team_id → team as listed in `server/db/data.sql`)

- [ ] **Step 1: Download each team's current logo** from its Wikipedia infobox, using the Wikimedia Commons or en.wikipedia file page and the PNG render at about 200px. Save as `<team_id>.png`. Save downloads into a fresh, empty temp directory first, check that each one is a real PNG with `file`, then move them into place.
- [ ] **Step 2: Verify** with `ls client/public/logos | wc -l`. Expected: `25`. Then run `file client/public/logos/*.png | grep -vc 'PNG image'`. Expected: `0`.
- [ ] **Step 3: Visual check.** Run `npm run dev` and open the page in a browser at widths 375 and 1440.
  - Logged out: the Welcome page shows.
  - Log in as alex_smith / password123: the My Teams page shows the City and Celtics logos.
  - Rename one logo temporarily: its badge fallback appears.
  - Log out: back to the Welcome page.
  - No horizontal scroll at 375px.
- [ ] **Step 4: Commit** with the message `feat(client): add team logos`

# Goalitics: handoff from Anthony's session (2026-11-30)

For a collaborator, or their coding agent, picking up the project. It covers what was done and why, the current state, what's missing, and what we need from you.

## Project in one paragraph

Goalitics is a multi-sport stats website for a database class project. The repo has three parts:

- `server/db/`: the MySQL schema (`schema.sql`, database `sports_app`, 11 tables), seed data (`data.sql`) and example queries (`queries.sql`).
- `server/`: an Express 5 + TypeScript server. It has no database connection yet.
- `client/`: React 19 + Vite 8 + Tailwind v4. This holds all the work described below.

Everything is merged into `main` on GitHub (PRs #3 and #4).

## Ground rules (read before changing anything)

1. **`schema.sql` is locked by the class assignment.** Don't add tables or columns. Solve modeling gaps with data conventions (below) or client-side files.
2. **Data conventions** (also commented inside `data.sql`):
   - `league_entry.points` holds league points for Soccer and Ice Hockey. For NBA, MLB and NFL it holds **wins**, because those leagues have no points system.
   - Every `player_stat` value is from the **2023 season** (2023-24 for leagues that span two years). `player_stat` has no season column.
   - `season.year` is the year a season **starts**: the Premier League's "2023" season is 2023-24.
   - Every seed user's password is **`password123`**, stored as a bcrypt hash (cost 10) in `app_user.password`.
3. **`client/src/data/seed.js` is generated, never edit it by hand.** After changing `data.sql`, run `cd client && npm run gen:seed`. It runs `client/scripts/gen-seed.py` (Python 3, no dependencies) and leaves out passwords. The test `seed.test.js` fails if `seed.js` and `data.sql` drift apart.

## What was done, and why

### 1. Seed data fixes (`server/db/data.sql`)
- **Every team now belongs to a league.** Teams 12–14 and 19–24 had no `league_entry` rows, so there was no way to tell which sport they played. Added 2023 entries for PSG, LAFC, Inter Miami, Yankees, Dodgers, Chiefs, 49ers, Oilers and Panthers. A teammate added most of the same rows on `main` at the same time. That merge conflict was resolved by keeping the teammate's MLS numbers (LAFC 67, Inter Miami 52) and adding PSG (76).
- **Stats made consistent.** Judge, Ohtani and Messi had 2024 numbers while everything else was 2023. They now have 2023 values: Judge 37 HR, Ohtani 44 HR, Messi 1 goal and 2 assists.
- **Passwords replaced.** `'hash_pw_123'`-style placeholders are now real bcrypt hashes, so a real bcrypt login will work against the seed users.

### 2. Landing page (`client/`)
Built on **sample data** because MySQL isn't installed on Anthony's Mac (see Missing). The layer is designed so switching to the real API changes only one file.

| Piece | File(s) | What it does |
|---|---|---|
| Data layer | `src/data/api.js` | `login(username, password)`, `getTrackedTeams(userId)`, `getTrackedPlayers(userId)` and `getWelcomeData()`. All return Promises and read the in-browser copy of the seed data. **This is the only file to change when switching to `fetch('/api/...')`.** |
| Auth | `src/auth/AuthContext.jsx` | `useAuth()` returns `{ user, login, logout }`. The user is saved in localStorage under `goalitics.user`, and a corrupt saved value counts as logged out. |
| Navbar | `src/components/Navbar.jsx`, `Logo.jsx` | Soccer-ball logo and "Goalitics" wordmark on the left. Leagues, Sports, Teams and Players links. A profile icon that opens login, or shows the user's initials and a log-out button. Collapses to a menu button on phones. |
| Login | `src/components/LoginDialog.jsx` | Native `<dialog>`. Shows "Invalid username or password" on a failed attempt. **Fake:** it accepts any seed username with `password123` and checks in the browser. |
| Home | `src/pages/Home.jsx` | Logged in **with** tracked teams: My Teams. Otherwise: Welcome. |
| Welcome | `src/pages/Welcome.jsx` | Left column: Popular leagues (with logos) and Top scorers. Right, wider: the 6 latest results as scoreboard rows with team logos. |
| My Teams | `src/pages/MyTeams.jsx`, `components/TeamCard.jsx` | One card per tracked team: logo, league, points or wins, position, last result. Then the tracked players' headline stats. |
| Logos | `public/logos/<team_id>.png` (25 files), `public/logos/leagues/<league_id>.png` (19 files) | Downloaded from Wikipedia. Trademarked, so only OK while the project stays private. |
| Logo fallback | `components/TeamLogo.jsx`, `data/teamStyle.js` | If an image fails to load, a shield badge with the team's abbreviation in its colors appears instead. Leagues 8, 13 and 22 (EuroLeague, KBO, ATP) have no logo file and use this. |
| Placeholder pages | `pages/ComingSoon.jsx` | `/leagues`, `/sports`, `/teams` and `/players` show "Coming soon". |
| Theme | `src/index.css` | White page, black navbar, pitch green `#15803D` (picked for 4.5:1 text contrast). Fonts: Russo One for headings, Chakra Petch for body (Google Fonts in `index.html`). All colors are tokens at the top of `index.css`. |

**Tests:** 30 Vitest + Testing Library tests across 7 files. Run `cd client && npm test -- --run` and `npm run lint`; both pass. The project uses `react-router` for routing.

**Design history, so you don't undo deliberate choices:** the first version had a dark violet/cyan "Arena Neon" theme and a big "Every league. Every stat." hero section. Anthony then asked for a white/green/black soccer look, a black-and-white soccer-ball logo, no hero section, and leagues + scorers on the left with results as the main area. Phone layout is low priority: keep what's there, don't spend effort on it.

## What's missing (next steps, roughly in order)

1. **A MySQL server.** Anthony's Mac (macOS 14 Sonoma, Apple silicon) has no MySQL, and Homebrew has no prebuilt MySQL for Sonoma any more. The plan is Oracle's **MySQL 8.4 LTS DMG** installer. To load the database:
   ```bash
   mysql -u root -p < server/db/schema.sql
   mysql -u root -p < server/db/data.sql
   ```
   `schema.sql` drops and recreates `sports_app`, so re-running both files resets to the seed data.
2. **Connect the server to MySQL.** `server/src/server.ts` only has `GET /`. It needs the `mysql2` package, a connection pool, and connection settings from environment variables.
3. **API routes that match `client/src/data/api.js`.** Each response must have the shape that function returns today. The tests in `client/src/data/api.test.js` show the exact shapes. Suggested routes:
   - `POST /api/login`: check the password with bcrypt against `app_user.password`; never send the hash to the browser.
   - `GET /api/users/:id/tracked-teams` and `GET /api/users/:id/tracked-players`
   - `GET /api/welcome`
4. **Point the client at the API.** Replace the bodies of the functions in `api.js` with `fetch` calls, and add a Vite dev proxy from `/api` to the Express port (5000). Then delete the `// shortcut:` comment in `api.js`. Also delete the client-side password check: real login must happen on the server.
5. **Real login sessions.** Today the browser just stores `{ id, username }`. With a real backend, use a session or token, so a user can't become someone else by editing localStorage.
6. **Leagues, Sports, Teams and Players pages.** All four are "Coming soon" placeholders. League logos for all leagues are already in `public/logos/leagues/`.
7. **Known small issues (deferred on purpose):**
   - A made-up user saved in localStorage (e.g. id 99) is treated as logged in. A real session fixes this.
   - If a data request fails, the page shows loading placeholders forever. This matters once `fetch` is used; add an error state.
   - A team with no standings row shows "PTS" whatever its sport.
   - The phone menu doesn't close on Escape, an outside click, or the logo.
   - Clicking outside the login dialog doesn't close it.
   - The fallback badge for Inter Milan is black on navy and hard to read. Inter Miami and Miami Heat both use "MIA".
   - Top scorers have no team logos yet (the data layer already has the team names).
8. **Housekeeping:** `README.md` is empty. Anthony has uncommitted formatting-only changes in `server/src/server.ts`.

## What we need from you

1. **Confirm two data questions:**
   - The MLS 2023 points on `main` are LAFC 67 and Inter Miami 52, the numbers your merge brought in. The other session thought LAFC 52 and Inter Miami 34 from memory. Which season are yours from?
   - Game 16 (2023-10-24, Lakers 107–119 Warriors) looks wrong. That score matches the Lakers' season opener, which we believe was against the Nuggets in Denver. Denver isn't in the database. Fix it or delete it?
2. **Agree on who builds the backend** (Missing #2–#5), and keep the response shapes the client expects (see `client/src/data/api.test.js`).
3. **If you change `data.sql`, run `npm run gen:seed` in `client/`** and commit the regenerated `seed.js` in the same PR.
4. **Keep the schema locked.** If something truly can't be done without a schema change, raise it with the team first, since the assignment fixes it.

# Goalitics landing page: design

## Why
First real screen of Goalitics, a multi-sport stats site built on the `sports_app` database (class project; schema is fixed). A visitor should immediately understand what the site is; a returning user with tracked teams should see their teams right away.

## Goals
- Navbar on every page: logo + "Goalitics" left, links (Leagues, Sports, Teams, Players) center, profile icon right that opens login.
- Home page shows one of two states:
  - **Welcome** — logged out, or logged in with no tracked teams: hero ("Every league. Every stat.", one-line pitch, "Get started" → login, "Browse leagues"), then three preview cards: popular leagues, latest results, top players.
  - **My Teams** — logged in with tracked teams: "Welcome back, <username>", one card per tracked team (logo, name, league, position, points-or-wins, last result), then a tracked-players row (name + headline stat).
- When logged in, the profile icon shows the user's initials and offers log out.

## Non-goals
- Real backend: no MySQL connection, API routes, or real auth yet (next project).
- Leagues / Sports / Teams / Players pages: links go to "coming soon" placeholders.
- Sign-up, password reset, editing tracked teams.

## Anti-goals
- Bland, default-looking UI (the starter page's problem).
- Sample data that doesn't match the database, or a shape that forces a rewrite when the real API arrives.

## Constraints
- React 19 + Vite 8 + Tailwind v4 (already set up). Schema cannot change.
- MySQL isn't installed on the dev machine.
- Real team logos are trademarked: fine while the project stays private.

## Approaches
1. **Design first on sample data** — *chosen.* Page built against a sample-data module shaped like the future API; fake login against seed users. Lets the design be seen and adjusted now, and needs no database.
2. Full stack now (mysql2, bcrypt login, endpoints, then UI) — ~2× the work, and nothing renders until MySQL is installed and seeded.
3. Real API without login (pick a user ID) — rejected: skips the one part the user explicitly wants.

## Decided
- **Visual style: Arena Neon.** Near-black background (`#0A0A14`), violet `#8B5CF6` → cyan `#06B6D4` gradient accents, muted text `#9CA3AF`, translucent cards with violet borders. Fonts: Russo One (headings), Chakra Petch (body), via Google Fonts. Mockup: `.superpowers/brainstorm/*/content/visual-style.html`, option C.
- **Real team logos** as files in `client/public/logos/<team_id>.(svg|png)`, one per team (25).
- **Points label:** "PTS" for soccer and NHL, "WINS" for NBA/MLB/NFL (matches the seed data convention).
- **Fake login:** form takes username + password; succeeds for any seed username with `password123` (the documented seed password).

## Left to the builder (my calls, correctable)
- Sample data lives in `client/src/data/sampleData.js`, mirroring seed rows, with a tiny function layer (`getTrackedTeams(userId)`, `getWelcomeData()`, `login(username, password)`) returning Promises, so swapping in `fetch('/api/...')` later touches only that file.
- Routing with `react-router` so the nav links have real URLs for the future pages.
- Logged-in user kept in React state, mirrored to `localStorage` so a refresh keeps you signed in.
- If a logo file is missing, fall back to a badge with the team abbreviation in team colors.
- Under 768px, nav links collapse into a menu button.
- Remove the Vite starter page and assets (`App.css`, `src/assets/`, starter styles in `index.css`), which also removes the stray `z` typo.
- Accessibility: visible focus rings, `aria-label` on the icon-only profile button, logo `alt` text, SVG icons (no emoji), `prefers-reduced-motion` respected for the glow effects.

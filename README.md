# ShiftBoard

ShiftBoard is a team management web app for small retail crews. It puts the weekly schedule, shift handoff notes, and sales goals in one place, so teams stop relying on group texts and memory to stay on the same page.

I built this as my final project for Modern Technologies at American International College. The idea comes from my job as a sales team lead at Hey Dude, where keeping everyone updated on who's working and what happened last shift is a daily challenge.

## Live Demo

- **App:** https://shiftboard-frontend-1020370097605.us-central1.run.app
- **API health check:** https://shiftboard-backend-1020370097605.us-central1.run.app/api/health

The first account created becomes the team lead. Accounts created after that are associates. Demo data resets when Cloud Run redeploys, which now happens automatically on every merge to `main`.

## Status

**All 3 sprints complete.** ShiftBoard has the MVP features plus two enhancements, sales goal tracking and login protection. It has 89 automated tests that run on every push and pull request, and a GitHub Actions pipeline that deploys to Google Cloud Run automatically when tests pass.

| Sprint | Focus | Status |
|---|---|---|
| Sprint 1 | MVP core features, Docker, first deployment | Done |
| Sprint 2 | Automated tests and a GitHub Actions pipeline | Done |
| Sprint 3 | Sales goals, login rate limiting, single container Docker, polish, documentation | Done |

## Features

- **Accounts and login:** sign up with email validation, hashed passwords, and login that stays active after a page refresh
- **Lead and associate roles:** leads manage the team. Associates can view but not edit. Roles are enforced on the server, not just hidden in the UI
- **Weekly schedule:** leads add, edit, and delete shifts. Everyone sees the week Monday to Sunday with their own shifts highlighted, plus Prev, Today, and Next buttons
- **Shift notes:** any team member can post a handoff note of up to 500 characters, shown newest first with the author and time
- **Mobile friendly:** the schedule stacks by day on phone screens

**Added in Sprint 3, beyond the MVP**

- **Sales goals:** leads set a daily goal, a weekly goal, and today's sales total. Everyone sees progress bars for today and this week, and the bar turns green when a goal is reached
- **Login protection:** after 5 wrong passwords for the same account from one device, or 20 from all devices combined, login is blocked for 15 minutes
- **Polish:** loading messages on every page, buttons that disable while saving, and a clear message when the server can't be reached

## Technology Stack

- **Frontend:** React 18, Vite, React Router, served by nginx
- **Backend:** Node.js, Express
- **Database:** SQLite with `better-sqlite3`
- **Authentication:** bcrypt password hashing, JSON Web Tokens
- **Containers:** Docker, Docker Compose
- **Hosting:** Google Cloud Run
- **Testing:** Jest and Supertest for the backend, Vitest and React Testing Library for the frontend
- **Automation:** GitHub Actions
- **Project management:** Jira for epics, stories, and sprints, plus Confluence
- **AI tools:** GitHub Copilot, Claude

## Project Structure

```
backend/
  src/
    app.js              Express app and routes
    server.js           Starts the server
    db.js               SQLite connection and tables
    middleware/
      auth.js           Login token check and lead only check
      loginLimiter.js   Blocks repeated failed logins
    routes/             auth, users, shifts, notes, goals
  tests/                Jest and Supertest API tests
  Dockerfile
frontend/
  src/
    pages/              Login, Signup, Schedule, Notes, Goals, Team
    components/         NavBar, ProtectedRoute, ProgressBar
    api.js              API helper that sends the login token
    AuthContext.jsx     Shared login state
    tests/              Vitest component tests
  Dockerfile
  nginx.conf
Dockerfile              Single container image: frontend and backend together
docker-compose.yml
.github/workflows/ci-cd.yml
cloudbuild-backend.yaml
cloudbuild-frontend.yaml
```

## Architecture

```
Browser
  |
  |  React app built with Vite
  v
Frontend on Cloud Run, served by nginx
  |
  |  JSON requests to /api with a login token
  v
Backend on Cloud Run, Node.js and Express
  |
  v
SQLite database inside the backend container
```

**Key decisions**

| Decision | Why |
|---|---|
| React and Express | Same stack as the class Recipe app, so I could reuse the Docker and deployment setup and focus on features |
| SQLite instead of PostgreSQL | Free and simple. Cloud SQL would bill around the clock and go past my $10 budget alert. The tradeoff is that data resets on redeploy |
| Roles checked on the server | Hiding buttons isn't security. Every lead only API route checks the role, so associates are blocked even if they call the API directly |
| `app.js` separate from `server.js` | Tests import the app without starting a server |
| Money stored in whole cents | Prevents rounding errors when adding up sales |
| Backend limited to one Cloud Run instance | Keeps all users on the same SQLite data and the same login attempt counts |
| Deploy with no traffic, then health check | Broken versions never reach users |
| One container option | A root Dockerfile builds the frontend into the backend image, so the whole app runs with one `docker run` command |

## Getting Started

### Option 1: One container with docker run

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/). Works the same on Windows, Mac, and Linux.

```bash
git clone https://github.com/camraz88/FinalProject_ModernTechnologies.git
cd FinalProject_ModernTechnologies
docker build -t shiftboard .
docker run -p 5000:5000 -e JWT_SECRET=choose-a-long-random-secret shiftboard
```

Open http://localhost:5000. Stop with `Ctrl + C`. The container runs in production mode, so it won't start without `JWT_SECRET`.

### Option 2: Separate containers with Docker Compose

```bash
docker compose up --build
```

Open http://localhost:3000. Stop with `Ctrl + C`, then `docker compose down`. This mirrors how the app runs on Cloud Run, as a separate frontend and backend.

### Option 3: Run with Node

Requires Node.js 20 or newer. Use two terminals.

```bash
# Terminal 1
cd backend
npm install
npm run dev
```

```bash
# Terminal 2
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The API runs on http://localhost:5000.

### Environment Variables

| Variable | Where | Purpose |
|---|---|---|
| `JWT_SECRET` | backend | Secret used to sign login tokens. Required in production, where the server refuses to start without it. A development default is used locally if it isn't set. |
| `NODE_ENV` | backend | Set to `production` in the Docker images. |
| `DB_PATH` | backend | Location of the SQLite file. Defaults to `backend/data/shiftboard.db`. |
| `PORT` | backend | API port. Defaults to 5000. |
| `VITE_API_URL` | frontend, at build time | Backend URL the frontend calls. Defaults to `http://localhost:5000`. Left empty in the single container image, so the frontend calls the API on the same server. |

## Using ShiftBoard

1. Create the first account. It becomes the team lead.
2. Have team members create accounts. They start as associates.
3. As a lead, add shifts on the **Schedule** page and change roles on the **Team** page.
4. Anyone can post handoff notes on the **Shift Notes** page.
5. As a lead, set goals and enter sales on the **Goals** page. Everyone can see the progress.

## Docker Notes

- The backend uses `node:20-slim`. The image installs `python3`, `make`, and `g++` so `better-sqlite3` can compile if no prebuilt version matches the container.
- The frontend is a two stage build: Node builds the React app, then nginx serves the files.
- `nginx.conf` sends every route to `index.html`, so refreshing `/schedule` or `/notes` loads the app instead of a 404.
- Docker Compose stores the container database in a named volume called `shiftboard_data`, so data survives `docker compose down`.
- The root `Dockerfile` builds the React app first, then copies it into the backend image. The backend serves it, and any page route that isn't `/api` loads the app.

## Testing

ShiftBoard has 89 automated tests.

| Area | Tools | Tests | What they cover |
|---|---|---|---|
| Backend | Jest, Supertest | 61 | Sign up, login, rate limiting, roles, shifts, notes, sales goals, production settings |
| Frontend | Vitest, React Testing Library | 28 | Login form, navigation bar, schedule, goals page, progress bars, API helper, date helpers |

Run them locally:

```bash
cd backend
npm test
```

```bash
cd frontend
npm test
```

Some of the tests check security rules directly:

- An associate gets **403 Forbidden** when calling a lead only route
- A wrong password and an unknown email return the same error message
- A note containing `'); DROP TABLE notes; --` is stored as plain text
- A note that isn't text is rejected instead of crashing the server
- The 6th wrong password is blocked, and 20 guesses spread across 5 IP addresses are blocked too
- Sales amounts with fractions of a cent are rejected instead of being silently rounded
- The server refuses to start in production without a login secret

Each backend test file uses its own temporary SQLite database, so tests never touch real data and can't affect each other.

## Automated Pipeline

The workflow in `.github/workflows/ci-cd.yml` has two jobs.

**1. Run tests** runs on every push and every pull request. It installs packages with `npm ci`, runs the backend and frontend tests, and checks that the frontend builds.

**2. Deploy to Cloud Run** runs only on pushes to `main`, and only if every test passed. For each service it:

1. Builds a Docker image tagged with the commit and pushes it to Google Cloud
2. Deploys the new version with **no traffic**, so users stay on the current version
3. Runs a health check against the new version: `/api/health` for the backend and the Schedule page for the frontend
4. Moves all users to the new version only if the health check passes

### Failing safely and rolling back

If tests fail, the deploy job never runs. I tested this on purpose in PR 13 by breaking the health check test. The pipeline showed a red X and skipped deployment, and the PR was closed without merging.

If a new version fails its health check, users are never moved to it, so they stay on the last working version and the pipeline fails. To roll back by hand:

```bash
gcloud run revisions list --service shiftboard-backend --region us-central1
gcloud run services update-traffic shiftboard-backend --region us-central1 --to-revisions REVISION_NAME=100
```

### GitHub Secrets

Set these in the GitHub repo under **Settings**, then **Secrets and variables**, then **Actions**. The pipeline stops with a clear error if any are missing.

| Secret | Purpose |
|---|---|
| `GCP_SA_KEY` | JSON key for the `github-actions-deployer` service account |
| `GCP_PROJECT_ID` | Google Cloud project ID |
| `JWT_SECRET` | Secret used to sign login tokens in production |

The service account has only the roles it needs to deploy: Cloud Run Admin, Service Account User, Storage Admin, and Artifact Registry Writer.

### Manual deployment backup

`cloudbuild-backend.yaml` and `cloudbuild-frontend.yaml` were used for the first deployment in Sprint 1. They still work as a manual backup through Cloud Build triggers if GitHub Actions is unavailable.

## Git Workflow

All code changes were made on feature branches and merged into `main` through pull requests. The only commits made directly to `main` were README edits from GitHub's web editor, at project setup in Unit 11 and for the Sprint 2 and Sprint 3 documentation. In Sprint 3 I turned on branch protection requiring a pull request and passing tests, and removed the owner bypass after noticing the final README edit had gone around it.

| PR | Branch | Jira |
|---|---|---|
| 1 | `feature/SB-4-SB-9-accounts-login` | SB-4, SB-9 |
| 2 | `feature/SB-13-navigation` | SB-13 |
| 3 | `feature/SB-16-roles` | SB-16 |
| 4 | `feature/SB-21-SB-25-weekly-schedule` | SB-21, SB-25 |
| 5 | `feature/SB-29-shift-notes` | SB-29 |
| 6 | `fix/notes-input-validation` | Bug found in code review |
| 7 | `feature/SB-39-docker` | SB-39 |
| 8 | `feature/SB-43-cloud-deploy` | SB-43 |
| 9 | `docs/sprint-1-readme` | Sprint 1 documentation |
| 10 | `feature/SB-47-automated-tests` | SB-47 |
| 11 | `feature/SB-51-ci-pipeline` | SB-51 |
| 12 | `feature/SB-51-SB-59-auto-deploy` | SB-51, SB-59 |
| 13 | `test/broken-test-demo` | Closed without merging. Proved failing tests block deployment |
| 14 | `feature/SB-33-SB-36-sales-goals` | SB-33, SB-36 |
| 15 | `fix/goals-copilot-review` | Fixes from the Copilot code review of sales goals |
| 16 | `feature/SB-XX-login-rate-limiting` | Login rate limiting, including a Copilot review fix |
| 17 | `feature/SB-XX-single-container-docker` | Single container Docker |
| 18 | `feature/SB-XX-code-quality` | Code quality and polish |

**Code review:** in Sprint 3 I reviewed each feature with GitHub Copilot before merging and posted the findings and my decisions as comments on the pull request. Two reviews led to real fixes, in PRs 15 and 16.

## AI Tool Usage

I used two AI tools throughout all 3 sprints, each for different jobs.

Every file with AI generated code has a comment at the top naming the tool, for example:

```js
// AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
```

Code written by GitHub Copilot is marked with its own `AI-GENERATED (GitHub Copilot)` comment right above it.

### Claude

- **Planning:** helped with user stories and acceptance criteria
- **Code generation:** generated the starting code for each feature. I ran it, tested it against the acceptance criteria, and committed it in small pieces on feature branches
- **Architecture decisions:** recommended SQLite over PostgreSQL to avoid Cloud SQL costs, and splitting `app.js` from `server.js` so tests can import the app in Sprint 2
- **Debugging:** diagnosed the Docker build failure, which was missing build tools for `better-sqlite3`, and the Cloud Run 403 errors
- **Security testing:** suggested testing the role check by calling the API directly as an associate.
- **Tests and pipeline:** generated the starting test files and the GitHub Actions workflow in Sprint 2. I ran the tests locally, checked them against the acceptance criteria, and watched each pipeline run on GitHub before merging.
- **Safe deployment:** suggested deploying each new version with no traffic and health checking it before switching users over
- **Sprint 3 features:** generated the starting code for sales goals, login rate limiting, the single container Dockerfile, and the polish changes. It also checked each Copilot review finding against the running code before I decided what to fix
- **Debugging in Sprint 3:** found that 3 frontend tests failed only on my Node 26 because of its experimental localStorage, and that a paused Docker Desktop was still holding port 5000

### GitHub Copilot

**1. Explaining code.** I asked Copilot Chat to explain `backend/src/middleware/auth.js`. It walked through how `requireAuth` checks the token and reloads the user from the database so role changes take effect immediately, and how `requireLead` returns 403 for associates. At that point in the project, it also correctly noticed that `requireLead` wasn't attached to any route yet. I attached it in the roles branch in PR 3.

**2. Accessibility fix.** I asked Copilot to add an `aria-label` so screen readers know the nav bar is the main navigation:

```jsx
<nav aria-label="Main navigation">
```

**3. New feature.** I asked Copilot to add a Today button that jumps back to the current week. It wrote:

```jsx
<button type="button" onClick={() => setWeekStart(startOfWeek(new Date()))}>
  Today
</button>
```

**4. Security code review.** I asked Copilot to review `backend/src/routes/notes.js` for SQL injection and missing validation. It confirmed the queries use `?` placeholders, so input like `'); DROP TABLE notes; --` is stored as plain text and can't change the SQL. It also caught a real bug: `.trim()` assumed the note was a string, so sending a non text value crashed the route with a 500 error. I fixed it in PR 6:

```js
// Before
const body = (req.body.body || '').trim();

// After
const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';
```

**5. Writing a test.** I asked Copilot to add a test that a lead can't create a shift with a badly formatted date. It wrote this test, which passed on the first run:

```js
test('a lead cannot create a shift with a badly formatted date', async () => {
  const res = await asLead(request(app).post('/api/shifts')).send({
    user_id: associate.user.id,
    date: '12/15/2026',
    start_time: '09:00',
    end_time: '17:00',
  });
  expect(res.status).toBe(400);
});
```

**6. Commit messages.** GitHub Copilot suggested the commit message and description for the Sprint 1 README update, which I reviewed before committing.

**7. Reviewing sales goals.** Copilot flagged that floating point rounding could silently change money values. I confirmed it: `1.005` was saved as `1.00`. I fixed it by storing money in whole cents and rejecting fractions of a cent. Its second finding, that a missing request body caused a 500 error, didn't reproduce, but checking it showed that badly formed JSON returned an HTML stack trace. I fixed that too.

**8. Reviewing login rate limiting.** Copilot pointed out that limiting by IP address and email lets an attacker spread guesses across many IP addresses. Locking the account after 5 failures from anywhere would let an attacker lock real users out on purpose, so I added a second, higher limit of 20 failures per account from all devices combined.

### What I learned about AI tools

AI made me much faster, but it didn't replace testing. Copilot's first review said no vulnerabilities were found and the input bug only came out when I asked a follow up question. Every AI generated change was run and tested before I committed it. In Sprint 3 the reviews were most useful when I checked each finding myself: one was a real bug, one didn't reproduce but led me to a different real issue, and one was a valid tradeoff that needed a judgment call instead of the obvious fix.

## Security

- Passwords are hashed with bcrypt and never stored in plain text
- Login errors use one message for a wrong email or a wrong password, so attackers can't tell which accounts exist
- Lead only actions are checked on the server. I logged in as an associate and called the role change API directly from PowerShell. The server returned **403 Forbidden** with the message: Only team leads can do that.
- All database queries use prepared statements, which prevents SQL injection
- React escapes note text when displaying it, which prevents script injection
- The production login secret and Google Cloud key are stored as GitHub secrets, not in the code
- The deploy service account only has the roles it needs, and I rotated its key in Sprint 2 by creating a new one and deleting the old one
- Repeated failed logins are blocked per device and per account, which stops password guessing without making it easy to lock real users out
- Login and sign up values that aren't text are rejected instead of crashing the server
- The server refuses to start in production without a real login secret
- Badly formed requests get a short JSON error instead of a stack trace
- Branch protection on `main` requires a pull request and passing tests

## Challenges

| Problem | Cause | Fix |
|---|---|---|
| Docker backend build failed | `better-sqlite3` had no prebuilt binary for the container, and the slim image had no Python or C++ compiler | Installed `python3`, `make`, and `g++` in the backend Dockerfile |
| Cloud Run returned 403 Forbidden | Services required authentication by default | Allowed unauthenticated access in each service's Security tab |
| Notes route crashed on non text input | `.trim()` was called without checking the type | Added a type check that Copilot found |
| Project files disappeared mid sprint | Local `.js` files and `node_modules` were deleted outside of git | Restored tracked files with `git restore` and reinstalled packages |
| Couldn't reuse the Unit 10 deploy key | The key file had been deleted after the earlier assignment | Created a new key for the same service account and deleted the old one |
| Review fixes missed the merge, twice | A pull request was merged before the fix commit was pushed | Moved each fix to its own branch and PR. Turned on branch protection so merges wait for passing tests |
| 3 frontend tests failed only on my computer | Node 26 has an experimental `localStorage` that hid the browser version the tests use. GitHub Actions uses Node 20, where they passed | Added a fallback `localStorage` in the test setup so tests pass on any Node version |
| Backend couldn't start: port 5000 in use | The single container test was still running, and Docker Desktop was paused, so it couldn't be stopped | Resumed Docker Desktop and stopped the container |

## Known Limitations

- **Data resets on the live site.** SQLite data lives inside the Cloud Run container, so it's lost every time the pipeline deploys or the container restarts. The backend is limited to one instance so all users at least share the same data. A managed database such as Firestore or Cloud SQL would fix this.
- **Login attempt counts are kept in memory.** They reset when the backend restarts. This works because the backend runs as one instance. More instances would need a shared store such as Redis.
- **No rate limit on posting notes.** A user could post many notes quickly. Login is protected, but other routes are not yet.

## Project Management

- **Jira:** epics, user stories with acceptance criteria, subtasks, three sprints, and time tracking
- **Confluence:** ShiftBoard space with the Project Overview, Sprint 1 Progress, Sprint 2 Review and Retrospective, and Sprint 3 Review and Retrospective pages, linked to the Jira project. Each sprint page includes a retrospective

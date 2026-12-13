# ShiftBoard

ShiftBoard is a team management web app for small retail crews. It puts the weekly schedule and shift handoff notes in one place, so teams stop relying on group texts and memory to stay on the same page.

I built this as my final project for Modern Technologies at American International College. The idea comes from my job as a sales team lead at Hey Dude, where keeping everyone updated on who's working and what happened last shift is a daily challenge.

## Live Demo

- **App:** https://shiftboard-frontend-1020370097605.us-central1.run.app
- **API health check:** https://shiftboard-backend-1020370097605.us-central1.run.app/api/health

The first account created becomes the team lead. Accounts created after that are associates. Demo data resets when Cloud Run redeploys.

## Status

**Sprint 1 MVP complete.** All 9 Sprint 1 stories are built, merged through pull requests, running in Docker, and deployed to Google Cloud Run.

| Sprint | Focus | Status |
|---|---|---|
| Sprint 1 | MVP core features, Docker, first deployment | Done |
| Sprint 2 | Automated tests and a GitHub Actions pipeline | Up next |
| Sprint 3 | Sales goals, final documentation, retrospective | Planned |

## Features

- **Accounts and login:** sign up with email validation, hashed passwords, and login that stays active after a page refresh
- **Lead and associate roles:** leads manage the team. Associates can view but not edit. Roles are enforced on the server, not just hidden in the UI
- **Weekly schedule:** leads add, edit, and delete shifts. Everyone sees the week Monday to Sunday with their own shifts highlighted, plus Prev, Today, and Next buttons
- **Shift notes:** any team member can post a handoff note of up to 500 characters, shown newest first with the author and time
- **Mobile friendly:** the schedule stacks by day on phone screens

## Technology Stack

- **Frontend:** React 18, Vite, React Router, served by nginx
- **Backend:** Node.js, Express
- **Database:** SQLite with `better-sqlite3`
- **Authentication:** bcrypt password hashing, JSON Web Tokens
- **Containers:** Docker, Docker Compose
- **Hosting:** Google Cloud Run, deployed with Cloud Build
- **Project management:** Jira for epics, stories, and sprints, plus Confluence
- **AI tools:** GitHub Copilot, Claude

## Project Structure

```
backend/
  src/
    app.js              Express app and routes
    server.js           Starts the server
    db.js               SQLite connection and tables
    middleware/auth.js  Login token check and lead-only check
    routes/             auth, users, shifts, notes
  Dockerfile
frontend/
  src/
    pages/              Login, Signup, Schedule, Notes, Team
    components/         NavBar, ProtectedRoute
    api.js              API helper that sends the login token
    AuthContext.jsx     Shared login state
  Dockerfile
  nginx.conf
docker-compose.yml
cloudbuild-backend.yaml
cloudbuild-frontend.yaml
```

## Getting Started

### Option 1: Run with Docker, recommended

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/camraz88/FinalProject_ModernTechnologies.git
cd FinalProject_ModernTechnologies
docker compose up --build
```

Open http://localhost:3000. Stop with `Ctrl + C`, then `docker compose down`.

### Option 2: Run with Node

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
| `JWT_SECRET` | backend | Secret used to sign login tokens. A development default is used locally if it isn't set. |
| `DB_PATH` | backend | Location of the SQLite file. Defaults to `backend/data/shiftboard.db`. |
| `PORT` | backend | API port. Defaults to 5000. |
| `VITE_API_URL` | frontend, at build time | Backend URL the frontend calls. Defaults to `http://localhost:5000`. |

## Using ShiftBoard

1. Create the first account. It becomes the team lead.
2. Have team members create accounts. They start as associates.
3. As a lead, add shifts on the **Schedule** page and change roles on the **Team** page.
4. Anyone can post handoff notes on the **Shift Notes** page.

## Docker Notes

- The backend uses `node:20-slim`. The image installs `python3`, `make`, and `g++` so `better-sqlite3` can compile if no prebuilt version matches the container.
- The frontend is a two stage build: Node builds the React app, then nginx serves the files.
- `nginx.conf` sends every route to `index.html`, so refreshing `/schedule` or `/notes` loads the app instead of a 404.
- Docker Compose stores the container database in a named volume called `shiftboard_data`, so data survives `docker compose down`.

## Deployment

Both services are deployed to Google Cloud Run in `us-central1` using manually run Cloud Build triggers:

1. `shiftboard-backend-deploy` runs `cloudbuild-backend.yaml`, which builds the backend image, pushes it, and deploys it. The `_JWT_SECRET` substitution variable sets the login secret.
2. `shiftboard-frontend-deploy` runs `cloudbuild-frontend.yaml` with `_API_URL` set to the backend URL, so the frontend is built pointing at the live API.
3. Both services were set to allow unauthenticated access in Cloud Run's Security settings.

Automating this with GitHub Actions is planned for Sprint 2.

## Git Workflow

Every feature was built on its own branch and merged into `main` through a pull request. Nothing was pushed directly to `main`.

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

## AI Tool Usage

I used two AI tools throughout Sprint 1, each for different jobs.

### Claude

- **Planning:** helped with user stories and acceptance criteria
- **Code generation:** generated the starting code for each feature. I ran it, tested it against the acceptance criteria, and committed it in small pieces on feature branches
- **Architecture decisions:** recommended SQLite over PostgreSQL to avoid Cloud SQL costs, and splitting `app.js` from `server.js` so tests can import the app in Sprint 2
- **Debugging:** diagnosed the Docker build failure, which was missing build tools for `better-sqlite3`, and the Cloud Run 403 errors
- **Security testing:** suggested testing the role check by calling the API directly as an associate.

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

### What I learned about AI tools

AI made me much faster, but it didn't replace testing. Copilot's first review said no vulnerabilities were found and the input bug only came out when I asked a follow up question. Every AI generated change was run and tested before I committed it.

## Security

- Passwords are hashed with bcrypt and never stored in plain text
- Login errors use one message for a wrong email or a wrong password, so attackers can't tell which accounts exist
- Lead only actions are checked on the server. I logged in as an associate and called the role change API directly from PowerShell. The server returned **403 Forbidden** with the message: Only team leads can do that.
- All database queries use prepared statements, which prevents SQL injection
- React escapes note text when displaying it, which prevents script injection
- The production login secret is passed in as a Cloud Build variable, not stored in the code

## Challenges

| Problem | Cause | Fix |
|---|---|---|
| Docker backend build failed | `better-sqlite3` had no prebuilt binary for the container, and the slim image had no Python or C++ compiler | Installed `python3`, `make`, and `g++` in the backend Dockerfile |
| Cloud Run returned 403 Forbidden | Services required authentication by default | Allowed unauthenticated access in each service's Security tab |
| Notes route crashed on non text input | `.trim()` was called without checking the type | Added a type check that Copilot found |
| Project files disappeared mid sprint | Local `.js` files and `node_modules` were deleted outside of git | Restored tracked files with `git restore` and reinstalled packages |

## Known Limitations

- **Data resets on the live site.** SQLite data lives inside the Cloud Run container, so it's lost when the service redeploys or restarts, and separate container instances don't share data. A managed database such as Firestore or Cloud SQL would fix this.
- **No rate limiting.** A user could post many notes quickly. Planned as a future improvement.
- **No automated tests yet.** Tests and the GitHub Actions pipeline are Sprint 2.

## Project Management

- **Jira:** epics, user stories with acceptance criteria, subtasks, three sprints, and time tracking
- **Confluence:** ShiftBoard space with the Project Overview and Sprint 1 progress pages, linked to the Jira project

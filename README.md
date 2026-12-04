# ShiftBoard

ShiftBoard is a team management web app for small retail crews. It puts the weekly schedule, shift handoff notes, and sales goals in one place, so teams stop relying on group texts and memory to stay on the same page.

I built this as my final project for Modern Technologies at American International College. The idea comes from my job as a sales team lead at Hey Dude, where keeping everyone updated on who's working and what happened last shift is a daily challenge.

## Status

🚧 **Planning phase.** The MVP is in development (Sprint 1). Work is tracked in Jira.

## Target Users

- **Team leads:** post schedules, pass along updates, and set goals
- **Associates:** check shifts and catch up on shift notes from their phones

## Features

**MVP (Sprint 1)**
- Secure login with two roles: leads can edit, associates can view
- Shared weekly schedule
- Shift notes feed for handoffs between closing and opening crews

**Stretch goal (Sprint 3)**
- Daily and weekly sales goals with progress tracking

## Planned Technology Stack

- **Frontend:** React (Vite), served by nginx
- **Backend:** Node.js, Express
- **Database:** SQLite
- **Containers:** Docker
- **CI/CD:** GitHub Actions
- **Hosting:** Google Cloud Run
- **Project management:** Jira
- **AI tools:** GitHub Copilot, Claude

## Getting Started

Setup instructions will be added once the MVP is built. The planned steps are:

1. Clone the repository: `git clone https://github.com/camraz88/FinalProject_ModernTechnologies.git`
2. Install dependencies in `backend/` and `frontend/`: `npm install`
3. Start the app locally with Docker

## AI Integration

AI tools will be used to generate boilerplate code, write tests, draft Dockerfiles and GitHub Actions workflows, and debug errors. Each use will be logged in this section as the project progresses.

## Known Limitations

- SQLite data on Cloud Run can reset when a container restarts or redeploys. This is acceptable for the course demo; a managed database such as Firestore would be the next step for real use.

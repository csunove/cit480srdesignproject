# Mentor & Me v1

CSUN CIT Senior Design, Team 3. React **18**, TypeScript, Vite, Tailwind CSS,
Python **3.11**, FastAPI, SQLAlchemy, PostgreSQL **16**, Alembic, and GitHub Actions.

Mentor & Me connects CSUN students and alumni for mentorship. The team has deployed
the starter backend and frontend on AWS and added the Figma Make design as an
interactive prototype.

## Semester scope

**Fall 2026 delivers an interactive browser-based prototype with simulated data.**
The goal is to demonstrate the student and mentor journeys, review the interface,
and make the class demo consistent and reliable. Simulated accounts, profiles,
requests, matches, messages, and recommendation scores are intentional for this
semester. No app store release is planned.

**Next semester covers live application data and backend feature integration.**
Real authentication, email verification, persistent profiles and messages, domain
schema, and calculated recommendations belong to that phase. The existing FastAPI,
PostgreSQL, Docker, and CI foundation supports that later work.

## Live site and current progress

- [Project landing page](https://mentorandme.com/)
- [Frontend prototype](https://mentorandme.com/prototype)
- [API health](https://mentorandme.com/api/health)

| Area | Current implementation | Next work |
| --- | --- | --- |
| Frontend | React prototype with signup, mentor and mentee profile setup, discovery, requests, matches, and chat screens | This semester: validate demo journeys, state consistency, accessibility, and responsive layouts |
| Backend foundation | FastAPI health endpoints, PostgreSQL connectivity checks, and a baseline migration | Next semester: implement authentication and application endpoints |
| Data | The baseline migration creates and seeds `system_release` | Next semester: add domain tables and persistent application data |
| Hosting | AWS deployment with the `mentorandme.com` domain | Confirm the deployment branch and document the deployment procedure with the hosting teammate |
| Validation | Backend, frontend, and container CI checks passed for the frontend prototype PR | Review the deployed user flows and repeat checks for later changes |

The prototype uses sample profiles, fixed match percentages, and browser memory.
Signup and chat interactions demonstrate the intended flow. Real account creation,
authentication, saved profiles, calculated recommendations, and persistent messages
are next-semester backend integration work. Use fictional information and sample
passwords when reviewing it. Passing CI verifies the checks described below; it does
not establish that every prototype journey has been manually reviewed.

## Updated interactive prototype

The December 3 Figma export is integrated at `/prototype`. It adds separate sign-in
and email verification previews, role selection, expanded student and mentor onboarding,
student profiles and interests, availability and meeting previews, mentor requests,
and explanatory recommendation screens. Discovery includes swipe controls and mentor
profile tabs. The prototype displays a sample-data notice throughout.

These are browser-only demonstrations. No email is sent, no account is authenticated,
and generated summaries, research references, match scores, and recommendation weights
are illustrative fixtures, not actual AI results or verified research. Data resets on
refresh. Backend feature integration is scheduled for next semester. The existing health page, API,
Docker setup, and AWS deployment configuration are retained.

## Run with Docker

Install Docker with Compose v2, then from this directory:

```sh
test -f .env || cp .env.example .env
docker compose up --build -d --wait
```

- App: http://localhost:8080
- API health: http://localhost:8080/api/health
- API documentation: http://localhost:8000/docs
- OpenAPI: http://localhost:8000/openapi.json

Compose starts a **local** PostgreSQL instance, waits for it, runs the migration as a
separate one-shot service, then starts the API and web server. Database data persists
in a named volume. `docker compose down` stops services without deleting data.
`docker compose down -v` deletes the local database; use only for disposable data.
The supplied password is for local development only. Local Compose credentials must
be URL-safe; percent-encode credentials when constructing other database URLs.
Changing POSTGRES_PASSWORD does not change an existing volume's database password.

## Run without containers (application development)

Prerequisites: Python 3.11, Node 22.12+, pnpm 10.28.2, and PostgreSQL 16.
Vite's Node requirements: https://vite.dev/guide/.

```sh
test -f .env || cp .env.example .env
# Set DATABASE_URL in .env to your local PostgreSQL instance.
cd backend
python3.11 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:create_app --factory --reload
```

In another terminal:

```sh
cd frontend
corepack enable
corepack prepare pnpm@10.28.2 --activate
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:5173. Vite forwards `/api/*` to localhost:8000; Docker's
Nginx forwards the same path to the backend container. No secrets enter the browser
bundle. The same frontend image can be used across environments with a same-origin
`/api` reverse proxy. The manifest and service worker provide a PWA starter and an
explicit offline message, without caching health responses. Full offline operation
and cross-browser installation verification remain future work.

## Prototype-only development

For this semester's frontend work, Node 22.12+ and pnpm 10.28.2 are sufficient.
Docker, Python, PostgreSQL, and an AWS connection are not required to run the demo:

```sh
cd frontend
corepack enable
corepack prepare pnpm@10.28.2 --activate
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:5173/prototype. The landing page's health check will report
an unavailable API if the backend is not running; this does not prevent using the
prototype. The full-stack instructions above remain available for infrastructure work.

## Figma prototype

Open **Open the design prototype** on the landing page, or visit
http://localhost:5173/prototype with Vite (http://localhost:8080/prototype
with Docker). The prototype runs with Vite alone. Use sample info when trying the
signup and profile flows. The screens use local state and demo data for accounts,
profiles, mentor discovery, requests, matches, and chat.

## Configuration

`DATABASE_URL` is required for the backend and migrations, not for the standalone prototype. Example shape (not real credentials):

```
postgresql+psycopg://USER:URL_ENCODED_PASSWORD@HOST:5432/DATABASE?sslmode=verify-full&sslrootcert=/run/certs/provider-ca.pem
```

`APP_VERSION` defaults to 0.1.0. `CORS_ORIGINS` is a JSON array of explicit origins.
`DB_CONNECT_TIMEOUT_S` defaults to 3 (range 2–30); query timeout is 3 seconds.
The API starts without connecting to PostgreSQL. `/live` returns 200 when the process
responds. `/health` executes SELECT 1 and returns 200/`ok` or 503/`degraded`, plus
version, uptime, reachability, and elapsed probe time. Errors never include connection
credentials. This probe verifies connectivity, **not schema currency**; migrations are
an explicit deployment prerequisite. It is synchronous so database I/O runs in
FastAPI's worker thread pool rather than blocking its event loop.

## Migrations

```sh
cd backend
alembic upgrade head
alembic current
alembic check
# Disposable development DB only:
alembic downgrade base
alembic upgrade head
```

`0001_r1_baseline` creates and seeds `system_release`. Subsequent migrations
will add application tables for accounts, profiles, requests, matches, and messages.
Before implementing requests and matches, agree on the transition from a pending
request to a mutually accepted connection and enforce conversation access in the
backend and database.

New models go in `app/models.py`, then use `alembic revision --autogenerate -m "..."`
and review the generated migration. Never auto-create schema on API startup.
Alembic workflow reference: https://alembic.sqlalchemy.org/en/latest/tutorial.html.

## Tests and CI

```sh
cd backend
ruff check .
pytest -q
# Only against a disposable, migrated PostgreSQL database:
RUN_DB_TESTS=1 pytest -q
cd ../frontend
pnpm test
pnpm build
```

CI runs backend lint, health tests, PostgreSQL integration, schema drift checking,
migration upgrade/downgrade/upgrade, frontend tests and build, and a Docker Compose
smoke test through the frontend proxy. Backend dependencies and frontend dependencies
are locked in requirements.txt and pnpm-lock.yaml. Refresh them deliberately.

## Matching demonstrations and future scoring

The prototype uses fixed sample match percentages and illustrative explanations.
It displays example weights of 65% for semantic goal overlap, 20% for coursework
and skill readiness, and 15% for availability and cadence. Generated summaries and
research citations are sample content, not verified sources or model outputs.

An earlier README proposed a different 40/30/20/10 scoring model. Neither set of
weights is an approved production algorithm. Next semester, the team should agree
on the eligibility rules, profile fields, ranking method, missing-data handling,
and evaluation criteria before implementing calculated recommendations. A score
explains suggested alignment; mutual acceptance remains the intended gate to messaging.

## This semester: prototype priorities

These are planned improvements, not claims of completed validation:

1. Walk through the student and mentor demo journeys and fix broken navigation or
   dead ends, including signup previews, onboarding, discovery, requests, and chat.
2. Make simulated state consistent: interest, acceptance, match lists, and chat
   access should reflect the same demo decisions.
3. Review desktop and mobile layouts, keyboard navigation, labels, and loading,
   empty, error, and validation states.
4. Provide a clear demo reset. Decide whether non-sensitive sample progress should
   survive a refresh; currently all prototype state resets on reload.
5. Split the large prototype file into screens, shared components, and sample-data
   modules while preserving behavior, to simplify team contributions and later integration.
6. Review and deploy the prototype through the existing AWS hosting workflow and
   capture screenshots or a short recording of the actual demonstrated behavior.

For sprint reporting, distinguish planned work, implemented interactions, tested
flows, and deployed changes. Completion means the agreed demo journey works and has
been reviewed, with repository and demo evidence. Live data is not a completion
requirement for this semester.

## Next semester: live application integration

1. Implement real registration, login, email verification, and authorization.
2. Add domain migrations and persist mentor and mentee profiles.
3. Implement eligibility filtering and the agreed recommendation approach.
4. Persist requests and mutual acceptance, with server-enforced state transitions.
5. Add persistent conversations restricted to authorized matched participants.
6. Test data isolation, validation, and full application journeys against the backend.

## Branches and review

Use `feat/<description>` for feature work and open a pull request for teammate
review. The repository's default branch is `feat/figma-prototype`. The former
`feat/r1-walking-skeleton` branch is now named `feat/r1-mentor-and-me-v2`.

Create documentation updates from the current default branch and target that branch
in the pull request. Feature work may target another integration branch when agreed
with the team.

Confirm the current integration and AWS deployment branch with the teammate who
manages hosting before choosing a pull request's base. Require one teammate's
approval and passing `backend`, `frontend`, and `containers` checks before merging.
Each contributor should configure their own Git commit identity.

## Deployment coordination

The hosting teammate manages the AWS environment and domain. Coordinate deployment
through that existing setup. Record the actual AWS compute and database services,
region, deployment branch, and deployment steps once the hosting teammate confirms
them.

The local `compose.yaml` starts its own development database. For AWS deployment,
supply the cloud database connection and secrets through the hosting environment,
apply the reviewed migrations, and configure `/api` routing to FastAPI. Keep
credentials outside Git and frontend code. Confirm the database network path and
TLS configuration with the hosting teammate.

After deployment, check the landing page, `/prototype`, `/api/health`, and the
demo flows delivered by the release. Deploying a branch to GitHub does not itself
confirm an AWS deployment. A healthy database probe verifies connectivity only.
This semester, assess prototype readiness through the reviewed simulated journeys.
Next semester, live-feature readiness will additionally require the relevant schema,
endpoints, authorization, and persistent data to work together.

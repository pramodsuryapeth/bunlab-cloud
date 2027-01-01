**[Open BunLab](https://bunlab-cloud.vercel.app)** · Sign up with your email and verify the six-digit code. Use the full-screen button to expand the classroom.

Vercel builds the Docker container automatically when changes reach `main`. See [DEPLOY.md](DEPLOY.md) for hosting and email settings. The steps below cover local development.

# BunLab Master · PulseWatch

One local React course and service monitor. Sign in once for the dashboard and all 52 chapters. Built for a trusted, single-user development computer. Tested on Linux with Bun 1.5.0 and MongoDB 7.

## 1. Start on Ubuntu

Install Bun and either MongoDB or Docker with the Compose plugin. Open the extracted BunLab directory in a terminal. If MongoDB is already listening on 127.0.0.1 port 27017, skip the first command. Otherwise it starts the supplied local database and waits for readiness.

    docker compose up -d --wait
    bun install --frozen-lockfile
    bun run start

Open http://127.0.0.1:4310 exactly. Configure SMTP as described in DEPLOY.md before starting. Select Sign up, enter your email and confirm an 8–128 character password with uppercase, lowercase, a digit and a symbol. Enter the six-digit email code. After login choose “Open BunLab”. Use Master beside Lesson in any chapter. On narrow screens open the course menu for phase navigation. Go back to Dashboard & sign out to end the session. Stop Bun with Ctrl+C. If using Compose, docker compose stop leaves the named volume intact.

The first install and first Docker image pull require network access. The server builds the React bundles and course seed automatically. Keep the terminal running. If the server reports a database error, verify that MongoDB is running and your URI includes a database name. If 4310 is occupied, stop the older local copy. Host and origin checks intentionally expect 127.0.0.1 rather than localhost.

## 2. Learn in six phases

| Phase | Chapters | Examples in the Master tab |
| --- | ---: | --- |
| Programming fundamentals | 8 | Numeric precision, object ownership, error causes, partial async failure |
| Bun and TypeScript | 8 | Runtime checks, dependency resolution, streaming UTF-8, release paths |
| Backend development | 8 | Cache validators, request races, idempotency, compound indexes |
| Testing and debugging | 8 | Properties, real persistence, mutation testing, latency diagnosis |
| Advanced engineering | 10 | Event loop, buffer transfer, state machines, graph traversal, queue capacity |
| AI engineering | 10 | Stable softmax, context selection, agent budgets, recall, evidence review |

For each chapter, read the lesson first. In Master predict the example, select source lines to review the explanations, run its test, complete the changed-input assignment and compare your result with the worked solution. Tick the independent lab checklist and wait for Saved. Mark the ordinary chapter complete separately in Lesson. Use Practice for the original exercises and Chapter test to check understanding. Phase exams, the 244-question final and the 12-question PulseWatch test are included. The two older lab archives are independent practice folders with their own installation instructions.

### Video references and online compiler

In Lesson, select the YouTube card to open a related explanation in a new tab. The first chapter changes the video with each part. The Bun chapters include extra links in their worked sections. Each PulseWatch build step also has a video. Some videos use other runtimes to explain the same concept.

Choose **TypeScript compiler** and edit the starter. Select **Run code** or press Ctrl / Command + Enter. Use console.log to see values. Select a diagnostic to jump to its line. Reset restores the starter and Undo reset recovers your previous text while the editor remains open.

The browser loads TypeScript and a QuickJS sandbox on demand. Each run starts fresh. No code runs on your BunLab server. Drafts are synced to the signed-in account, so avoid entering credentials. Use local Bun for files, imports, timers, tests and network services. The editor uses small examples to practice those concepts independently.

## 3. Verify the project

    bun run check
    bun test ./master
    bun test

The check covers the TypeScript server, client, monitor and master lab files. The JSX course builds with bun run build. The 52 master tests can run without MongoDB. The full suite needs a disposable MongoDB test server and includes 60 tests before you change the assignments. It creates and drops randomly named test databases. Do not use a production server. Use TEST_MONGODB_URI to select a dedicated test instance. To run one example use bun test ./master/6.1.test.ts.

## 4. MongoDB data and account boundaries

The default database is pulsewatch. Customize the private .env file using .env.example if needed. Never put real connection strings into the browser source. Keep the same database to reuse existing PulseWatch accounts.

| Collection | Stored data |
| --- | --- |
| users | Normalized email and Argon2id password hash |
| sessions | Token digest, account email and eight-hour deadline |
| monitors | One rolling array of the newest 120 checks per target digest, shared by local users. History returns the last 30 |
| curriculum | Current lesson and assessment pack, seeded from the bundled source at server startup |
| learning | Account-specific records for progress, bookmarks, settings, current view, notes, assignment checks, current quiz attempts, answers, positions and best scores |

The browser carries an HttpOnly session cookie. Changes queue in memory until MongoDB acknowledges them. Wait for Saved before navigating away. Use the retry button after an outage. When editing the same key from two tabs the last acknowledged write wins. Retrying a quiz replaces that attempt and retains the best score. Simulated monitor examples are transient so they never contaminate real readings. All users of this local installation can see the same real service readings.

The course uses MongoDB for runtime persistence. Code, styles, fonts, the lockfile and the course seed remain in the project so it can be rebuilt. Edit the source files inside course/ and restart to refresh the database catalogue. Existing browser-only progress from the separately hosted site and historical readings from earlier SQLite files are not automatically imported. No personal database dump or secrets are in this archive.

## 5. Explore the project

- server.ts starts the collector. Use TARGET in .env to point it at a small, read-only health endpoint you control. By default it checks its own /health. The sampler waits two seconds after each request.
- auth.ts protects the dashboard data and learning routes. learning.ts reads the course and saves per-account controls. store.ts appends and trims readings in a single MongoDB update.
- client.tsx renders registration, login and dashboard. course/app.jsx renders the course. The server restricts access to the course, history, catalogue and learner data. The login shell and health check remain public on loopback.
- line-guide.md explains the original monitor and MongoDB source line by line. course/master.json contains the advanced lessons and line notes. master/ contains the matching standalone TypeScript tests.
- The learning app is a local teaching project. It allows open registration without email verification. The included Compose database uses loopback without database authentication. Do not expose either port publicly or use this configuration for production.

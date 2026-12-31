# BunLab cloud deployment

Choose one route. The app uses MongoDB Atlas for accounts, sessions, course data, per-account progress and shared monitoring history. Static source and compiled assets live on the host. The local README and lesson walkthroughs describe the original local exercises. Use this guide for cloud deployment. The hosted settings require an invitation code for signup. Use one primary production URL throughout.

## 1. Prepare a private repository

Extract BunLab-Cloud.zip. Create an empty private GitHub repo and run these commands inside BunLab, where package.json, vercel.json and netlify.toml are visible. Replace the remote with your own.

    git init -b main
    git add .
    git status
    git commit -m "Prepare BunLab cloud deployment"
    git remote add origin https://github.com/YOUR-USERNAME/bunlab-cloud.git
    git push -u origin main

No credentials belong in the repository, the Netlify frontend, Docker build arguments or the React files. Use host environment settings. Keep deployment previews away from the production database. The bundled compose.yaml is for local use only.

## 2. MongoDB Atlas

1. Open https://cloud.mongodb.com and create a project and a cluster in a region close to your backend. Use a free cluster if offered and suitable for your usage.
2. Create a database user with readWrite restricted to pulsewatch. Use a generated password. This database user is different from both the Atlas website login and the BunLab student login.
3. Choose Connect, Drivers, Node.js. Copy the connection string. Replace the password placeholder using URI encoding for special characters and put pulsewatch between the host slash and question mark. Keep your actual Atlas hostname and query options.
4. In Network Access allow trusted outbound addresses for the backend. The user's laptop IP will not cover a cloud server. For Render use the web service's Connect menu and outbound ranges. For Vercel confirm supported outbound addresses for your chosen runtime and any worker before committing to a plan. If you cannot restrict that network, use the Render route. Avoid opening Atlas to all IPs.
5. Your MONGODB_URI should resemble example of mongodb url
6. Use a password manager to make a separate random SIGNUP_CODE of at least 20 characters. It grants account creation. Do not use the MongoDB password. All accepted accounts share the monitored service. New students must also verify their email.

The app seeds the curriculum on startup. An empty Atlas cluster starts with no previous users. To preserve an existing local installation, back up first. Use MongoDB Database Tools to dump the local pulsewatch database and restore the users, learning and monitors collections into an empty Atlas database. Exclude sessions, use the same database name, and verify record counts before switching. The app recreates curriculum. Never overwrite a working Atlas database with testing data.

## 3. Signup email

Set these variables on the Bun server only. Use Vercel Production for the container, Render for the split setup or a local ignored .env file for development.

| Key | What to enter |
| --- | --- |
| SMTP_HOST | Your mail server, for example smtp.gmail.com |
| SMTP_PORT | 465 for TLS or 587 for STARTTLS |
| SMTP_USER | SMTP login, usually your full email |
| SMTP_PASS | Provider app password or SMTP credential |
| SMTP_FROM | Authorized sender email address |

Use a dedicated app password for Gmail with two-step verification. Keep it out of Git. Redeploy after saving changes. Missing mail settings prevent new registrations. Returning students can sign in as before.

The invitation code is shared privately by the course owner. Each student also receives a personal six-digit verification code, valid for 10 minutes and five attempts. Keep the same signup tab open. Resend becomes available after one minute and replaces the previous code. MongoDB automatically cleans expired pendingSignups records. The automated tests use an injected mail sender.

## A. Vercel and Atlas, one web project

1. Import the GitHub repository at https://vercel.com/new. Set the project root to the directory containing Dockerfile.vercel. The included vercel.json selects the container framework. Leave the build and output overrides unset.
2. Set server runtime environment variables for Production. Use MONGODB_URI and SIGNUP_CODE from above. APP_ORIGIN must be the exact final HTTPS app origin, for example https://my-bunlab.vercel.app without a path. If initially unknown, the code tries VERCEL_PROJECT_PRODUCTION_URL. Check the assigned domain, set APP_ORIGIN explicitly and redeploy if necessary. BUNLAB_CLOUD and BUNLAB_VERCEL are set by the Dockerfile. Leave PORT to the provider.
3. Optionally set TARGET to a small, read-only HTTPS health endpoint you control. Without it, checks target the container's own /health. The regular container samples on authenticated history requests when the most recent reading is older than 30 seconds. Instances can start and stop. Simultaneous cold starts may produce additional samples.
4. Deploy. Check the production domain, not a preview URL. Confirm the tests under Verification below. If you get a 403 on sign-in check APP_ORIGIN and redeploy. Do not expose the database to solve a wrong-origin error.
5. Optional continuous sampling requires an additional running worker. Confirm Daemon availability, pricing, provider support for the network policy and region. Set TARGET to an absolute HTTPS health endpoint reachable by the worker. Never use loopback for a separate worker. Replace vercel.json with vercel-continuous.example.json and commit the change. The example uses one instance in iad1. Choose a supported region close to Atlas. The daemon uses worker.ts and the same MONGODB_URI and TARGET. Verify the worker in logs, then set CONTINUOUS=1 on the web service and redeploy to turn off on-demand sampling. Remove this setting if you disable the worker. Keep only one collector per target.

## B. Netlify frontend, Render Bun server and Atlas

1. In Netlify import the private GitHub repo as an existing project. Keep the repository root and netlify.toml settings. With API_ORIGIN unset the first deployment deliberately produces a setup page. Choose your final Netlify URL before configuring Render.
2. On https://dashboard.render.com create a Web Service from the same repo. Select Node runtime with native Bun support. Use the same root. No Docker database or second frontend is needed. Use one instance. Build command is bun install --frozen-lockfile && bun run build. Start command is bun run server.ts. Health path is /health.
3. Set BUNLAB_CLOUD=1, BUN_VERSION=1.5.0, APP_ORIGIN=https://YOUR-SITE.netlify.app, MONGODB_URI and SIGNUP_CODE on Render. Leave BUNLAB_VERCEL and CONTINUOUS unset. Allow the Render outbound ranges in Atlas. Set TARGET only for an endpoint you own. Keep the default demo endpoint for initial tests. Redeploy if the first start happened before allowlisting.
4. Check https://YOUR-API.onrender.com/health for ready. Put only the public API_ORIGIN=https://YOUR-API.onrender.com in Netlify's build environment. Trigger a fresh production deploy. The build creates netlify-dist with exact same-origin proxy routes, static UI and the /course rewrite. Do not use the repository or public directory as the publish directory. Only the Render service needs the database password and signup code.
5. The Render service checks the target every 30 seconds after each completed check while running. Free services can sleep. Choose always-on compute if continuous checks are important. Update APP_ORIGIN when changing the frontend domain. To publish frontend changes, push to main and verify both services completed their builds.

## Verification and limitations

Open /health on the frontend and expect ready. Check /history before sign-in and expect 401. Register with an email, a new 8–128 character password containing uppercase, lowercase, a number and a symbol, and the invite code. Enter the six-digit email code and check that a session starts only after verification. Refresh, open the course, select a Master tab, save a note and wait for Saved. Sign out and confirm /history returns 401. Sign back in and confirm your note remains. Inspect Atlas for users, sessions, learning, curriculum and monitors. An empty chart during initial startup can mean the first sample is pending. With Netlify, confirm the login response sets a cookie on your Netlify domain and the next request to /session returns 200. A setup page means API_ORIGIN was missing at build time. A backend startup error can indicate a missing database name, network rule or wrong credentials.

This is a private learning project. Use HTTPS and keep production database and test server credentials separate. The local test suite needs a disposable MongoDB server. Do not run the database tests against production. Per-process throttling is limited when multiple cloud instances are used. For public enrollment add centralized rate limits, account recovery, and review access controls. Hosted provider builds, Atlas network policies and the optional Daemon must be verified in your own accounts.

References
- https://vercel.com/kb/guide/docker
- https://vercel.com/docs/daemons
- https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/
- https://render.com/docs/outbound-ip-addresses
- https://www.mongodb.com/docs/atlas/security/ip-access-list/

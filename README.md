# soma

Soma Maths Uganda is a Next.js school for A-level Principal Mathematics.

## Run and deploy

Use Node 22 or 24. Run `npm ci`, `npm test` and `npm run dev`. Import the repository into Vercel as a Next.js project. Run `npm run build` and `npm start` for a production Next.js server. Vercel must use the Next.js framework preset with the default output directory (not `out`). The question-preview route needs a server runtime; the existing browser-based school backend and its access controls are unchanged.

## Share questions

Share question copies just the question URL to the clipboard in one tap, with a selectable link fallback when clipboard access is blocked. The public preview includes its question and displayed choices or tasks, but no student response, solution or session token. Free previews are derived from the public question bank; member previews carry only the explicitly shared question text in the URL and are not independently authenticated. The recipient still needs the appropriate access to attempt a member question. Existing hash links continue to open the school, but only the new share URLs produce question-specific previews. No Supabase migration or new environment variables are needed.

The app connects to the existing Soma backend using a browser publishable key. Deployments share school data. No environment variables are required for the existing Soma backend. For another provisioned backend set both values from .env.example in Vercel project settings, then redeploy. For local development copy .env.example to .env.local. Never put a privileged key in the client.

Paid question seeds, lesson content seeds, private content generators and deployment metadata are excluded. The operations SQL is a reference migration for existing installations. Do not run it on the live school. The SQL test requires an isolated test database with the curriculum already loaded.

## Invite a student

Open People, select Add user and enter the student's name and optional class. Choose Student and create the account. Copy the welcome message or use Share on supported devices. Verify the recipient before sending privately. Dismiss the card and clear your clipboard. Students use their username and eight-character passkey on every sign-in. Here passkey means a reusable sign-in code, not WebAuthn. The copy card closes after five minutes. Under People the owner can copy the username or issue a new passkey after verifying the student. This ends active sessions and preserves progress. Old passwords remain valid until replaced.

## Operations

Roles control access to enrolments, analytics, content and finance. Give staff the minimum permissions required. Student practice is saved for signed-in users. Payments are handled externally. Receipt entries and access grants are separate.

## Mobile installation

On HTTPS, Soma is installable as a standalone progressive web app. The mobile banner uses the browser's native installation prompt when available and explains Add to Home Screen otherwise. It hides in standalone mode, after a supported installation event, or if the browser reports the same installed PWA. Dismissal lasts 24 hours. iOS Safari does not expose reliable installed-app detection from ordinary browser tabs. The service worker never caches authenticated responses, student information or Supabase calls; internet access is required for lessons and practice. No database changes are required.

## Brand assets and link previews

The browser uses the Soma SVG favicon and PNG/ICO fallbacks. The installed PWA uses its 192px, 512px and maskable icons. Supported Apple portrait device sizes have generated launch PNGs; other devices use the OS launch screen and the app's branded first paint. The main website exposes absolute Open Graph and Twitter Card image URLs derived from the request host; /social/soma-v2.png is a public 1200 × 630 PNG. Question links retain their own dynamic previews. No database calls or login are needed for the images. Social platforms may cache previews; share a new link or refresh the platform's cache if needed.

## Question preview image delivery

Free questions get pre-rendered 800 × 420 PNGs at /share/free/:topic/:slot/question.png. Member question previews use /share/preview.png with only deliberately shared prompt/choice data. The renderer compresses PNGs when Next's optional Sharp optimizer is installed. It falls back to a simpler card if layout rendering fails, and keeps the original PNG if compression is unavailable. New share links use v=3 to avoid stale social previews. Old share links and /share/image URLs remain valid. Image byte sizes and WhatsApp display should be verified after deployment.

## Connection recovery and alternate domain

If the legacy https://somamath.vercel.app navigation fails, the installed service worker shows a recovery screen with the previously opened public page or question. It checks https://somamath.agents256.com/api/soma-health once, with a six-second timeout, before switching to that domain. The exact share URL fields or most recently viewed topic/question are restored. If the alternate address is unavailable, the screen stays put and permits a manual retry. The primary domain never automatically redirects back to the legacy host. No passwords, authentication tokens, student answers or private account data are transferred. Learners may need to sign in again because browser sessions and installed apps are origin-specific. The last public route is remembered on the device for up to seven days. Both domains must serve this application; the primary domain health endpoint allows the legacy origin to check it. Existing installations must receive the updated service worker while the old origin is accessible. If the old domain is entirely blocked before that update, open the primary domain directly and install Soma there.

## Vercel Web Analytics

Enable Web Analytics in the Vercel project dashboard (Analytics tab), then deploy. The root layout mounts one official Next.js Analytics component, with URL query strings and fragments removed before sending. No authentication credentials or answer text are included in custom events. Standard visits and page views are collected on the supported plan. Soma's internal hash-based navigation is not counted as a new Next.js route. To additionally track question views on a plan that supports custom events, set `NEXT_PUBLIC_SOMA_ANALYTICS_EVENTS=true` in the Vercel production environment and redeploy. This sends only topic, series and question number; repeated renders of the same question are ignored. Leave the variable unset to conserve the event quota. Verify the analytics script and dashboard on the deployed site. No Supabase changes are needed.

## Account management and learning activity

In People, filter by **Awaiting sign-in** to find accounts that have never signed in. A staff member must replace the temporary password before opening their workspace. Copy credentials privately before leaving People. The invitation card expires after five minutes. For students, **Continue to enrolments** preselects the new account. Check the username and plan before confirming. **Manage access** and **View progress** also open the selected student directly.

Open **Analytics → How people use Soma** for the new-student cohort, pages visited and question activity. Select a topic, then look for positions with no saved answers, low accuracy or frequent jumps. The cohort uses students created in the selected period, including suspended accounts. “Students seen” counts students with a recorded page, question or solution event. Practising counts those who submitted an answer. Current free and paid versions with the same source ID count once toward distinct progress and assignments. Both attempts still affect accuracy. Earlier editions retain their original position identifiers.

The report permission grants aggregate usage statistics. The study permission also reveals individual student timelines under Learners. The owner can inspect staff timelines under People. Keep downloaded CSVs private. Navigation records only signed-in interactions and fixed screen and curriculum identifiers. The app never needs Vercel custom events to populate these reports. Failed or offline view events can leave gaps. Paths reflect consecutive recorded visits by one account less than 30 minutes apart, possibly across devices. They do not measure attention or time spent.

Navigation reports cover up to 90 days in Kampala time. Timelines show the last 100 events in that window, including existing sign-ins and saved answers. New views start at rollout. Each navigation write removes up to 100 expired views. Existing answer and account audit records follow their own retention rules.

For an existing guided-v4 installation with persistent sessions, apply database/learning_activity.sql once before deploying the client. It checks the existing RPC definition before extending it. Run database/test_learning_activity.sql as one transaction on a test database with the practice offer enabled. It creates temporary accounts, exercises the RPC and rolls back. To check a release, sign in with a test student, open a free question, answer it, expand the solution and advance. Refresh the owner view and check the timeline, saved result and topic report. Never use a real student's credentials for release testing.

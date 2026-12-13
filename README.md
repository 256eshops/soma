# soma

Soma Maths Uganda is a Next.js school for A-level Principal Mathematics.

## Run and deploy

Use Node 22 or 24. Run `npm ci`, `npm test` and `npm run dev`. Import the repository into Vercel as a Next.js project. Run `npm run build` for a static export in `out`.

The app connects to the existing Soma backend using a browser publishable key. Deployments share school data. No environment variables are required for the existing Soma backend. For another provisioned backend set both values from .env.example in Vercel project settings, then redeploy. For local development copy .env.example to .env.local. Never put a privileged key in the client.

Paid question seeds, lesson content seeds, private content generators and deployment metadata are excluded. The operations SQL is a reference migration for existing installations. Do not run it on the live school. The SQL test requires an isolated test database with the curriculum already loaded.

## Invite a student

Open People, select Add user and enter the student's name and optional class. Choose Student and create the account. Copy the welcome message or use Share on supported devices. Verify the recipient before sending privately. Dismiss the card and clear your clipboard. Students use their username and eight-character passkey on every sign-in. Here passkey means a reusable sign-in code, not WebAuthn. The copy card closes after five minutes. Under People the owner can copy the username or issue a new passkey after verifying the student. This ends active sessions and preserves progress. Old passwords remain valid until replaced.

## Operations

Roles control access to enrolments, analytics, content and finance. Give staff the minimum permissions required. Student practice is saved for signed-in users. Payments are handled externally. Receipt entries and access grants are separate.

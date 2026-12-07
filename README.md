# Budget Tracker

Next.js (App Router, TypeScript) + MongoDB (Mongoose) + Tailwind CSS. Responsive, with automatic dark mode.

## Features
- **Landing page** – signed-out visitors see an interactive landing page at `/` (try-it goal demo, feature tabs, savings ETA calculator, FAQ). Signed-in users go straight to the dashboard.
- **Accounts** – register/sign in with email + password **or Google**; **forgot/reset password** by email; each user only sees their own data.
- **Goal-reached email** – when a savings goal's total reaches its target, the user gets a congratulations email (sent once per goal).
- **Dashboard** – income, expenses, net and savings for Day / Week / Month, 7–30 day cash-flow chart, actual-vs-plan, savings progress, top expense categories.
- **Transactions** – add daily/weekly/monthly income and expenses (expenses are *Everyday* or *Monthly bill*), browse by day/week/month, edit, delete.
- **Planner** – your spreadsheet logic: estimates per day, week and month with totals. "Days per week" supports things like bus fare 3×/week. Tap ✓ to log an item as today's actual.
- **Savings goals** – e.g. *TV → Bank account → ₱15,000*. Plan "save ₱X every day/week/month", one-tap quick save, history, ETA for your plan, and (with a target date) how much to save per day/week/month to make it.

## Run it
```bash
npm install
cp .env.example .env.local     # set MONGODB_URI (local or Atlas) and AUTH_SECRET (openssl rand -base64 32)
npm run dev                    # http://localhost:3000
```
Local MongoDB via Docker: `docker run -d -p 27017:27017 --name mongo mongo:7`

On an empty database the dashboard offers **Load starter data**, which imports your spreadsheet values
(income estimates, bus fare/jeep, rent/internet/utility) plus a sample TV goal.

### Google sign-in, password reset & emails
Add these to `.env.local` (see `.env.example`):
1. `APP_URL` – your public URL, e.g. `http://localhost:3000`.
2. **Google** – in Google Cloud Console → APIs & Services → Credentials, create an *OAuth client ID* (Web application) and add the redirect URI `APP_URL/api/auth/google/callback`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
3. **Email** – set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` (Gmail works with an App Password). Without `SMTP_HOST`, emails are printed to the server console so you can test locally (the reset link appears there).

Currency/locale: `NEXT_PUBLIC_CURRENCY` (default PHP) and `NEXT_PUBLIC_LOCALE` (default en-PH).

## Notes
- Accounts: email + password (bcrypt-hashed) or Google (OAuth code flow with state + PKCE; an existing account with the same verified email is linked). Signed httpOnly session cookie, 30 days. Every record belongs to a user and every API query is scoped to the signed-in user.
- Behind plain HTTP (no HTTPS) in production, set `INSECURE_COOKIES=true`; otherwise session cookies are marked Secure.
- Password reset links are single-use and expire after 1 hour. Login/reset/forgot endpoints have basic in-memory rate limiting (per server instance; use a shared store such as Redis if you run several instances).
- API routes live in `src/app/api`, models in `src/models`.

Developed by Alfren Alvaran.

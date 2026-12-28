# Dent-ED AI

A to-do list web app for dental students. Create an account, keep separate lists for clinic, revision and placements, and tick items off from any device.

- **Live app:** _add the Vercel address after the first deployment_
- **Test account:** _add the email and password of an account with one list and a mix of done and open items_

## What it does

- Sign up, log in and log out with an email and password. The session survives a refresh.
- Create, rename and delete lists. Deleting asks for confirmation.
- Add, edit, tick, untick and delete items. Done items are struck through and move to the bottom.
- Every list shows how many items are open.
- Optional due dates with overdue items highlighted, filters for All, Open and Done, and Clear done.
- Works on phones and desktops, and with a keyboard or screen reader.

## Stack and hosting

| Part                 | Choice                                                       |
| -------------------- | ------------------------------------------------------------ |
| App                  | React 19, TypeScript, TanStack Start and Query, Tailwind CSS |
| Database and sign-in | PostgreSQL and Auth on Supabase                              |
| Hosting              | Vercel                                                       |
| Checks               | Vitest, ESLint and GitHub Actions on every push              |

### How data stays private

The browser talks to the database API with the signed-in user's token. Row level security in [`database/schema.sql`](database/schema.sql) limits every read and write to rows owned by that user, and a foreign key stops an item being placed in someone else's list. Supabase Auth stores passwords as hashes, never as plain text. The app uses no secret keys: the publishable key only identifies the project.

## Run it locally

You need Node.js 22.12 or newer and [Bun](https://bun.sh).

1. Create a free [Supabase](https://supabase.com) project and run `database/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env` and fill in the project URL and publishable key.
3. Install and start:

   ```sh
   bun install
   bun run dev
   ```

4. Open <http://localhost:8080>.

To skip the confirmation email while developing, turn off **Confirm email** in the Supabase email sign-in settings.

| Command             | What it does         |
| ------------------- | -------------------- |
| `bun run dev`       | Start the dev server |
| `bun run build`     | Production build     |
| `bun run test`      | Unit tests           |
| `bun run lint`      | Lint and formatting  |
| `bun run typecheck` | Type check           |

## Deploy to Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new). The build settings come from `vercel.json`.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as environment variables, then deploy.
3. Add the Vercel address, followed by `/**`, to the allowed redirect URLs in the auth settings, so confirmation links come back to the live app.

## Known issues

- There is no password reset yet.
- Changes made on another device appear when the page regains focus or is refreshed, not instantly.
- The app needs a connection; there is no offline mode.

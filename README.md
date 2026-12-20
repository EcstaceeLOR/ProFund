# ProFund

> Great research ideas should not die because their creators lack resources.

ProFund is a research opportunity network for Nigerian students and researchers. It helps researchers publish credible work and connect with people and organisations who can offer funding, datasets, equipment, cloud credits, lab access, mentorship, or expertise.

**Live app:** [profund-web-production.up.railway.app](https://profund-web-production.up.railway.app)

**GitHub:** [EcstaceeLOR/ProFund](https://github.com/EcstaceeLOR/ProFund)

## What you can do

### Researchers

- Create a profile and submit affiliation evidence for review.
- Publish a project with its research problem, expected impact, resource gaps, and milestones.
- Explain what supporters may receive in return, such as progress updates, acknowledgement, or a findings briefing.
- Receive offers and review the supporter's requested return.
- Accept, decline, or propose revised terms. A supporter can confirm or decline revised terms.
- Post progress updates and evidence as the work moves forward.

### Supporters

- Discover published research and browse its needs, impact, milestones, and updates.
- Offer money or non-financial support such as datasets, equipment, credits, mentorship, or expertise.
- State what you hope to receive in return, or say that you expect no specific return.
- Review the researcher's response and confirm or decline revised terms.

## Important boundaries

- ProFund records support offers and agreements; it does not process payments or investments.
- Offers are a conversation between the researcher and supporter. Both sides should clearly describe expectations before arranging any transfer or service.
- Sharing datasets, facilities, or research material requires appropriate permission and licensing.
- Affiliation verification confirms the reviewed evidence and is not a guarantee of research quality or outcomes.

## Technology

- Next.js 14, React 18, and TypeScript
- Supabase Auth and PostgreSQL with row-level security
- Railway production deployment

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local
```

Set these values in `.env.local`:

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a Supabase project and set the environment variables above.
2. Apply the SQL files in `db/` in numeric order, from `001_initial_schema.sql` through `009_supporter_value_agreements.sql`.
3. Set the Supabase Auth Site URL to the app URL and allow the matching `/auth/callback` redirect URL. For local development, allow `http://localhost:3000/auth/callback`.
4. Configure email confirmation and SMTP in Supabase Auth to match your testing needs. The current demo allows signup without email confirmation, so new users can register with an email address and password and sign in immediately.

Never expose a Supabase service role key in browser code or a `NEXT_PUBLIC_` variable.

## Useful commands

```bash
npm run dev        # Start the local development server
npm run typecheck  # Check TypeScript types
npm run lint       # Run Next.js lint checks
npm test           # Run input validation tests
npm run build      # Create a production build
npm start          # Serve the production build locally
```

The `GET /health` endpoint returns a small JSON response for deployment health checks. Railway deploys the `main` branch from this repository.

## Project structure

- `app/` — pages, layouts, and API routes
- `src/components/` — interactive UI components and forms
- `src/lib/` — Supabase clients, domain logic, and input validation
- `db/` — ordered database migrations and development seed data
- `tests/` — focused input validation tests

## License

MIT. See [LICENSE](LICENSE).

# ProFund

> Great research ideas should not die because their creators lack resources.

ProFund is a verified research opportunity network for Nigerian students and researchers. It connects credible academic projects with people and organisations that can provide funding, datasets, equipment, cloud credits, mentorship, and specialist support.

The product is built around one simple question:

**What is this research trying to achieve, what does it need next, and who can help?**

## What ProFund will do

- Help researchers create a credible public research profile.
- Verify a researcher's institution, supervisor, or project evidence.
- Let researchers publish projects with clear resource gaps and milestones.
- Help supporters discover projects by topic, institution, impact, and support type.
- Let supporters make specific offers instead of vague promises.
- Track accepted support and project milestones publicly and responsibly.
- Turn completed work into a lasting research and impact portfolio.

## MVP boundaries

The first release is a working matching and accountability product, not an investment platform or payment processor.

- Funding pledges are recorded as support intentions until a regulated payment flow is added.
- Datasets and documents must be shared with appropriate permission and licensing.
- Verification is evidence-based and reviewed by the ProFund team; it is not an automatic guarantee of research quality.
- We will ship a focused workflow end to end before adding broad marketplace features.

## Core user journeys

### Researcher

1. Create a profile and submit verification evidence.
2. Publish a research project and describe its resource gaps.
3. Add milestones and evidence requirements.
4. Review and accept supporter offers.
5. Post progress updates and publish outcomes.

### Supporter

1. Browse verified projects.
2. Filter by research area and the kind of help they can provide.
3. Review the project's evidence, milestones, and open gaps.
4. Make a specific offer: funding, dataset, equipment, credits, or mentorship.
5. Follow the project and see the evidence of progress.

## Product principles

- **Trust is visible:** verification and evidence are first-class product content.
- **Support is broader than money:** useful resources count too.
- **Progress is accountable:** every accepted offer should have a next proof point.
- **Simple beats clever:** clean flows and dependable data matter more than unnecessary complexity.
- **Privacy and consent are non-negotiable:** especially for research data and identity evidence.

## Build plan

The GitHub issue backlog is the source of truth for implementation. We are prioritising the following order:

1. Production foundation and deployment baseline.
2. Authentication, roles, and researcher/supporter profiles.
3. Researcher verification workflow.
4. Project publishing and public discovery.
5. Supporter offers and milestone tracking.
6. Moderation, privacy, accessibility, tests, and production hardening.

## Status

Active build for Zura Hack. The repository is being developed as a working product with real persistence and real user journeys, not a collection of static screens.

## Local development

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Useful checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The health endpoint is available at `GET /health` and returns a small JSON status response suitable for deployment checks.

## Authentication setup

Authentication uses Supabase Auth with the project database. Add the Supabase project URL and anonymous key to `.env.local`, then apply `db/001_initial_schema.sql` through `db/008_activity_moderation.sql` in numeric order in the Supabase SQL editor or migration runner. Configure the same `/auth/callback` URL in Supabase Auth.

The application intentionally does not fake authentication when these variables are missing. Auth screens show a setup message, and protected routes remain unavailable until the provider is configured.

## Public discovery

The public `/projects` catalogue reads only published projects from Supabase and supports text search, research-area filters, and resource-gap filters. Each project has a public detail page showing the researcher affiliation, verification state, open gaps, expected impact, published milestones, evidence links, progress updates, and a transparent Research Potential Explorer. The explorer scores real-world relevance, resource clarity, and execution readiness, then matches public supporter profiles by focus-area overlap. Researchers can create drafts at `/projects/new`, add resource gaps and milestones, publish updates from the edit view, and manage the work from the dashboard. Researchers submit private affiliation evidence from their dashboard; reviewer accounts get a private queue to verify, request changes, or reject. Only the resulting status is shown publicly. Supporters can make non-payment offers for money, datasets, equipment, credits, mentorship, or expertise; researchers can accept or decline them from their dashboard. Each public researcher profile also has an impact portfolio at `/researchers/:id`. `db/003_public_discovery.sql` through `db/008_activity_moderation.sql` enable RLS policies that keep drafts, offers, and evidence private while allowing the right participants to manage them. `db/seed.sql` is reserved for safe development data and contains no credentials or private evidence.

## Deployment

The app is configured as a standard Next.js production build. Set `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the deployment environment before building. Apply all SQL migrations in order and configure the Supabase `/auth/callback` redirect URL. Run `npm run build` and start with `npm run start`. The CI workflow runs typechecking, linting, focused input validation tests, and the production build on pushes and pull requests.

## License

MIT. See [LICENSE](LICENSE).

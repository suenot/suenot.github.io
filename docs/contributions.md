# Contribution activity

The static homepage reads a daily snapshot from `/api/activity` and falls back
to the live `/api/contributions`.

- `/api/contributions` is a native Vercel Node function. GitHub and GitLab are
  queried on the server; the browser receives only dates, counts, source status,
  and the update time. No repository names, commit messages, or credentials are
  returned. Each source is one GraphQL request, so a cold call takes a few
  seconds. GitLab marks its calendar field as an experiment; when it fails, the
  function reads the Events API instead: over 50 pages, eight at a time under a
  40 s limit, and a page that times out or answers 5xx is asked up to three
  times. The switch to events and the reason of a failed source go to the
  function log. The function caches complete results for one hour and partial
  results for one minute. An unavailable source is never displayed as zero.
- `/api/activity` is the Cloudflare Worker `suenot-activity` (`worker/`), on the
  routes `www.suenot.com/api/activity*` and `suenot.com/api/activity*` of the
  suenot.com zone. Its cron (`55 23 * * *`, UTC) calls the Vercel function once a
  day and stores the JSON in Workers KV (namespace `suenot-activity`, key
  `contributions`); a partial payload never replaces a complete snapshot younger
  than three days, and a failed call keeps the old one. Visitors get the snapshot
  in about 0.2 s with `Cache-Control: public, max-age=300`; 503 before the first
  snapshot. `/api/activity/version` reports the version.
- The page (`src/components/Contributions.astro`) takes the snapshot when it is
  valid and younger than two days, otherwise the live function; when that fails
  too it shows the older snapshot, and only with neither it says the activity is
  unavailable.

Collection stays on Vercel because the Workers Free plan allows 50 subrequests
and 10 ms CPU per run. Cloudflare budget: one Worker request and one KV read per
home page visit (browser cache 5 minutes), one cron run and one KV write a day.

Worker deploy: `bun run deploy:activity` (wrangler OAuth login). To seed or
replace the snapshot by hand, save a payload from `/api/contributions` and run
`bun x wrangler@latest kv key put contributions --path <file> --binding ACTIVITY --remote`
in `worker/`.

Production environment variables (encrypted in the Vercel project):

- `CONTRIBUTIONS_GITHUB_TOKEN`: authenticated as `suenot`, with **`read:user`**
  (or `user`) scope. GitHub silently omits private/internal contributions without
  it, even if the token has `repo`. The API rejects that incomplete calendar.
  After refreshing the local CLI authorization with
  `gh auth refresh -h github.com -s read:user`, update this encrypted Vercel
  variable and redeploy so the function receives the refreshed credential.
- `CONTRIBUTIONS_GITLAB_TOKEN`: **GitLab.com** personal access token for `suenot`
  with `read_api`. Leave unset until that credential is available.
- `CONTRIBUTIONS_GITLAB_URL`: `https://gitlab.com`.

The GitLab.com token is stored in KeyBook as `GITLAB_COM_READ_API_TOKEN`, following
the owner's credential storage convention. The previously configured `SUENOT_CONTRIBUTIONS_TOKEN`
belongs to the unrelated self-hosted GitLab instance: never send that token to
GitLab.com. Token values must never be committed or prefixed with `PUBLIC_`.

GitHub's authenticated GraphQL contribution calendar includes the private
activity accessible to the token and follows GitHub's contribution rules.
GitLab's contribution calendar (GraphQL `currentUser.contributionCalendar`) is
the heatmap of the profile as its owner sees it, so private projects count
without being shown on the public profile. One push is one contribution, even
when it contains many commits; creating or moving a project is none. The
calendar is used only while the account's timezone is UTC, like the window. The
Events API fallback follows the same rules: events are filtered by UTC date and
author, deduplicated by ID, and project events are left out. On 2026-12-24 both
ways gave the same count for every day. The window covers the last twelve months
through today.

Source totals stay separate. The combined daily grid adds their counts and does
not deduplicate work mirrored between platforms. API figures can differ from a
profile screenshot; no screenshot numbers or estimated private counts are used.

Verification: `bun run test` (API and Worker tests) and `bun run build`.
Use Vercel development/preview with credentials to exercise the function;
`astro dev` alone only serves the static site. The primary deployment is Vercel
(push to `master`); GitHub Pages does not run the server function.

# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.20.0] - 2026-12-28

### Added

- Coins (coins.marketmaker.cc) in the project list and on the algotrading page: the ticker each exchange trades a coin under.

## [0.19.0] - 2026-12-24

### Changed

- GitLab activity comes from GitLab's own contribution calendar: one request for the whole year instead of more than 50, so it no longer runs into the API rate limit as the activity grows. Reading events page by page stays as the fallback.
- GitLab totals are about 6% lower: creating or moving a project no longer counts as activity, the same rule as on the GitLab profile.

## [0.18.2] - 2026-12-24

### Fixed

- One failed GitLab page no longer drops GitLab from code activity: a timeout or a server error is retried up to three times. The reason of a failed source is written to the function log.

## [0.18.1] - 2026-12-24

### Fixed

- Code activity includes GitLab again. A year of GitLab events grew past 50 pages, and reading them one by one ran into the 40 s limit, so GitLab was reported as unavailable. Pages are now read eight at a time: about 8 s for the whole year.

## [0.18.0] - 2026-12-19

### Removed

- Code activity no longer shows the two notes under the calendar (private activity and how GitHub and GitLab count) or the "Daily activity details" table. The calendar, the totals and the hover readout of a day stay.

## [0.17.0] - 2026-12-19

### Added

- The footer shows the site version (from `package.json`), linked to this changelog, so a screenshot maps to a release.

## [0.16.0] - 2026-12-19

### Added

- Code activity loads at once. A Cloudflare Worker (`worker/`, `suenot-activity`) takes a snapshot of the activity calendar once a day (cron 23:55 UTC) from the Vercel function and keeps it in Workers KV; the page reads it from `/api/activity` in about 0.2 s instead of waiting up to a minute for GitHub and GitLab. The live function remains the fallback when the snapshot is missing, broken or older than two days.
- `bun run test` runs the API and Worker tests; `bun run deploy:activity` deploys the Worker.

## [0.15.0] - 2026-12-19

### Added

- Code activity has a loading state. While the activity data loads (up to tens of seconds when the API cache is cold), the section shows the calendar's own layout: the twelve-month grid with month labels and placeholders for the totals, range and update time. The grid plays like a music equalizer in the calendar greens, then the music stops and the real calendar draws in the same place, so the page does not jump. Under reduced motion the grid stays still.

## [0.14.2] - 2026-12-17

### Fixed

- Cenolov and Arch cards show their own icons (the Cenolov logo, the Arch favicon) instead of a letter monogram.

## [0.14.1] - 2026-12-17

### Fixed

- suenot-workspace is a folder of projects, not a project: removed it from the project list and the home page.

### Added

- Cenolov (cenolov.suenot.com), a price tracker for Wildberries, Ozon and Yandex Market, in the project list (Pet Projects) with a description in all six languages. It is not on the home page.

## [0.14.0] - 2026-12-17

### Added

- Arch (arch.marketmaker.cc) in the project list (Trading and /algotrading): architecture and roadmap of every project as data, served by API and MCP. Description in all six languages.

### Changed

- suenot-workspace is also on the home page, as a full-width ninth card under the other featured projects.

## [0.13.0] - 2026-12-17

### Added

- suenot-workspace in the project list (Pet Projects) with a description in all six languages: the personal site, the self-updating GitHub profile README and the private dashboard in one workspace.

## [0.12.0] - 2026-12-14

### Added

- KeyBook (keybook.marketmaker.cc) in the project list, in Trading and on /algotrading: a password and secrets manager for traders, open source under the Unlicense. Descriptions in all six languages and its logo.

## [0.11.1] - 2026-12-12

### Fixed

- Show the Marketmaker.cc logo in white on the dark theme. It is drawn in the text color, which an image renders black, so it disappeared on dark in the footer, the project cards and the Projects rows.
- Show the Profitmaker.cc logo as its two triangles only (red down, green up), without the black disc and white corners around them.

## [0.11.0] - 2026-12-12

### Added

- `/profile.json` now carries `labels`: the section kickers, headings and intros, the hero stat labels, project roles and statuses, and the "present" and "available" words. The GitHub profile README takes all its wording from here, so a copy edit on the site reaches the README on its next daily render.

## [0.10.0] - 2026-12-12

### Added

- Publish the profile as data at `/profile.json` (schema in `/profile.schema.json`): name, tagline, description, contact channels, the eight featured projects with icons, status, years and tags, the five latest English posts and the tech stack. The animated GitHub profile README (github.com/suenot/suenot) is generated from it, so the site and the README show the same facts.

### Changed

- Keep the contact channels in one list (`src/data/links.ts`), read by the Contact section and by `/profile.json`.

## [0.9.0] - 2026-12-06

### Added

- Show the GAIA logo (its Aperture symbol on a dark tile, readable in both themes) on the gaia card, its row in Projects and its footer link, instead of a monogram.
- Show years on every project with a known date (Projects archive rows and both Frontier cards), for example "2017–present" or "2026", in all six languages. Dates come from the owner CVs, GitHub repository dates and the site text; projects with no source stay undated. The word "present" is localized in `src/i18n/ui.ts`.
- List 2026 Reforms.ai work (publisher suite, reference crawler, news warehouse, AI video pipeline, content factory, gaia, motion CV site) and a closed 2025 AI form-filling project in all six languages, with a CV link (production.suenot.com) in Contact and the footer.
- Add a motion layer without an animation library: the hero name rises letter by letter from a mask (CSS only, plays without JavaScript), the particle cube assembles from a scattered cloud, section headings reveal with a HUD scan, lists and cards reveal in staggered batches, stats count up once with reserved width, the activity calendar draws column by column, sparklines are acquired by a sweep, project rows and cards get restrained hover motion, blog search results glide to their new places (FLIP), and pages cross-fade with native view transitions. Content stays visible with JavaScript off and under reduced motion; horizontal movement mirrors in Arabic. Rules and hooks are in `docs/motion.md`.
- Add a scroll readout to the navigation bar (section index, section code, depth), a depth hairline along its top edge and a cursor under the link of the section in view.
- Add a light theme. A toggle in the navigation bar and in the mobile menu switches between the default dark HUD and a paper-and-ink version with the same red accent tuned for contrast; all text holds at least 4.5:1. The choice is saved in the browser and applied before first paint, so no page flashes; without JavaScript the site stays dark. Code blocks switch to GitHub Light, the activity calendar gets a green scale for paper, the particle cube recolors in place, and colors cross-fade in 180 ms (instantly under reduced motion). The toggle is labelled in all six languages.

### Changed

- Move Code activity to the end of the homepage, after Contact, in place of the footer's duplicate contact block (status line, wordmark and mail button), which now shows only on pages without a Contact section; number it 08 in all six languages and size its heading to its column.
- Animate Code activity: source rows enter in sequence, totals count up, the calendar draws week by week behind a one-time playhead (mirrored in Arabic), and hovering a day locks the cell and shows its date and count in the caption. Without JavaScript the section says activity is unavailable instead of loading forever.

### Fixed

- Align the hero tagline, description, roles and actions with the name in the Arabic right-to-left layout, and point the hero and contact arrows in the reading direction.

## [0.8.0] - 2026-09-26

### Added

- Expand the Jev alternatives guide in all six languages with GLiNER2.5-Decide, JevK5, and GLiFormer, plus Fastino's sourced fast-decisions benchmark and its evaluation limits.

## [0.7.0] - 2026-09-25

### Added

- Publish a guide to thirteen open-source Jev alternatives, with a project index and individual reviews, in all six blog languages.

## [0.6.0] - 2026-09-25

### Added

- List Codex Jev Router and its benchmark repository among the AI projects in all six languages.
- Publish a cost-focused Codex subagent routing article in Russian, English, Chinese, Korean, Japanese, and Arabic.

## [0.5.1] - 2026-09-18

### Fixed

- Corrected the project name to Bursa DEX and removed its unrelated link.
- Corrected the contribution source to GitLab.com for user suenot and disconnected the unrelated self-hosted credential.
- Kept individual source availability visible when both contribution providers are unavailable.

## [0.5.0] - 2026-09-18

### Added

- Added a yearly GitHub and GitLab activity calendar with separate source totals in all six languages.
- Added a cached server API for contribution counts, including accessible private activity without exposing repository details or credentials.

## [0.4.39] - 2026-09-18

### Changed

- Updated the profile location to Batumi, Georgia across all six languages.
- Added Astro to the frontend stack and CMDOP's 2025 start year.

### Fixed

- Consolidated Dolphin.bi into one entry with its 2016–2017 dates and frontend-only role on the Vue/Python product.
- Corrected Bursa.dex's 2018 founder/fullstack role and removed the incorrectly attributed hackathon award.
- Clarified Profitmaker's founder/fullstack role and React/Vite terminal stack.

## [0.4.38] - 2026-09-18

### Added

- Added ten portfolio projects across all six languages: UI for Marketmaker.cc, Portfolio Optimizer, MarketMaker Sandbox, Trading Events Calendar, Harness Analyzer, Pocket, Vacation, SyncSong, Slippage, and Curved Games.

### Changed

- Added React and Next.js to CMDOP's featured technology stack.
- Updated Deep chain with its repository, Cosmos SDK and cyb.ai background, 2024–2025 launch participation, and suspended network status.

## [0.4.37] - 2026-08-17

### Removed

- Removed the completed humanizer task tracker.

## [0.4.36] - 2026-08-17

### Changed

- Reworked the English and Russian token-saving articles as a measurement-first context-management guide.

### Fixed

- Removed stale model, benchmark, pricing, and product claims; clarified the boundaries between client, API, proxy, and retrieval tools.

## [0.4.35] - 2026-08-17

### Changed

- Reworked the English and Russian Clother articles around scoped provider launchers and operational checks.

### Fixed

- Removed stale provider catalogs, performance claims, automatic-failover promises, and broad compatibility claims.

## [0.4.34] - 2026-08-17

### Changed

- Reworked the English and Russian Muxy articles as a personal, practical terminal-workflow note.

### Fixed

- Removed broad productivity and native-platform claims, and clarified the limits of automated code review for security.

## [0.4.33] - 2026-08-17

### Changed

- Reworked the English and Russian NotebookLM articles as a review-first video-production workflow.

### Fixed

- Removed fixed timing, feature, and publication guarantees; clarified caption, rights, account, and browser-profile checks.

## [0.4.32] - 2026-08-17

### Changed

- Reworked the English and Russian OpenClaude articles as a practical guide to provider profiles and routing policy.

### Fixed

- Removed unsupported project-origin claims, stale provider lists, model comparisons, and automatic-switching promises.

## [0.4.31] - 2026-08-17

### Changed

- Reworked the English and Russian graphify articles as a practical repository-graph setup guide.

### Fixed

- Removed stale pricing and savings claims, and clarified that generated graph output needs review before it is committed.

## [0.4.30] - 2026-08-17

### Changed

- Reworked the English and Russian GonkaGate articles as a practical OpenAI-compatible provider setup guide.

### Fixed

- Removed time-sensitive free-credit, price, throughput, model-list, and installer claims.

## [0.4.29] - 2026-08-17

### Changed

- Reworked the English and Russian Cloudflare and Resend articles with a practical separation of receiving, sending, DNS, and agent notifications.

### Fixed

- Removed unsupported API, pricing, deliverability, and automation guarantees.

## [0.4.28] - 2026-08-17

### Changed

- Reworked the English and Russian CCToggle articles with a direct explanation of commands, state restoration, and session boundaries.

### Fixed

- Removed broad claims about context and reliability, and clarified configuration and dynamic-server limits.

## [0.4.27] - 2026-08-16

### Changed

- Reworked the English and Russian harness articles with a direct, source-attributed account of runtime controls and evaluation.

### Fixed

- Separated Life-Harness and Meta-Harness results and scoped their reported performance and token figures to the relevant experiments.

## [0.4.26] - 2026-08-16

### Changed

- Reworked the English and Russian tool-format translation articles with a practical, source-linked account of protocol boundaries.

### Fixed

- Removed stale provider comparisons and narrowed claims about streaming, reasoning state, caching, and compatibility.

## [0.4.25] - 2026-08-16

### Removed

- Removed Arabic, Japanese, Korean, and Chinese translations for the eleven specified pending article groups; English and Russian versions remain.

## [0.4.24] - 2026-08-16

### Changed

- Reworked the Vibe Graphing article with a direct explanation of MASFactory's human-in-the-loop workflow design.

### Fixed

- Corrected the line-count comparison and clarified that reported dollar figures measure workflow construction, not runtime execution.

## [0.4.23] - 2026-08-16

### Changed

- Reworked the self-evolving knowledge article as a practical, reviewable structured-memory pattern.

### Fixed

- Clarified how the approach complements retrieval and Claude Code memory, and added maintenance limits for stored conclusions.

## [0.4.22] - 2026-08-16

### Changed

- Reworked the model-routing article with a direct explanation of routing policies, evaluation, judges, and cache locality.

### Fixed

- Scoped research cost and cache-scheduling figures to their reported experiments and removed unsupported production estimates.

## [0.4.21] - 2026-08-16

### Changed

- Reworked the Life Harness article with a direct, source-attributed account of its runtime components and experimental scope.

### Fixed

- Corrected the claim that Life Harness is a physical-world interface and clarified its offline harness evolution.

## [0.4.20] - 2026-08-16

### Changed

- Reworked the KV-cache and PagedAttention article with a direct explanation of block allocation, cache sharing, and continuous batching.

### Fixed

- Corrected the KV-cache size example and scoped the original vLLM efficiency and throughput figures to their published experiments.

## [0.4.19] - 2026-08-16

### Changed

- Reworked the knowledge-graphs algebra article with a direct account of structured retrieval, symbolic verification, PoG, and KG-RAR.

### Fixed

- Clarified that a knowledge graph alone does not validate algebraic reasoning.

## [0.4.18] - 2026-08-16

### Changed

- Reworked the Kimi K3 article with a direct, source-attributed explanation of its architecture, evaluations, deployment, and safety responsibilities.

### Fixed

- Corrected the activated-parameter and API-pricing descriptions.

## [0.4.17] - 2026-08-16

### Changed

- Reworked the Karpathy Loop article with a more direct, risk-aware explanation of agent work, value, and trading examples.

## [0.4.16] - 2026-08-16

### Changed

- Reworked the agentic compute graphs article with a more direct account of routing, cost, LangChain, LangGraph, and observability trade-offs.

## [0.4.15] - 2026-08-16

### Changed

- Reworked the agent harness architecture article with a more direct explanation of runtime controls and bounded recovery.

## [0.4.14] - 2026-08-16

### Changed

- Reworked the Liquid Foundation Models article with a more direct explanation and corrected claims about continuous-time networks and LFM architecture.

### Fixed

- Corrected the Liquid Foundation Models footer Discord link.

## [0.4.13] - 2026-08-16

### Changed

- Reworked the Kimi K3 open-weights article with a more direct, source-attributed geopolitical and technical discussion.

### Fixed

- Corrected the Kimi K3 primer link.

## [0.4.12] - 2026-08-16

### Changed

- Reworked the Gigatoken article with a more direct explanation and clear attribution for benchmark and compatibility claims.

## [0.4.11] - 2026-08-16

### Changed

- Reworked the Claude Opus 5 review with a more direct voice and clear source attribution for benchmark, cost, safety, and strategic claims.

## [0.4.10] - 2026-08-16

### Changed

- Reworked the Claude Code Skills and Wayfinder article with a more direct, source-attributed explanation of the workflow.

## [0.4.9] - 2026-08-16

### Changed

- Reworked the English and Russian self-learning company articles with a more direct, natural voice while preserving their sources and technical claims.

## [0.4.8] - 2026-08-16

### Changed

- Reworked the English and Russian multi-agent graph engineering articles with a more direct, natural voice while preserving their sources and technical claims.

### Added

- Added a temporary tracker for the remaining humanizer article tasks.

## [0.4.7] - 2026-08-16

### Removed

- Removed unwanted source-author attribution from every affected English and Russian article while preserving the underlying source links.

## [0.4.6] - 2026-08-16

### Changed

- Reworked the English and Russian AI coding workflow articles with a more natural voice and source-checked details from the Matt Pocock skills repository.

## [0.4.5] - 2026-08-16

### Fixed

- Removed nonexistent video attribution and related comparisons from both Last30Days article translations.

## [0.4.4] - 2026-08-16

### Changed

- Reworked the English and Russian Last30Days articles with a natural voice and corrected source-verified details about contribution counts, local execution, installation paths, hooks, and cost controls.

## [0.4.3] - 2026-08-16

### Changed

- Reworked the English and Russian Buzz articles with a more natural voice while preserving their technical details, commands, links, and product caveats.

## [0.4.2] - 2026-08-16

### Changed

- Removed an unnecessary note about the legacy status-page address from the monitoring migration posts.

## [0.4.1] - 2026-08-16

### Fixed

- Served the monitoring article hero image from the canonical domain so it also renders on the `www` host.

## [0.4.0] - 2026-08-16

### Added

- Added a practical TL;DR and public Cloudflare Uptime Starter link to the English and Russian monitoring migration posts.

## [0.3.2] - 2026-08-16

### Added

- Added a generated monitoring hero image to the English and Russian Cloudflare Workers migration posts.

## [0.3.1] - 2026-08-16

### Fixed

- Aligned blog JSON-LD, SEO fallback, and `robots.txt` with the canonical `www.suenot.com` domain.

## [0.3.0] - 2026-08-16

### Added

- Published the English version of the Cloudflare Workers monitoring migration post so it appears in the primary blog archive.

### Changed

- Set `www.suenot.com` as the canonical site URL for generated links and sitemap entries.

## [0.2.0] - 2026-08-16

### Added

- Published a Russian post about moving service monitoring from Uptime Kuma to Cloudflare Workers.

## [0.1.0] - 2026-08-11

### Added

- Published the English and Russian Buzz articles with the finished video explainer and official technical sources.

### Fixed

- Separated Nostr identity, relay membership snapshots, private-channel membership, and NIP-34 Git events.
- Clarified that self-hosted Buzz has no separate platform fee while model-provider and hosting costs remain.

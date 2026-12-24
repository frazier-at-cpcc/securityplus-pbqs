# Security+ V8 (SY0-801) PBQ Simulations — Design

Date: 2026-12-24
Status: approved in conversation (exam version and shape confirmed by Frazier)
Predecessor: `~/Developer/aplus-core2-pbqs` (live at https://frazier-at-cpcc.github.io/aplus-core2-pbqs/)

## Intent and why

CompTIA launched Security+ V8 (SY0-801) on 17 November 2026. Outside CompTIA's own CertMaster products, V8 practice material is thin, and V7 (SY0-701) retires in English on 11 June 2027. Frazier teaches IT and cybersecurity and wants a public practice site with ten interactive performance-based questions for the new exam, built the same way as the proven A+ Core 2 PBQ site: static files, no build step, no dependencies, uploaded to a website.

## Goals

- Ten original, interactive PBQ simulations covering all five SY0-801 domains, weighted toward the heaviest domains.
- Same interaction vocabulary as the A+ site: `form` (selects, toggles, text inputs), `grid` (worksheet of dropdowns), `order` (drag or arrow-button sequencing), `spot` (flag lines in a message), `term` (scripted command shell with task goals).
- Per-item check marks on Check answers, Show solution reveals the graded state with explanations, Start over resets. Unlimited attempts.
- Progress in `localStorage`; no account, no sign-in, nothing leaves the browser.
- A `test.mjs` that fails when the content breaks: every solution scores 100 percent, initial state never starts mostly solved, ids unique, select answers present in options, and the writing register enforced (no em dashes, en dashes, semicolons, contractions, or filler words in student-facing prose).
- Deployable by upload: a folder of static files that runs on GitHub Pages, matching the A+ repo's pattern (`.nojekyll`, plain ES modules).

## Non-goals

- No multiple-choice question bank. PBQ simulations only.
- No server, no backend, no accounts, no analytics.
- No SCORM/QTI export. If Frazier later wants these in Brightspace, that is a separate conversion.
- No SY0-701 content. The site targets V8 only.
- No timed exam mode. Each simulation shows a suggested time only.

## Anti-goals

- Content that copies CompTIA item banks or any third-party question pool. Everything is original scenario writing aligned to the published objectives.
- A site that looks like the A+ site with a different title, beyond what reusing the engine naturally implies. The homepage, titles, and meta describe Security+ V8.
- Graded assessment use. Answers ship in `sims.js`, readable by any visitor, so the README must keep the practice-only warning.

## Constraints

- Reuse the A+ engine files unchanged wherever possible: `app.js`, `grade.js`, `style.css`, `index.html` structure. Only branding strings, `DOMAINS`, and the localStorage key change there.
- No dependencies, no build step, no fonts beyond what the A+ repo already ships (Libre Franklin, SIL OFL).
- Content source: the official SY0-801 objectives document, CompTIA, document version 2.0 (self-labeled in the PDF; the PDF currently linked from CompTIA's Security+ V8 page, verified 2026-12-24). Verify every objective number, domain name, and weight against that document before writing content. Confirmed weights: 1. General Security Concepts 16%, 2. Threats, Vulnerabilities, and Attacks 24%, 3. Security Architecture 19%, 4. Security Operations 27%, 5. Security Program Management and Oversight 14%.
- Writing register: student-facing prose follows the same rules `test.mjs` enforces in the A+ repo (active voice, no contractions, no em dashes, no semicolons, no simply/just/easily/obviously).
- Trademark footer: "CompTIA and Security+ are trademarks of CompTIA, Inc., which did not review or endorse this site." Original-content and practice-only notes carry over from the A+ README.

## Approaches considered

1. **Clone the A+ engine into a new repo and write new `sims.js` (chosen).** Frazier approved this shape. Zero new UI code, proven scoring and accessibility behavior, and the test harness comes free. Trades off: interaction types are limited to the five the engine supports; a Security+-specific widget (e.g., drag rules onto a firewall table) would need engine work.
2. **Extend the existing A+ repo with a Security+ section.** Rejected: mixes two exam brands in one site and one localStorage key, and the A+ site's title and meta are A+ specific.
3. **Build a new engine with richer PBQ widgets (drag-and-drop firewall tables, hotspot diagrams).** Rejected for this pass: the five existing task types cover every scenario in the lineup below, and the A+ engine is already battle-tested. Richer widgets are a possible later upgrade.

## Decisions Frazier made

- Target SY0-801 (V8), not SY0-701.
- Clone-the-engine shape, new site, upload-ready static folder.

## Left to the builder

- Exact scenario text, evidence tables, distractor options, and `why` explanations for each simulation, written against the objectives document.
- Task-type mix within each simulation (each sim gets one to three tasks, as in the A+ repo).
- New terminal shell(s) in `shells.js` and their command sets, goal tests, and solutions.
- Simulation ordering within domains and suggested minutes.

## The lineup (10 simulations, objectives verified against the official SY0-801 objectives document, version 2.0)

| # | Domain (weight) | Simulation | Objective | Tasks |
| --- | --- | --- | --- | --- |
| 1 | 1 General Security Concepts (16%) | Classify controls: preventive/detective/corrective by technical/administrative/physical in a small-business scenario | 1.1 | grid + form |
| 2 | 1 General Security Concepts (16%) | Change management: CAB decision, fail forward versus rollback, and order the change process | 1.2 | grid + order |
| 3 | 2 Threats, Vulnerabilities, and Attacks (24%) | AI risks: match prompt injection, poisoning, hallucination, jailbreaking, data loss, and related risks to incident descriptions | 2.6 | grid |
| 4 | 2 Threats, Vulnerabilities, and Attacks (24%) | Quishing and deepfake voice message: flag malicious lines, then classify the social-engineering technique, the indicator, and the right report action (living-off-the-land and log-manipulation indicators ride in as distractors) | 2.5 | spot + form |
| 5 | 3 Security Architecture (19%) | Zero Trust and SSE: select the matching concept per scenario statement (verify every request, SSE components, cloud deployment models) | 3.1, 3.2 | grid |
| 6 | 3 Security Architecture (19%) | Data protection and resilience: data labels and handling roles, immutable backup and restoration-testing choices, RTO/RPO matching | 3.3, 3.4 | grid + form |
| 7 | 4 Security Operations (27%) | Harden a Linux server: terminal task configuring sshd, ufw rules, file permissions, and fail2ban against a hardening standard | 4.1 | term |
| 8 | 4 Security Operations (27%) | Perimeter and mail: complete the firewall rule table (action, source, destination, port) and set DMARC, DKIM, SPF, and BIMI records | 4.1 | grid + form |
| 9 | 4 Security Operations (27%) | Incident response and identity: order the IR procedure including negotiation and notification, then select identity controls (passkeys, gMSA, access review, emergency access) per scenario | 4.5, 4.7 | order + grid |
| 10 | 5 Security Program Management and Oversight (14%) | Quantitative risk: compute SLE, ARO, and ALE from an evidence table, then select the risk response (mitigate, accept, transfer, avoid) per risk statement | 5.2 | form + grid |

Balance follows exam weight: two in each domain, with the tenth slot to Security Operations, the heaviest domain. Every objective listed is covered by at least one simulation; the builder may add objective tags, not remove domain coverage.

## Homepage and branding

- Title: "Security+ PBQ simulations", subtitle names SY0-801 (V8). Homepage lists domains with their published weights (16/24/19/27/14 percent) instead of the A+ percentages, and shows "Ten practice simulations cover the five domains of CompTIA Security+ (SY0-801)."
- Favicon and meta description updated for Security+. localStorage key: `securityplus-pbqs`.
- Footer: original-items note, non-endorsement note, privacy note ("Progress is saved in this browser only").

## Repository and deployment

- New repo at `~/Developer/securityplus-pbqs`, git initialized, pushed to GitHub as `frazier-at-cpcc/securityplus-pbqs` with Pages enabled, mirroring the A+ repo. `.nojekyll` included. Frazier chose: the builder creates the remote with the `gh` CLI and pushes.
- Builder calls recorded from the builder check: numeric answers (SLE/ARO/ALE) state the required entry format in the task stem (whole dollars, no commas or currency symbol), because grading is exact string match; favicon is an original inline-SVG shield in the A+ style; repo slug `securityplus-pbqs` matches the localStorage key.
- Files: `index.html`, `app.js`, `grade.js`, `sims.js`, `shells.js`, `style.css`, `test.mjs`, `package.json`, `README.md`, `fonts/` (copied from the A+ repo).
- README states: run `node test.mjs` after every content change; preview with `python3 -m http.server`; answers are readable in `sims.js`, so practice only.

## Verification

- `node test.mjs` green: ten sims, unique ids, solutions 100 percent, initial states at or below 60 percent solved, register checks.
- Manual pass: each simulation reachable by hash route, tab order and live-region announcements intact (engine already does this; spot-check after branding edits).
- Local preview of the homepage shows correct domain names, weights, and the count "10".

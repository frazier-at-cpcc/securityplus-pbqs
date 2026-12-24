# Security+ V8 (SY0-801) PBQ Simulations — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a ten-simulation static practice site for CompTIA Security+ V8 (SY0-801) by cloning the proven A+ Core 2 PBQ engine, writing new `sims.js` content, and deploying to GitHub Pages.

**Architecture:** Static ES-module site, no build step, no dependencies. The engine (`app.js` UI, `grade.js` scoring, `style.css`) is copied from `~/Developer/aplus-core2-pbqs` and rebranded; all content lives in `sims.js`; a new `hardenShell` in `shells.js` powers the one terminal simulation; `test.mjs` proves every solution scores 100 percent and enforces the writing register.

**Tech stack:** Vanilla JavaScript ES modules, Node for `test.mjs`, `gh` CLI for the repo, GitHub Pages for deploy.

**Spec:** `docs/superpowers/specs/2026-12-24-securityplus-pbqs-design.md`

## Global Constraints

- No dependencies, no build step, no server code. Plain files only.
- Content source: the official SY0-801 objectives document, document version 2.0, saved at `docs/reference/sy0-801-objectives.pdf` (gitignored; also on CompTIA's Security+ V8 page). Verify objective numbers against it before writing each sim.
- Domain weights rendered on the homepage, verbatim: General Security Concepts 16%, Threats Vulnerabilities and Attacks 24%, Security Architecture 19%, Security Operations 27%, Security Program Management and Oversight 14%.
- Student-facing prose register: no em dashes, en dashes, semicolons, contractions, or the words simply, just, easily, obviously. Active voice.
- Footer text, verbatim: "These original practice items follow the published exam objectives. They are not actual exam questions. CompTIA and Security+ are trademarks of CompTIA, Inc., which did not review or endorse this site."
- localStorage key: `securityplus-pbqs`.
- Numeric answers grade by exact string match, so every numeric task stem states the entry format in words (for example: Enter whole dollars, no commas or currency symbol).
- `node test.mjs` runs green after every task, and is committed with the change it covers.
- No A+ residue in shipped files: the strings `A+`, `220-1202`, `Core 2`, and `northgate` must not appear in `index.html`, `app.js`, `sims.js`, or `shells.js`.

## Review Focus

1. Numeric entry shape: a student typing `100,000` for SLE must be marked wrong and `100000` right, and the stem must state the format. Pinned in Task 7.
2. Shell tolerance: `hardenShell.run` accepts `sudo` optionally, any case, and extra whitespace. Pinned in Task 5.
3. Order tasks never open in solved position: `initial()` state differs from identity for every order task. Pinned in Tasks 2 and 6.
4. Spot tasks score only non-`plain` parts: `grade()` entry count equals the number of non-plain parts. Pinned in Task 3.
5. Branding residue: no A+ strings in shipped files. Pinned in Task 1.

---

### Task 1: Scaffold the site shell

**Files:**
- Create: `~/Developer/securityplus-pbqs/.gitignore`, `package.json`, `.nojekyll`, `sims.js`, `test.mjs`, `README.md`
- Copied then edited from `~/Developer/aplus-core2-pbqs`: `index.html`, `app.js`, `grade.js`, `style.css`, `fonts/` (fonts copied verbatim)
- Copied: `docs/reference/sy0-801-objectives.pdf` (from `/private/var/folders/9g/s39k4pwj771cv7w_ngrm9xj00000gn/T/opencode/sy0-801-objectives.pdf`)

**Interfaces:**
- Produces: `sims.js` exports `DOMAINS` and `SIMS`; `test.mjs` (run with `node test.mjs`) imports `{ SIMS, DOMAINS }` from `./sims.js` and `{ grade, initial, solved }` from `./grade.js`. Later tasks append sim objects to `SIMS` and add assertions here.
- `sims.js` also exports nothing else; helper factories `sel(id,label,options,answer,start)`, `txt(id,label,answer,start)`, `tog(id,label,start,answer)`, `cell(id,options,answer)`, `table(head,rows)` are copied verbatim from the A+ `sims.js` header block (lines 1-8, minus the shells import).

- [ ] **Step 1: Scaffold the folder**

```bash
cd ~/Developer/securityplus-pbqs
cp ../aplus-core2-pbqs/{index.html,app.js,grade.js,style.css,package.json,.nojekyll} .
cp -r ../aplus-core2-pbqs/fonts .
mkdir -p docs/reference
cp /private/var/folders/9g/s39k4pwj771cv7w_ngrm9xj00000gn/T/opencode/sy0-801-objectives.pdf docs/reference/
printf 'docs/reference/\n' > .gitignore
git init && git add docs .gitignore && git commit -m "docs: add design spec and SY0-801 objectives reference"
```

- [ ] **Step 2: Create `sims.js` with helpers, `DOMAINS`, and an empty `SIMS`**

`DOMAINS` exact values:

```js
export const DOMAINS = { 1: 'General Security Concepts', 2: 'Threats, Vulnerabilities, and Attacks', 3: 'Security Architecture', 4: 'Security Operations', 5: 'Security Program Management and Oversight' };
export const SIMS = [];
```

- [ ] **Step 3: Rebrand `index.html`**

`<title>` and h1-level branding: `Security+ PBQ Simulations`. Meta description: `Ten interactive performance-based question simulations for CompTIA Security+ (SY0-801, V8).` Favicon: replace the A+ triangle SVG with an inline-SVG shield (original drawing, CompTIA-free, same one-line `data:image/svg+xml` pattern).

- [ ] **Step 4: Rebrand `app.js`**

Exactly these edits, nothing else changes:
- `const KEY = 'securityplus-pbqs'`
- `home()`: `document.title = 'Security+ PBQ Simulations'`; hero `<h1>Security+ PBQ simulations</h1>`; hero paragraph reads: `Ten practice simulations cover the five domains of CompTIA Security+ (SY0-801). Each one gives you a security ticket and the tools to resolve it. You have unlimited attempts, and every simulation includes a solution with an explanation.`
- Domain section subtitle: `${{ 1: 16, 2: 24, 3: 19, 4: 27, 5: 14 }[d]}% of the exam`
- `open()`: `document.title = \`${s.title} | Security+ PBQ Simulations\``
- Footer paragraphs: privacy line unchanged; second footer paragraph replaced by the verbatim trademark footer from Global Constraints.

- [ ] **Step 5: Write `test.mjs` harness**

Adapt the A+ `test.mjs` loop verbatim (solution scores 100 percent, initial state at most 60 percent solved, unique ids, select answer and start present in options, register regex over all student-facing prose). Replace the count assertion with per-domain coverage that works at zero sims, and add the residue scan:

```js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SIMS, DOMAINS } from './sims.js';
import { grade, initial, solved, fieldsOf } from './grade.js';

assert.deepEqual(Object.keys(DOMAINS), ['1','2','3','4','5']);
// A+ residue scan, shipped files only
for (const f of ['index.html', 'app.js', 'sims.js']) {
  const t = readFileSync(f, 'utf8');
  assert(!/\bA\+\b|220-1202|Core 2|northgate/i.test(t), f + ': A+ residue');
}
// per-sim loop: copy from ../aplus-core2-pbqs/test.mjs (full/start grade, ids, options, register)
console.log('ok', SIMS.length, 'simulations');
```

- [ ] **Step 6: Write `README.md`**

Security+ version of the A+ README: title, live-site placeholder `https://frazier-at-cpcc.github.io/securityplus-pbqs/`, file table, `node test.mjs` and `python3 -m http.server` instructions, practice-only warning, original-content and trademark notes, Libre Franklin OFL line.

- [ ] **Step 7: Verify**

Run `node test.mjs`. Expected: `ok 0 simulations`. Run `python3 -m http.server 8000` in the folder, then `curl -s localhost:8000 | grep -o 'Security+ PBQ Simulations'` shows the title. Kill the server.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: scaffold Security+ PBQ site on the A+ engine"
```

---

### Task 2: Domain 1 simulations

**Files:**
- Modify: `sims.js` (append two sim objects), `test.mjs` (order-position assertion)

**Interfaces:**
- Consumes: Task 1 helper factories and `grade.js` behavior.
- Produces: `SIMS` entries with ids `control-classification` (d:1, obj:'1.1', min:6) and `change-management` (d:1, obj:'1.2', min:6).

- [ ] **Step 1: Write the failing harness addition**

Append to the per-sim loop in `test.mjs`: for every `order` task, assert `initial(s)[t.id]` is not the identity array. Run `node test.mjs`; with zero order tasks present this passes vacuously, then add the sims.

- [ ] **Step 2: Author `control-classification`**

Grid task: six controls for a small credit-union branch (evidence: policy excerpt naming the controls). Columns Control / Purpose / Category. Pinned answers: next-gen firewall = Preventive + Technical; security awareness training = Preventive + Administrative; SIEM alerting on failed logins = Detective + Technical; restore from backup after ransomware = Corrective + Technical; night guard patrol = Preventive + Physical; annual internal audit = Detective + Administrative. Purpose options: Preventive, Detective, Corrective; Category options: Technical, Administrative, Physical. Second task, form: a help-desk gap (users clicking phishing links) asks which control type was missing (Preventive + Administrative, awareness training) from four plausible combos. `why` covers the CIA framing and why each wrong option fails.

- [ ] **Step 3: Author `change-management`**

Grid task: four change scenarios to classify as Standard (preapproved list), Emergency (active exploitation patch tonight), Normal (CAB review), or Rejected (no rollback plan). Order task, six items in sequence: write purpose and scope, test in the lab and record risk, CAB reviews and approves, implement in the maintenance window, verify and monitor, post-implementation review and close. Form task: a failed mail-gateway update with a corrupt queue and no clean rollback; select fail forward (fix forward with a further change) over rollback, rebuild, or abort. Evidence: change policy excerpt defining preapproved changes and fail forward.

- [ ] **Step 4: Run `node test.mjs`**

Expected: `ok 2 simulations`, all assertions pass. Fix content until green.

- [ ] **Step 5: Commit**

`git add -A && git commit -m "feat: domain 1 simulations (controls, change management)"`

---

### Task 3: Domain 2 simulations

**Files:**
- Modify: `sims.js` (append two sim objects), `test.mjs` (spot-count assertion)

**Interfaces:**
- Produces: `SIMS` entries `ai-risks` (d:2, obj:'2.6', min:6) and `quishing-deepfake` (d:2, obj:'2.5', min:7).

- [ ] **Step 1: Add the spot harness assertion**

In the per-sim loop, for every `spot` task assert `Object.keys(grade(s, initial(s))).length` equals `t.parts.filter(p => !p.plain).length`.

- [ ] **Step 2: Author `ai-risks`**

Grid task, objective 2.6: seven incident rows against the AI-risk options (Prompt injection, Model poisoning, Hallucination, Jailbreaking, Data loss, Bias, Privacy, Session hijacking; two options unused). Pinned: support bot obeys an instruction typed by a customer and reveals another order = Prompt injection; doctored invoices slipped into the retraining corpus = Model poisoning; bot invents a refund policy that never existed = Hallucination; role-play prompt defeats the content filter = Jailbreaking; staff pastes customer SSNs into a public chatbot = Data loss; loan model denies applicants by ZIP code pattern = Bias. Evidence tab: the vendor AI acceptable-use policy excerpt.

- [ ] **Step 3: Author `quishing-deepfake`**

Spot task: a parking-fine email (lines as parts, `bad` flags on the spoofed sender line, urgency line, QR-code link line, credential-collection line; benign lines plain). Form task: classify the techniques (quishing = QR phishing; vishing with a deepfake of the CFOs voice; whaling = executive target) and pick the correct report action (use the Report Phishing button, then delete; never reply, never forward to personal accounts). Living-off-the-land and log-manipulation indicator names appear as distractors in a classification field.

- [ ] **Step 4: Run `node test.mjs`**

Expected: `ok 4 simulations`.

- [ ] **Step 5: Commit**

`git add -A && git commit -m "feat: domain 2 simulations (AI risks, quishing and deepfake)"`

---

### Task 4: Domain 3 simulations

**Files:**
- Modify: `sims.js` (append two sim objects)

**Interfaces:**
- Produces: `SIMS` entries `zerotrust-sse` (d:3, obj:'3.1, 3.2', min:6) and `data-resilience` (d:3, obj:'3.3, 3.4', min:7).

- [ ] **Step 1: Author `zerotrust-sse`**

Grid task: six scenario statements to Zero Trust principles (Verify explicitly, Use least privilege, Assume breach) or SSE components (Secure web gateway, CASB, Zero trust network access). Pinned: inspect all outbound web traffic from any location = Secure web gateway; per-session authorization to one named application with no network access = ZTNA; discover unsanctioned SaaS and enforce policy on it = CASB; flat internal subnet where one foothold reaches everything = Assume breach (segmentation); service account granted broad share access = Use least privilege; step-up re-authentication for a new device = Verify explicitly. Options list: the six concept names.

- [ ] **Step 2: Author `data-resilience`**

Evidence: backup schedule table (daily incremental, weekly full, monthly immutable copy) and a data-classification table. Grid task: four rows matching data roles (owner, steward, operator, subprocessor) to duty statements, plus three rows matching RTO/RPO values to statements (4-hour RTO means the app is back within 4 hours; RPO 15 minutes means at most 15 minutes of data loss; restoration testing means verifying a backup by restoring it). Form task: ransomware hits the backup server; select the defense that made recovery possible (immutable backups) and the frequency for restoration tests (quarterly) from plausible options.

- [ ] **Step 3: Run `node test.mjs`**

Expected: `ok 6 simulations`.

- [ ] **Step 4: Commit**

`git add -A && git commit -m "feat: domain 3 simulations (zero trust and SSE, data and resilience)"`

---

### Task 5: Terminal shell and the Linux hardening simulation

**Files:**
- Create: `shells.js` (exports `applyMode(mode, spec)` and `hardenShell`)
- Modify: `sims.js` (append one sim), `test.mjs` (shell assertions)

**Interfaces:**
- Consumes: A+ `applyMode` copied verbatim from `../aplus-core2-pbqs/shells.js` line 139.
- Produces: `hardenShell` with `{ init(): state, prompt(state): string, run(cmd, state): string|null }`; `sims.js` imports it. State shape (pinned):

```js
{ sshd: { PermitRootLogin: 'yes', PasswordAuthentication: 'yes' },
  ufw: { enabled: false, defaultIncoming: 'allow', allowed: new Set() },
  f2b: { enabled: false },
  files: { '/home/tech/.ssh/authorized_keys': 0o644 },
  disabled: new Set(), closed: new Set(), helpShown: false }
```

Commands (case-insensitive, optional leading `sudo`, tolerant of repeated whitespace): `help`, `cat /etc/ssh/sshd_config`, `ss -tlnp`, `sed -i 's/^KEY.*/KEY value/' /etc/ssh/sshd_config` (only `PermitRootLogin no` and `PasswordAuthentication no` change state), `ufw default deny incoming`, `ufw allow 22/tcp`, `ufw allow 443/tcp`, `ufw enable` (refuses with a lockout warning unless 22 is already allowed), `ufw status verbose`, `systemctl enable --now fail2ban`, `systemctl disable --now telnet`, `chmod 600 /home/tech/.ssh/authorized_keys` (accepts symbolic `u=rw,go=` too), `usermod -L svc_legacy`, `ls -l`.

- [ ] **Step 1: Write the failing shell tests**

Append to `test.mjs`:

```js
import { applyMode, hardenShell } from './shells.js';
let hs = hardenShell.init();
assert.match(hardenShell.run('SUDO ufw   enable', hs), /allowing 22/); // tolerant parse, lockout warning
assert.equal(hs.ufw.enabled, false);
hardenShell.run('ufw default deny incoming', hs);
hardenShell.run('ufw allow 22/tcp', hs);
hardenShell.run('ufw allow 443/tcp', hs);
hardenShell.run('ufw enable', hs); assert.equal(hs.ufw.enabled, true);
hardenShell.run(`sed -i 's/^PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config`, hs);
assert.equal(hs.sshd.PermitRootLogin, 'no');
hardenShell.run('systemctl enable --now fail2ban', hs); assert.equal(hs.f2b.enabled, true);
hardenShell.run('chmod 600 /home/tech/.ssh/authorized_keys', hs); assert.equal(hs.files['/home/tech/.ssh/authorized_keys'], 0o600);
hardenShell.run('usermod -l svc_legacy', hs); // wrong case flag: -l changes the name, must NOT disable
assert(!hs.disabled.has('svc_legacy'));
hardenShell.run('usermod -L svc_legacy', hs); assert(hs.disabled.has('svc_legacy'));
assert.equal(applyMode(0o600, 'g+r'), 0o640);
```

- [ ] **Step 2: Run to verify failure**

`node test.mjs` Expected: FAIL, cannot find module `./shells.js`.

- [ ] **Step 3: Implement `shells.js`**

`hardenShell` per the Interfaces block. Unknown commands print `Command not found: X`. `run` returns output text; `ufw enable` before port 22 is allowed returns the lockout warning and leaves `enabled` false. Prompt: `tech@app02:~$`.

- [ ] **Step 4: Run `node test.mjs` to verify the shell tests pass**

- [ ] **Step 5: Author `harden-server` sim**

Term task on `hardenShell`. Evidence tab: hardening standard table (root login and password auth disabled in sshd, ufw default deny incoming with 22/tcp and 443/tcp allowed, fail2ban active for sshd, authorized_keys 0600, legacy service account `svc_legacy` disabled, telnet stopped). Goals (four, each `label` plus `test` over state): sshd matches the standard (both keys `no`), firewall matches the standard (`defaultIncoming === 'deny'` and `enabled` and `allowed` covers 22 and 443), fail2ban enabled and telnet closed, file mode and account disabled. Solution:

```
cat /etc/ssh/sshd_config
ss -tlnp
sed -i 's/^PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sed -i 's/^PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
ufw default deny incoming
ufw allow 22/tcp
ufw allow 443/tcp
ufw enable
systemctl disable --now telnet
systemctl enable --now fail2ban
chmod 600 /home/tech/.ssh/authorized_keys
usermod -L svc_legacy
```

- [ ] **Step 6: Run `node test.mjs`**

Expected: `ok 7 simulations`.

- [ ] **Step 7: Commit**

`git add -A && git commit -m "feat: hardenShell and Linux hardening simulation"`

---

### Task 6: Remaining domain 4 simulations

**Files:**
- Modify: `sims.js` (append two sim objects), `test.mjs` (order-position assertion now bites)

**Interfaces:**
- Produces: `SIMS` entries `perimeter-mail` (d:4, obj:'4.1', min:7) and `incident-identity` (d:4, obj:'4.5, 4.7', min:8).

- [ ] **Step 1: Author `perimeter-mail`**

Grid task, firewall rule table (columns Rule / Action / Source / Destination / Port), five rows pinned: public site reachable from anywhere on 443 = Allow, Any, Web server, TCP 443; SSH to the jump host only from the admin subnet = Allow, Admin subnet, Jump host, TCP 22; telnet from anywhere = Deny, Any, Any, TCP 23; RDP from the internet = Deny, Any, Any, TCP 3389; internal clients to the internal DNS server = Allow, All internal users, DNS server, UDP 53. Action options Allow/Deny, Source options Any/All internal users/Admin subnet/Web server/Jump host/DNS server, Destination options as listed, Port options Any/TCP 22/TCP 23/TCP 443/TCP 3389/UDP 53. Form task: set the mail-authentication DNS records for `cpcc.example` (evidence: table of legitimate senders: corporate Outlook, marketing mailer Mailchimp only). Pinned: SPF = `v=spf1 ip4:203.0.113.9 include:mailchimp.com -all` (select from four, the distractors include a second vendor or use `+all`), DKIM = selector key signature on outbound, DMARC = `p=reject` with reporting address, BIMI = verified brand logo display. Wrong options each violate the evidence table.

- [ ] **Step 2: Author `incident-identity`**

Order task, ransomware IR sequence (seven items): confirm scope from indicators, short-term containment of affected hosts, engage counsel and the negotiator, notify legal counsel, insurer, and regulators as required, eradicate persistence, restore from the immutable backup, deliver the post-incident report. Grid task, four identity scenarios to controls: remote staff password fatigue = Passkeys; service apps sharing a static password = gMSA; a mover kept access from three teams = Access review; a locked-out admin needs audited break-glass = Emergency access account. Options: Passkeys, gMSA, Access review, Emergency access account, Compromised credential monitoring (one unused).

- [ ] **Step 3: Run `node test.mjs`**

Expected: `ok 9 simulations`, order assertion now exercises two order tasks.

- [ ] **Step 4: Commit**

`git add -A && git commit -m "feat: perimeter and incident simulations (domain 4)"`

---

### Task 7: Risk simulation and test completion

**Files:**
- Modify: `sims.js` (append one sim), `test.mjs` (count and coverage assertions, numeric-format assertion), `README.md` (file table stays accurate)

**Interfaces:**
- Produces: `SIMS` entry `risk-quant` (d:5, obj:'5.2', min:8). Final assertion set.

- [ ] **Step 1: Write the failing final assertions**

```js
assert.equal(SIMS.length, 10);
assert.equal(new Set(SIMS.map(s => s.id)).size, 10);
for (const d of ['1','2','3','4','5']) assert(SIMS.some(s => String(s.d) === d), 'domain ' + d + ' uncovered');
const risk = SIMS.find(s => s.id === 'risk-quant');
const numeric = risk.tasks.flatMap(t => fieldsOf(t)).filter(f => f.kind === 'text');
assert.equal(numeric.length, 3, 'risk-quant must have exactly three numeric fields');
for (const f of numeric) assert(/whole dollars|decimal/i.test(f.label), f.id + ': numeric label must state the entry format');
```

- [ ] **Step 2: Run to verify failure**

`node test.mjs` Expected: FAIL on `SIMS.length` (9 !== 10).

- [ ] **Step 3: Author `risk-quant`**

Evidence table (the numbers, pinned): asset value `$250,000` (a claims-processing file server), exposure factor 40 percent, ARO 0.4 per year, proposed control costs `$15,000` per year, insurance premium `$20,000` per year covers the asset. Form task, three numeric fields, each labeled with the format sentence "Enter whole dollars, no commas or currency symbol." except ARO which states "Enter the number of occurrences per year as a decimal.": SLE = `100000`, ALE = `40000`, and expected annual saving after the control = `25000` (ALE 40000 minus control cost 15000). Grid task, four risk statements to response (Mitigate, Accept, Transfer, Avoid): unpatched server facing active exploitation = Mitigate; $20,000 premium moves the file-server loss to the insurer = Transfer; a 1-in-50-year flood risk in a landlocked town below the cost of controls = Accept; retiring the legacy system removes the exposure = Avoid.

- [ ] **Step 4: Run `node test.mjs`**

Expected: `ok 10 simulations`, all assertions green.

- [ ] **Step 5: Commit**

`git add -A && git commit -m "feat: quantitative risk simulation; complete test harness"`

---

### Task 8: Create the GitHub repo with gh and deploy

**Files:** none new.

**Interfaces:**
- Consumes: the committed site from Tasks 1-7.
- Produces: `https://frazier-at-cpcc.github.io/securityplus-pbqs/` live.

- [ ] **Step 1: Verify gh auth**

`gh auth status` Expected: logged in to github.com. If not, stop and tell Frazier to run `gh auth login`.

- [ ] **Step 2: Create the repo and push**

```bash
cd ~/Developer/securityplus-pbqs
gh repo create frazier-at-cpcc/securityplus-pbqs --public --source=. --remote=origin --push
```

- [ ] **Step 3: Enable Pages**

```bash
gh api repos/frazier-at-cpcc/securityplus-pbqs/pages -X POST -f 'source[branch]=main' -f 'source[path]=/'
```

Expected: JSON response with `status`; if it reports the build is queued, poll with `gh api repos/frazier-at-cpcc/securityplus-pbqs/pages --jq .status` until `built`.

- [ ] **Step 4: Verify live**

`curl -s https://frazier-at-cpcc.github.io/securityplus-pbqs/ | grep -o 'Security+ PBQ Simulations'` Expected: title string returned. Then `curl -sI` the URL, expect 200. Report the URL to Frazier with the live check as evidence.

- [ ] **Step 5: Commit any README URL finalization**

If the README live-site line was a placeholder, it is now accurate; `git add -A && git commit -m "docs: point README at the live site" && git push`.

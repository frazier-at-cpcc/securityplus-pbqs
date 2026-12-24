# Security+ PBQ Simulations

Forty interactive performance-based question simulations for CompTIA Security+ V8 (SY0-801).

**Live site:** https://frazier-at-cpcc.github.io/securityplus-pbqs/

The site runs in the browser. It has no build step, no dependencies, and no sign-in. Progress is saved in `localStorage`.

| File | Contents |
| --- | --- |
| `sims.js` | The scenarios, evidence, answers, and explanations |
| `shells.js` | The simulated computers for the command-line tasks |
| `bash.js` | The simulated Linux shell |
| `kit.js` | Builders for form fields, tables, and diagrams |
| `grade.js` | Scoring |
| `app.js` | Interface |
| `test.mjs` | Checks for content and scoring |

Run `node test.mjs` after every content change. Run `python3 -m http.server` to preview the site, because browsers do not load JavaScript modules from `file://`.

The answers are in `sims.js`, which any visitor can read. Use the site for practice and not for graded assessment.

The simulations are original and follow the published exam objectives, document version 2.0. CompTIA and Security+ are trademarks of CompTIA, Inc., which did not review or endorse this project. Libre Franklin is licensed under the SIL Open Font License.

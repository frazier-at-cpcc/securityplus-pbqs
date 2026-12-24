// Run: node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SIMS, DOMAINS, WEIGHTS } from './sims.js';
import { grade, initial, solved, fieldsOf, spotKey } from './grade.js';

assert.deepEqual(Object.keys(DOMAINS), ['1','2','3','4','5']);

// Residue scan: no A+ strings in shipped files.
for (const f of ['index.html', 'app.js', 'sims.js', 'shells.js']) {
  const t = readFileSync(f, 'utf8');
  assert(!/\bA\+\b|220-1202|Core 2|northgate/i.test(t), f + ': A+ residue');
}

const pos = {};
for (const s of SIMS) {
  const st0 = initial(s);
  const full = Object.values(grade(s, solved(s))), start = Object.values(grade(s, st0));
  assert(full.every(Boolean), s.id + ': solution must score 100%');
  assert(start.length === 0 || start.filter(Boolean).length / start.length <= 0.6, `${s.id}: starts ${start.filter(Boolean).length}/${start.length} solved`);
  for (const t of s.tasks) if (t.type === 'order') assert(!st0[t.id].every((v, i) => v === i), `${s.id}.${t.id}: order task opens in solved position`);
  for (const t of s.tasks) if (t.type === 'spot') assert.equal(Object.keys(grade(s, st0)).filter(k => k.startsWith(t.id + ':')).length, t.parts.filter(p => !p.plain).length, `${s.id}.${t.id}: spot task must score exactly the non-plain parts`);
  const ids = s.tasks.flatMap(t => [t.id, ...fieldsOf(t).map(f => f.id)]);
  assert.equal(new Set(ids).size, ids.length, s.id + ': duplicate id');
  for (const f of s.tasks.flatMap(fieldsOf)) if (f.kind === 'select') {
    assert(f.options.includes(f.answer) && (!f.start || f.options.includes(f.start)), `${s.id}.${f.id}: answer or start is not an option`);
    if (s.tasks.some(t => t.type === 'form' && t.fields.includes(f))) { const k = f.options.indexOf(f.answer) + 1 + '/' + f.options.length; pos[k] = (pos[k] || 0) + 1; }
  }
  // Writing register: no dashes, contractions, or semicolons in student-facing prose.
  const prose = [s.title, s.brief, ...s.why, ...s.tasks.flatMap(t => [t.title, t.note || '', ...(t.items || []), ...(t.goals || []).map(g => g.label), ...(t.parts || []).map(p => p.t), ...fieldsOf(t).flatMap(f => [f.label || '', ...(f.options || [])]), ...(t.rows || []).flat().filter(c => typeof c === 'string')]), ...(s.evidence || []).map(e => e.html)].join('\n').replace(/<pre>[\s\S]*?<\/pre>|<code>.*?<\/code>|&\w+;/g, '');
  assert(!/[—–;]|\w'(t|s|re|ll|ve)\b|\b(simply|just(?!-in-time)|easily|obviously)\b/i.test(prose), s.id + ': register: ' + prose.match(/.{20}([—–;]|\w'(t|s|re|ll|ve)\b|\b(simply|just(?!-in-time)|easily|obviously)\b).{0,10}/i)?.[0]);
}
assert.equal(SIMS.length, 40);
assert.equal(new Set(SIMS.map(s => s.id)).size, 40);
for (const d of ['1','2','3','4','5']) assert(SIMS.some(s => String(s.d) === d), 'domain ' + d + ' uncovered');
for (const d in WEIGHTS) assert(Math.abs(SIMS.filter(s => s.d === +d).length - WEIGHTS[d] * SIMS.length / 100) < 1, 'domain ' + d + ': count does not follow the exam weight');
const risk = SIMS.find(s => s.id === 'risk-quant');
const numeric = risk.tasks.flatMap(t => fieldsOf(t)).filter(f => f.kind === 'text');
assert.equal(numeric.length, 3, 'risk-quant must have exactly three numeric fields');
for (const f of numeric) assert(/whole dollars|decimal/i.test(f.label), f.id + ': numeric label must state the entry format');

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
// Review fix 1: plain spot lines must not receive a mark (rendered via mark(spotKey(t, i)))
const qt = SIMS.find(s => s.id === 'quishing-deepfake').tasks.find(t => t.type === 'spot');
assert.equal(spotKey(qt, 1), null, 'plain part must not get a graded key');
assert.equal(spotKey(qt, 0), 's:0', 'bad part gets the graded key');
// Review fix 2: the unquoted sed form that help advertises must parse
let hs2 = hardenShell.init();
hardenShell.run('sed -i s/^PasswordAuthentication.*/PasswordAuthentication no/ /etc/ssh/sshd_config', hs2);
assert.equal(hs2.sshd.PasswordAuthentication, 'no', 'the sed form help advertises must change state');

console.log('ok', SIMS.length, 'simulations');

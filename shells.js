// Command-line emulators for the Security+ PBQ simulations.
const tidy = s => s.trim().replace(/\s+/g, ' ');
const bits = m => [6, 3, 0].map(k => { const v = (m >> k) & 7; return (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + (v & 1 ? 'x' : '-'); }).join('');

export function applyMode(mode, spec) {
  if (/^0?[0-7]{3}$/.test(spec)) return parseInt(spec, 8);
  for (const p of spec.split(',')) {
    const m = p.match(/^([ugoa]*)([-+=])([rwx]*)$/); if (!m) return null;
    const v = [...m[3]].reduce((x, ch) => x | { r: 4, w: 2, x: 1 }[ch], 0);
    for (const w of new Set((m[1] || 'a').replace(/a/g, 'ugo'))) {
      const k = { u: 6, g: 3, o: 0 }[w];
      mode = m[2] === '+' ? mode | v << k : m[2] === '-' ? mode & ~(v << k) : mode & ~(7 << k) | v << k;
    }
  }
  return mode;
}

const AK = '/home/tech/.ssh/authorized_keys';

export const hardenShell = {
  prompt: () => 'tech@app02:~$',
  init: () => ({ sshd: { PermitRootLogin: 'yes', PasswordAuthentication: 'yes' },
    ufw: { enabled: false, defaultIncoming: 'allow', allowed: new Set() },
    f2b: { enabled: false },
    files: { [AK]: 0o644 },
    disabled: new Set(), closed: new Set(), helpShown: false }),
  run(cmd, s) {
    let c = tidy(cmd); if (!c) return '';
    if (/^sudo\s+/i.test(c)) c = tidy(c.replace(/^sudo\s+/i, ''));
    const l = c.toLowerCase();
    if (l === 'help') { s.helpShown = true; return 'Commands: cat /etc/ssh/sshd_config | ss -tlnp | sed -i s/^Key.*/Key value/ /etc/ssh/sshd_config | ufw default deny incoming | ufw allow PORT/tcp | ufw enable | ufw status verbose | systemctl enable --now fail2ban | systemctl disable --now telnet | chmod MODE file | usermod -L account | ls -l'; }
    if (l === 'cat /etc/ssh/sshd_config') return Object.entries(s.sshd).map(([k, v]) => `${k} ${v}`).join('\n');
    if (l === 'ss -tlnp') {
      const rows = ['State   Recv-Q  Send-Q  Local Address  Port  Process'];
      rows.push('LISTEN  0       128     0.0.0.0          22    sshd');
      if (!s.closed.has('telnet')) rows.push('LISTEN  0       128    0.0.0.0          23    telnetd');
      rows.push('LISTEN  0       511    0.0.0.0          443   nginx');
      return rows.join('\n');
    }
    const sed = c.match(/^sed -i ['"]?s\/\^([A-Za-z]+)\.\*\/\1 ([A-Za-z]+)\/['"]? \/etc\/ssh\/sshd_config$/i);
    if (sed) {
      const key = Object.keys(s.sshd).find(k => k.toLowerCase() === sed[1].toLowerCase());
      if (!key) return `sed: no key ${sed[1]} in sshd_config`;
      s.sshd[key] = sed[2].toLowerCase();
      return '';
    }
    if (l === 'ufw default deny incoming') { s.ufw.defaultIncoming = 'deny'; return 'Default incoming policy changed to deny'; }
    if (l === 'ufw default allow incoming') { s.ufw.defaultIncoming = 'allow'; return 'Default incoming policy changed to allow'; }
    let m = c.match(/^ufw allow (\d+)\/tcp$/i);
    if (m) { s.ufw.allowed.add(m[1]); return `Rule added: allow ${m[1]}/tcp`; }
    if (l === 'ufw enable') {
      if (!s.ufw.allowed.has('22')) return 'ERROR: no rule allowing 22/tcp. Enabling the firewall now would lock you out of SSH. Add the rule allowing 22 first.';
      s.ufw.enabled = true; return 'Firewall is active and enabled on startup';
    }
    if (l === 'ufw status verbose') return `Status: ${s.ufw.enabled ? 'active' : 'inactive'}\nDefault: ${s.ufw.defaultIncoming} (incoming), allow (outgoing)\n` + [...s.ufw.allowed].map(p => `ALLOW ${p}/tcp`).join('\n');
    if (l === 'systemctl enable --now fail2ban') { s.f2b.enabled = true; return 'fail2ban.service enabled and running'; }
    if (l === 'systemctl disable --now telnet') { s.closed.add('telnet'); return 'telnet.service stopped and disabled'; }
    m = c.match(/^chmod (\S+) (\S+)$/i);
    if (m) {
      if (m[2] !== AK && m[2] !== '~/.ssh/authorized_keys') return `chmod: cannot access ${m[2]}: No such file or directory`;
      const nm = /^\d+$/.test(m[1]) ? parseInt(m[1], 8) : applyMode(s.files[AK], m[1]);
      if (nm === null) return 'chmod: invalid mode';
      s.files[AK] = nm; return '';
    }
    m = c.match(/^usermod (-\w) (\S+)$/);
    if (m) {
      if (m[1] === '-l') return 'usermod: -l renames an account. Use -L to lock one.';
      if (m[1] === '-L') { if (m[2] !== 'svc_legacy') return `usermod: unknown account ${m[2]}`; s.disabled.add(m[2]); return `${m[2]} locked`; }
      return `usermod: unsupported flag ${m[1]}`;
    }
    if (l === 'ls -l') return `${bits(s.files[AK])} 1 tech tech 582 Jan 12 08:00 ${AK}\nsvc_legacy: ${s.disabled.has('svc_legacy') ? 'locked' : 'active'}`;
    return `Command not found: ${c.split(' ')[0]}`;
  },
};

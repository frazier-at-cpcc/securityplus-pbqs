import { hardenShell } from './shells.js';

export const DOMAINS = { 1: 'General Security Concepts', 2: 'Threats, Vulnerabilities, and Attacks', 3: 'Security Architecture', 4: 'Security Operations', 5: 'Security Program Management and Oversight' };

const sel = (id, label, options, answer, start) => ({ id, label, kind: 'select', options, answer, start });
const txt = (id, label, answer, start = '') => ({ id, label, kind: 'text', answer, start });
const tog = (id, label, start, answer) => ({ id, label, kind: 'toggle', start, answer });
const cell = (id, options, answer) => ({ id, kind: 'select', options, answer });
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const PURPOSE = ['Preventive', 'Detective', 'Corrective'];
const CATEGORY = ['Technical', 'Administrative', 'Physical'];
const CHTYPES = ['Standard', 'Emergency', 'Normal', 'Rejected'];

export const SIMS = [
/* ================= 1. General Security Concepts ================= */
{
  id: 'control-classification', d: 1, obj: '1.1', min: 6, title: 'Classify the safeguards at a credit union branch',
  brief: '<p>You are a new security analyst at Ridgeline Credit Union. The branch runs six safeguards. Classify each safeguard by purpose and by category.</p><p>Then answer the question about the phishing incident from last quarter.</p>',
  evidence: [{ tab: 'Safeguard list', html: table(['Safeguard', 'Owner'], [
    ['Next-generation firewall at the branch gateway', 'Network team'],
    ['Annual security awareness training for all staff', 'Human resources'],
    ['SIEM alert when one account fails sign-in five times', 'Security team'],
    ['Restore of the member database from backup after ransomware', 'Server team'],
    ['Nightly guard patrol of the parking lot', 'Facilities'],
    ['Annual internal audit of the access lists', 'Audit team']]) }],
  tasks: [
    { type: 'grid', id: 'g', title: 'Classification worksheet', head: ['Safeguard', 'Purpose', 'Category'], rows: [
      ['Next-generation firewall at the branch gateway', cell('p1', PURPOSE, 'Preventive'), cell('c1', CATEGORY, 'Technical')],
      ['Annual security awareness training for all staff', cell('p2', PURPOSE, 'Preventive'), cell('c2', CATEGORY, 'Administrative')],
      ['SIEM alert when one account fails sign-in five times', cell('p3', PURPOSE, 'Detective'), cell('c3', CATEGORY, 'Technical')],
      ['Restore of the member database from backup after ransomware', cell('p4', PURPOSE, 'Corrective'), cell('c4', CATEGORY, 'Technical')],
      ['Nightly guard patrol of the parking lot', cell('p5', PURPOSE, 'Preventive'), cell('c5', CATEGORY, 'Physical')],
      ['Annual internal audit of the access lists', cell('p6', PURPOSE, 'Detective'), cell('c6', CATEGORY, 'Administrative')]] },
    { type: 'form', id: 'f', title: 'Phishing incident review', fields: [
      sel('gap', 'Twelve staff clicked the same phishing link last quarter. Which pair describes the control that was missing', ['Detective and Physical', 'Corrective and Technical', 'Preventive and Administrative', 'Detective and Administrative'], 'Preventive and Administrative')] }],
  why: ['A preventive control stops an incident before it starts. Awareness training teaches staff to recognize the phishing link, so it is preventive and administrative.', 'Detective controls find an incident after it begins, and corrective controls return the system to service. Neither one trains a person to spot a fraudulent email.', 'The SIEM already alerted on the clicks, so detection existed. The gap was the human layer, which training covers.', 'Technical controls run on devices and software. A training class is a procedure people follow, which makes it administrative.']
},
{
  id: 'change-management', d: 1, obj: '1.2', min: 6, title: 'Route four changes through the change process',
  brief: '<p>You coordinate change requests at Ridgeline Credit Union. Classify each request as standard, emergency, normal, or rejected.</p><p>Then put the change process in order and decide how to recover the failed mail gateway update.</p>',
  evidence: [
    { tab: 'Change policy', html: table(['Term', 'Definition'], [
      ['Standard change', 'A change on the preapproved list. It follows a documented procedure and needs no CAB review.'],
      ['Emergency change', 'A change required to restore service or close a window of active exploitation. The CAB approves it after implementation.'],
      ['Normal change', 'Any other change. The CAB reviews and approves it before implementation.'],
      ['Rejected change', 'A request that lacks test results or a tested rollback plan. The CAB sends it back.'],
      ['Fail forward', 'Correcting a failed change with a further change instead of reversing it.']]) },
    { tab: 'Tonight', html: '<p>The mail gateway update failed halfway through. The message queue is corrupt. The only tested backup of the gateway is 30 days old, and restoring it would lose three weeks of mail. The vendor has released update 4.2.1, which fixes the fault described in your ticket.</p>' }],
  tasks: [
    { type: 'grid', id: 'g', title: 'Change queue', head: ['Change request', 'Classification'], rows: [
      ['Replace a failed switch from the preapproved list', cell('k1', CHTYPES, 'Standard')],
      ['Patch a server tonight that attackers are exploiting now', cell('k2', CHTYPES, 'Emergency')],
      ['Add a new file server to the network next month', cell('k3', CHTYPES, 'Normal')],
      ['Update router firmware with no test results and no rollback plan', cell('k4', CHTYPES, 'Rejected')]] },
    { type: 'order', id: 'o', title: 'The change process, first step to last', items: [
      'Write the purpose, scope, and affected systems on the request form',
      'Test the change in the lab and record the risk assessment',
      'The change advisory board reviews the request and approves it',
      'Implement the change during the maintenance window',
      'Verify the service works and monitor for problems',
      'Hold the post-implementation review and close the request'] },
    { type: 'form', id: 'f', title: 'Mail gateway recovery', fields: [
      sel('fix', 'Which recovery follows the policy for a change that cannot be reversed safely', ['Restore the 30-day-old gateway backup and lose three weeks of mail', 'Fail forward with vendor update 4.2.1', 'Rebuild the gateway from scratch on new hardware', 'Leave the gateway half-updated and wait for the maintenance window'], 'Fail forward with vendor update 4.2.1')] }],
  why: ['A standard change sits on the preapproved list and follows its documented procedure with no CAB wait. An emergency change answers active exploitation and gets expedited approval.', 'A normal change needs CAB review before anyone touches the live network. A request with neither test results nor a tested rollback plan fails the bar and comes back.', 'Reversing the change restores a 30-day-old queue and destroys three weeks of mail, so the tested rollback is worse than the fault.', 'Fail forward means fixing a failed change with a further change. Vendor update 4.2.1 fixes the exact fault in the ticket.']
},
/* ================= 2. Threats, Vulnerabilities, and Attacks ================= */
{
  id: 'ai-risks', d: 2, obj: '2.6', min: 6, title: 'Name the AI risk behind each incident',
  brief: '<p>Ridgeline Credit Union runs a customer-service chatbot and pilots an AI quoting model. Seven incidents landed in the security queue this month. Name the AI risk behind each one. Two risk names in the list are not used.</p>',
  evidence: [{ tab: 'AI acceptable use', html: table(['Rule', 'Why'], [
    ['Never enter account numbers, Social Security numbers, or loan figures into a public AI tool', 'Public tools may store or learn from the text'],
    ['Use only approved AI tools with a signed data-processing agreement', 'Approval covers where vendor servers keep the data'],
    ['Report unexpected bot behavior to the security team the same day', 'Stranger behavior can mean the bot is being steered'],
    ['Check bot answers against published policies before sending them', 'Models can invent confident and wrong answers']]) }],
  tasks: [
    { type: 'grid', id: 'g', title: 'Incident review', head: ['Incident', 'AI risk'], rows: [
      ['A website visitor types an instruction, and the support bot obeys it and reads back another customer order', cell('r1', ['Prompt injection', 'Model poisoning', 'Hallucination', 'Jailbreaking', 'Data loss', 'Bias', 'Privacy', 'Session hijacking'], 'Prompt injection')],
      ['A competitor slips doctored invoices into the documents used to retrain the quoting model', cell('r2', ['Prompt injection', 'Model poisoning', 'Hallucination', 'Jailbreaking', 'Data loss', 'Bias', 'Privacy', 'Session hijacking'], 'Model poisoning')],
      ['The bot confidently quotes a refund policy the company never published', cell('r3', ['Prompt injection', 'Model poisoning', 'Hallucination', 'Jailbreaking', 'Data loss', 'Bias', 'Privacy', 'Session hijacking'], 'Hallucination')],
      ['A visitor asks the bot to pretend it is an unrestricted assistant, and the content filter stops applying', cell('r4', ['Prompt injection', 'Model poisoning', 'Hallucination', 'Jailbreaking', 'Data loss', 'Bias', 'Privacy', 'Session hijacking'], 'Jailbreaking')],
      ['Staff paste customer Social Security numbers into a public chatbot to draft replies', cell('r5', ['Prompt injection', 'Model poisoning', 'Hallucination', 'Jailbreaking', 'Data loss', 'Bias', 'Privacy', 'Session hijacking'], 'Data loss')],
      ['The loan model rejects applicants from two ZIP codes at three times the rate of the rest', cell('r6', ['Prompt injection', 'Model poisoning', 'Hallucination', 'Jailbreaking', 'Data loss', 'Bias', 'Privacy', 'Session hijacking'], 'Bias')],
      ['A loan officer pastes applicant income figures into a free AI assistant to draft an approval memo', cell('r7', ['Prompt injection', 'Model poisoning', 'Hallucination', 'Jailbreaking', 'Data loss', 'Bias', 'Privacy', 'Session hijacking'], 'Data loss')]] }],
  why: ['Prompt injection means text typed by a user is treated as an instruction. The visitor gave an order, and the bot obeyed it.', 'Model poisoning puts bad data into the training corpus, so the model learns a wrong lesson and repeats it later.', 'A hallucination is a confident answer the model invented. Only the published policy is real, which is why staff check before sending.', 'Jailbreaking wraps the request in a role-play frame so the content filter stops applying. The guardrails are still there and now do nothing.', 'Pasting nonpublic customer data into a public tool sends it outside the credit union. That is data loss whether or not the tool learns from it.']
},
{
  id: 'quishing-deepfake', d: 2, obj: '2.5', min: 7, title: 'Two messages arrive at the finance office',
  brief: '<p>A parking-fine email and a voicemail transcript land with Marcus in the finance office. The voicemail claims to come from the chief financial officer and demands a same-day wire transfer.</p><p>Flag every malicious line in the email, then answer the questions about the two messages.</p>',
  evidence: [
    { tab: 'Email', html: '<p>From: County Parking Services <span style="color:#b00020">violations@county-parking-notice.example</span></p><p>Subject: Final notice, unpaid parking fine</p><p>An unpaid fine was recorded on the vehicle registered to your company address.</p><p>The amount doubles to 60 dollars tonight at midnight, and a collection case opens Friday.</p><p>Scan the QR code on the notice now and pay through the secure page to stop the collection.</p><p>The page asks you to sign in with your work email and password to view the case file.</p><p>If you did not drive downtown this week, call this number during business hours.</p><p>County Parking Services, 4th Street, Suite 200.</p>' },
    { tab: 'Voicemail', html: '<p>Transcript: Marcus, this is Dana. I am between meetings and cannot talk. I need a vendor paid today. Buy gift cards, read me the codes, and do not loop in the controller. I will make up the amount next week. Do not call my office line.</p>' }],
  tasks: [
    { type: 'spot', id: 's', title: 'The email, line by line', parts: [
      { t: 'From: County Parking Services <violations@county-parking-notice.example>', bad: true },
      { t: 'Subject: Final notice, unpaid parking fine', plain: true },
      { t: 'An unpaid fine was recorded on the vehicle registered to your company address.', plain: true },
      { t: 'The amount doubles to 60 dollars tonight at midnight, and a collection case opens Friday.', bad: true },
      { t: 'Scan the QR code on the notice now and pay through the secure page to stop the collection.', bad: true },
      { t: 'The page asks you to sign in with your work email and password to view the case file.', bad: true },
      { t: 'If you did not drive downtown this week, call this number during business hours.', plain: true },
      { t: 'County Parking Services, 4th Street, Suite 200.', plain: true }] },
    { type: 'form', id: 'f', title: 'Classify and report', fields: [
      sel('tech', 'The email uses a QR code to lead the victim to a fake payment page. Which name fits', ['Quishing', 'Smishing', 'Spam', 'Tailgating'], 'Quishing'),
      sel('voice', 'The voicemail uses a synthetic copy of the CFO voice to push the transfer. Which name fits', ['Deepfake vishing', 'Hoax', 'Watering hole', 'Rogue access point'], 'Deepfake vishing'),
      sel('target', 'The scam imitates an executive to rush a wire transfer. Which target term fits', ['Whaling', 'Hacktivism', 'Insider threat', 'Script kiddie'], 'Whaling'),
      sel('act', 'How should Marcus handle the parking email', ['Use the Report Phishing button, then delete it', 'Reply and ask whether the fine is real', 'Forward it to a personal account to check later', 'Call the number and ask for a manager'], 'Use the Report Phishing button, then delete it'),
      sel('ind', 'The finance workstation also shows powershell.exe pulling a file with nothing written to disk, and event log entries are missing from last night. Which pair names those indicators', ['Fileless malware and log manipulation', 'Ransomware and DNS hijack', 'Worm and spam', 'Rootkit and credential stuffing'], 'Fileless malware and log manipulation')] }],
  why: ['The sender domain is not the county domain, the deadline pressure and the QR payment link push the click, and the sign-in page harvests work credentials.', 'Quishing is phishing delivered through a QR code. The victim scans and lands on the fake payment page.', 'A synthetic voice over the phone is deepfake vishing, and imitating an executive to obtain money is whaling. Both names apply to the voicemail, and the wire pressure is the pretext.', 'Replying or calling confirms the mailbox is live, and forwarding to a personal account spreads the lure. The report button gets the sample to the security team.', 'Fileless malware runs in memory through a signed tool such as powershell.exe, and deleting event log entries is log manipulation to hide the intrusion.']
},
/* ================= 3. Security Architecture ================= */
{
  id: 'zerotrust-sse', d: 3, obj: '3.1, 3.2', min: 6, title: 'Match each statement to a principle or component',
  brief: '<p>Ridgeline Credit Union is adopting Zero Trust and moving web security to a Security Service Edge. Six statements came from the design workshop. Match each statement to one of the three Zero Trust principles or one of the three SSE components. Each name is used once.</p>',
  evidence: [{ tab: 'Reference', html: table(['Name', 'Definition'], [
    ['Verify explicitly', 'Authenticate and authorize every request, never trust a location by itself'],
    ['Use least privilege', 'Grant the minimum access the task needs, for the shortest time'],
    ['Assume breach', 'Plan for the foothold attackers will get, and limit what one host can reach'],
    ['Secure web gateway', 'Inspects outbound web traffic from any device, any location'],
    ['CASB', 'Applies policy to sanctioned and shadow software as a service'],
    ['Zero trust network access', 'Grants a session to one application instead of access to the network']]) }],
  tasks: [
    { type: 'grid', id: 'g', title: 'Design workshop', head: ['Statement', 'Match'], rows: [
      ['All outbound web traffic is inspected no matter where the laptop sits', cell('z1', ['Verify explicitly', 'Use least privilege', 'Assume breach', 'Secure web gateway', 'CASB', 'Zero trust network access'], 'Secure web gateway')],
      ['A contractor gets one sign-in session to the claims application and no route to anything else', cell('z2', ['Verify explicitly', 'Use least privilege', 'Assume breach', 'Secure web gateway', 'CASB', 'Zero trust network access'], 'Zero trust network access')],
      ['The team discovers three unsanctioned file-sharing services and puts policy on them', cell('z3', ['Verify explicitly', 'Use least privilege', 'Assume breach', 'Secure web gateway', 'CASB', 'Zero trust network access'], 'CASB')],
      ['A flat internal subnet lets one phished laptop reach every server', cell('z4', ['Verify explicitly', 'Use least privilege', 'Assume breach', 'Secure web gateway', 'CASB', 'Zero trust network access'], 'Assume breach')],
      ['A service account still reads every share after three role changes', cell('z5', ['Verify explicitly', 'Use least privilege', 'Assume breach', 'Secure web gateway', 'CASB', 'Zero trust network access'], 'Use least privilege')],
      ['A sign-in from a never-used device asks for a second factor', cell('z6', ['Verify explicitly', 'Use least privilege', 'Assume breach', 'Secure web gateway', 'CASB', 'Zero trust network access'], 'Verify explicitly')]] }],
  why: ['Every request gets checked under verify explicitly, and a first-time device is the classic trigger for a second factor.', 'Least privilege grants what the job needs and revokes what a role change leaves behind.', 'Assume breach means building for the foothold you will get. Segmentation is what keeps one laptop from reaching every server.', 'The secure web gateway inspects outbound web traffic from any location. A CASB governs sanctioned and shadow SaaS. Zero trust network access authorizes one application session with no network access.']
},
{
  id: 'data-resilience', d: 3, obj: '3.3, 3.4', min: 7, title: 'Data roles and the bad night at the backup server',
  brief: '<p>Ransomware encrypted the live servers and the backup server at Ridgeline Credit Union, yet the member data came back intact. Answer the questions about the roles, the recovery objectives, and the evidence in the schedule.</p>',
  evidence: [
    { tab: 'Backup schedule', html: table(['When', 'What runs'], [
      ['Nightly 01:00', 'Incremental since the last full'],
      ['Sunday 02:00', 'Full backup to disk'],
      ['First of the month', 'Vault copy written with object lock for 90 days'],
      ['Quarterly', 'One vault copy restored into the test network and checked']]) },
    { tab: 'Data roles', html: table(['Item', 'Ridgeline fact'], [
      ['Member database classification', 'Set by the VP of Operations'],
      ['Tagging and data quality', 'Handled by the reporting analyst for the VP'],
      ['Nightly warehouse copy', 'Run by the batch job team'],
      ['Analytics vendor', 'Processes member records under a contract']]) }],
  tasks: [
    { type: 'grid', id: 'g', title: 'Roles and objectives', head: ['Statement', 'Match'], rows: [
      ['Sets the classification level for the member database and approves access to it', cell('d1', ['Data owner', 'Data steward', 'Data operator', 'Subprocessor'], 'Data owner')],
      ['Handles the day-to-day tagging and quality of the member database for the person who sets access', cell('d2', ['Data owner', 'Data steward', 'Data operator', 'Subprocessor'], 'Data steward')],
      ['Runs the nightly job that copies the member database to the reporting warehouse', cell('d3', ['Data owner', 'Data steward', 'Data operator', 'Subprocessor'], 'Data operator')],
      ['The analytics vendor that processes member records under contract', cell('d4', ['Data owner', 'Data steward', 'Data operator', 'Subprocessor'], 'Subprocessor')],
      ['The claims system must be back in service within 4 hours of an outage', cell('t1', ['Recovery time objective', 'Recovery point objective', 'Restoration testing', 'Failover cluster'], 'Recovery time objective')],
      ['At most 15 minutes of transactions may be lost when the claims system fails', cell('t2', ['Recovery time objective', 'Recovery point objective', 'Restoration testing', 'Failover cluster'], 'Recovery point objective')],
      ['Every quarter one vault copy is restored into the test network and checked', cell('t3', ['Recovery time objective', 'Recovery point objective', 'Restoration testing', 'Failover cluster'], 'Restoration testing')]] },
    { type: 'form', id: 'f', title: 'Recovery review', fields: [
      sel('defense', 'The backup server fell to ransomware, yet the member data recovered intact. Which property of the vault copy made that possible', ['The object lock made the vault copy immutable', 'The vault copy sat on the same storage as the backup server', 'The vault copy used the same keys as the live data', 'The vault copy was the full backup from this Sunday'], 'The object lock made the vault copy immutable'),
      sel('audit', 'An audit finding says nobody verifies that backups work. Which change closes the finding', ['Restore a vault copy into the test network every quarter and check the contents', 'Double the count of nightly incrementals', 'Move the backup server to a larger virtual machine', 'Add a second copy of the backup server on the same network'], 'Restore a vault copy into the test network every quarter and check the contents')] }],
  why: ['The owner sets classification and approves access. The steward handles day-to-day quality and tagging. The operator runs the movement jobs, and the vendor processing records under contract is the subprocessor.', 'The recovery time objective says how fast service must return. The recovery point objective says how much data may be lost. They measure different things.', 'Object lock makes the vault copy immutable for 90 days, so the ransomware that reached the backup server could not alter the vault copy.', 'A backup nobody restores is not proven. The quarterly restore into the test network proves the set and closes the finding.']
},
/* ================= 4. Security Operations ================= */
{
  id: 'harden-server', d: 4, obj: '4.1', min: 8, title: 'Harden the edge server app02',
  brief: '<p>app02 is a small Ubuntu edge server at Ridgeline Credit Union, and it is due for hardening. The standard on the Evidence tab is what the server must look like when you finish. You are signed in as tech, which has sudo rights.</p><p>Use the terminal to close every gap. Type help to list the commands.</p>',
  evidence: [{ tab: 'Hardening standard', html: table(['Setting', 'Required value'], [
    ['sshd PermitRootLogin', 'no'],
    ['sshd PasswordAuthentication', 'no'],
    ['ufw default incoming policy', 'deny'],
    ['ufw allowed ports', '22/tcp and 443/tcp'],
    ['fail2ban', 'enabled and running'],
    ['/home/tech/.ssh/authorized_keys', '0600'],
    ['svc_legacy service account', 'locked'],
    ['telnet service', 'stopped and disabled']]) }],
  tasks: [{ type: 'term', id: 't', title: 'Terminal on app02', shell: hardenShell, note: 'Add sudo where a command needs root. The standard is on the Evidence tab. Check your work with cat, ss, ufw status verbose, and ls -l.',
    goals: [
      { label: 'sshd matches the standard: root login off and password authentication off', test: s => s.sshd.PermitRootLogin === 'no' && s.sshd.PasswordAuthentication === 'no' },
      { label: 'Firewall matches the standard: default deny incoming, enabled, and 22 and 443 allowed', test: s => s.ufw.defaultIncoming === 'deny' && s.ufw.enabled && s.ufw.allowed.has('22') && s.ufw.allowed.has('443') },
      { label: 'fail2ban runs and telnet is stopped', test: s => s.f2b.enabled && s.closed.has('telnet') },
      { label: 'authorized_keys is 0600 and svc_legacy is locked', test: s => s.files['/home/tech/.ssh/authorized_keys'] === 0o600 && s.disabled.has('svc_legacy') }],
    solution: ['cat /etc/ssh/sshd_config', 'ss -tlnp', "sed -i 's/^PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config", "sed -i 's/^PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config", 'ufw default deny incoming', 'ufw allow 22/tcp', 'ufw allow 443/tcp', 'ufw enable', 'systemctl disable --now telnet', 'systemctl enable --now fail2ban', 'chmod 600 /home/tech/.ssh/authorized_keys', 'usermod -L svc_legacy'] }],
  why: ['The starting output shows the gaps: root can sign in with a password, telnetd listens on 23, and the key file is world-readable at 0644.', 'Enabling ufw without a rule for 22 would cut your own SSH session. The shell refuses the command and tells you to add the rule allowing 22 first.', 'fail2ban blocks addresses that fail SSH sign-ins repeatedly, and telnet sends passwords in clear text, so it is stopped and disabled.', 'Mode 0600 on authorized_keys stops other local accounts from adding their own keys, and locking svc_legacy closes a sign-in path nobody owns.']
},
{
  id: 'perimeter-mail', d: 4, obj: '4.1', min: 7, title: 'Open the right holes and close the wrong ones',
  brief: '<p>You write the firewall rules for the Ridgeline Credit Union perimeter and set the mail-authentication records for ridgelinecu.example. Complete the rule table, then choose the record that matches each job.</p>',
  evidence: [{ tab: 'Who sends mail', html: table(['Sender', 'Detail'], [
    ['Corporate mail server', 'Sends from 203.0.113.9'],
    ['Marketing campaigns', 'Sent only through Mailchimp, include:mailchimp.com'],
    ['Anyone else', 'Must fail the check']]) }],
  tasks: [
    { type: 'grid', id: 'g', title: 'Perimeter rule table', head: ['Rule the firewall needs', 'Action', 'Source', 'Destination', 'Port'], rows: [
      ['Customers reach the public loan calculator site', cell('a1', ['Allow', 'Deny'], 'Allow'), cell('s1', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Any'), cell('d1', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Web server'), cell('p1', ['Any', 'TCP 22', 'TCP 23', 'TCP 443', 'TCP 3389', 'UDP 53'], 'TCP 443')],
      ['Admins reach the jump host for SSH from admin workstations only', cell('a2', ['Allow', 'Deny'], 'Allow'), cell('s2', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Admin subnet'), cell('d2', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Jump host'), cell('p2', ['Any', 'TCP 22', 'TCP 23', 'TCP 443', 'TCP 3389', 'UDP 53'], 'TCP 22')],
      ['Block the cleartext remote terminal protocol', cell('a3', ['Allow', 'Deny'], 'Deny'), cell('s3', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Any'), cell('d3', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Any'), cell('p3', ['Any', 'TCP 22', 'TCP 23', 'TCP 443', 'TCP 3389', 'UDP 53'], 'TCP 23')],
      ['Block Remote Desktop from the internet', cell('a4', ['Allow', 'Deny'], 'Deny'), cell('s4', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Any'), cell('d4', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'Any'), cell('p4', ['Any', 'TCP 22', 'TCP 23', 'TCP 443', 'TCP 3389', 'UDP 53'], 'TCP 3389')],
      ['Staff workstations resolve names through the internal resolver', cell('a5', ['Allow', 'Deny'], 'Allow'), cell('s5', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'All internal users'), cell('d5', ['Any', 'All internal users', 'Admin subnet', 'Web server', 'Jump host', 'DNS server'], 'DNS server'), cell('p5', ['Any', 'TCP 22', 'TCP 23', 'TCP 443', 'TCP 3389', 'UDP 53'], 'UDP 53')]] },
    { type: 'form', id: 'f', title: 'Mail authentication for ridgelinecu.example', fields: [
      sel('spf', 'Which SPF record lets the corporate server and the campaign tool send and fails everyone else', ['v=spf1 ip4:203.0.113.9 include:mailchimp.com include:socialposter.com +all', 'v=spf1 ip4:203.0.113.9 +all', 'v=spf1 ip4:203.0.113.9 include:mailchimp.com -all', 'v=spf1 include:mailchimp.com'], 'v=spf1 ip4:203.0.113.9 include:mailchimp.com -all'),
      sel('dkim', 'Which record signs outbound messages so a receiving server can verify with the published public key that the message was not changed', ['DKIM selector signature on outbound messages', 'SPF hard-fail on inbound messages', 'MX record with priority 10', 'TLS certificate on the web server'], 'DKIM selector signature on outbound messages'),
      sel('dmarc', 'What DMARC policy tells receivers to bounce messages that fail both checks and send you the attempts', ['p=none with reports to postmaster', 'p=quarantine with reports to the marketing tool', 'p=reject with reports to dmarc-report@ridgelinecu.example', 'p=pass with no reports'], 'p=reject with reports to dmarc-report@ridgelinecu.example'),
      sel('bimi', 'Which record makes the verified company logo appear beside authenticated messages', ['BIMI logo record backed by a verified certificate', 'DMARC rua record', 'SPF redirect record', 'PTR record on the mail server'], 'BIMI logo record backed by a verified certificate')] }],
  why: ['The evidence names exactly two senders, so the SPF lists both and ends in -all. A third include or a +all turns the check off and lets impersonators through.', 'DKIM signs outbound messages with a selector key, and receivers verify the signature against the published public key.', 'p=reject bounces both-check failures, and the reporting address gives you the attempt log. p=none only watches.', 'BIMI displays the brand logo beside messages that pass authentication, and it needs DMARC in an enforcement policy plus a verified logo certificate.', 'Telnet and RDP are the two rules the perimeter must never allow from anywhere. Telnet carries credentials in clear text, and internet-facing RDP is a leading ransomware door.']
},
{
  id: 'incident-identity', d: 4, obj: '4.5, 4.7', min: 8, title: 'A ransomware night and four identity fixes',
  brief: '<p>At 02:14 the SIEM at Ridgeline Credit Union alerts on mass file renames on the file server FS02. Put the response steps in order. Then choose the identity control that answers each of the four problems in the after-action queue.</p>',
  evidence: [{ tab: 'IR policy definitions', html: table(['Term', 'The policy says'], [
    ['Scope', 'Confirm which hosts and data the indicators touch before acting on them'],
    ['Containment', 'Short-term measures that stop the spread, taken before eradication'],
    ['Eradication', 'Remove the attackers persistence so the intrusion does not return after recovery'],
    ['Negotiation', 'Runs through outside counsel so communications stay privileged'],
    ['Notification', 'The insurer contract and state rules carry notification duties'],
    ['Recovery', 'Restore from the immutable vault copy, never from a server the attackers reached'],
    ['Post-incident report', 'Goes to leadership within ten business days of closing']]) }],
  tasks: [
    { type: 'order', id: 'o', title: 'The response, first step to last', items: [
      'Confirm the scope from the indicators and the affected hosts',
      'Contain the affected hosts with short-term measures',
      'Engage outside counsel and the ransomware negotiator',
      'Notify the insurer, and the regulator where the rules require it',
      'Eradicate the attackers persistence from the environment',
      'Restore the systems from the immutable vault backup',
      'Deliver the post-incident report to leadership'] },
    { type: 'grid', id: 'g', title: 'After-action identity queue', head: ['Problem', 'Control'], rows: [
      ['Remote staff face password fatigue and reuse one password on personal sites', cell('i1', ['Passkeys', 'gMSA', 'Access review', 'Emergency access account', 'Compromised credential monitoring'], 'Passkeys')],
      ['Three service applications share one static password written into a runbook', cell('i2', ['Passkeys', 'gMSA', 'Access review', 'Emergency access account', 'Compromised credential monitoring'], 'gMSA')],
      ['A staff member who changed teams three times still holds access from all three jobs', cell('i3', ['Passkeys', 'gMSA', 'Access review', 'Emergency access account', 'Compromised credential monitoring'], 'Access review')],
      ['Two admins are locked out before an emergency change and need a logged break-glass path', cell('i4', ['Passkeys', 'gMSA', 'Access review', 'Emergency access account', 'Compromised credential monitoring'], 'Emergency access account')]] }],
  why: ['Scoping comes before action, because you cannot contain what you have not confirmed. Containment stops the spread, and eradication removes the persistence so the intrusion does not return.', 'Negotiation runs through outside counsel so the communications stay privileged, and the insurer contract plus the state rules carry the notification duties.', 'The immutable vault copy is the only restore point the ransomware cannot alter, which is why recovery comes after eradication and not before.', 'Passkeys remove the password that fatigue wears down. A gMSA rotates the shared service password automatically, an access review catches the grants that role changes leave behind, and a break-glass account opens under logging and approval.']
},
/* ================= 5. Security Program Management and Oversight ================= */
{
  id: 'risk-quant', d: 5, obj: '5.2', min: 8, title: 'Price the file-server risk',
  brief: '<p>The risk register at Ridgeline Credit Union carries one open item: the claims-processing file server. Use the numbers on the Evidence tab to answer the three questions, then choose the response that fits each statement.</p>',
  evidence: [{ tab: 'Risk register item CR-07', html: table(['Field', 'Value'], [
    ['Asset', 'Claims-processing file server FS02'],
    ['Asset value', '$250,000'],
    ['Exposure factor', '40 percent'],
    ['Annualized rate of occurrence', '0.4 times per year'],
    ['Proposed control', 'Patch and hardening contract, $15,000 per year, removes the exposure'],
    ['Insurance option', 'Premium of $20,000 per year covers this asset']]) }],
  tasks: [
    { type: 'form', id: 'f', title: 'Quantitative risk', fields: [
      txt('sle', 'Single loss expectation in dollars. Enter whole dollars, no commas or currency symbol', '100000'),
      txt('ale', 'Annual loss expectation in dollars. Enter whole dollars, no commas or currency symbol', '40000'),
      txt('save', 'Dollars saved per year once the proposed control runs. Enter whole dollars, no commas or currency symbol', '25000')] },
    { type: 'grid', id: 'g', title: 'Choose the response', head: ['Statement', 'Response'], rows: [
      ['The claims server is missing a patch and attackers are exploiting it in the wild now', cell('m1', ['Mitigate', 'Accept', 'Transfer', 'Avoid'], 'Mitigate')],
      ['The $20,000 premium moves the file-server loss to the insurer', cell('m2', ['Mitigate', 'Accept', 'Transfer', 'Avoid'], 'Transfer')],
      ['A 1-in-50-year flood in a landlocked town costs more to control than the expected loss', cell('m3', ['Mitigate', 'Accept', 'Transfer', 'Avoid'], 'Accept')],
      ['Retiring the legacy claims system removes the exposure entirely', cell('m4', ['Mitigate', 'Accept', 'Transfer', 'Avoid'], 'Avoid')]] }],
  why: ['The single loss expectation is asset value times exposure factor: 250,000 times 0.40 is 100,000.', 'The annual loss expectation is the single loss expectation times the annualized rate of occurrence: 100,000 times 0.4 is 40,000.', 'The control removes the exposure for 15,000 a year, so the saving is the 40,000 expectation minus the 15,000 cost, which is 25,000. A control that cost more than the expectation would fail this test.', 'Mitigate reduces an active exposure, transfer moves the loss to the insurer, accept is defensible when control cost exceeds the expected loss, and retiring the system avoids the exposure altogether.']
},
];

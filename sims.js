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
];

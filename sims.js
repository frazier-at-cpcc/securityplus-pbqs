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
];

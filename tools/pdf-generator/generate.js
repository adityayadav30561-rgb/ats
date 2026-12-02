/* MAVRO ATS · builds the six documents in ../../PDF from the same demo data the screens use. */
const path = require('path');
const fs = require('fs');
global.window = global;
require(path.join(__dirname, '..', '..', 'assets', 'js', 'data.js'));
const D = global.AD;
const { make, words } = require('./lib');
const OUT = path.join(__dirname, '..', '..', 'PDF');
fs.mkdirSync(OUT, { recursive: true });
const GREY = [85, 85, 85];
const inr = (n, dp) => D.inr(n, dp == null ? 2 : dp);
const done = [];

/* 1 · Candidate profile sent to the client (contact details masked) */
(() => {
  const c = D.cand('CAN-26-0412'), r = D.req('REQ-26-0141'), cl = D.client(r[1]);
  const k = make(D, { title: 'Candidate profile', no: c[0], date: '2026-11-10', copy: 'Submitted on REQ-26-0141 · confidential', email: 'shikha@mavro.app' });
  k.header();
  k.blocks([{ h: 'To', lines: [cl[1], cl[5], cl[7]] }, { h: 'From', lines: [D.org.legal, 'Shikha · Recruiter', 'shikha@mavro.app · ' + D.org.phone] }]);
  k.kv([['Candidate', c[1]], ['Requirement', r[0] + ' · ' + r[2]], ['Experience', c[5] + ' years'], ['Location', c[4] + ' · open to hybrid'], ['Current company', c[6]], ['Notice period', c[9] + ' · can buy out 15'], ['Current CTC', '₹' + inr(c[7], 0)], ['Expected CTC', '₹' + inr(c[8], 0)], ['Contact', 'Through MAVRO only'], ['Interview slots', 'Weekdays after 2 PM']]);
  k.rule(k.y); k.y += 4;
  k.section('Summary', 14);
  k.lines(['Backend engineer with 6.5 years on payments and trading platforms; builds Java 17 / Spring Boot microservices on AWS with Kafka event streams.', 'Leads a squad of three; owns code reviews, on-call and release planning. Fintech domain fits Northwind\'s payments team.'], 8.5);
  k.section('Skills against the requirement', 30);
  k.table(['Skill', 'Asked', 'Years', 'Last used', 'Screening note'], [['Java 17', 'Must', '6.5', 'Current', 'Streams, records, virtual threads in POC'], ['Spring Boot', 'Must', '5', 'Current', 'REST + WebFlux, Spring Cloud Gateway'], ['Microservices', 'Must', '4', 'Current', '14 services, saga for order flow'], ['AWS', 'Must', '3', 'Current', 'ECS, SQS, RDS; no EKS yet'], ['Kafka', 'Good to have', '3', 'Current', 'Event sourcing for trade ledger']], { cols: { 0: { cellWidth: 30 }, 1: { cellWidth: 24 }, 2: { cellWidth: 14, halign: 'right' }, 3: { cellWidth: 20 } } });
  k.section('Experience', 30);
  k.table(['Period', 'Company', 'Role', 'Work'], [['Apr 2022 – now', 'Zentrix Software', 'Senior Software Engineer', 'Trade ledger microservices, 3k TPS; Kafka migration'], ['Jun 2019 – Mar 2022', 'Brightline Payments', 'Software Engineer', 'UPI reconciliation, Spring Boot, PostgreSQL'], ['Jul 2018 – May 2019', 'Brightline Payments', 'Graduate Engineer', 'Batch jobs, JUnit coverage to 80%']], { cols: { 0: { cellWidth: 32 }, 1: { cellWidth: 34 }, 2: { cellWidth: 40 } } });
  k.section('MAVRO screening', 20);
  k.lines(['Screened by Shikha on 06-Nov-2026 · communication good · technical fit 4 / 5 · B.Tech Computer Science, NIT Calicut 2018.', 'Reason for change: wants a larger payments platform; no other offer in hand.', 'Profile is shared under the MAVRO agreement; candidate ownership 90 days from this date.'], 8.5);
  k.sign('Shikha · Recruiter');
  done.push(k.save(OUT, 'CandidateProfile_CAN-26-0412.pdf'));
})();

/* 2 · Submission status report for the client (landscape) */
(() => {
  const r = D.req('REQ-26-0141'), cl = D.client(r[1]), apps = D.by(D.apps, 2, r[0]).filter((a) => a[7]);
  const k = make(D, { title: 'Submission status', no: r[0], date: D.today, landscape: true, copy: 'Weekly report to ' + cl[1] });
  k.header();
  k.kv([['Client', cl[1]], ['Position', r[2] + ' × ' + r[4]], ['SPOC', cl[5]], ['Filled', r[5] + ' of ' + r[4]], ['Received', D.date(r[15])], ['Target date', D.date(r[16])], ['MAVRO team', 'Shikha · Lalit · Rohit (account)'], ['Feedback SLA', D.rules.autoCloseDays + ' days · reminder on day ' + D.rules.remindDays]], { c2: 150 });
  k.rule(k.y); k.y += 4;
  const rows = apps.map((a, i) => {
    const c = D.cand(a[1]), s = D.subStatus(a), iv = D.interviews.filter((x) => x[1] === a[0]).map((x) => x[2].split(' · ')[0] + ' ' + D.dateShort(x[3]) + ' ' + x[7].replace('Interview ', '')).join(' · ') || '—';
    return [i + 1, c[1], c[5] + ' yrs', c[9], '₹' + D.lpa(c[8]), D.date(a[7]), a[8] ? D.date(a[8]) : '—', s.d + 'd', iv, a[8] ? a[4] : s.s];
  });
  k.table(['#', 'Candidate', 'Exp', 'Notice', 'Expected', 'Submitted', 'Feedback', 'Days', 'Interviews', 'Status'], rows, { fs: 8, cols: { 0: { cellWidth: 8 }, 2: { cellWidth: 16 }, 3: { cellWidth: 20 }, 4: { cellWidth: 20 }, 5: { cellWidth: 24 }, 6: { cellWidth: 24 }, 7: { cellWidth: 12, halign: 'right' }, 8: { cellWidth: 70 } } });
  k.section('Needed from Northwind', 24);
  k.lines(['Ananya Rao · submitted 27-Nov · feedback on day 5; closes on 04-Dec without a response.', 'Pooja Iyer · selected, offer accepted 22-Nov · onboarding held by your BGV vendor since 24-Nov; expected 05-Dec. Please confirm DOJ 08-Dec holds.', 'Imran Shaikh · missed L1 on 26-Nov (family emergency, informed 11:15) · please confirm one reschedule.', 'Vikram Sethi · no response in 7 days · closed on 01-Dec (client side). Reopen on request.'], 8.5);
  k.section('Summary', 12);
  k.table(['Submitted', 'Shortlisted', 'Rejected', 'Pending', 'Closed · no response', 'Interviews', 'Selected', 'Joined'], [[apps.length, apps.filter((a) => a[8] && !/Rejected/.test(a[3])).length, apps.filter((a) => a[3] === 'Rejected').length, apps.filter((a) => !a[8] && D.subStatus(a).d < 7).length, apps.filter((a) => !a[8] && D.subStatus(a).d >= 7).length, D.interviews.filter((x) => apps.some((a) => a[0] === x[1])).length, 2, 1]], { extra: { styles: { font: 'NotoSans', fontSize: 9, halign: 'center' } } });
  k.y += 2; k.text('Rohit · Account Manager · rohit@mavro.app · ' + D.org.phone, k.R, k.y, 8.5, false, GREY, 'right');
  done.push(k.save(OUT, 'SubmissionStatus_REQ-26-0141.pdf'));
})();

/* 3 · Interview line-up (landscape) */
(() => {
  const ups = D.interviews.filter((i) => i[3] >= D.today && /Pending|Rescheduled/.test(i[7])).sort((a, b) => (a[3] + a[4] > b[3] + b[4] ? 1 : -1));
  const k = make(D, { title: 'Interview line-up', no: 'LUP-26-1202', date: D.today, landscape: true, copy: '02-Dec to 05-Dec-2026 · all clients' });
  k.header();
  k.kv([['Prepared by', 'Rohit · Team Lead'], ['Interviews', ups.length + ' upcoming'], ['Follow-up rule', 'Day before + 2 hours before'], ['Confirmations', 'Candidate and panel, both needed']], { c2: 150 });
  k.rule(k.y); k.y += 4;
  k.table(['Date', 'Time', 'Candidate', 'Client', 'Requirement', 'Round', 'Mode', 'Panel', 'Candidate', 'Panel', 'Recruiter'], ups.map((i) => { const a = D.app(i[1]), c = D.cand(a[1]), r = D.req(a[2]); return [D.date(i[3]), i[4], c[1] + '\n' + c[2], D.client(r[1])[1], r[0] + '\n' + r[2], i[2], i[5], i[6], i[8], i[9], a[5]]; }),
    { fs: 8, cols: { 0: { cellWidth: 22 }, 1: { cellWidth: 12 }, 8: { cellWidth: 18 }, 9: { cellWidth: 16 }, 10: { cellWidth: 18 } } });
  k.section('Before each slot', 20);
  k.lines(['Call the candidate the evening before; share link, panel name and documents to keep ready.', 'Confirm the panel with the client SPOC by 10 AM on the day; if the panel is not confirmed, reschedule before the candidate logs in.', 'Two hours before: WhatsApp reminder to the candidate. Update the status in the ATS within one hour after the slot.', 'Gaurav Mehta (04-Dec) is a reschedule after a panel no-show on 28-Nov: Kiran Reddy to confirm in writing.'], 8.5);
  k.sign('Rohit · Team Lead');
  done.push(k.save(OUT, 'InterviewLineup_02-Dec-2026.pdf'));
})();

/* 4 · Offer letter · MAVRO internal hire */
(() => {
  const c = D.cand('CAN-26-0424'), ctc = 580000;
  const k = make(D, { title: 'Offer letter', no: 'OFR-26-0047', date: '2026-11-26', copy: 'Private and confidential', email: 'kavita@mavro.app' });
  k.header();
  k.blocks([{ h: 'To', lines: [c[1], 'Gurugram, Haryana', c[3]] }, { h: 'Position', lines: ['Business Development Executive', 'Sales · Gurugram office', 'Reports to Kavita · Delivery Head'] }]);
  k.kv([['Requirement', 'REQ-26-0147 · internal'], ['Date of joining', D.date('2026-12-15')], ['Annual CTC', '₹' + inr(ctc, 0)], ['Probation', '6 months'], ['Notice', '30 days after confirmation'], ['Work location', D.org.city + ' · office']]);
  k.rule(k.y); k.y += 4;
  k.text('Dear ' + c[1].split(' ')[0] + ',', k.M, k.y + 2, 9.5); k.y += 7;
  k.font(9, false); const intro = k.doc.splitTextToSize('We are pleased to offer you the position of Business Development Executive at ' + D.org.legal + '. You will win and grow IT staffing accounts across the NCR region and work with the delivery team on requirements from your clients. This offer follows your interviews on 25-Nov and 30-Nov-2026 and is subject to the terms below.', k.R - k.M);
  k.doc.text(intro, k.M, k.y); k.y += intro.length * 4.2 + 4;
  k.section('Compensation', 40);
  const parts = [['Basic', 0.40], ['House rent allowance', 0.20], ['Special allowance', 0.2829], ['Employer PF', 0.048], ['Gratuity', 0.0192], ['Performance incentive (target)', 0.05]];
  const rows = parts.map((p) => [p[0], inr(ctc * p[1] / 12), inr(ctc * p[1])]);
  k.table(['Component', 'Monthly (₹)', 'Annual (₹)'], rows.concat([[{ content: 'Total cost to company', styles: { fontStyle: 'bold' } }, { content: inr(ctc / 12), styles: { fontStyle: 'bold' } }, { content: inr(ctc), styles: { fontStyle: 'bold' } }]]), { cols: { 1: { halign: 'right', cellWidth: 40 }, 2: { halign: 'right', cellWidth: 40 } } });
  k.words(words(ctc).replace(' Only', ' per annum'));
  k.section('Terms', 30);
  k.lines(['Incentive is paid quarterly on revenue from closures you source, as per the MAVRO sales incentive policy.', 'Joining is subject to background verification of your last employment and education; BGV starts on acceptance.', 'Please bring PAN, Aadhaar, last 3 payslips and the relieving letter from TalentBridge on the day of joining.', 'This offer lapses if not accepted by 30-Nov-2026 or if you do not join by 15-Dec-2026 unless the date is moved in writing.'], 8.5);
  k.sign('Kavita · Delivery Head');
  k.need(26); k.y += 8; k.rule(k.y); k.y += 6;
  k.text('Acceptance', k.M, k.y, 10, true); k.y += 6;
  k.text('I accept this offer and will join on 15-Dec-2026.', k.M, k.y, 9); k.y += 12;
  k.text('Signature ____________________        Date ____________', k.M, k.y, 9, false, GREY);
  done.push(k.save(OUT, 'OfferLetter_CAN-26-0424.pdf'));
})();

/* 5 · Freelancer timesheet for client approval */
(() => {
  const ts = D.one(D.timesheets, 'TS-26-1101'), p = D.one(D.placements, ts[1]), c = D.cand(p[1]), cl = D.client(p[3]), r = D.req(p[2]);
  const k = make(D, { title: 'Timesheet', no: ts[0], date: ts[5], copy: 'Contract staffing · monthly' });
  k.header();
  k.kv([['Freelancer', c[1] + ' · ' + c[0]], ['Client', cl[1]], ['Role', r[2]], ['PO', p[9]], ['Period', '01-Nov-2026 to 30-Nov-2026'], ['Bill rate', '₹' + inr(p[6], 0) + ' per hour'], ['Client manager', 'Kiran Reddy'], ['Placement', p[0]]]);
  k.qr('MAVRO|TS|' + ts[0] + '|' + p[9] + '|' + ts[3], k.R - 22, 41, 20, 'Verify');
  k.rule(k.y); k.y += 4;
  const tasks = ['Sprint planning · board grooming', 'Dashboard filters · React Query', 'Code review · accessibility fixes', 'Design system tokens', 'Release support · bug fixes'];
  const body = []; let tot = 0, n = 0;
  for (let d = 1; d <= 30; d++) {
    const dt = new Date(Date.UTC(2026, 10, d)), wd = dt.getUTCDay();
    if (wd === 0 || wd === 6) { continue; }
    const h = 8; tot += h; n++;
    body.push([D.date('2026-11-' + String(d).padStart(2, '0')), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][wd], '09:30', '18:30', h.toFixed(1), tasks[n % tasks.length]]);
  }
  k.table(['Date', 'Day', 'In', 'Out', 'Hours', 'Work done'], body, { fs: 7.8, pad: 1.1, cols: { 0: { cellWidth: 26 }, 1: { cellWidth: 14 }, 2: { cellWidth: 16 }, 3: { cellWidth: 16 }, 4: { cellWidth: 16, halign: 'right' } } });
  k.totals([['Working days', String(n)], ['Leave / holidays', '0'], ['Billable hours', tot.toFixed(1)], ['Billable amount', '₹' + inr(tot * p[6])]]);
  k.need(34); k.y += 4;
  k.text('Submitted by', k.M, k.y, 8, false, GREY); k.text('Approved by (client)', 105, k.y, 8, false, GREY); k.y += 5;
  k.text(c[1] + ' · ' + D.date(ts[5]), k.M, k.y, 9); k.text('Kiran Reddy · ' + D.date(ts[7]), 105, k.y, 9, true); k.y += 4.5;
  k.text('Freelancer', k.M, k.y, 8, false, GREY); k.text('Delivery Manager · Tessera Cloud Systems', 105, k.y, 8, false, GREY); k.y += 8;
  k.text('Approved timesheet goes to invoicing against ' + p[9] + '; overtime only with written approval.', k.M, k.y, 8, false, GREY);
  done.push(k.save(OUT, 'Timesheet_TS-26-1101.pdf'));
})();

/* 6 · Tax invoice for contract staffing (IGST, client in Telangana) */
(() => {
  const cl = D.client('C-038'), po = D.one(D.pos, 'PO-TCS-2609');
  const lines = [['Arvind Krishnan · React Developer', 'TS-26-1001', 176, 1200], ['Lata Reddy · React Developer', 'TS-26-1002', 172, 1200]];
  const sub = lines.reduce((s, l) => s + l[2] * l[3], 0), igst = sub * 0.18, total = sub + igst;
  const k = make(D, { title: 'Tax invoice', no: 'INV-26-0118', date: '2026-11-05', copy: 'Original for recipient', email: 'accounts@mavro.app' });
  k.header();
  k.blocks([{ h: 'Bill to', lines: [cl[1], 'Plot 12, HITEC City Phase 2', 'Hyderabad · Telangana (36)', 'GSTIN 36AAFCT7719N1Z3'] }, { h: 'Ship to / place of supply', lines: [cl[1], 'Hyderabad · Telangana (36)', 'Attn: ' + cl[5], 'Place of supply: Telangana (36)'] }]);
  k.kv([['PO number', po[0]], ['PO date', D.date(po[6])], ['Service period', 'Oct-2026'], ['Payment terms', '30 days · due 05-Dec-2026'], ['SAC', '998512 · contract staffing'], ['Reverse charge', 'No']]);
  k.qr('MAVRO|INV|INV-26-0118|' + D.org.gstin + '|' + total.toFixed(2), k.R - 22, 41, 20, 'e-invoice');
  k.rule(k.y); k.y += 4;
  k.table(['#', 'Description', 'Timesheet', 'SAC', 'Hours', 'Rate', 'Amount'], lines.map((l, i) => [i + 1, l[0] + '\nOct-2026 · approved by Kiran Reddy', l[1], '998512', l[2].toFixed(1), inr(l[3]), inr(l[2] * l[3])]),
    { cols: { 0: { cellWidth: 8 }, 2: { cellWidth: 24 }, 3: { cellWidth: 16 }, 4: { cellWidth: 16, halign: 'right' }, 5: { cellWidth: 20, halign: 'right' }, 6: { cellWidth: 26, halign: 'right' } } });
  k.totals([['Taxable value', '₹' + inr(sub)], ['IGST 18%', '₹' + inr(igst)], ['Invoice value', '₹' + inr(total)]]);
  k.words(words(Math.round(total)));
  k.section('PO utilisation', 16);
  k.table(['PO value', 'Billed before', 'This invoice', 'Balance', 'PO valid to'], [['₹' + inr(po[3], 0), '₹' + inr(po[7] - sub, 0), '₹' + inr(sub, 0), '₹' + inr(po[3] - po[7], 0), D.date(po[5])]]);
  k.section('Payment', 10);
  k.lines(['Pay to ' + D.org.bank + '.', 'Quote INV-26-0118 and the PO number on the remittance; TDS under section 194J at 2% where applicable.', 'Timesheets TS-26-1001 and TS-26-1002 are attached; approvals by Kiran Reddy on 02-Nov-2026.'], 8.5);
  k.sign('Accounts · ' + D.org.legal);
  done.push(k.save(OUT, 'Invoice_INV-26-0118.pdf'));
})();

console.log(done.join('\n'));

"""Adds the 'ATS Template' sheet to WhatsApp_Notification_Templates.xlsx in the same format as its other sheets.
Usage: python3 -I ats_templates.py <in.xlsx> <out.xlsx>
Each sample message is built from its template, so the two always match."""
import re, sys, openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

SIGN = 'Sign in to Mavro to view the details.'
CAND_END = 'Your MAVRO recruiter will share further details.'
# step, flow, ATS step, when it is sent (ATS action), send to, template name, category, template, [(variable, sample)], notes
R = [
 ('1', 'Requirement', 'Requirement opened', 'Requirement is confirmed with the client and saved as Open (Create requirement → Confirm & open)', 'Assigned recruiters', 'ats_requirement_assigned', 'Utility',
  'Hi {{1}}, a new requirement {{2}} for {{3}} ({{4}} positions) from {{5}} has been assigned to you on {{6}}. ' + SIGN,
  [('Recruiter name', 'Shikha'), ('Requirement no.', 'REQ-26-0141'), ('Job title', 'Senior Java Developer'), ('Positions', '3'), ('Client', 'Northwind Fintech Pvt Ltd'), ('Date', '4 December 2026')], 'One message per assigned recruiter.'),
 ('1', 'Requirement', 'Requirement on hold / cancelled by client', 'Requirement status changed to On Hold or Cancelled', 'Assigned recruiters / Account manager', 'ats_requirement_status_changed', 'Utility',
  'Hi {{1}}, requirement {{2}} for {{3}} from {{4}} has been marked {{5}} on {{6}}. Please pause sourcing for this position. ' + SIGN,
  [('Name', 'Neha'), ('Requirement no.', 'REQ-26-0152'), ('Job title', 'Data Analyst'), ('Client', 'Bluepeak Retail Ltd'), ('Status (On Hold / Cancelled)', 'On Hold'), ('Date', '27 November 2026')], 'Closure reason side (client side) is recorded in the ATS.'),
 ('4', 'Screening', 'Screening call done · consent to share profile', 'Screening call log saved with outcome "Screened · move ahead"', 'Candidate', 'ats_screening_confirmation', 'Utility',
  'Hi {{1}}, thank you for speaking with MAVRO today about the {{2}} role in {{3}}. As discussed, we will share your profile with the hiring team and update you on the next steps. ' + CAND_END,
  [('Candidate name', 'Sneha'), ('Job title', 'Senior Java Developer'), ('Location', 'Bengaluru')], 'Client name is not sent at this stage. Send only to candidates who gave consent on the call.'),
 ('5', 'Profile submission', 'Profile submitted · to candidate', 'Submit profiles to client → Send and record submission', 'Candidate', 'ats_profile_submitted_candidate', 'Utility',
  'Hi {{1}}, your profile for the {{2}} role has been shared with the hiring team on {{3}}. We will update you as soon as we receive their feedback. ' + CAND_END,
  [('Candidate name', 'Ananya'), ('Job title', 'Senior Java Developer'), ('Date', '27 November 2026')], ''),
 ('5', 'Profile submission', 'Profile submitted · to client', 'Submit profiles to client → Send and record submission', 'Client SPOC', 'ats_profile_submitted_client', 'Utility',
  'Hi {{1}}, MAVRO has shared {{2}} profile(s) for {{3}} against requirement {{4}} on {{5}}. Please share your feedback by {{6}}. ' + SIGN,
  [('Client SPOC name', 'Ramesh'), ('Profile count', '1'), ('Job title', 'Senior Java Developer'), ('Requirement no.', 'REQ-26-0141'), ('Date', '27 November 2026'), ('Feedback due date (submission + 7 days)', '4 December 2026')], 'Profiles go by email with the MAVRO candidate profile PDF; WhatsApp is the alert. Add URL button "View profiles" if a client portal link exists.'),
 ('5', 'Profile submission', 'Client feedback reminder · day 5', 'Automatic: 5 days after submission with no client feedback recorded', 'Client SPOC', 'ats_feedback_reminder_client', 'Utility',
  'Hi {{1}}, a gentle reminder that feedback is pending on {{2}} for {{3}} ({{4}}), shared on {{5}}. The submission will close on {{6}} if we do not hear from you. ' + SIGN,
  [('Client SPOC name', 'Ramesh'), ('Candidate name', 'Ananya Rao'), ('Job title', 'Senior Java Developer'), ('Requirement no.', 'REQ-26-0141'), ('Submitted date', '27 November 2026'), ('Auto-close date', '4 December 2026')], 'Rule: reminder on day 5, auto-close on day 7 (Settings → Rules & SLAs).'),
 ('5', 'Profile submission', 'Submission auto-closed · day 7', 'Automatic: 7 days after submission with no client feedback', 'Recruiter / Team lead', 'ats_submission_auto_closed', 'Utility',
  'Hi {{1}}, the submission of {{2}} for {{3}} at {{4}} was closed on {{5}} as no client feedback was received in 7 days. ' + SIGN,
  [('Recruiter name', 'Shikha'), ('Candidate name', 'Vikram Sethi'), ('Job title', 'Senior Java Developer'), ('Client', 'Northwind Fintech Pvt Ltd'), ('Date', '1 December 2026')], 'Internal. Closure reason "No client response in 7 days" (client side).'),
 ('6', 'Client feedback', 'Client shortlisted', 'Client feedback saved as "Client Shortlisted"', 'Candidate', 'ats_client_shortlisted', 'Utility',
  'Hi {{1}}, good news. Your profile for the {{2}} role has been shortlisted by {{3}}. We will share the interview schedule with you shortly. ' + CAND_END,
  [('Candidate name', 'Nikhil'), ('Job title', 'QA Automation Engineer'), ('Client', 'Orbis Healthtech Pvt Ltd')], ''),
 ('6', 'Client feedback', 'Client rejected', 'Client feedback saved as "Client Rejected"', 'Candidate', 'ats_client_not_shortlisted', 'Utility',
  'Hi {{1}}, thank you for your interest in the {{2}} role. The hiring team has decided not to move ahead with your profile at this time. We will reach out when a matching role opens. ' + CAND_END,
  [('Candidate name', 'Rahul'), ('Job title', 'Senior Java Developer')], 'Do not include the rejection reason in the message.'),
 ('6', 'Client feedback', 'Client feedback on hold', 'Client feedback saved as "On Hold"', 'Candidate', 'ats_application_on_hold', 'Utility',
  'Hi {{1}}, your application for the {{2}} role is on hold from the hiring team\'s side as of {{3}}. We will update you as soon as the position moves ahead. ' + CAND_END,
  [('Candidate name', 'Tanvi'), ('Job title', 'Data Analyst'), ('Date', '27 November 2026')], ''),
 ('7', 'Interview scheduling', 'Interview scheduled · to candidate', 'Schedule interview → Save (with "WhatsApp to candidate" ticked)', 'Candidate', 'ats_interview_scheduled_candidate', 'Utility',
  'Hi {{1}}, your {{2}} interview for the {{3}} role with {{4}} is scheduled on {{5}} at {{6}} ({{7}}). Please confirm your availability by replying YES. ' + CAND_END,
  [('Candidate name', 'Karan'), ('Round', 'L2 Technical'), ('Job title', 'Senior Java Developer'), ('Client', 'Northwind Fintech Pvt Ltd'), ('Date', '3 December 2026'), ('Time', '3:00 PM'), ('Mode', 'Video call on Teams')], 'Add URL button "Join interview" for video interviews. A YES reply marks the candidate as confirmed.'),
 ('7', 'Interview scheduling', 'Interview scheduled · to panel', 'Schedule interview → Save (panel availability)', 'Interview panel / Client SPOC', 'ats_interview_scheduled_panel', 'Utility',
  'Hi {{1}}, an interview with {{2}} for the {{3}} role ({{4}}) is scheduled on {{5}} at {{6}}. ' + SIGN,
  [('Panel name', 'Deepa'), ('Candidate name', 'Karan Malhotra'), ('Job title', 'Senior Java Developer'), ('Round', 'L2 Technical'), ('Date', '3 December 2026'), ('Time', '3:00 PM')], 'Calendar invite goes by email; WhatsApp is the alert.'),
 ('8', 'Interview line-up', 'Reminder · day before', 'Automatic: one day before the interview, 6:00 PM', 'Candidate', 'ats_interview_reminder_day_before', 'Utility',
  'Hi {{1}}, this is a reminder of your {{2}} interview for the {{3}} role tomorrow, {{4}}, at {{5}}. Please keep your ID and updated resume ready. ' + CAND_END,
  [('Candidate name', 'Karan'), ('Round', 'L2 Technical'), ('Job title', 'Senior Java Developer'), ('Date', '3 December 2026'), ('Time', '3:00 PM')], 'Rule: day before + 2 hours before (Settings → Rules & SLAs).'),
 ('8', 'Interview line-up', 'Reminder · 2 hours before', 'Automatic: 2 hours before the interview', 'Candidate', 'ats_interview_reminder_2h', 'Utility',
  'Hi {{1}}, your {{2}} interview for the {{3}} role starts today at {{4}}. Please join on time. ' + CAND_END,
  [('Candidate name', 'Karan'), ('Round', 'L2 Technical'), ('Job title', 'Senior Java Developer'), ('Time', '3:00 PM')], 'Add URL button "Join interview" for video interviews.'),
 ('9', 'Interview status', 'Interview rescheduled', 'Interview status saved as "Rescheduled" with a new date and time', 'Candidate', 'ats_interview_rescheduled', 'Utility',
  'Hi {{1}}, your {{2}} interview for the {{3}} role has been rescheduled to {{4}} at {{5}}. We regret the inconvenience. ' + CAND_END,
  [('Candidate name', 'Gaurav'), ('Round', 'L1 Technical'), ('Job title', 'DevOps Engineer'), ('New date', '4 December 2026'), ('New time', '2:00 PM')], 'Same template for a panel no-show reschedule.'),
 ('9', 'Interview status', 'Interview cancelled', 'Interview status saved as "Interview Cancelled"', 'Candidate', 'ats_interview_cancelled', 'Utility',
  'Hi {{1}}, your {{2}} interview for the {{3}} role scheduled on {{4}} has been cancelled. We will share a new slot if the process continues. ' + CAND_END,
  [('Candidate name', 'Imran'), ('Round', 'L1 Technical'), ('Job title', 'Senior Java Developer'), ('Date', '26 November 2026')], ''),
 ('9', 'Interview status', 'Candidate no-show', 'Interview status saved as "Candidate No-Show"', 'Recruiter / Team lead', 'ats_candidate_no_show', 'Utility',
  'Hi {{1}}, {{2}} did not join the {{3}} interview for {{4}} at {{5}} on {{6}}. Please call the candidate and update the client. ' + SIGN,
  [('Recruiter name', 'Lalit'), ('Candidate name', 'Imran Shaikh'), ('Round', 'L1 Technical'), ('Client', 'Northwind Fintech Pvt Ltd'), ('Time', '10:30 AM'), ('Date', '26 November 2026')], 'Internal. What was told to client and candidate goes to the communication log.'),
 ('9', 'Interview status', 'Panel no-show', 'Interview status saved as "Panel No-Show"', 'Recruiter / Account manager', 'ats_panel_no_show', 'Utility',
  'Hi {{1}}, the interview panel did not join the {{2}} interview of {{3}} for {{4}} on {{5}}. Please get a new slot from the client. ' + SIGN,
  [('Recruiter name', 'Lalit'), ('Round', 'L1 Technical'), ('Candidate name', 'Gaurav Mehta'), ('Client', 'Tessera Cloud Systems'), ('Date', '28 November 2026')], 'Internal.'),
 ('9', 'Interview status', 'Status not updated', 'Automatic: 1 hour after the slot if the status is still "Interview Pending"', 'Recruiter', 'ats_interview_status_pending', 'Utility',
  'Hi {{1}}, the {{2}} interview of {{3}} for {{4}} on {{5}} has no status yet. Please update it in the tracker. ' + SIGN,
  [('Recruiter name', 'Shikha'), ('Round', 'L2 Technical'), ('Candidate name', 'Karan Malhotra'), ('Client', 'Northwind Fintech Pvt Ltd'), ('Date', '3 December 2026')], 'Internal.'),
 ('10', 'Final decision', 'Selected', 'Final decision saved as "Selected"', 'Candidate', 'ats_candidate_selected', 'Utility',
  'Hi {{1}}, congratulations. You have been selected for the {{2}} role at {{3}}. We will contact you shortly to discuss the offer and the next steps. ' + CAND_END,
  [('Candidate name', 'Pooja'), ('Job title', 'Senior Java Developer'), ('Client', 'Northwind Fintech Pvt Ltd')], ''),
 ('10', 'Final decision', 'Next round', 'Final decision saved as "Next Round"', 'Candidate', 'ats_next_round', 'Utility',
  'Hi {{1}}, you have cleared the {{2}} round for the {{3}} role. The next round is {{4}}, and we will share the schedule shortly. ' + CAND_END,
  [('Candidate name', 'Karan'), ('Cleared round', 'L1 Technical'), ('Job title', 'Senior Java Developer'), ('Next round', 'L2 Technical')], 'The schedule follows with ats_interview_scheduled_candidate.'),
 ('10', 'Final decision', 'Not selected after interview', 'Final decision saved as "Rejected"', 'Candidate', 'ats_candidate_not_selected', 'Utility',
  'Hi {{1}}, thank you for taking the interviews for the {{2}} role. The hiring team has decided not to move ahead at this time. We will reach out when a matching role opens. ' + CAND_END,
  [('Candidate name', 'Aditya'), ('Job title', 'Business Development Executive')], 'Do not include the rejection reason in the message.'),
 ('11', 'Offer', 'Offer released', 'Create / release offer → Save with offer release date', 'Candidate', 'ats_offer_released', 'Utility',
  'Hi {{1}}, the offer for the {{2}} role at {{3}} has been released on {{4}} with an expected joining date of {{5}}. Please check your email for the offer letter. ' + CAND_END,
  [('Candidate name', 'Ritu'), ('Job title', 'Business Development Executive'), ('Company', 'MAVRO'), ('Offer date', '26 November 2026'), ('Expected DOJ', '15 December 2026')], 'Salary figures are not sent on WhatsApp; they stay in the offer letter.'),
 ('11', 'Offer', 'Offer accepted', 'Offer saved with candidate response "Accepted"', 'Client SPOC / Account manager', 'ats_offer_accepted', 'Utility',
  'Hi {{1}}, {{2}} has accepted the offer for the {{3}} role on {{4}}. The expected joining date is {{5}}. ' + SIGN,
  [('Client SPOC name', 'Ramesh'), ('Candidate name', 'Pooja Iyer'), ('Job title', 'Senior Java Developer'), ('Date', '22 November 2026'), ('Expected DOJ', '8 December 2026')], ''),
 ('11', 'Offer', 'Offer declined', 'Joining & closure saved as "Offer Declined"', 'Recruiter / Account manager', 'ats_offer_declined', 'Utility',
  'Hi {{1}}, {{2}} has declined the offer for {{3}} at {{4}} on {{5}}. The position is open again. ' + SIGN,
  [('Name', 'Lalit'), ('Candidate name', 'Rohan Kapoor'), ('Job title', 'DevOps Engineer'), ('Client', 'Tessera Cloud Systems'), ('Date', '22 November 2026')], 'Internal. Closure reason and side (candidate side) recorded.'),
 ('11', 'BGV / onboarding', 'BGV started · documents needed', 'BGV / onboarding saved with a BGV start date', 'Candidate', 'ats_bgv_started', 'Utility',
  'Hi {{1}}, background verification for your {{2}} role has started on {{3}}. Please complete the verification form and share the pending documents by {{4}}. ' + CAND_END,
  [('Candidate name', 'Pooja'), ('Job title', 'Senior Java Developer'), ('BGV start date', '24 November 2026'), ('Documents due date', '27 November 2026')], 'Add URL button "Complete verification" when the BGV vendor gives a link.'),
 ('11', 'BGV / onboarding', 'Onboarding on hold for BGV', 'BGV / onboarding saved with Onboarding = "On hold"', 'Candidate', 'ats_onboarding_on_hold', 'Utility',
  'Hi {{1}}, your selection for the {{2}} role is confirmed, but onboarding is on hold until background verification is complete. The expected completion date is {{3}}. Please do not resign from your current role until you receive a written joining date. ' + CAND_END,
  [('Candidate name', 'Pooja'), ('Job title', 'Senior Java Developer'), ('Expected BGV date', '5 December 2026')], 'For the case where the interview and candidate are cleared but client BGV takes time.'),
 ('11', 'BGV / onboarding', 'BGV cleared · DOJ confirmed', 'BGV status saved as "Clear" and Onboarding = "Proceed to join"', 'Candidate', 'ats_bgv_cleared', 'Utility',
  'Hi {{1}}, your background verification is complete. Your joining date for the {{2}} role at {{3}} is confirmed as {{4}}. ' + CAND_END,
  [('Candidate name', 'Pooja'), ('Job title', 'Senior Java Developer'), ('Company', 'Northwind Fintech Pvt Ltd'), ('DOJ', '8 December 2026')], ''),
 ('12', 'Joining & closure', 'Joining reminder', 'Automatic: one day before the date of joining', 'Candidate', 'ats_joining_reminder', 'Utility',
  'Hi {{1}}, this is a reminder that you join {{2}} as {{3}} tomorrow, {{4}}. Please carry your ID proof and the documents listed in your offer letter. ' + CAND_END,
  [('Candidate name', 'Ritu'), ('Company', 'MAVRO'), ('Job title', 'Business Development Executive'), ('DOJ', '15 December 2026')], ''),
 ('12', 'Joining & closure', 'Candidate joined', 'Joining & closure saved as "Joined"', 'Client SPOC / Account manager', 'ats_candidate_joined', 'Utility',
  'Hi {{1}}, {{2}} has joined as {{3}} on {{4}}. Positions filled for requirement {{5}}: {{6}}. ' + SIGN,
  [('Name', 'Ramesh'), ('Candidate name', 'Meera Pillai'), ('Job title', 'Senior Java Developer'), ('Date', '1 December 2026'), ('Requirement no.', 'REQ-26-0141'), ('Filled / total', '1 of 3')], 'Client confirms closure; the requirement closes when all positions join.'),
 ('12', 'Joining & closure', 'Did not join / joining deferred', 'Joining & closure saved as "Did Not Join" or "Joining Deferred"', 'Recruiter / Account manager', 'ats_joining_not_done', 'Utility',
  'Hi {{1}}, joining status for {{2}} ({{3}}, {{4}}) has been updated to {{5}} on {{6}}. Please follow up with the client and the candidate. ' + SIGN,
  [('Name', 'Shikha'), ('Candidate name', 'Meera Pillai'), ('Job title', 'Senior Java Developer'), ('Client', 'Northwind Fintech Pvt Ltd'), ('Status', 'Joining Deferred'), ('Date', '1 December 2026')], 'Internal.'),
 ('12', 'Joining & closure', 'Requirement closed', 'Requirement closed with a closure reason', 'Assigned recruiters / Account manager', 'ats_requirement_closed', 'Utility',
  'Hi {{1}}, requirement {{2}} for {{3}} from {{4}} was closed on {{5}}. Closure reason: {{6}}. ' + SIGN,
  [('Name', 'Neha'), ('Requirement no.', 'REQ-26-0133'), ('Job title', 'HR Generalist'), ('Client', 'Kestrel Logistics Ltd'), ('Date', '22 October 2026'), ('Closure reason', 'Client cancelled requirement')], 'Internal.'),
 ('PO', 'Freelancer · PO', 'Client PO released', 'Add / edit PO saved with a PO released date', 'Account manager / Recruiter', 'ats_po_received', 'Utility',
  'Hi {{1}}, PO {{2}} for {{3}} INR has been received from {{4}} on {{5}}, valid until {{6}}. ' + SIGN,
  [('Name', 'Kavita'), ('PO no.', 'PO-TCS-2611'), ('PO value', '15,08,000.00'), ('Client', 'Tessera Cloud Systems'), ('Date', '21 November 2026'), ('Valid until', '23 May 2027')], 'Internal. No deployment without a released PO.'),
 ('PO', 'Freelancer · PO', 'PO renewal due', 'Automatic: 30 days before the PO end date', 'Client SPOC', 'ats_po_renewal_due', 'Utility',
  'Hi {{1}}, PO {{2}} for the {{3}} engagement ends on {{4}}. Please share the renewed PO to continue the deployment without a break. ' + SIGN,
  [('Client SPOC name', 'Sunita'), ('PO no.', 'KL/PO/26/1184'), ('Role', 'SAP MM Consultant'), ('PO end date', '12 January 2027')], 'Also sent to the account manager.'),
 ('TS', 'Freelancer · Timesheet', 'Timesheet due', 'Automatic: last working day of the month if the timesheet is still Draft', 'Freelancer', 'ats_timesheet_due', 'Utility',
  'Hi {{1}}, your timesheet for {{2}} at {{3}} is due by {{4}}. Please submit it so it can be approved on time. ' + SIGN,
  [('Freelancer name', 'Farhan'), ('Month', 'November 2026'), ('Client', 'Tessera Cloud Systems'), ('Due date', '30 November 2026')], ''),
 ('TS', 'Freelancer · Timesheet', 'Timesheet submitted', 'Add timesheet → Submit for approval', 'Client approver', 'ats_timesheet_submitted', 'Utility',
  'Hi {{1}}, {{2}} has submitted the timesheet for {{3}} with {{4}} hours against PO {{5}}, awaiting your approval. ' + SIGN,
  [('Approver name', 'Kiran'), ('Freelancer name', 'Lata Reddy'), ('Month', 'November 2026'), ('Hours', '160'), ('PO no.', 'PO-TCS-2609')], 'Add URL button "Approve timesheet" if client approval links are used.'),
 ('TS', 'Freelancer · Timesheet', 'Timesheet approved', 'Timesheet approved on the Timesheets screen', 'Freelancer', 'ats_timesheet_approved', 'Utility',
  'Hi {{1}}, your timesheet for {{2}} ({{3}} hours) was approved by {{4}} on {{5}}. ' + SIGN,
  [('Freelancer name', 'Arvind'), ('Month', 'November 2026'), ('Hours', '168'), ('Approver', 'Kiran Reddy'), ('Date', '1 December 2026')], ''),
 ('TS', 'Freelancer · Timesheet', 'Timesheet rejected', 'Timesheet rejected on the Timesheets screen', 'Freelancer', 'ats_timesheet_rejected', 'Utility',
  'Hi {{1}}, your timesheet for {{2}} was declined by {{3}} on {{4}}. Please correct and resubmit it. ' + SIGN,
  [('Freelancer name', 'Lata'), ('Month', 'November 2026'), ('Approver', 'Kiran Reddy'), ('Date', '1 December 2026')], 'The reason is shown in Mavro, not in the message.'),
 ('TS', 'Freelancer · Invoice', 'Invoice raised against PO', 'Invoice created from approved timesheets', 'Client accounts / SPOC', 'ats_staffing_invoice_raised', 'Utility',
  'Hi {{1}}, invoice {{2}} for {{3}} INR has been raised against PO {{4}} for {{5}} on {{6}}. ' + SIGN,
  [('Name', 'Kiran'), ('Invoice no.', 'INV-26-0118'), ('Amount', '4,92,768.00'), ('PO no.', 'PO-TCS-2609'), ('Period', 'October 2026'), ('Date', '5 November 2026')], 'Invoice PDF goes by email.'),
 ('2', 'Recruiter desk', 'Daily follow-ups', 'Automatic: every working day at 9:30 AM', 'Recruiter', 'ats_daily_followups', 'Utility',
  'Hi {{1}}, you have {{2}} follow-ups and {{3}} interviews due today, {{4}}. ' + SIGN,
  [('Recruiter name', 'Shikha'), ('Follow-up count', '4'), ('Interview count', '1'), ('Date', '3 December 2026')], 'Internal. Same list as My desk → Follow-ups & tasks.'),
]

def check(t, n):
    v = re.findall(r'\{\{(\d+)\}\}', t)
    assert v == [str(i) for i in range(1, n + 1)], (t, v)
    assert not t.startswith('{{') and not t.rstrip('.').endswith('}}'), t
    assert not re.search(r'\}\}\s*\{\{', t), t
    assert len(t) <= 1024, t

src, out = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src)
if 'ATS Template' in wb.sheetnames: del wb['ATS Template']
ws = wb.create_sheet('ATS Template', index=wb.sheetnames.index('Recruitment') + 1)
ref = wb['Recruitment']
head = ['Row #', 'Flow', 'Step', 'When it is sent (ATS action)', 'Send To', 'Sample Message', 'WhatsApp Template (for Meta)', 'Variables', 'Template name', 'Category', 'Notes']
ws.append(head)
names = set()
for r in R:
    step, flow, st, when, to, name, cat, tpl, vars_, note = r
    check(tpl, len(vars_)); assert name not in names and re.fullmatch(r'[a-z0-9_]+', name), name; names.add(name)
    sample = re.sub(r'\{\{(\d+)\}\}', lambda m: vars_[int(m.group(1)) - 1][1], tpl)
    ws.append([step, 'Recruitment · ' + flow, st, when, to, sample, tpl, ', '.join('%d %s' % (i + 1, v[0]) for i, v in enumerate(vars_)), name, cat, note])
h, b = ref['A1'], ref['A2']
for c in ws[1]:
    c.font = h.font.copy(); c.fill = h.fill.copy(); c.alignment = h.alignment.copy(); c.border = h.border.copy()
for row in ws.iter_rows(min_row=2):
    for c in row:
        c.font = b.font.copy(); c.alignment = Alignment(wrap_text=True, vertical='top'); c.border = b.border.copy()
for col, w in zip('ABCDEFGHIJK', [8, 24, 30, 36, 22, 60, 60, 34, 30, 11, 34]): ws.column_dimensions[col].width = w
ws.freeze_panes = 'A2'; ws.auto_filter.ref = 'A1:K%d' % ws.max_row
mr = wb['Meta Rules']
extra = ['ATS Template: candidate messages go only to candidates who agreed to WhatsApp updates (recorded on the screening call).', 'ATS Template: no salary, CTC or rejection reasons in WhatsApp messages; these stay in email and in Mavro.', 'ATS Template: register each row under its Template name; all ATS templates are Utility.']
have = [c.value for c in mr['A']]
for e in extra:
    if e not in have: mr.append([e]); mr.cell(row=mr.max_row, column=1).font = mr['A3'].font.copy(); mr.cell(row=mr.max_row, column=1).alignment = Alignment(wrap_text=True, vertical='top')
wb.save(out)
print(len(R), 'templates ·', wb.sheetnames)

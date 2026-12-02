"""Builds the two MAVRO ATS workbooks in ../../Excel from assets/js/data.js (same data as the screens):
  MAVRO ATS - Recruitment Tracker.xlsx   the working tracker: live formulas, dropdowns from the masters,
                                         7-day client feedback clock, BGV hold, POs and timesheets
  MAVRO ATS - Requirement Coverage.xlsx  every point of the MAVRO recruitment workflow and the screens,
                                         modals and documents that cover it
Run: python3 tools/excel/build.py   (needs node and openpyxl)"""
import json, os, subprocess, datetime as dt
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule, CellIsRule, DataBarRule
from openpyxl.utils import get_column_letter as L

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'Excel'); os.makedirs(OUT, exist_ok=True)
D = json.loads(subprocess.check_output(['node', '-e', "global.window=global;require(process.argv[1]);process.stdout.write(JSON.stringify(AD))", os.path.join(ROOT, 'assets', 'js', 'data.js')]))

INDIGO, TINT, BORDER, TITLE = '4F46E5', 'EEF2FF', 'E5E7EB', '536F88'
HEAD = PatternFill('solid', fgColor=TINT); thin = Side(style='thin', color=BORDER)
OK, OKF = '15803D', PatternFill('solid', fgColor='F0FDF4'); WARN, WARNF = 'B45309', PatternFill('solid', fgColor='FFFBEB'); ERR, ERRF = 'DC2626', PatternFill('solid', fgColor='FEF2F2')
d = lambda s: dt.date.fromisoformat(s) if s else None
TODAY = d(D['today'])
client = {c[0]: c for c in D['clients']}; req = {r[0]: r for r in D['reqs']}; cand = {c[0]: c for c in D['cands']}; app = {a[0]: a for a in D['apps']}
offer = {o[0]: o for o in D['offers']}

def sheet(wb, title, head, rows, widths, first=False, fmt=None, header_row=1):
    ws = wb.active if first else wb.create_sheet(title)
    ws.title = title
    ws.append(head)
    for r in rows: ws.append(r)
    for i, w in enumerate(widths): ws.column_dimensions[L(i + 1)].width = w
    for c in ws[header_row]: c.font = Font(bold=True, color=INDIGO); c.fill = HEAD; c.alignment = Alignment(vertical='center', wrap_text=True)
    ws.row_dimensions[header_row].height = 30
    for row in ws.iter_rows(min_row=header_row + 1):
        for c in row:
            c.alignment = Alignment(vertical='top', wrap_text=True); c.border = Border(bottom=thin)
            if isinstance(c.value, dt.date): c.number_format = 'dd-mmm-yyyy'
    for col, f in (fmt or {}).items():
        for c in ws[col][header_row:]: c.number_format = f
    ws.freeze_panes = ws.cell(row=header_row + 1, column=2)
    ws.auto_filter.ref = 'A%d:%s%d' % (header_row, L(len(head)), ws.max_row)
    ws.sheet_view.showGridLines = False
    return ws

def dropdown(ws, col, src, first=2, last=500):
    v = DataValidation(type='list', formula1=src, allow_blank=True); v.error = 'Pick a value from the MAVRO master'; v.errorTitle = 'MAVRO ATS'
    ws.add_data_validation(v); v.add('%s%d:%s%d' % (col, first, col, last))

def tone(ws, rng, words, color, fill):
    for w in words:
        ws.conditional_formatting.add(rng, FormulaRule(formula=['ISNUMBER(SEARCH("%s",%s))' % (w, rng.split(':')[0].replace('$', ''))], font=Font(color=color, bold=True), fill=fill))

# ------------------------------------------------------------------ tracker
wb = openpyxl.Workbook()
# Lists (masters) first so dropdowns can point at it; moved to the end later
lists = {'Stage': D['stages'] + ['Rejected'], 'Client feedback': D['clientFeedback'], 'Interview status': D['interviewStatus'], 'Final decision': D['finalDecision'],
         'Joining status': D['joinStatus'] + ['Offer accepted', 'Onboarding on hold'], 'BGV status': ['Initiated', 'In progress', 'On hold · client BGV', 'Clear', 'Discrepancy'],
         'Source': D['sources'], 'Recruiter': D['recruiters'], 'Closure reason': [c[1] for c in D['closure']], 'Reason side': [c[2] for c in D['closure']],
         'Engagement': ['Permanent', 'Contract', 'Internal'], 'Told': ['Client', 'Candidate'], 'Channel': ['Call', 'Email', 'WhatsApp', 'SMS', 'Meeting']}
ref = {}

# Summary · live from the Pipeline sheet
ws = wb.active; ws.title = 'Summary'; ws.sheet_view.showGridLines = False
ws['A1'] = 'MAVRO · Recruitment tracker'; ws['A1'].font = Font(bold=True, size=16, color=TITLE)
ws['A2'] = 'One tracker for client and internal hiring · permanent and freelance · exported from MAVRO ATS'; ws['A2'].font = Font(color='6B7280')
ws['A3'] = 'As at'; ws['B3'] = TODAY; ws['B3'].number_format = 'dd-mmm-yyyy'; ws['B3'].font = Font(bold=True, color=INDIGO)
ws['C3'] = 'Change this date to re-run the 7-day feedback clock'; ws['C3'].font = Font(italic=True, color='6B7280', size=9)
kpis = [('Open requirements', '=COUNTIF(Requirements!O:O,"Open")'), ('Open positions', '=SUMPRODUCT((Requirements!O2:O100="Open")*(Requirements!E2:E100-Requirements!F2:F100))'),
        ('Profiles submitted', '=COUNTA(Pipeline!K2:K500)'), ('Awaiting client feedback', '=COUNTIF(Pipeline!N2:N500,"Feedback Pending")+COUNTIF(Pipeline!N2:N500,"Reminder due")'),
        ('Auto-closed · no response', '=COUNTIF(Pipeline!N2:N500,"Closed · no response")'), ('Interviews lined up', '=COUNTIF(Interviews!H2:H200,"Interview Pending")+COUNTIF(Interviews!H2:H200,"Rescheduled")'),
        ('Onboarding on hold · BGV', '=COUNTIF(\'Offers & BGV\'!H2:H200,"On hold*")'), ('Joined', '=COUNTIF(Pipeline!I2:I500,"Joined")'),
        ('Freelancers billing', '=COUNTA(Freelancers!A2:A100)'), ('Monthly margin (₹)', '=SUM(Freelancers!N2:N100)')]
ws['A5'] = 'Headline'; ws['A5'].font = Font(bold=True, color=TITLE, size=12)
for i, (k, f) in enumerate(kpis):
    r, c = 6 + (i // 5) * 2, 1 + (i % 5) * 2
    a = ws.cell(row=r, column=c, value=k); a.font = Font(color='6B7280', size=9); a.fill = PatternFill('solid', fgColor='F8F9FA')
    b = ws.cell(row=r + 1, column=c, value=f); b.font = Font(bold=True, size=14, color=INDIGO if i == 9 else '1F2937'); b.fill = PatternFill('solid', fgColor=TINT if i == 9 else 'F8F9FA'); b.alignment = Alignment(horizontal='left')
    if i == 9: b.number_format = '#,##,##0'
ws['A11'] = 'Recruiter productivity'; ws['A11'].font = Font(bold=True, color=TITLE, size=12)
hdr = ['Recruiter', 'Sourced', 'Submitted', 'Shortlisted', 'Interview+', 'Offered', 'Joined', 'Shortlist rate']
for j, h in enumerate(hdr):
    c = ws.cell(row=12, column=1 + j, value=h); c.font = Font(bold=True, color=INDIGO); c.fill = HEAD
for i, n in enumerate(D['recruiters']):
    r = 13 + i
    vals = [n, '=COUNTIF(Candidates!M:M,A%d)' % r, '=COUNTIFS(Pipeline!H:H,A%d,Pipeline!K:K,"<>")' % r, '=COUNTIFS(Pipeline!H:H,A%d,Pipeline!O:O,"Client Shortlisted")' % r,
            '=COUNTIFS(Pipeline!H:H,A%d,Pipeline!I:I,"Interview")+COUNTIFS(Pipeline!H:H,A%d,Pipeline!I:I,"Selected")+F%d+G%d' % (r, r, r, r), '=COUNTIFS(Pipeline!H:H,A%d,Pipeline!I:I,"Offered")' % r,
            '=COUNTIFS(Pipeline!H:H,A%d,Pipeline!I:I,"Joined")' % r, '=IFERROR(D%d/C%d,0)' % (r, r)]
    for j, v in enumerate(vals):
        c = ws.cell(row=r, column=1 + j, value=v); c.border = Border(bottom=thin)
    ws.cell(row=r, column=8).number_format = '0%'
ws.conditional_formatting.add('G13:G15', DataBarRule(start_type='num', start_value=0, end_type='max', color='6366F1'))
ws['A18'] = 'Candidate source'; ws['A18'].font = Font(bold=True, color=TITLE, size=12)
for j, h in enumerate(['Source', 'Candidates', 'Joined']):
    c = ws.cell(row=19, column=1 + j, value=h); c.font = Font(bold=True, color=INDIGO); c.fill = HEAD
for i, s in enumerate(D['sources']):
    r = 20 + i
    ws.cell(row=r, column=1, value=s); ws.cell(row=r, column=2, value='=COUNTIF(Candidates!L:L,A%d)' % r); ws.cell(row=r, column=3, value='=COUNTIFS(Pipeline!G:G,A%d,Pipeline!I:I,"Joined")' % r)
    for j in range(3): ws.cell(row=r, column=1 + j).border = Border(bottom=thin)
ws.conditional_formatting.add('B20:B27', DataBarRule(start_type='num', start_value=0, end_type='max', color='6366F1'))
for col, w in zip('ABCDEFGHIJ', [24, 12, 22, 12, 22, 12, 22, 14, 22, 14]): ws.column_dimensions[col].width = w

# Requirements
sheet(wb, 'Requirements', ['Requirement', 'Client', 'Client SPOC', 'Title', 'Positions', 'Filled', 'Engagement', 'Experience', 'Skills', 'Budget', 'Unit', 'Location', 'Mode', 'Recruiters', 'Status', 'Priority', 'Received', 'Target', 'Age (days)', 'Bill rate', 'Pay rate', 'Closure reason', 'Reason side', 'Closed on'],
      [[r[0], client[r[1]][1], client[r[1]][5], r[2], r[4], r[5], r[3], r[6], r[7], r[8], r[9], r[10], r[11], r[12], r[14], r[13], d(r[15]), d(r[16]), None, r[17] or None, r[18] or None,
        (next((c[1] for c in D['closure'] if c[0] == D['reqClosure'][r[0]][0]), '') if r[0] in D['reqClosure'] else ''), D['reqClosure'].get(r[0], ['', ''])[1], d(D['reqClosure'][r[0]][2]) if r[0] in D['reqClosure'] else None] for r in D['reqs']],
      [13, 24, 22, 26, 9, 8, 12, 10, 30, 11, 10, 11, 9, 14, 10, 9, 12, 12, 9, 9, 9, 26, 13, 12], fmt={'J': '#,##,##0', 'T': '#,##,##0', 'U': '#,##,##0'})
ws = wb['Requirements']
for i in range(2, ws.max_row + 1): ws['S%d' % i] = '=IF(OR(O%d="Open",O%d="On Hold"),Summary!$B$3-Q%d,"")' % (i, i, i)
tone(ws, 'O2:O100', ['Open'], INDIGO, HEAD); tone(ws, 'O2:O100', ['Hold'], WARN, WARNF); tone(ws, 'O2:O100', ['Cancelled'], ERR, ERRF); tone(ws, 'O2:O100', ['Filled'], OK, OKF)
ws.conditional_formatting.add('S2:S100', CellIsRule(operator='greaterThan', formula=['30'], font=Font(color=ERR, bold=True)))

# Candidates
sheet(wb, 'Candidates', ['Candidate', 'Name', 'Phone', 'Email', 'City', 'Experience (yrs)', 'Current company', 'Current CTC', 'Expected', 'Notice', 'Skills', 'Source', 'Sourced by', 'Engagement', 'Added on'],
      [[c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7] or None, c[8], c[9], c[10], c[11], c[12], c[13], d(c[14])] for c in D['cands']],
      [13, 18, 16, 28, 11, 10, 18, 12, 12, 10, 32, 11, 11, 11, 12], fmt={'H': '#,##,##0', 'I': '#,##,##0'})

# Pipeline · one row per candidate per requirement
def latest(cid, party):
    m = sorted([x for x in D['comms'] if x[4] == cid and x[1] == party], key=lambda x: x[0])
    return (m[-1][0][:10] + ' · ' + m[-1][6]) if m else ''
rows = []
for a in D['apps']:
    c, r = cand[a[1]], req[a[2]]; o = offer.get(a[0]); ints = [i for i in D['interviews'] if i[1] == a[0]]
    cr = 'Client cancelled requirement' if 'Cancelled' in a[4] else 'Candidate took counter-offer' if 'counter' in a[4] else 'Position filled by MAVRO' if a[3] == 'Joined' else ''
    side = next((x[2] for x in D['closure'] if x[1] == cr), '')
    fb = ('Client Rejected' if 'Client Rejected' in a[4] else 'On Hold' if 'On Hold' in a[4] else 'Client Shortlisted') if a[8] else ''
    rows.append([r[0], client[r[1]][1], r[2], r[3], c[1], c[2], c[11], a[5], a[3], a[4], d(a[7]), d(a[8]), None, None, fb,
                 (ints[-1][2] + ' · ' + ints[-1][3]) if ints else '', ints[-1][7] if ints else '', o[8] if o else '', d(o[3]) if o else None, o[4] if o else '', cr, side, latest(c[0], 'Client'), latest(c[0], 'Candidate')])
ws = sheet(wb, 'Pipeline', ['Requirement', 'Client', 'Position', 'Engagement', 'Candidate', 'Phone', 'Source', 'Recruiter', 'Stage', 'Status detail', 'Submitted on', 'Client feedback on', 'Days pending', 'Feedback clock', 'Client feedback',
                           'Last interview', 'Interview status', 'Offer / joining', 'DOJ', 'BGV', 'Closure reason', 'Reason side', 'Told client (latest)', 'Told candidate (latest)'], rows,
           [13, 22, 24, 11, 17, 15, 10, 10, 15, 26, 12, 12, 9, 18, 16, 22, 17, 17, 12, 18, 24, 12, 44, 44])
for i in range(2, ws.max_row + 1):
    ws['M%d' % i] = '=IF(K%d="","",IF(L%d="",Summary!$B$3-K%d,L%d-K%d))' % (i, i, i, i, i)
    ws['N%d' % i] = '=IF(K%d="","",IF(L%d<>"","Answered",IF(M%d>=%d,"Closed · no response",IF(M%d>=%d,"Reminder due","Feedback Pending"))))' % (i, i, i, D['rules']['autoCloseDays'], i, D['rules']['remindDays'])
    ws['N%d' % i].font = Font(bold=True)
ws.conditional_formatting.add('M2:M500', FormulaRule(formula=['AND(ISNUMBER(M2),L2="",M2>=%d)' % D['rules']['autoCloseDays']], font=Font(color=ERR, bold=True), fill=ERRF))
ws.conditional_formatting.add('M2:M500', FormulaRule(formula=['AND(ISNUMBER(M2),L2="",M2>=%d)' % D['rules']['remindDays']], font=Font(color=WARN, bold=True), fill=WARNF))
tone(ws, 'N2:N500', ['Closed'], ERR, ERRF); tone(ws, 'N2:N500', ['Reminder'], WARN, WARNF); tone(ws, 'N2:N500', ['Pending'], INDIGO, HEAD)
tone(ws, 'I2:I500', ['Joined'], OK, OKF); tone(ws, 'I2:I500', ['Rejected'], ERR, ERRF)
tone(ws, 'T2:T500', ['hold'], WARN, WARNF); tone(ws, 'Q2:Q500', ['No-Show', 'Cancelled'], ERR, ERRF); tone(ws, 'V2:V500', ['Client side'], WARN, WARNF); tone(ws, 'V2:V500', ['Candidate side'], ERR, ERRF)

sheet(wb, 'Interviews', ['Interview', 'Candidate', 'Client', 'Requirement', 'Round', 'Date', 'Time', 'Status', 'Mode', 'Panel', 'Candidate confirmed', 'Panel confirmed', 'Recruiter'],
      [[i[0], cand[app[i[1]][1]][1], client[req[app[i[1]][2]][1]][1], app[i[1]][2], i[2], d(i[3]), i[4], i[7], i[5], i[6], i[8], i[9], app[i[1]][5]] for i in sorted(D['interviews'], key=lambda x: x[3])],
      [11, 17, 24, 13, 17, 12, 8, 20, 14, 16, 11, 11, 10])
ws = wb['Interviews']; tone(ws, 'H2:H200', ['No-Show', 'Cancelled'], ERR, ERRF); tone(ws, 'H2:H200', ['Rescheduled', 'Pending'], WARN, WARNF); tone(ws, 'H2:H200', ['Completed'], OK, OKF)
tone(ws, 'K2:L200', ['Pending', 'No'], WARN, WARNF)

ws = sheet(wb, 'Offers & BGV', ['Candidate', 'Client', 'Requirement', 'Offered (₹)', 'Offer released', 'Expected DOJ', 'BGV start', 'BGV status', 'BGV expected', 'BGV done', 'Days in BGV', 'Joining status', 'Note'],
           [[cand[app[o[0]][1]][1], client[req[app[o[0]][2]][1]][1], app[o[0]][2], o[1], d(o[2]), d(o[3]), d(o[5]), o[4], d(o[6]), d(o[7]), None, o[8], o[9]] for o in D['offers']],
           [17, 24, 13, 12, 12, 12, 12, 20, 12, 12, 10, 18, 50], fmt={'D': '#,##,##0'})
for i in range(2, ws.max_row + 1): ws['K%d' % i] = '=IF(G%d="","",IF(J%d<>"",J%d-G%d,Summary!$B$3-G%d))' % (i, i, i, i, i)
tone(ws, 'H2:H200', ['hold'], WARN, WARNF); tone(ws, 'L2:L200', ['Declined', 'Did Not'], ERR, ERRF); tone(ws, 'L2:L200', ['Joined'], OK, OKF); tone(ws, 'L2:L200', ['hold'], WARN, WARNF)

ws = sheet(wb, 'Freelancers', ['Placement', 'Freelancer', 'Client', 'Requirement', 'Start', 'End', 'Unit', 'Bill rate', 'Pay rate', 'PO', 'PO valid to', 'PO value', 'Monthly billing', 'Monthly margin', 'Margin %', 'Status'],
           [[p[0], cand[p[1]][1], client[p[3]][1], p[2], d(p[4]), d(p[5]), p[8], p[6], p[7], p[9], d(next((x[5] for x in D['pos'] if x[0] == p[9]), '')), next((x[3] for x in D['pos'] if x[0] == p[9]), None), None, None, None, p[10]] for p in D['placements']],
           [11, 17, 24, 13, 12, 12, 8, 10, 10, 15, 12, 13, 14, 14, 9, 10], fmt={'H': '#,##,##0', 'I': '#,##,##0', 'L': '#,##,##0', 'M': '#,##,##0', 'N': '#,##,##0', 'O': '0%'})
for i in range(2, ws.max_row + 1):
    ws['M%d' % i] = '=IF(G%d="hour",H%d*168,H%d)' % (i, i, i); ws['N%d' % i] = '=IF(G%d="hour",(H%d-I%d)*168,H%d-I%d)' % (i, i, i, i, i); ws['O%d' % i] = '=IFERROR((H%d-I%d)/H%d,0)' % (i, i, i)
ws.conditional_formatting.add('K2:K100', FormulaRule(formula=['AND(K2<>"",K2-Summary!$B$3<=45)'], font=Font(color=ERR, bold=True), fill=ERRF))
ws = sheet(wb, 'Client POs', ['PO number', 'Client', 'Requirement', 'PO released on', 'Valid from', 'Valid to', 'PO value', 'Billed', 'Balance', 'Used %', 'Days to expiry', 'Status'],
           [[p[0], client[p[1]][1], p[2], d(p[6]), d(p[4]), d(p[5]), p[3] or None, p[7], None, None, None, p[8]] for p in D['pos']],
           [15, 24, 13, 13, 12, 12, 13, 12, 12, 9, 11, 13], fmt={'G': '#,##,##0', 'H': '#,##,##0', 'I': '#,##,##0', 'J': '0%'})
for i in range(2, ws.max_row + 1):
    ws['I%d' % i] = '=IF(G%d="","",G%d-H%d)' % (i, i, i); ws['J%d' % i] = '=IFERROR(H%d/G%d,"")' % (i, i); ws['K%d' % i] = '=IF(F%d="","",F%d-Summary!$B$3)' % (i, i)
tone(ws, 'L2:L100', ['Renewal', 'Awaiting'], WARN, WARNF); tone(ws, 'L2:L100', ['Active'], OK, OKF)
ws.conditional_formatting.add('J2:J100', DataBarRule(start_type='num', start_value=0, end_type='num', end_value=1, color='6366F1'))

pl = {p[0]: p for p in D['placements']}
ws = sheet(wb, 'Timesheets', ['Timesheet', 'Placement', 'Freelancer', 'Client', 'PO', 'Period', 'Units', 'Unit', 'Bill rate', 'Amount', 'Status', 'Submitted', 'Approved by', 'Approved on'],
           [[t[0], t[1], cand[pl[t[1]][1]][1], client[pl[t[1]][3]][1], pl[t[1]][9], t[2], t[3], 'hours' if pl[t[1]][8] == 'hour' else 'days', pl[t[1]][6], None, t[4], d(t[5]), t[6], d(t[7])] for t in D['timesheets']],
           [12, 11, 17, 24, 15, 10, 8, 7, 10, 13, 11, 12, 14, 12], fmt={'I': '#,##,##0', 'J': '#,##,##0'})
for i in range(2, ws.max_row + 1): ws['J%d' % i] = '=IF(H%d="hours",G%d*I%d,G%d*I%d/21)' % (i, i, i, i, i)
tone(ws, 'K2:K200', ['Approved', 'Invoiced'], OK, OKF); tone(ws, 'K2:K200', ['Submitted', 'Draft'], WARN, WARNF)

ws = sheet(wb, 'Communication log', ['When', 'Told', 'Contact', 'Channel', 'Candidate', 'Requirement', 'What was said', 'By'],
           [[dt.datetime.fromisoformat(m[0]), m[1], m[2], m[3], cand[m[4]][1], m[5], m[6], m[7]] for m in sorted(D['comms'], key=lambda x: x[0], reverse=True)],
           [16, 10, 16, 10, 17, 13, 80, 9], fmt={'A': 'dd-mmm-yyyy hh:mm'})
tone(ws, 'B2:B500', ['Client'], INDIGO, HEAD); tone(ws, 'B2:B500', ['Candidate'], OK, OKF)

# Lists sheet and dropdowns
ls = wb.create_sheet('Lists')
for j, (k, vals) in enumerate(lists.items()):
    col = L(j + 1); ls.cell(row=1, column=j + 1, value=k).font = Font(bold=True, color=INDIGO); ls.cell(row=1, column=j + 1).fill = HEAD
    for i, v in enumerate(vals): ls.cell(row=2 + i, column=j + 1, value=v)
    ls.column_dimensions[col].width = 26; ref[k] = "Lists!$%s$2:$%s$%d" % (col, col, 1 + len(vals))
ls.sheet_view.showGridLines = False
for wsn, col, k in [('Pipeline', 'I', 'Stage'), ('Pipeline', 'G', 'Source'), ('Pipeline', 'H', 'Recruiter'), ('Pipeline', 'O', 'Client feedback'), ('Pipeline', 'Q', 'Interview status'), ('Pipeline', 'R', 'Joining status'),
                    ('Pipeline', 'U', 'Closure reason'), ('Pipeline', 'D', 'Engagement'), ('Candidates', 'L', 'Source'), ('Candidates', 'M', 'Recruiter'), ('Interviews', 'H', 'Interview status'),
                    ('Offers & BGV', 'L', 'Joining status'), ('Communication log', 'B', 'Told'), ('Communication log', 'D', 'Channel'), ('Requirements', 'V', 'Closure reason')]:
    dropdown(wb[wsn], col, ref[k])
for w in wb.worksheets: w.sheet_properties.tabColor = INDIGO if w.title in ('Summary', 'Pipeline') else 'C7CBFF'
wb.properties.creator = 'MAVRO'; wb.properties.title = 'MAVRO ATS · Recruitment tracker'
wb.save(os.path.join(OUT, 'MAVRO ATS - Recruitment Tracker.xlsx'))

# ------------------------------------------------------------------ coverage
S = lambda *n: ' · '.join(n)
COV = [
 ('ATS-01', 'Client requirement received', 1, 'Requirement is received from the client; job title, positions, experience, skills, budget, location and JD recorded; requirement and timeline confirmed with the client.', 'Requirement captured once in the ATS against the client (or "MAVRO · Internal" for own hiring) and confirmed before it opens.', S('ATS 7 Create / edit requirement', 'ATS 8 Requirement detail', 'ATS 6 Requirements'), 'requirement-new.html · requirement.html · requirements.html', 'All fields of the requirement, received date and channel, recruiters, target date; Draft → Confirmed with client → Open flow; ageing counted from the received date.'),
 ('ATS-02', 'Job posting', 2, 'Job posted on Naukri, LinkedIn and other portals; shared in professional networks and groups.', 'Posting from the requirement to every channel at once; applies flow back as Sourced with the channel tagged.', S('M 16 Publish job', 'ATS 8 Requirement detail (Postings)'), 'requirement.html', 'Channels, expiry, salary visibility and confidential client name; views, applies and moved-to-pipeline per channel.'),
 ('ATS-03', 'Candidate sourcing', 3, 'Candidates searched on Naukri, LinkedIn, referrals and databases; contacted; interest, availability, salary expectation, notice period and suitability checked.', 'Every candidate in one database with source and sourced-by recruiter; resume parsed; screening call logged.', S('ATS 9 Candidate database', 'ATS 10 Add candidate · resume parse', 'M 3 Add from database', 'M 4 Screening call log'), 'candidates.html · candidate-new.html', 'Resume parse with review, duplicate check on phone/email/PAN, source and sourced-by mandatory, match score against the requirement.'),
 ('ATS-04', 'Resume screening & shortlisting', 4, 'Resumes reviewed against the requirement; relevant profiles shortlisted on skills, experience, qualification and budget; screening call where needed.', 'Screening call captured as data (interest, CTC, notice, fit) and the candidate moves to Screened.', S('M 4 Screening call log', 'ATS 8 Requirement detail (Pipeline)'), 'requirement.html · candidate.html', 'Outcome Screened / Hold / Reject; what we told the candidate goes to the communication log.'),
 ('ATS-05', 'Profile submission to client', 5, 'Shortlisted profiles shared with the client; record of profiles submitted, dates and feedback kept. No response in 1 week = closed.', 'Submission from the ATS with the MAVRO profile PDF; 7-day clock with a day-5 reminder and auto-close.', S('M 5 Submit profiles to client', 'ATS 12 Submissions tracker', 'PDF 1 Candidate profile'), 'submissions.html · PDF/CandidateProfile_CAN-26-0412.pdf', 'Submission date, days pending, auto-close date; closed submissions record reason "No client response in 7 days" (client side).'),
 ('ATS-06', 'Client screening & feedback', 6, 'Client reviews profiles; status Client Shortlisted / Client Rejected / On Hold / Feedback Pending.', 'Client feedback recorded with date, reason and the exact words of the client.', S('M 6 Client feedback', 'ATS 12 Submissions tracker', 'ATS 5 Client detail (Submissions)'), 'submissions.html · client.html', 'Four statuses from the Settings master; average feedback days per client in reports.'),
 ('ATS-07', 'Interview scheduling', 7, 'Dates and times confirmed with client and candidate; invitations sent; candidate and panel availability confirmed.', 'Schedule with both confirmations and invites from one modal.', S('M 7 Schedule interview', 'ATS 13 Interviews'), 'interviews.html', 'Round, mode, date, time, panel, link; candidate and panel availability; email, WhatsApp and calendar invites.'),
 ('ATS-08', 'Interview line-up & confirmation', 8, 'Confirmed interviews lined up; candidates followed up before; candidate and panel availability confirmed.', 'Line-up view with day-before and 2-hour follow-ups; line-up sheet for the team and clients.', S('ATS 13 Interviews (Line-up)', 'PDF 3 Interview line-up', 'ATS 2 Recruiter dashboard'), 'interviews.html · PDF/InterviewLineup_02-Dec-2026.pdf', 'Week calendar, confirmations per slot, follow-up tasks on My desk.'),
 ('ATS-09', 'Interview status', 9, 'Status after the interview: Completed / Cancelled / Candidate No-Show / Panel No-Show / Rescheduled / Pending.', 'Status recorded with date, reason and new slot if rescheduled.', S('M 8 Interview status', 'ATS 13 Interviews'), 'interviews.html · candidate.html', 'Six statuses; no-shows split between candidate and panel; counts on the dashboards.'),
 ('ATS-10', 'Interview feedback & final decision', 10, 'Client feedback and final decision: Selected / Rejected / On Hold / Feedback Pending / Next Round.', 'Final decision kept apart from submission feedback, with what the client said and what we told the candidate.', S('M 9 Final decision', 'ATS 11 Candidate profile'), 'candidate.html', 'Five decisions; Next Round opens the next interview.'),
 ('ATS-11', 'Offer & salary discussion', 11, 'Salary negotiation; candidate acceptance; follow-up with the client on offer release; offer status and expected DOJ tracked.', 'Offer with negotiation notes, release date, DOJ and response; bill/pay rate and margin for contract roles.', S('M 10 Create / release offer', 'ATS 14 Offers, BGV & joinings', 'PDF 4 Offer letter'), 'offers.html · PDF/OfferLetter_CAN-26-0424.pdf', 'Fee to MAVRO or margin shown; offer letter for MAVRO internal hires.'),
 ('ATS-12', 'Candidate joining & closure', 12, 'Follow up until joining; status Joined / Offer Declined / Did Not Join / Joining Deferred / Client Cancelled Requirement; position closed when joined and client confirms.', 'Joining status with closure reason, reason side and client confirmation; requirement closes when all positions join.', S('M 12 Joining & closure', 'ATS 14 Offers, BGV & joinings', 'ATS 8 Requirement detail (Closure)'), 'offers.html · requirement.html', 'Five joining statuses; filled count updates the requirement.'),
 ('ATS-13', 'Closure reason · client side or other', 13, 'Closure reason needed, and whether it is client side or something else.', 'Closure reason master with its side (Client side / Candidate side / MAVRO side / Closed won).', S('ATS 19 Settings (Closure reasons)', 'M 12 Joining & closure', 'ATS 18 Reports (Closure reasons)'), 'settings.html · reports.html', 'Side fills from the reason; reports split closures by side.'),
 ('ATS-14', 'Onboarding on hold · client BGV', 14, 'After the interview the client BGV takes time; candidate ok, interview ok, but onboarding on hold. Dates are important.', 'BGV start, expected and actual dates with hold reason; on-hold queue visible to management.', S('M 11 BGV / onboarding hold', 'ATS 14 Offers, BGV & joinings (BGV hold)', 'ATS 3 Management dashboard'), 'offers.html · management-dashboard.html', 'Days in BGV, planned DOJ, hold reason; delays report.'),
 ('ATS-15', 'What was told to client and candidate', 15, 'What we told the client and what we told the candidate should be recorded.', 'Communication log with "Told client" / "Told candidate" on every entry, also captured inside feedback and decision modals.', S('ATS 17 Communication log', 'M 13 Add communication log', 'ATS 11 Candidate profile (Communication)'), 'communication.html · candidate.html · requirement.html', 'Contact, channel, date-time, candidate, requirement and recruiter on every entry.'),
 ('ATS-16', 'Permanent and freelancers', 16, 'Both permanent and freelance hiring.', 'Engagement type on requirement and candidate; one pipeline for both.', S('ATS 6 Requirements', 'ATS 9 Candidate database', 'ATS 15 Freelancer placements'), 'requirements.html · candidates.html · placements.html', 'Permanent / Contract / Internal on requirements; Permanent / Freelance on candidates.'),
 ('ATS-17', 'PO release and timesheets', 17, 'PO release and timesheets for freelancers.', 'Client POs with validity, value and utilisation; monthly timesheets approved by the client and invoiced.', S('ATS 15 Freelancer placements (Client POs)', 'ATS 16 Timesheets', 'M 14 Add / edit PO', 'M 15 Add timesheet', 'PDF 5 Timesheet', 'PDF 6 Tax invoice'), 'placements.html · timesheets.html · PDF/Timesheet_TS-26-1101.pdf · PDF/Invoice_INV-26-0118.pdf', 'Renewal alert 30 days before PO end; billing and margin from approved timesheets.'),
 ('ATS-18', 'Who gave the candidate', 18, 'Which recruiter gave the candidate (Shikha, Lalit, etc.).', 'Sourced-by recruiter mandatory on every candidate; productivity by recruiter.', S('ATS 10 Add candidate', 'ATS 3 Management dashboard', 'ATS 18 Reports'), 'candidate-new.html · management-dashboard.html · reports.html', 'Leaderboard: sourced, submitted, interviews, offers, joined.'),
 ('ATS-19', 'Source of candidate', 19, 'Source of candidate: LinkedIn, Naukri, etc.', 'Source master; source on every candidate; source effectiveness report.', S('ATS 19 Settings (Sources)', 'ATS 18 Reports (Source effectiveness)'), 'settings.html · reports.html', 'Candidates, submissions, interviews and joins per source.'),
 ('ATS-20', 'Internal and client hiring in one ATS', 20, 'MAVRO hires for itself and for clients; no separate ATS per purpose.', '"MAVRO · Internal" is a client in the same system; the same pipeline, screens and reports.', S('ATS 4 Clients', 'ATS 3 Management dashboard (view filter)'), 'clients.html · management-dashboard.html', 'View filter All / Client / Internal on the management dashboard.'),
 ('ATS-21', 'Market ATS features', 21, 'Features found in market ATSs that are not listed above.', 'Resume parsing, duplicate check, boolean search, kanban, match score, templates, global search, notifications, tasks, role-based access.', S('ATS 10', 'ATS 9', 'ATS 8', 'M 3', 'ATS 19 (Templates, Integrations)', 'ATS 2'), 'candidate-new.html · candidates.html · requirement.html · settings.html', 'Ctrl K global search and the notification bell on every screen.'),
 ('ATS-22', 'Login, dashboards and roles', 22, 'Login, an individual dashboard and an overall dashboard.', 'Sign-in routes recruiters to My desk and heads to the management dashboard.', S('ATS 1 Sign in', 'ATS 2 Recruiter dashboard', 'ATS 3 Management dashboard', 'ATS 19 Settings (Users & roles)'), 'login.html · recruiter-dashboard.html · management-dashboard.html', 'Recruiter, Team Lead, Delivery Head and Admin rights.'),
]
cv = openpyxl.Workbook(); ws = cv.active; ws.title = 'Requirements'
ws.append(['Requirement ID', 'Workflow point', 'Step', 'Current process (As-Is)', 'Proposed solution (To-Be)', 'Status', 'Screens and documents', 'Files', 'How it is met'])
for c in COV: ws.append([c[0], c[1], c[2], c[3], c[4], 'Prototype · built', c[5], c[6], c[7]])
s2 = cv.create_sheet('Screens')
s2.append(['No.', 'Prototype', 'Type', 'Module', 'File'])
SC = [('ATS 1', 'Sign in', 'Access', 'login.html'), ('ATS 2', 'Recruiter dashboard', 'Dashboards', 'recruiter-dashboard.html'), ('ATS 3', 'Management dashboard', 'Dashboards', 'management-dashboard.html'), ('ATS 4', 'Clients', 'Clients & requirements', 'clients.html'), ('ATS 5', 'Client detail', 'Clients & requirements', 'client.html'), ('ATS 6', 'Requirements', 'Clients & requirements', 'requirements.html'), ('ATS 7', 'Create / edit requirement', 'Clients & requirements', 'requirement-new.html'), ('ATS 8', 'Requirement detail · pipeline', 'Clients & requirements', 'requirement.html'), ('ATS 9', 'Candidate database', 'Candidates', 'candidates.html'), ('ATS 10', 'Add candidate · resume parse', 'Candidates', 'candidate-new.html'), ('ATS 11', 'Candidate profile', 'Candidates', 'candidate.html'), ('ATS 12', 'Submissions tracker', 'Pipeline', 'submissions.html'), ('ATS 13', 'Interviews', 'Pipeline', 'interviews.html'), ('ATS 14', 'Offers, BGV & joinings', 'Pipeline', 'offers.html'), ('ATS 15', 'Freelancer placements', 'Freelancers', 'placements.html'), ('ATS 16', 'Timesheets', 'Freelancers', 'timesheets.html'), ('ATS 17', 'Communication log', 'Communication', 'communication.html'), ('ATS 18', 'Reports', 'Reports & admin', 'reports.html'), ('ATS 19', 'Settings', 'Reports & admin', 'settings.html')]
for x in SC: s2.append([x[0], x[1], 'Screen', x[2], 'screens/' + x[3]])
for i, (t, m) in enumerate([('Candidate preview', 'Candidates'), ('Add / edit client', 'Clients & requirements'), ('Add from database · match', 'Candidates'), ('Screening call log', 'Pipeline'), ('Submit profiles to client', 'Pipeline'), ('Client feedback', 'Pipeline'), ('Schedule interview', 'Pipeline'), ('Interview status', 'Pipeline'), ('Final decision', 'Pipeline'), ('Create / release offer', 'Pipeline'), ('BGV / onboarding hold', 'Pipeline'), ('Joining & closure', 'Pipeline'), ('Add communication log', 'Communication'), ('Add / edit PO', 'Freelancers'), ('Add timesheet', 'Freelancers'), ('Publish job', 'Clients & requirements')]):
    s2.append(['M %d' % (i + 1), t, 'Drawer' if i == 0 else 'Modal', m, 'assets/js/ats.js'])
for f in sorted(os.listdir(os.path.join(ROOT, 'PDF'))): s2.append(['PDF', f[:-4].replace('_', ' · '), 'PDF', 'Documents', 'PDF/' + f])
s3 = cv.create_sheet('Counts'); s3.append(['Item', 'Count', 'Agreed in screen planning'])
for r in [['Full screens', 19, 19], ['Modals / drawers', 16, 16], ['PDF documents', 6, '—'], ['Excel workbooks', 2, '—']]: s3.append(r)
for sh, widths in ((ws, [12, 26, 6, 46, 46, 16, 46, 40, 56]), (s2, [8, 36, 10, 22, 40]), (s3, [20, 10, 24])):
    for i, w in enumerate(widths): sh.column_dimensions[L(i + 1)].width = w
    for c in sh[1]: c.font = Font(bold=True, color=INDIGO); c.fill = HEAD
    for row in sh.iter_rows():
        for c in row: c.alignment = Alignment(wrap_text=True, vertical='top'); c.border = Border(bottom=thin)
    sh.freeze_panes = 'B2'
ws.auto_filter.ref = ws.dimensions; s2.auto_filter.ref = s2.dimensions
cv.save(os.path.join(OUT, 'MAVRO ATS - Requirement Coverage.xlsx'))
print(len(COV), 'workflow points ·', ws.max_row - 1, 'rows · tracker sheets:', ', '.join(w.title for w in wb.worksheets))

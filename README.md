# MAVRO ATS · prototype

A clickable applicant tracking system prototype for MAVRO. It is built in the MAVRO ERP visual language and covers both kinds of hiring in one system:

- MAVRO's own openings (the client "MAVRO · Internal") and openings for client companies
- Permanent and freelance/contract roles

Open `index.html` in a browser. It needs no install or server.

## What is in it

| | Count | Where |
|---|---|---|
| Screens | 19 | `screens/*.html` (sign-in, two dashboards, clients, requirements, candidates, pipeline, freelancers, communication, reports, settings) |
| Modals / drawers | 16 | `assets/js/ats.js` → `A.modals` (these open from the screens and from `index.html`) |
| PDF documents | 6 | `PDF/` (candidate profile, submission status, interview line-up, offer letter, timesheet, tax invoice) |
| Excel workbooks | 2 | `Excel/` (recruitment tracker with live formulas and dropdowns; workflow-to-screen coverage) |

Everything reads one demo data file, `assets/js/data.js`. The demo date is 02-Dec-2026.

## Rules from the MAVRO workflow built in

- **Client feedback clock.** After a submission, a reminder goes to the client on day 5. If the client hasn't responded in 7 days, the submission closes automatically, and the reason is recorded as client side.
- **Statuses.** The client feedback, interview status, final decision and joining statuses follow MAVRO's own process exactly.
- **Closure reasons.** Every closure has a reason and a side: client side, candidate side, MAVRO side or closed won.
- **BGV hold.** When the interview and candidate are both cleared but onboarding is held for the client's background check (BGV), the BGV start, expected and done dates are tracked.
- **Communication log.** It records what MAVRO told the client and what MAVRO told the candidate, separately.
- **Sourcing.** The sourced-by recruiter and the candidate source are kept on every candidate.
- **Freelancers.** Client POs, monthly timesheets, billing and margin are tracked for freelance placements.

## Regenerate the documents

```bash
cd tools/pdf-generator && npm ci && node generate.js
```

```bash
python3 tools/excel/build.py
```

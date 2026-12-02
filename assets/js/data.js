/* MAVRO ATS · prototype demo data
   One system for MAVRO's own hiring (client "MAVRO · Internal") and for client hiring,
   permanent and freelance. All names, numbers and companies are demo data. */
(function (w) {
  var D = w.AD = {};
  D.today = '2026-12-02';
  D.org = {
    name: 'MAVRO', legal: 'MAVRO', tag: 'Staffing & Recruitment',
    address: '4th Floor, Tower B, Cyber Park, Sector 39', city: 'Gurugram', state: 'Haryana', stateCode: '06',
    gstin: '06AAMCM4412K1Z6', pan: 'AAMCM4412K', email: 'hiring@mavro.app', phone: '+91 124 456 7800',
    bank: 'HDFC Bank · Sector 39 Gurugram · A/c 50200081234567 · IFSC HDFC0004521'
  };

  /* ---------- helpers */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  D.date = function (s) { if (!s) { return '—'; } var p = s.split('-'); return p[2] + '-' + MON[+p[1] - 1] + '-' + p[0]; };
  D.dateShort = function (s) { if (!s) { return '—'; } var p = s.split('-'); return p[2] + '-' + MON[+p[1] - 1]; };
  D.days = function (a, b) { return Math.round((new Date(b || D.today) - new Date(a)) / 864e5); };
  D.inr = function (n, dp) {
    dp = dp == null ? 0 : dp; var neg = n < 0; n = Math.abs(n);
    var s = n.toFixed(dp), i = s.split('.')[0], f = s.split('.')[1], last = i.slice(-3), rest = i.slice(0, -3);
    if (rest) { last = ',' + last; } rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return (neg ? '-' : '') + rest + last + (f ? '.' + f : '');
  };
  D.lpa = function (n) { return n ? (n / 1e5).toFixed(n % 1e5 ? 1 : 0) + ' LPA' : '—'; };
  D.by = function (arr, i, v) { return arr.filter(function (r) { return r[i] === v; }); };
  D.one = function (arr, v) { return arr.filter(function (r) { return r[0] === v; })[0]; };

  /* ---------- people */
  D.users = [
    ['U01', 'Shikha', 'Recruiter', 'shikha@mavro.app'],
    ['U02', 'Lalit', 'Recruiter', 'lalit@mavro.app'],
    ['U03', 'Neha', 'Recruiter', 'neha@mavro.app'],
    ['U04', 'Rohit', 'Team Lead', 'rohit@mavro.app'],
    ['U05', 'Kavita', 'Delivery Head', 'kavita@mavro.app'],
    ['U06', 'Admin', 'Administrator', 'admin@mavro.app']
  ];
  D.recruiters = ['Shikha', 'Lalit', 'Neha'];
  D.sources = ['LinkedIn', 'Naukri', 'Referral', 'Database', 'Indeed', 'Career site', 'Walk-in', 'Vendor'];

  /* ---------- masters (Settings) */
  D.stages = ['Sourced', 'Screened', 'Submitted', 'Client Shortlisted', 'Interview', 'Selected', 'Offered', 'Joined'];
  D.clientFeedback = ['Client Shortlisted', 'Client Rejected', 'On Hold', 'Feedback Pending'];
  D.interviewStatus = ['Interview Completed', 'Interview Cancelled', 'Candidate No-Show', 'Panel No-Show', 'Rescheduled', 'Interview Pending'];
  D.finalDecision = ['Selected', 'Rejected', 'On Hold', 'Feedback Pending', 'Next Round'];
  D.joinStatus = ['Joined', 'Offer Declined', 'Did Not Join', 'Joining Deferred', 'Client Cancelled Requirement'];
  D.closure = [
    ['CR-01', 'Position filled by MAVRO', 'Closed won'], ['CR-02', 'Client cancelled requirement', 'Client side'],
    ['CR-03', 'Client filled internally / other vendor', 'Client side'], ['CR-04', 'Budget revised / frozen by client', 'Client side'],
    ['CR-05', 'No client response in 7 days', 'Client side'], ['CR-06', 'Client BGV delayed onboarding', 'Client side'],
    ['CR-07', 'Candidate took counter-offer', 'Candidate side'], ['CR-08', 'Candidate did not join', 'Candidate side'],
    ['CR-09', 'Candidate not reachable', 'Candidate side'], ['CR-10', 'No suitable profiles in budget', 'MAVRO side']
  ];
  D.rules = { autoCloseDays: 7, remindDays: 5 };

  /* ---------- clients: code, name, type, industry, city, SPOC, phone, email, account manager, status, terms */
  D.clients = [
    ['C-001', 'MAVRO · Internal', 'Internal', 'Staffing', 'Gurugram', 'Kavita · Delivery Head', '+91 98110 22001', 'kavita@mavro.app', 'Kavita', 'Active', '—'],
    ['C-014', 'Northwind Fintech Pvt Ltd', 'Client', 'BFSI', 'Bengaluru', 'Ramesh Iyer · TA Lead', '+91 98450 31122', 'ramesh.iyer@northwind.example', 'Rohit', 'Active', '8.33% of CTC · 45 days'],
    ['C-021', 'Kestrel Logistics Ltd', 'Client', 'Logistics', 'Gurugram', 'Sunita Arora · HR Manager', '+91 98100 44178', 'sunita.a@kestrel.example', 'Rohit', 'Active', 'Rate card · 30 days'],
    ['C-027', 'Orbis Healthtech Pvt Ltd', 'Client', 'Healthtech', 'Pune', 'Abhay Kulkarni · Eng. Manager', '+91 98220 55190', 'abhay.k@orbis.example', 'Kavita', 'Active', '8.33% of CTC · 30 days'],
    ['C-033', 'Bluepeak Retail Ltd', 'Client', 'Retail', 'Mumbai', 'Farah Khan · HRBP', '+91 98190 66021', 'farah.k@bluepeak.example', 'Rohit', 'On hold', '7.5% of CTC · 45 days'],
    ['C-038', 'Tessera Cloud Systems', 'Client', 'IT services', 'Hyderabad', 'Kiran Reddy · Delivery Manager', '+91 98490 77310', 'kiran.r@tessera.example', 'Kavita', 'Active', 'Rate card · 30 days']
  ];

  /* ---------- requirements: id, client, title, type, positions, filled, exp, skills, budget, budget unit, location, mode, recruiters, priority, status, received, target, bill rate, pay rate */
  D.reqs = [
    ['REQ-26-0141', 'C-014', 'Senior Java Developer', 'Permanent', 3, 1, '5–8 yrs', 'Java · Spring Boot · Microservices · AWS', 2400000, 'CTC', 'Bengaluru', 'Hybrid', 'Shikha, Lalit', 'High', 'Open', '2026-11-04', '2026-12-20', 0, 0],
    ['REQ-26-0144', 'C-038', 'DevOps Engineer · 6 months', 'Contract', 2, 1, '4–7 yrs', 'Kubernetes · Terraform · Azure · CI/CD', 1450, 'per hour', 'Hyderabad', 'Remote', 'Lalit', 'High', 'Open', '2026-11-10', '2026-12-10', 1450, 1100],
    ['REQ-26-0147', 'C-001', 'Business Development Executive', 'Internal', 2, 0, '2–4 yrs', 'B2B sales · IT staffing · Client acquisition', 600000, 'CTC', 'Gurugram', 'Office', 'Neha', 'Medium', 'Open', '2026-11-12', '2026-12-31', 0, 0],
    ['REQ-26-0149', 'C-027', 'QA Automation Engineer', 'Permanent', 2, 0, '3–6 yrs', 'Selenium · Java · RestAssured · API testing', 1400000, 'CTC', 'Pune', 'Office', 'Shikha', 'Medium', 'Open', '2026-11-18', '2027-01-05', 0, 0],
    ['REQ-26-0151', 'C-021', 'SAP MM Consultant · Freelance', 'Contract', 1, 1, '8–12 yrs', 'SAP MM · S/4HANA · Procurement', 160000, 'per month', 'Gurugram', 'Hybrid', 'Lalit', 'High', 'Filled', '2026-10-06', '2026-10-31', 160000, 125000],
    ['REQ-26-0152', 'C-033', 'Data Analyst', 'Permanent', 1, 0, '2–5 yrs', 'SQL · Power BI · Python', 1000000, 'CTC', 'Mumbai', 'Office', 'Neha', 'Low', 'On Hold', '2026-11-20', '2026-12-30', 0, 0],
    ['REQ-26-0138', 'C-038', 'React Developer · 12 months', 'Contract', 2, 2, '3–6 yrs', 'React · TypeScript · Redux', 1200, 'per hour', 'Hyderabad', 'Remote', 'Lalit, Neha', 'Medium', 'Filled', '2026-09-02', '2026-09-30', 1200, 900],
    ['REQ-26-0133', 'C-021', 'HR Generalist', 'Permanent', 1, 0, '3–5 yrs', 'HR operations · Payroll · Compliance', 700000, 'CTC', 'Gurugram', 'Office', 'Neha', 'Low', 'Cancelled', '2026-09-15', '2026-10-15', 0, 0]
  ];
  D.reqClosure = { 'REQ-26-0133': ['CR-02', 'Client side', '2026-10-22', 'Kestrel froze the HR headcount for Q4'], 'REQ-26-0138': ['CR-01', 'Closed won', '2026-09-28', 'Both contractors joined'], 'REQ-26-0151': ['CR-01', 'Closed won', '2026-10-27', 'Freelancer deployed'] };

  /* ---------- candidates: id, name, phone, email, city, exp yrs, current company, current CTC, expected CTC, notice, skills, source, sourced by, engagement, added */
  D.cands = [
    ['CAN-26-0412', 'Karan Malhotra', '+91 98765 41120', 'karan.malhotra@mail.example', 'Bengaluru', 6.5, 'Zentrix Software', 1850000, 2400000, '30 days', 'Java · Spring Boot · Kafka · AWS', 'LinkedIn', 'Shikha', 'Permanent', '2026-11-06'],
    ['CAN-26-0398', 'Pooja Iyer', '+91 98450 22871', 'pooja.iyer@mail.example', 'Bengaluru', 7, 'Cobalt Systems', 2000000, 2500000, '60 days', 'Java · Microservices · Docker', 'Naukri', 'Lalit', 'Permanent', '2026-11-05'],
    ['CAN-26-0405', 'Vikram Sethi', '+91 99001 33450', 'vikram.sethi@mail.example', 'Bengaluru', 5, 'Lumen Retail Tech', 1500000, 2100000, '30 days', 'Java · Spring · Hibernate', 'Naukri', 'Shikha', 'Permanent', '2026-11-08'],
    ['CAN-26-0421', 'Ananya Rao', '+91 99860 12093', 'ananya.rao@mail.example', 'Bengaluru', 6, 'Quartz Digital', 1900000, 2300000, '15 days', 'Java · Spring Boot · GCP', 'Referral', 'Lalit', 'Permanent', '2026-11-20'],
    ['CAN-26-0402', 'Rahul Bhatia', '+91 98111 67230', 'rahul.bhatia@mail.example', 'Noida', 5.5, 'Fintrail', 1600000, 2400000, '90 days', 'Java · Struts · Oracle', 'LinkedIn', 'Shikha', 'Permanent', '2026-11-07'],
    ['CAN-26-0430', 'Sneha Kulkarni', '+91 98220 90114', 'sneha.k@mail.example', 'Pune', 5, 'Helix Labs', 1450000, 2000000, '30 days', 'Java · Spring Boot · React', 'Database', 'Shikha', 'Permanent', '2026-11-28'],
    ['CAN-26-0433', 'Deepak Yadav', '+91 98990 11872', 'deepak.y@mail.example', 'Gurugram', 6, 'Nimbus Tech', 1700000, 2300000, '45 days', 'Java · Microservices · Azure', 'Naukri', 'Lalit', 'Permanent', '2026-12-01'],
    ['CAN-26-0409', 'Imran Shaikh', '+91 98201 55432', 'imran.s@mail.example', 'Mumbai', 6, 'Arcline', 1800000, 2400000, '30 days', 'Java · Spring · Kubernetes', 'LinkedIn', 'Lalit', 'Permanent', '2026-11-09'],
    ['CAN-26-0390', 'Meera Pillai', '+91 98470 30021', 'meera.p@mail.example', 'Bengaluru', 6, 'Brightwave', 1750000, 2250000, 'Immediate', 'Java · Spring Boot · AWS', 'Naukri', 'Shikha', 'Permanent', '2026-11-05'],
    ['CAN-26-0415', 'Farhan Ali', '+91 98490 66120', 'farhan.ali@mail.example', 'Hyderabad', 5, 'Freelancer', 0, 1100, 'Immediate', 'Kubernetes · Terraform · Azure DevOps', 'LinkedIn', 'Lalit', 'Freelance', '2026-11-11'],
    ['CAN-26-0418', 'Gaurav Mehta', '+91 98660 21009', 'gaurav.m@mail.example', 'Hyderabad', 6, 'Orbit Infra', 1600000, 1150, '30 days', 'Kubernetes · Helm · AWS', 'Naukri', 'Lalit', 'Freelance', '2026-11-13'],
    ['CAN-26-0419', 'Rohan Kapoor', '+91 98102 73310', 'rohan.k@mail.example', 'Delhi', 5, 'Stackline', 1500000, 1100, '30 days', 'Terraform · Azure · Ansible', 'Vendor', 'Lalit', 'Freelance', '2026-11-13'],
    ['CAN-26-0424', 'Ritu Sharma', '+91 98711 90231', 'ritu.sharma@mail.example', 'Gurugram', 3, 'TalentBridge', 480000, 600000, '30 days', 'B2B sales · Staffing · Cold calling', 'Naukri', 'Neha', 'Permanent', '2026-11-14'],
    ['CAN-26-0426', 'Aditya Verma', '+91 98103 44129', 'aditya.v@mail.example', 'Delhi', 2.5, 'HireNest', 420000, 550000, '15 days', 'B2B sales · Lead generation', 'Referral', 'Neha', 'Permanent', '2026-11-15'],
    ['CAN-26-0427', 'Nikhil Joshi', '+91 98230 11094', 'nikhil.j@mail.example', 'Pune', 4, 'Testrite', 1050000, 1350000, '30 days', 'Selenium · Java · RestAssured', 'LinkedIn', 'Shikha', 'Permanent', '2026-11-19'],
    ['CAN-26-0429', 'Priyanka Das', '+91 98301 50662', 'priyanka.d@mail.example', 'Pune', 3.5, 'Qualiti', 900000, 1300000, '60 days', 'Selenium · Cypress · API testing', 'Naukri', 'Shikha', 'Permanent', '2026-11-22'],
    ['CAN-26-0381', 'Suresh Menon', '+91 98100 81230', 'suresh.menon@mail.example', 'Gurugram', 10, 'Freelancer', 0, 125000, 'Immediate', 'SAP MM · S/4HANA · Ariba', 'Database', 'Lalit', 'Freelance', '2026-10-07'],
    ['CAN-26-0432', 'Tanvi Shah', '+91 98201 70033', 'tanvi.shah@mail.example', 'Mumbai', 3, 'Datacraft', 700000, 1000000, '30 days', 'SQL · Power BI · Python', 'LinkedIn', 'Neha', 'Permanent', '2026-11-24'],
    ['CAN-26-0352', 'Arvind Krishnan', '+91 98490 12245', 'arvind.k@mail.example', 'Hyderabad', 5, 'Freelancer', 0, 900, 'Immediate', 'React · TypeScript · Redux', 'Naukri', 'Lalit', 'Freelance', '2026-09-04'],
    ['CAN-26-0355', 'Lata Reddy', '+91 98480 66310', 'lata.r@mail.example', 'Hyderabad', 4, 'Freelancer', 0, 900, 'Immediate', 'React · Next.js · Jest', 'LinkedIn', 'Neha', 'Freelance', '2026-09-05'],
    ['CAN-26-0360', 'Manish Gupta', '+91 98101 22781', 'manish.g@mail.example', 'Gurugram', 4, 'PeopleFirst', 560000, 700000, '30 days', 'HR operations · Payroll', 'Naukri', 'Neha', 'Permanent', '2026-09-18']
  ];

  /* ---------- applications (candidate on a requirement): id, candidate, requirement, stage, status, recruiter, updated, submitted, client feedback date */
  D.apps = [
    ['APP-1041', 'CAN-26-0412', 'REQ-26-0141', 'Interview', 'L2 scheduled · 03-Dec', 'Shikha', '2026-12-01', '2026-11-10', '2026-11-13'],
    ['APP-1042', 'CAN-26-0398', 'REQ-26-0141', 'Offered', 'Onboarding on hold · client BGV', 'Lalit', '2026-11-29', '2026-11-08', '2026-11-11'],
    ['APP-1043', 'CAN-26-0405', 'REQ-26-0141', 'Submitted', 'Feedback Pending', 'Shikha', '2026-11-24', '2026-11-24', ''],
    ['APP-1044', 'CAN-26-0421', 'REQ-26-0141', 'Submitted', 'Feedback Pending', 'Lalit', '2026-11-27', '2026-11-27', ''],
    ['APP-1045', 'CAN-26-0402', 'REQ-26-0141', 'Rejected', 'Client Rejected · notice 90 days', 'Shikha', '2026-11-14', '2026-11-10', '2026-11-14'],
    ['APP-1046', 'CAN-26-0430', 'REQ-26-0141', 'Screened', 'Screening call done · interested', 'Shikha', '2026-11-29', '', ''],
    ['APP-1047', 'CAN-26-0433', 'REQ-26-0141', 'Sourced', 'Called · awaiting resume', 'Lalit', '2026-12-01', '', ''],
    ['APP-1048', 'CAN-26-0409', 'REQ-26-0141', 'Interview', 'Candidate No-Show · L1', 'Lalit', '2026-11-26', '2026-11-12', '2026-11-15'],
    ['APP-1049', 'CAN-26-0390', 'REQ-26-0141', 'Joined', 'Joined 01-Dec', 'Shikha', '2026-12-01', '2026-11-06', '2026-11-08'],
    ['APP-1050', 'CAN-26-0415', 'REQ-26-0144', 'Joined', 'Deployed 24-Nov · PO active', 'Lalit', '2026-11-24', '2026-11-12', '2026-11-13'],
    ['APP-1051', 'CAN-26-0418', 'REQ-26-0144', 'Interview', 'Panel No-Show · rescheduled 04-Dec', 'Lalit', '2026-12-01', '2026-11-14', '2026-11-17'],
    ['APP-1052', 'CAN-26-0419', 'REQ-26-0144', 'Rejected', 'Offer Declined · counter-offer', 'Lalit', '2026-11-22', '2026-11-14', '2026-11-16'],
    ['APP-1053', 'CAN-26-0424', 'REQ-26-0147', 'Offered', 'Offer accepted · DOJ 15-Dec', 'Neha', '2026-11-28', '2026-11-16', '2026-11-17'],
    ['APP-1054', 'CAN-26-0426', 'REQ-26-0147', 'Interview', 'Interview Completed · Feedback Pending', 'Neha', '2026-12-01', '2026-11-17', '2026-11-18'],
    ['APP-1055', 'CAN-26-0427', 'REQ-26-0149', 'Client Shortlisted', 'Interview to schedule', 'Shikha', '2026-12-01', '2026-11-21', '2026-11-26'],
    ['APP-1056', 'CAN-26-0429', 'REQ-26-0149', 'Submitted', 'Feedback Pending', 'Shikha', '2026-11-30', '2026-11-30', ''],
    ['APP-1057', 'CAN-26-0381', 'REQ-26-0151', 'Joined', 'Deployed 13-Oct · PO active', 'Lalit', '2026-10-13', '2026-10-08', '2026-10-09'],
    ['APP-1058', 'CAN-26-0432', 'REQ-26-0152', 'Submitted', 'On Hold · client froze hiring', 'Neha', '2026-11-27', '2026-11-25', '2026-11-27'],
    ['APP-1059', 'CAN-26-0352', 'REQ-26-0138', 'Joined', 'Deployed 21-Sep · PO active', 'Lalit', '2026-09-21', '2026-09-08', '2026-09-10'],
    ['APP-1060', 'CAN-26-0355', 'REQ-26-0138', 'Joined', 'Deployed 21-Sep · PO active', 'Neha', '2026-09-21', '2026-09-08', '2026-09-10'],
    ['APP-1061', 'CAN-26-0360', 'REQ-26-0133', 'Rejected', 'Client Cancelled Requirement', 'Neha', '2026-10-22', '2026-09-24', '2026-09-26']
  ];

  /* ---------- interviews: id, application, round, date, time, mode, panel, status, candidate confirmed, panel confirmed */
  D.interviews = [
    ['INT-0311', 'APP-1041', 'L1 · Technical', '2026-11-18', '11:00', 'Video · Teams', 'Arun Prakash', 'Interview Completed', 'Yes', 'Yes'],
    ['INT-0334', 'APP-1041', 'L2 · Technical', '2026-12-03', '15:00', 'Video · Teams', 'Deepa Nair', 'Interview Pending', 'Yes', 'Yes'],
    ['INT-0302', 'APP-1042', 'L1 · Technical', '2026-11-14', '12:00', 'Video · Teams', 'Arun Prakash', 'Interview Completed', 'Yes', 'Yes'],
    ['INT-0315', 'APP-1042', 'L2 · Managerial', '2026-11-19', '16:00', 'Face to face', 'Ramesh Iyer', 'Interview Completed', 'Yes', 'Yes'],
    ['INT-0322', 'APP-1048', 'L1 · Technical', '2026-11-26', '10:30', 'Video · Teams', 'Arun Prakash', 'Candidate No-Show', 'Yes', 'Yes'],
    ['INT-0329', 'APP-1051', 'L1 · Technical', '2026-11-28', '14:00', 'Video · Meet', 'Kiran Reddy', 'Panel No-Show', 'Yes', 'No'],
    ['INT-0336', 'APP-1051', 'L1 · Technical', '2026-12-04', '14:00', 'Video · Meet', 'Kiran Reddy', 'Rescheduled', 'Yes', 'Pending'],
    ['INT-0331', 'APP-1054', 'L1 · Founder round', '2026-11-30', '11:30', 'Face to face', 'Kavita', 'Interview Completed', 'Yes', 'Yes'],
    ['INT-0337', 'APP-1055', 'L1 · Technical', '2026-12-05', '11:00', 'Video · Zoom', 'Abhay Kulkarni', 'Interview Pending', 'Pending', 'Yes'],
    ['INT-0325', 'APP-1053', 'L2 · HR', '2026-11-25', '17:00', 'Phone', 'Kavita', 'Interview Completed', 'Yes', 'Yes'],
    ['INT-0306', 'APP-1049', 'L2 · Managerial', '2026-11-12', '15:00', 'Face to face', 'Ramesh Iyer', 'Interview Completed', 'Yes', 'Yes']
  ];

  /* ---------- offers and joining: application, offered CTC / rate, offer released, DOJ, BGV status, BGV start, BGV expected, BGV done, joining status, note */
  D.offers = [
    ['APP-1042', 2350000, '2026-11-22', '2026-12-08', 'On hold · client BGV', '2026-11-24', '2026-12-05', '', 'Onboarding on hold', 'Interview ok, candidate ok · BGV vendor waiting on previous-employer check'],
    ['APP-1049', 2200000, '2026-11-14', '2026-12-01', 'Clear', '2026-11-15', '2026-11-25', '2026-11-24', 'Joined', 'Joined on 01-Dec, closure confirmed by client'],
    ['APP-1053', 580000, '2026-11-26', '2026-12-15', 'In progress', '2026-11-27', '2026-12-08', '', 'Offer accepted', 'Serving notice · resignation accepted 28-Nov'],
    ['APP-1050', 1450, '2026-11-18', '2026-11-24', 'Clear', '2026-11-18', '2026-11-22', '2026-11-21', 'Joined', 'Contract 6 months · PO PO-TCS-2611'],
    ['APP-1052', 1450, '2026-11-19', '2026-11-28', '—', '', '', '', 'Offer Declined', 'Took counter-offer from current employer'],
    ['APP-1057', 160000, '2026-10-09', '2026-10-13', 'Clear', '2026-10-09', '2026-10-12', '2026-10-12', 'Joined', 'Freelance · monthly timesheet']
  ];

  /* ---------- freelancer placements: id, candidate, requirement, client, start, end, bill rate, pay rate, unit, PO, status */
  D.placements = [
    ['PLC-0021', 'CAN-26-0352', 'REQ-26-0138', 'C-038', '2026-09-21', '2027-09-20', 1200, 900, 'hour', 'PO-TCS-2609', 'Active'],
    ['PLC-0022', 'CAN-26-0355', 'REQ-26-0138', 'C-038', '2026-09-21', '2027-09-20', 1200, 900, 'hour', 'PO-TCS-2609', 'Active'],
    ['PLC-0024', 'CAN-26-0381', 'REQ-26-0151', 'C-021', '2026-10-13', '2027-01-12', 160000, 125000, 'month', 'KL/PO/26/1184', 'Active'],
    ['PLC-0026', 'CAN-26-0415', 'REQ-26-0144', 'C-038', '2026-11-24', '2027-05-23', 1450, 1100, 'hour', 'PO-TCS-2611', 'Active']
  ];
  /* ---------- client POs: PO no, client, requirement, value, start, end, PO released on, billed, status */
  D.pos = [
    ['PO-TCS-2609', 'C-038', 'REQ-26-0138', 9984000, '2026-09-21', '2027-09-20', '2026-09-18', 2400000, 'Active'],
    ['KL/PO/26/1184', 'C-021', 'REQ-26-0151', 480000, '2026-10-13', '2027-01-12', '2026-10-10', 160000, 'Renewal due'],
    ['PO-TCS-2611', 'C-038', 'REQ-26-0144', 1508000, '2026-11-24', '2027-05-23', '2026-11-21', 0, 'Active'],
    ['PO-TCS-2612', 'C-038', 'REQ-26-0144', 0, '', '', '', 0, 'Awaiting PO']
  ];
  /* ---------- timesheets: id, placement, period, units, status, submitted, approved by, approved on */
  D.timesheets = [
    ['TS-26-1101', 'PLC-0021', 'Nov-2026', 168, 'Approved', '2026-11-30', 'Kiran Reddy', '2026-12-01'],
    ['TS-26-1102', 'PLC-0022', 'Nov-2026', 160, 'Submitted', '2026-11-30', '', ''],
    ['TS-26-1103', 'PLC-0024', 'Nov-2026', 21, 'Approved', '2026-11-29', 'Sunita Arora', '2026-11-30'],
    ['TS-26-1104', 'PLC-0026', 'Nov-2026', 40, 'Draft', '', '', ''],
    ['TS-26-1001', 'PLC-0021', 'Oct-2026', 176, 'Invoiced', '2026-10-31', 'Kiran Reddy', '2026-11-02'],
    ['TS-26-1002', 'PLC-0022', 'Oct-2026', 172, 'Invoiced', '2026-10-31', 'Kiran Reddy', '2026-11-02'],
    ['TS-26-1003', 'PLC-0024', 'Oct-2026', 14, 'Invoiced', '2026-10-31', 'Sunita Arora', '2026-11-03']
  ];
  /* week grid for the open timesheet: day, hours, task */
  D.tsWeek = [['Mon 23-Nov', 0, 'Not started'], ['Tue 24-Nov', 8, 'Onboarding · access setup'], ['Wed 25-Nov', 8, 'AKS cluster audit'], ['Thu 26-Nov', 8, 'Terraform modules'], ['Fri 27-Nov', 8, 'CI/CD pipeline · Azure DevOps'], ['Sat 28-Nov', 0, ''], ['Sun 29-Nov', 0, ''], ['Mon 30-Nov', 8, 'Helm charts review']];

  /* ---------- communication log: when, party, contact, channel, candidate, requirement, what was said, by */
  D.comms = [
    ['2026-12-01 18:10', 'Candidate', 'Karan Malhotra', 'WhatsApp', 'CAN-26-0412', 'REQ-26-0141', 'Confirmed L2 on 03-Dec 3 PM, shared Teams link and panel name. Asked to keep laptop charged and ID ready.', 'Shikha'],
    ['2026-12-01 17:40', 'Client', 'Ramesh Iyer', 'Email', 'CAN-26-0412', 'REQ-26-0141', 'Requested L2 slot with Deepa Nair; client confirmed 03-Dec 3 PM.', 'Shikha'],
    ['2026-11-29 12:20', 'Client', 'Ramesh Iyer', 'Call', 'CAN-26-0398', 'REQ-26-0141', 'Client says BGV vendor still waiting on previous-employer check. Onboarding on hold; new expected date 05-Dec.', 'Lalit'],
    ['2026-11-29 12:45', 'Candidate', 'Pooja Iyer', 'Call', 'CAN-26-0398', 'REQ-26-0141', 'Told candidate the offer stands; joining moves after BGV clears. Asked her not to resign from current role before written DOJ.', 'Lalit'],
    ['2026-11-28 10:05', 'Client', 'Ramesh Iyer', 'Email', 'CAN-26-0405', 'REQ-26-0141', 'Reminder: feedback pending on Vikram Sethi (submitted 24-Nov). Auto-closes on 01-Dec if no response.', 'Shikha'],
    ['2026-11-26 11:15', 'Candidate', 'Imran Shaikh', 'Call', 'CAN-26-0409', 'REQ-26-0141', 'Did not join L1 at 10:30, phone off. Reached at 11:15, says family emergency; asked to reschedule.', 'Lalit'],
    ['2026-11-26 11:40', 'Client', 'Ramesh Iyer', 'Email', 'CAN-26-0409', 'REQ-26-0141', 'Informed candidate no-show with reason; requested one reschedule. Client to confirm.', 'Lalit'],
    ['2026-11-28 14:20', 'Client', 'Kiran Reddy', 'Call', 'CAN-26-0418', 'REQ-26-0144', 'Panel did not join at 2 PM. Client apologised; rescheduled to 04-Dec 2 PM.', 'Lalit'],
    ['2026-11-28 14:35', 'Candidate', 'Gaurav Mehta', 'WhatsApp', 'CAN-26-0418', 'REQ-26-0144', 'Apologised for the panel no-show; new slot 04-Dec 2 PM, same link.', 'Lalit'],
    ['2026-11-26 16:00', 'Candidate', 'Ritu Sharma', 'Email', 'CAN-26-0424', 'REQ-26-0147', 'Offer letter shared · ₹5.8 LPA · DOJ 15-Dec. Candidate accepted on call.', 'Neha'],
    ['2026-11-26 09:30', 'Client', 'Abhay Kulkarni', 'Email', 'CAN-26-0427', 'REQ-26-0149', 'Client shortlisted Nikhil Joshi; asked for 5-Dec slots.', 'Shikha'],
    ['2026-11-27 15:10', 'Client', 'Farah Khan', 'Call', 'CAN-26-0432', 'REQ-26-0152', 'Bluepeak froze hiring till January budget review. Requirement on hold.', 'Neha'],
    ['2026-11-22 13:00', 'Candidate', 'Rohan Kapoor', 'Call', 'CAN-26-0419', 'REQ-26-0144', 'Candidate declined, current employer matched rate. Closure reason: counter-offer (candidate side).', 'Lalit']
  ];

  /* ---------- featured candidate timeline (Karan Malhotra) */
  D.timeline = [
    ['2026-11-06 10:12', 'Added from LinkedIn · resume parsed', 'Shikha'],
    ['2026-11-06 10:40', 'Screening call · interested, notice 30 days, expects ₹24 LPA', 'Shikha'],
    ['2026-11-10 16:05', 'Submitted to Northwind Fintech on REQ-26-0141', 'Shikha'],
    ['2026-11-13 11:30', 'Client feedback · Client Shortlisted', 'Shikha'],
    ['2026-11-14 12:00', 'Interview scheduled · L1 Technical 18-Nov 11:00', 'Shikha'],
    ['2026-11-18 12:15', 'Interview status · Interview Completed', 'Shikha'],
    ['2026-11-20 09:45', 'Final decision · Next Round', 'Shikha'],
    ['2026-12-01 17:40', 'Interview scheduled · L2 Technical 03-Dec 15:00', 'Shikha']
  ];

  /* ---------- tasks and notifications */
  D.tasks = [
    ['Follow up Karan Malhotra before L2 (03-Dec 3 PM)', 'Today', 'Shikha', 'APP-1041'],
    ['Vikram Sethi · client feedback 8 days · mark closed or escalate', 'Overdue', 'Shikha', 'APP-1043'],
    ['Collect Nikhil Joshi availability for 05-Dec', 'Today', 'Shikha', 'APP-1055'],
    ['Sneha Kulkarni · submit to Northwind', 'Today', 'Shikha', 'APP-1046'],
    ['Priyanka Das · feedback due 07-Dec', 'Upcoming', 'Shikha', 'APP-1056'],
    ['Pooja Iyer · chase BGV status with Ramesh', 'Today', 'Lalit', 'APP-1042'],
    ['Ananya Rao · feedback day 5 reminder', 'Today', 'Lalit', 'APP-1044'],
    ['Lata Reddy · November timesheet approval', 'Today', 'Neha', 'TS-26-1102']
  ];
  D.notes = [
    ['warn', 'Vikram Sethi auto-closed · no client response in 7 days', '2h'],
    ['info', 'Ramesh Iyer confirmed L2 for Karan Malhotra · 03-Dec 3 PM', '18h'],
    ['err', 'PO KL/PO/26/1184 ends 12-Jan · renewal due', '1d'],
    ['ok', 'Meera Pillai joined Northwind Fintech', '1d'],
    ['warn', 'Pooja Iyer · onboarding on hold for client BGV', '3d']
  ];

  /* ---------- lookups */
  D.client = function (c) { return D.one(D.clients, c); };
  D.req = function (r) { return D.one(D.reqs, r); };
  D.cand = function (c) { return D.one(D.cands, c); };
  D.app = function (a) { return D.one(D.apps, a); };
  D.offer = function (a) { return D.one(D.offers, a); };
  D.appsOf = function (c) { return D.by(D.apps, 1, c); };
  D.subStatus = function (a) {
    if (!a[7]) { return null; }
    if (a[8]) { return { s: a[4].indexOf('On Hold') >= 0 ? 'On Hold' : a[3] === 'Rejected' && /Client Rejected/.test(a[4]) ? 'Client Rejected' : 'Client Shortlisted', d: D.days(a[7], a[8]) }; }
    var d = D.days(a[7]);
    return { s: d >= D.rules.autoCloseDays ? 'Closed · no response' : d >= D.rules.remindDays ? 'Reminder due' : 'Feedback Pending', d: d };
  };
  D.fmtBudget = function (r) { return r[9] === 'CTC' ? '₹' + D.lpa(r[8]) : '₹' + D.inr(r[8]) + ' ' + r[9]; };
})(window);

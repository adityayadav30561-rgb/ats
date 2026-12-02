/* MAVRO ATS · prototype framework on the MAVRO ERP look (erp.css + ats.css).
   A.page() draws the fixed frame: top bar (brand · all screens · screen code · global search ·
   notifications · user) · title bar (title, chip, stage flow, actions) · work area · status line.
   Lists, grids, tabs, tiles and the 16 workflow modals are built from small definitions. */
(function (w) {
  const D = w.AD, doc = document, A = w.A = {};
  const esc = A.esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const root = () => doc.body.getAttribute('data-root') === '1' ? '' : '../';
  A.href = (p) => root() + (p.indexOf('.pdf') > 0 || p.indexOf('.xlsx') > 0 || p === 'index.html' ? '' : 'screens/') + p;
  A.q = (k) => new URLSearchParams(location.search).get(k);
  A.$ = (id) => doc.getElementById(id);
  A.initials = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('');

  /* ---------- session user (per-viewer convenience only) */
  A.user = function () {
    let u = null; try { u = JSON.parse(localStorage.getItem('mavro-ats-user')); } catch (e) { u = null; }
    return u || { name: 'Shikha', role: 'Recruiter' };
  };
  A.setUser = function (name, role) { try { localStorage.setItem('mavro-ats-user', JSON.stringify({ name, role })); } catch (e) { /* private mode */ } };

  /* ---------- tones */
  A.tone = function (s) {
    s = String(s || '');
    if (/No-Show|Rejected|Declined|Cancelled|Did Not Join|no response|Overdue|Expired|Discrepancy|Lost|Closed$/i.test(s)) { return 'err'; }
    if (/Joined|Selected|Shortlisted|Approved|Active|Clear|Completed|accepted|Filled|Invoiced|Deployed|Closed won|Yes|Published|Done|Won/i.test(s)) { return 'ok'; }
    if (/Pending|Hold|Reminder|Rescheduled|Submitted|Renewal|progress|Deferred|Awaiting|Draft|Medium|Today|Negotiat|Due/i.test(s)) { return 'warn'; }
    return 'info';
  };
  A.dot = (s) => '<span class="dot ' + A.tone(s) + '"></span>' + esc(s);
  A.pill = (s, t) => '<span class="pill ' + (t || A.tone(s)) + '">' + esc(s) + '</span>';
  A.chip = (s, t) => '<span class="chip ' + (t || A.tone(s)) + '">' + esc(s) + '</span>';
  A.link = (text, href) => '<a href="' + A.href(href) + '">' + esc(text) + '</a>';
  A.candLink = (id) => { const c = D.cand(id); return c ? A.link(c[1], 'candidate.html?id=' + id) : esc(id); };
  A.reqLink = (id, full) => { const r = D.req(id); return r ? A.link(full ? r[2] : id, 'requirement.html?id=' + id) : esc(id); };
  A.clientName = (code) => (D.client(code) || [0, code])[1];
  A.daysCell = function (d, warnAt, errAt) {
    if (d == null) { return '—'; }
    const t = d >= (errAt || D.rules.autoCloseDays) ? 'err' : d >= (warnAt || D.rules.remindDays) ? 'warn' : 'ok';
    return '<span class="days ' + t + '">' + d + 'd</span>';
  };

  /* ---------- building blocks */
  A.grid = function (o) {
    const cols = o.cols, sel = o.select;
    const head = '<tr>' + (sel ? '<th class="cb"><input type="checkbox" data-all></th>' : '<th class="ln">#</th>') + cols.map((c) => '<th' + (c.num ? ' class="r"' : '') + (c.w ? ' style="width:' + c.w + '"' : '') + '>' + esc(c.h) + '</th>').join('') + '</tr>';
    const body = (o.rows || []).map(function (r, i) {
      const href = o.href ? o.href(r, i) : null, key = o.key ? o.key(r, i) : '';
      const cells = o.map ? o.map(r, i) : r;
      return '<tr' + (href ? ' data-href="' + A.href(href) + '"' : '') + (key ? ' data-key="' + esc(key) + '"' : '') + (o.rowClass ? ' class="' + (o.rowClass(r, i) || '') + '"' : '') + '>' +
        (sel ? '<td class="cb"><input type="checkbox"></td>' : '<td class="ln">' + (i + 1) + '</td>') +
        cells.map(function (v, j) {
          const c = cols[j] || {};
          const cls = [c.num ? 'r num' : '', c.mono ? 'mono' : '', c.wrap ? 'wrap' : ''].join(' ').trim();
          return '<td' + (cls ? ' class="' + cls + '"' : '') + '>' + (c.html ? (v == null ? '' : v) : esc(v)) + '</td>';
        }).join('') + '</tr>';
    }).join('');
    const tot = o.tot ? '<tr class="tot"><td></td>' + o.tot.map((v, j) => '<td class="' + ((cols[j] || {}).num ? 'r num' : '') + '">' + (v == null ? '' : v) + '</td>').join('') + '</tr>' : '';
    return '<div class="grid"' + (o.id ? ' id="' + o.id + '"' : '') + '><table class="g' + (o.fit ? ' fit' : '') + '"><thead>' + head + '</thead><tbody>' + body + tot + '</tbody></table></div>';
  };
  A.kv = (pairs) => '<dl class="kv">' + pairs.map((p) => p === '-' ? '<div class="line"></div>' : '<dt>' + esc(p[0]) + '</dt><dd' + (p[2] ? ' class="b"' : '') + '>' + (p[3] ? p[1] : esc(p[1])) + '</dd>').join('') + '</dl>';
  A.summary = (tiles) => '<dl class="summary" style="--cols:' + tiles.length + '">' + tiles.map((t) => '<div' + (t[2] ? ' class="grand"' : '') + '><dt>' + esc(t[0]) + '</dt><dd>' + t[1] + '</dd></div>').join('') + '</dl>';
  A.panel = (title, body, o) => { o = o || {}; return '<section class="panel' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + (title ? '<div class="sec">' + title + (o.n != null ? ' <span class="n">' + o.n + '</span>' : '') + '<span class="sp"></span>' + (o.right || '') + '</div>' : '') + body + '</section>'; };
  A.bars = (rows, max) => { max = max || Math.max.apply(null, rows.map((r) => r[1])) || 1; return '<div class="bars">' + rows.map((r) => '<div class="bar"><span>' + esc(r[0]) + '</span><span class="t"><i class="' + (r[3] || '') + '" style="width:' + Math.max(2, r[1] / max * 100) + '%"></i></span><b>' + (r[2] != null ? r[2] : r[1]) + '</b></div>').join('') + '</div>'; };
  A.tabs = function (tabs, id) {
    id = id || 'tb';
    return '<section class="panel tabbed" id="' + id + '"><div class="tabs" role="tablist">' + tabs.map((t, i) => '<button class="tab" role="tab" type="button" data-tab="' + i + '" aria-selected="' + (i === 0) + '">' + esc(t.t) + (t.n != null ? ' <span class="pill">' + t.n + '</span>' : '') + '</button>').join('') + (tabs.right ? '<span style="flex:1"></span>' + tabs.right : '') + '</div>' +
      tabs.map((t, i) => '<div class="tabpane' + (i === 0 ? ' on' : '') + '" data-pane="' + i + '">' + t.html + '</div>').join('') + '</section>';
  };
  function bindTabs() {
    doc.querySelectorAll('.tabbed').forEach(function (s) {
      s.querySelectorAll(':scope > .tabs .tab').forEach(function (b) {
        b.addEventListener('click', function () {
          s.querySelectorAll(':scope > .tabs .tab').forEach((x) => x.setAttribute('aria-selected', x === b));
          s.querySelectorAll(':scope > .tabpane').forEach((p) => p.classList.toggle('on', p.getAttribute('data-pane') === b.getAttribute('data-tab')));
        });
      });
    });
    const want = A.q('tab');
    if (want) { const b = [].find.call(doc.querySelectorAll('.tab'), (x) => x.textContent.trim().toLowerCase().indexOf(want.toLowerCase()) === 0); if (b) { b.click(); } }
  }

  /* fields: { l, id, v, req, opts, type: date|time|textarea|file|radio|check|num, ro, mono, w, full, ph } */
  A.field = function (f) {
    if (f.g) { return ''; }
    const id = f.id || 'f' + Math.random().toString(36).slice(2, 8);
    let ctl;
    if (f.ro) { ctl = '<div class="ro' + (f.mono ? ' mono' : '') + '" id="' + id + '">' + esc(f.v) + '</div>'; }
    else if (f.type === 'textarea') { ctl = '<textarea id="' + id + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + '>' + esc(f.v || '') + '</textarea>'; }
    else if (f.type === 'radio' || f.type === 'check') {
      ctl = '<div class="opts" id="' + id + '">' + f.opts.map((o) => '<label><input type="' + f.type.replace('check', 'checkbox') + '" name="' + id + '" value="' + esc(o) + '"' + ((Array.isArray(f.v) ? f.v.indexOf(o) >= 0 : f.v === o) ? ' checked' : '') + '>' + esc(o) + '</label>').join('') + '</div>';
    } else if (f.opts) { ctl = '<select id="' + id + '"><option value=""></option>' + f.opts.map((o) => '<option' + (o === f.v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>'; }
    else { ctl = '<input id="' + id + '" type="' + (f.type === 'num' ? 'text' : f.type || 'text') + '"' + (f.type === 'num' ? ' class="num"' : f.mono ? ' class="mono"' : '') + (f.type === 'file' ? '' : ' value="' + esc(f.v == null ? '' : f.v) + '"') + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + '>'; }
    return '<div class="f' + (f.w ? ' w' + f.w : '') + (f.full ? ' full' : '') + '"><label' + (f.req ? ' class="req"' : '') + ' for="' + id + '">' + esc(f.l) + '</label>' + ctl + '</div>';
  };
  A.form = (fields, cols) => '<div class="form" style="--cols:' + (cols || 4) + '">' + fields.map(A.field).join('') + '</div>';
  /* grouped header form: [{ g: 'Title', cols, fs: [fields] }] */
  A.groups = (gs) => '<div class="fgroups" style="--cols:' + gs.length + '">' + gs.map((g) => '<div class="fg"><div class="gt">' + esc(g.g) + '</div>' + A.form(g.fs, g.cols || 2) + '</div>').join('') + '</div>';
  A.val = function (id) {
    const el = A.$(id); if (!el) { return ''; }
    if (el.classList.contains('opts')) { return [].filter.call(el.querySelectorAll('input'), (i) => i.checked).map((i) => i.value).join(', '); }
    return el.value != null ? el.value : el.textContent;
  };

  /* ---------- status line */
  A.msg = function (t, tone) { const m = A.$('msg'); if (m) { m.className = 'msg ' + (tone || ''); m.innerHTML = (tone === 'ok' ? '✓ ' : tone === 'err' ? '✕ ' : '') + esc(t); } };

  /* ---------- page frame */
  A.page = function (def) {
    const u = A.user(); const user = def.user || u.name, role = def.role || u.role;
    doc.title = def.title + ' · MAVRO ATS';
    const acts = (def.actions || []).map((a, i) => '<button class="btn' + (a.pri ? ' pri' : '') + '" type="button" data-act="' + i + '">' + esc(a.label) + '</button>').join('');
    const flow = def.flow ? '<div class="flow">' + def.flow.map((s, i) => (i ? '<i>›</i>' : '') + '<span class="' + (i < def.at ? 'done' : i === def.at ? 'now' : '') + '">' + esc(s) + '</span>').join('') + '</div>' : '';
    doc.body.innerHTML = '<div class="erp">' +
      '<header class="top"><span class="brand"><b>M</b>MAVRO <small>ATS</small></span>' +
      '<a class="back" href="' + A.href('index.html') + '">‹ All screens</a>' +
      '<span class="crumb"><span class="code">' + esc(def.code) + '</span><span class="name">' + esc(def.crumb || def.title) + '</span></span>' +
      '<span class="sp"></span>' +
      '<label class="cmd" id="gs"><label>SEARCH</label><input placeholder="Candidate, job or client" readonly><kbd>Ctrl K</kbd></label>' +
      '<button class="bell" type="button" id="bell" aria-label="Notifications"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><i>' + D.notes.length + '</i></button>' +
      '<span class="who"><span>' + esc(user) + '</span><em>' + esc(role) + '</em><em>' + D.date(D.today) + '</em><a class="out" href="' + A.href('login.html') + '">Sign out</a></span></header>' +
      '<div class="docbar"><h1>' + esc(def.title) + '</h1>' + (def.no ? '<span class="docno">' + esc(def.no) + '</span>' : '') + (def.chip ? A.chip(def.chip[0], def.chip[1]) : '') + flow + '<span class="sp"></span><div class="acts">' + acts + '</div></div>' +
      '<main class="work' + (def.scroll ? ' scroll' : '') + '">' + def.body + '</main>' +
      '<div class="status"><span class="msg" id="msg">' + esc(def.hint || '') + '</span><span class="sp"></span><span class="meta">' + esc(def.meta || '') + '</span></div></div>';
    (def.actions || []).forEach(function (a, i) {
      doc.querySelector('[data-act="' + i + '"]').addEventListener('click', function () {
        if (typeof a.on === 'string') { A.open(a.on, a.ctx || def.ctx || {}); } else if (a.href) { location.href = A.href(a.href); } else if (a.on) { a.on(); }
      });
    });
    A.$('gs').addEventListener('click', A.search);
    A.$('bell').addEventListener('click', A.bell);
    doc.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); A.search(); } });
    bindTabs(); A.bindGrids();
    doc.querySelectorAll('[data-modal]').forEach((b) => b.addEventListener('click', function (e) { e.stopPropagation(); A.open(b.getAttribute('data-modal'), JSON.parse(b.getAttribute('data-ctx') || '{}')); }));
    if (def.after) { def.after(); }
  };
  A.btn = (label, modal, ctx, pri) => '<button class="btn' + (pri ? ' pri' : '') + '" type="button" data-modal="' + modal + '" data-ctx=\'' + JSON.stringify(ctx || {}) + '\'>' + esc(label) + '</button>';

  /* rows: click selects, double click (or Enter) opens; select-all checkbox */
  A.bindGrids = function () {
    doc.querySelectorAll('.g tbody tr').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('a, input, button, select')) { return; }
        tr.parentElement.querySelectorAll('tr.cur').forEach((r) => r.classList.remove('cur')); tr.classList.add('cur');
        if (tr.getAttribute('data-href')) { location.href = tr.getAttribute('data-href'); }
      });
    });
    doc.querySelectorAll('[data-all]').forEach((c) => c.addEventListener('change', () => c.closest('table').querySelectorAll('tbody input[type=checkbox]').forEach((x) => { if (!x.closest('tr').classList.contains('hidden')) { x.checked = c.checked; } })));
  };

  /* list screens: search + filters + count above a grid */
  A.listBar = function (o) {
    return '<div class="scan"><label for="rgq">Search</label><input id="rgq" placeholder="' + esc(o.ph || 'Search') + '">' +
      (o.filters || []).map((f, i) => '<label for="fl' + i + '">' + esc(f.l) + '</label><select class="flt" id="fl' + i + '"><option value="">All</option>' + f.opts.map((x) => '<option>' + esc(x) + '</option>').join('') + '</select>').join('') +
      '<span class="exp" id="cnt"></span>' + (o.right ? '<span style="margin-left:auto;display:flex;gap:8px">' + o.right + '</span>' : '') + '</div>';
  };
  A.bindList = function (o) {
    const rows = [].slice.call(doc.querySelectorAll((o.scope || '') + ' .g tbody tr'));
    function run() {
      const q = A.$('rgq').value.trim().toLowerCase();
      const fv = (o.filters || []).map((f, i) => A.$('fl' + i).value);
      const vis = rows.filter(function (tr) {
        const txt = tr.textContent.toLowerCase();
        const ok = (!q || txt.indexOf(q) >= 0) && fv.every((v, i) => !v || (o.filters[i].test ? o.filters[i].test(tr, v) : tr.children[o.filters[i].col + 1].textContent.indexOf(v) >= 0));
        tr.classList.toggle('hidden', !ok); return ok;
      });
      A.$('cnt').textContent = o.count ? o.count(vis) : vis.length + ' of ' + rows.length;
    }
    A.$('rgq').addEventListener('input', run);
    (o.filters || []).forEach((f, i) => A.$('fl' + i).addEventListener('change', run));
    run();
  };

  /* ---------- popups */
  function pop(html, cls) {
    const p = doc.createElement('div'); p.className = 'pop'; p.innerHTML = '<div class="box ' + (cls || '') + '">' + html + '</div>';
    doc.body.appendChild(p);
    const close = () => p.remove();
    p.addEventListener('mousedown', (e) => { if (e.target === p) { close(); } });
    p.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); } });
    p.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
    return { el: p, close };
  }
  A.search = function () {
    const P = pop('<div class="hd">Search<input id="gq" placeholder="Name, skill, requirement, client, phone…" autocomplete="off"><button class="x" data-close>✕</button></div><div class="bd" id="gr"></div><div class="ft"><span>Candidates · requirements · clients</span><span>Esc to close</span></div>');
    const items = [].concat(
      D.cands.map((c) => ['Candidate', c[1], c[0] + ' · ' + c[10] + ' · ' + c[4], 'candidate.html?id=' + c[0], c.join(' ')]),
      D.reqs.map((r) => ['Requirement', r[2], r[0] + ' · ' + A.clientName(r[1]) + ' · ' + r[14], 'requirement.html?id=' + r[0], r.join(' ') + A.clientName(r[1])]),
      D.clients.map((c) => ['Client', c[1], c[0] + ' · ' + c[4] + ' · ' + c[5], 'client.html?id=' + c[0], c.join(' ')]));
    function draw() {
      const q = A.$('gq').value.trim().toLowerCase();
      const hit = items.filter((i) => !q || i[4].toLowerCase().indexOf(q) >= 0).slice(0, 14);
      A.$('gr').innerHTML = '<table class="g"><tbody>' + hit.map((i) => '<tr data-href="' + A.href(i[3]) + '"><td style="width:110px">' + A.pill(i[0], 'info') + '</td><td><b>' + esc(i[1]) + '</b></td><td class="muted">' + esc(i[2]) + '</td></tr>').join('') + '</tbody></table>';
      A.$('gr').querySelectorAll('tr').forEach((tr) => tr.addEventListener('click', () => { location.href = tr.getAttribute('data-href'); }));
    }
    A.$('gq').addEventListener('input', draw);
    A.$('gq').addEventListener('keydown', (e) => { if (e.key === 'Enter') { const t = A.$('gr').querySelector('tr'); if (t) { location.href = t.getAttribute('data-href'); } } });
    draw(); A.$('gq').focus();
  };
  A.bell = function () {
    const old = doc.querySelector('.dd'); if (old) { old.remove(); return; }
    const d = doc.createElement('div'); d.className = 'dd';
    d.innerHTML = '<div class="hd">Notifications<span class="sp"></span><a href="' + A.href('recruiter-dashboard.html') + '">My tasks</a></div>' + D.notes.map((n) => '<div class="it"><span class="dot ' + n[0] + '"></span><span>' + esc(n[1]) + '</span><em>' + n[2] + '</em></div>').join('');
    doc.body.appendChild(d);
    setTimeout(() => doc.addEventListener('mousedown', function h(e) { if (!d.contains(e.target)) { d.remove(); doc.removeEventListener('mousedown', h); } }), 0);
  };
  A.confirm = function (title, body, yes) {
    const P = pop('<div class="hd">' + esc(title) + '</div><div class="bd" style="padding:14px 16px">' + body + '</div><div class="ft"><span class="sp"></span><button class="btn" data-close>Cancel</button><button class="btn pri" data-yes>Confirm</button></div>', 'mf sm');
    P.el.querySelector('[data-yes]').addEventListener('click', () => { P.close(); yes(); });
  };

  /* ---------- the 16 workflow modals */
  const today = D.today;
  function ctxApp(c) { const a = D.app(c.app || 'APP-1041'); const cd = D.cand(a[1]), r = D.req(a[2]); return { a, cd, r, cl: D.client(r[1]) }; }
  const M = A.modals = {
    preview: { drawer: 1, title: 'Candidate preview', html: function (c) {
      const cd = D.cand(c.cand || 'CAN-26-0412'), apps = D.appsOf(cd[0]);
      return '<div class="phead" style="grid-template-columns:auto 1fr"><div class="av">' + A.initials(cd[1]) + '</div><div><h2>' + esc(cd[1]) + '</h2><div class="sub">' + esc(cd[10]) + '</div></div></div>' +
        A.kv([['Candidate', cd[0]], ['Experience', cd[5] + ' yrs'], ['Current company', cd[6]], ['Current CTC', cd[7] ? '₹' + D.lpa(cd[7]) : 'Freelancer'], ['Expected', cd[14] && cd[13] === 'Freelance' ? '₹' + D.inr(cd[8]) + (cd[8] > 10000 ? ' / month' : ' / hour') : '₹' + D.lpa(cd[8])], ['Notice period', cd[9]], ['Location', cd[4]], '-', ['Source', cd[11]], ['Sourced by', cd[12], 1], ['Engagement', cd[13]], ['Phone', cd[2]], ['Email', cd[3]]]) +
        '<div class="sec">Applications <span class="n">' + apps.length + '</span></div>' +
        '<ul class="list">' + apps.map((a) => '<li><span class="sp">' + A.reqLink(a[2]) + ' · ' + esc(D.req(a[2])[2]) + '</span>' + A.pill(a[3]) + '</li>').join('') + '</ul>';
    }, foot: (c) => '<a class="btn pri" href="' + A.href('candidate.html?id=' + (c.cand || 'CAN-26-0412')) + '">Open profile</a>' + A.btn('Log call', 'comm', { cand: c.cand }) + A.btn('Screening call', 'screen', { cand: c.cand }) },

    client: { title: 'Add client', sm: 0, fields: () => [
      { l: 'Client name', req: 1, w: 2, id: 'm_nm' }, { l: 'Type', opts: ['Client', 'Internal'], v: 'Client', req: 1 }, { l: 'Industry', opts: ['BFSI', 'IT services', 'Healthtech', 'Logistics', 'Retail', 'Manufacturing'] },
      { l: 'City', req: 1 }, { l: 'GSTIN', mono: 1 }, { l: 'Account manager', opts: ['Rohit', 'Kavita'], req: 1 }, { l: 'Status', opts: ['Active', 'On hold', 'Inactive'], v: 'Active' },
      { l: 'SPOC name', req: 1 }, { l: 'SPOC designation' }, { l: 'Phone', mono: 1 }, { l: 'Email', req: 1 },
      { l: 'Commercials', opts: ['8.33% of CTC', '7.5% of CTC', 'Rate card (contract)', 'Fixed fee'], req: 1 }, { l: 'Payment terms', opts: ['30 days', '45 days', '60 days'] }, { l: 'Replacement guarantee', opts: ['60 days', '90 days', 'None'] }, { l: 'Agreement', type: 'file' }],
      done: () => 'Client saved · added to client list and requirement intake' },

    match: { title: 'Add from database · match to requirement', html: function (c) {
      const r = D.req(c.req || 'REQ-26-0141');
      const pool = [['Sneha Kulkarni', '5 yrs · Pune', 'Java · Spring Boot · React', '30 days', '₹20 LPA', 86, 'Database'], ['Harish Rao', '6 yrs · Bengaluru', 'Java · Microservices · AWS', '60 days', '₹23 LPA', 91, 'Naukri'], ['Divya Menon', '5.5 yrs · Chennai', 'Java · Spring · Kafka', '30 days', '₹22 LPA', 82, 'LinkedIn'], ['Kunal Arora', '8 yrs · Gurugram', 'Java · AWS · Team lead', '90 days', '₹30 LPA', 64, 'Database'], ['Sameer Khan', '4 yrs · Bengaluru', 'Java · Spring Boot', '15 days', '₹16 LPA', 71, 'Referral']];
      return '<div class="hint">' + esc(r[0] + ' · ' + r[2] + ' · ' + r[6] + ' · ' + r[7] + ' · budget ' + D.fmtBudget(r)) + '</div>' +
        A.grid({ select: 1, cols: [{ h: 'Candidate', w: '140px' }, { h: 'Experience', w: '130px' }, { h: 'Skills' }, { h: 'Notice', w: '80px' }, { h: 'Expected', w: '80px' }, { h: 'Match', w: '70px', html: 1 }, { h: 'Source', w: '80px' }],
          rows: pool, map: (p) => [p[0], p[1], p[2], p[3], p[4], '<span class="days ' + (p[5] >= 80 ? 'ok' : p[5] >= 70 ? 'warn' : 'err') + '">' + p[5] + '%</span>', p[6]] }) +
        A.form([{ l: 'Add at stage', opts: ['Sourced', 'Screened'], v: 'Sourced', req: 1 }, { l: 'Assign to', opts: D.recruiters, v: A.user().name, req: 1 }, { l: 'Duplicate check', ro: 1, v: 'Phone, email and PAN checked · no clash on other clients' , w: 2 }], 4);
    }, save: 'Add to pipeline', done: () => 'Selected profiles added to the requirement pipeline' },

    screen: { title: 'Screening call log', fields: function (c) {
      const cd = D.cand(c.cand || 'CAN-26-0430');
      return [{ l: 'Candidate', ro: 1, v: cd[1] + ' · ' + cd[0] }, { l: 'Requirement', opts: D.reqs.filter((r) => r[14] === 'Open').map((r) => r[0] + ' · ' + r[2]), v: 'REQ-26-0141 · Senior Java Developer', req: 1, w: 2 }, { l: 'Call date', type: 'date', v: today, req: 1 },
        { l: 'Interest', type: 'radio', opts: ['Interested', 'Maybe', 'Not interested'], v: 'Interested', req: 1, w: 2 }, { l: 'Availability for interview', opts: ['Weekdays', 'Evenings', 'Weekends', 'Anytime'], v: 'Weekdays' }, { l: 'Notice period', opts: ['Immediate', '15 days', '30 days', '45 days', '60 days', '90 days'], v: cd[9], req: 1 },
        { l: 'Current CTC (₹)', type: 'num', v: cd[7], req: 1 }, { l: 'Expected CTC (₹)', type: 'num', v: cd[8], req: 1 }, { l: 'Offer in hand', opts: ['No', 'Yes · 1', 'Yes · 2+'], v: 'No' }, { l: 'Relocation', opts: ['Not needed', 'Willing', 'Not willing'], v: 'Not needed' },
        { l: 'Communication', opts: ['Excellent', 'Good', 'Average', 'Poor'], v: 'Good' }, { l: 'Technical fit (1–5)', opts: ['5', '4', '3', '2', '1'], v: '4' }, { l: 'Outcome', type: 'radio', opts: ['Screened · move ahead', 'Hold', 'Reject'], v: 'Screened · move ahead', req: 1, w: 2 },
        { l: 'What we told the candidate', type: 'textarea', full: 1, v: 'Shared role, client name, budget range up to ₹24 LPA and hybrid policy (3 days office). Next step: profile submission this week.' }];
    }, done: () => 'Screening logged · stage moved to Screened · entry added to communication log' },

    submit: { title: 'Submit profiles to client', html: function (c) {
      const r = D.req(c.req || 'REQ-26-0141'), cl = D.client(r[1]);
      const ready = D.apps.filter((a) => a[2] === r[0] && a[3] === 'Screened');
      const list = ready.length ? ready : [D.apps[5]];
      return A.form([{ l: 'Requirement', ro: 1, v: r[0] + ' · ' + r[2], w: 2 }, { l: 'Client', ro: 1, v: cl[1] }, { l: 'Submission date', type: 'date', v: today, req: 1 }], 4) +
        A.grid({ select: 1, cols: [{ h: 'Candidate' }, { h: 'Experience', w: '90px' }, { h: 'Notice', w: '80px' }, { h: 'Expected', w: '90px' }, { h: 'Sourced by', w: '90px' }, { h: 'Source', w: '90px' }],
          rows: list, map: (a) => { const cd = D.cand(a[1]); return [cd[1], cd[5] + ' yrs', cd[9], '₹' + D.lpa(cd[8]), cd[12], cd[11]]; } }) +
        A.form([{ l: 'To', v: cl[7], req: 1, w: 2 }, { l: 'Cc', v: 'rohit@mavro.app', w: 2 }, { l: 'Attach', type: 'check', opts: ['MAVRO candidate profile (PDF)', 'Original resume', 'Hide candidate phone and email'], v: ['MAVRO candidate profile (PDF)', 'Hide candidate phone and email'], full: 1 },
          { l: 'Email to client', type: 'textarea', full: 1, v: 'Dear ' + cl[5].split(' · ')[0].split(' ')[0] + ',\n\nPlease find attached the profile for ' + r[2] + ' (' + r[0] + '). Screening notes, notice period and expected CTC are in the profile. Kindly share your feedback within 7 days.\n\nRegards,\n' + A.user().name + ' · MAVRO' }], 4) +
        '<div class="hint warn">No client response in 7 days closes the submission automatically on ' + D.date(new Date(new Date(today).getTime() + 7 * 864e5).toISOString().slice(0, 10)) + ' · a reminder goes out on day 5.</div>';
    }, save: 'Send and record submission', done: () => 'Submitted to client · 7-day feedback clock started · logged as "told client"' },

    feedback: { title: 'Update client feedback', fields: function (c) {
      const x = ctxApp(c);
      return [{ l: 'Candidate', ro: 1, v: x.cd[1] }, { l: 'Requirement', ro: 1, v: x.r[0] + ' · ' + x.r[2], w: 2 }, { l: 'Submitted on', ro: 1, v: D.date(x.a[7]) },
        { l: 'Client feedback', type: 'radio', opts: D.clientFeedback, v: 'Client Shortlisted', req: 1, full: 1 },
        { l: 'Feedback date', type: 'date', v: today, req: 1 }, { l: 'Reason (if rejected / on hold)', opts: ['Skills mismatch', 'Experience mismatch', 'Over budget', 'Notice period too long', 'Communication', 'Duplicate profile', 'Position on hold'], w: 2 }, { l: 'Received via', opts: ['Email', 'Call', 'WhatsApp', 'Client portal'], v: 'Email' },
        { l: 'What the client said', type: 'textarea', full: 1, v: 'Profile looks good for L1. Please share availability for next week.' },
        { l: 'What we told the candidate', type: 'textarea', full: 1, v: 'Shortlisted by client; interview slots to be confirmed.' }];
    }, done: () => 'Client feedback saved · both messages added to the communication log' },

    schedule: { title: 'Schedule interview', fields: function (c) {
      const x = ctxApp(c);
      return [{ l: 'Candidate', ro: 1, v: x.cd[1] }, { l: 'Client', ro: 1, v: x.cl[1] }, { l: 'Requirement', ro: 1, v: x.r[0] + ' · ' + x.r[2], w: 2 },
        { l: 'Round', opts: ['L1 · Technical', 'L2 · Technical', 'L2 · Managerial', 'L3 · HR', 'Client final'], v: 'L2 · Technical', req: 1 }, { l: 'Mode', opts: ['Video · Teams', 'Video · Zoom', 'Video · Meet', 'Face to face', 'Phone'], v: 'Video · Teams', req: 1 }, { l: 'Date', type: 'date', v: '2026-12-03', req: 1 }, { l: 'Time', type: 'time', v: '15:00', req: 1 },
        { l: 'Duration', opts: ['30 min', '45 min', '60 min', '90 min'], v: '60 min' }, { l: 'Panel', v: 'Deepa Nair', req: 1 }, { l: 'Panel email', v: 'deepa.n@northwind.example', w: 2 },
        { l: 'Meeting link / address', v: 'https://teams.example/l2-karan', w: 4 },
        { l: 'Candidate availability', type: 'radio', opts: ['Confirmed', 'Pending', 'Not available'], v: 'Confirmed', req: 1, w: 2 }, { l: 'Panel availability', type: 'radio', opts: ['Confirmed', 'Pending', 'Not available'], v: 'Confirmed', req: 1, w: 2 },
        { l: 'Send', type: 'check', opts: ['Invite to candidate (email)', 'WhatsApp to candidate', 'Calendar invite to panel', 'Reminder 2 h before'], v: ['Invite to candidate (email)', 'WhatsApp to candidate', 'Calendar invite to panel', 'Reminder 2 h before'], full: 1 }];
    }, done: () => 'Interview scheduled · invites sent · added to interview line-up' },

    istatus: { title: 'Update interview status', fields: function (c) {
      const i = D.one(D.interviews, c.int || 'INT-0334'), x = ctxApp({ app: i[1] });
      return [{ l: 'Interview', ro: 1, v: i[0] + ' · ' + i[2], mono: 0 }, { l: 'Candidate', ro: 1, v: x.cd[1] }, { l: 'Scheduled', ro: 1, v: D.date(i[3]) + ' ' + i[4] }, { l: 'Panel', ro: 1, v: i[6] },
        { l: 'Status', type: 'radio', opts: D.interviewStatus, v: 'Interview Completed', req: 1, full: 1 },
        { l: 'Status date', type: 'date', v: today, req: 1 }, { l: 'New date (if rescheduled)', type: 'date' }, { l: 'New time', type: 'time' }, { l: 'Reason', opts: ['—', 'Panel busy', 'Candidate emergency', 'Candidate unreachable', 'Client re-prioritised', 'Technical issue'] },
        { l: 'Notes', type: 'textarea', full: 1, ph: 'What happened, who informed whom' }];
    }, done: () => 'Interview status updated · line-up refreshed' },

    decision: { title: 'Final decision', fields: function (c) {
      const x = ctxApp(c);
      return [{ l: 'Candidate', ro: 1, v: x.cd[1] }, { l: 'Requirement', ro: 1, v: x.r[0] + ' · ' + x.r[2], w: 2 }, { l: 'Last round', ro: 1, v: 'L2 · Technical · 03-Dec' },
        { l: 'Decision', type: 'radio', opts: D.finalDecision, v: 'Selected', req: 1, full: 1 },
        { l: 'Decision date', type: 'date', v: today, req: 1 }, { l: 'Next round (if any)', opts: ['—', 'L2 · Technical', 'L2 · Managerial', 'L3 · HR', 'Client final'] }, { l: 'Rating by client', opts: ['Strong hire', 'Hire', 'Lean hire', 'No hire'], v: 'Hire' }, { l: 'Decision by', v: x.cl[5].split(' · ')[0] },
        { l: 'What the client said', type: 'textarea', full: 1, v: 'Strong on Spring Boot and design. Go ahead with offer discussion within budget.' },
        { l: 'What we told the candidate', type: 'textarea', full: 1, v: 'Cleared final round. Offer discussion to start; asked for latest payslips.' }];
    }, done: () => 'Decision recorded · offer discussion opened' },

    offer: { title: 'Create / release offer', fields: function (c) {
      const x = ctxApp(c), con = x.r[3] === 'Contract';
      return [{ l: 'Candidate', ro: 1, v: x.cd[1] }, { l: 'Client', ro: 1, v: x.cl[1] }, { l: 'Engagement', ro: 1, v: x.r[3] }, { l: 'Budget', ro: 1, v: D.fmtBudget(x.r) },
        { l: con ? 'Pay rate (₹)' : 'Offered CTC (₹)', type: 'num', v: con ? x.r[18] : 2350000, req: 1 }, { l: con ? 'Bill rate (₹)' : 'Fixed (₹)', type: 'num', v: con ? x.r[17] : 2150000 }, { l: con ? 'Margin' : 'Variable (₹)', type: con ? '' : 'num', ro: con, v: con ? D.inr(x.r[17] - x.r[18]) + ' per ' + (x.r[9] === 'per hour' ? 'hour' : 'month') + ' · ' + Math.round((x.r[17] - x.r[18]) / x.r[17] * 100) + '%' : 200000 }, { l: 'Fee to MAVRO', ro: 1, v: con ? 'Margin on timesheets' : '₹' + D.inr(2350000 * 0.0833) + ' · 8.33%' },
        { l: 'Offer release date', type: 'date', v: '2026-11-22', req: 1 }, { l: 'Expected DOJ', type: 'date', v: '2026-12-08', req: 1 }, { l: 'Candidate response', type: 'radio', opts: ['Accepted', 'Negotiating', 'Declined'], v: 'Accepted', req: 1, w: 2 },
        { l: 'Salary negotiation notes', type: 'textarea', full: 1, v: 'Asked ₹25 LPA, client capped at ₹23.5 LPA with joining bonus ₹50,000. Candidate accepted on 22-Nov.' }];
    }, save: 'Save offer', done: () => 'Offer saved · DOJ tracked on Offers, BGV & Joinings' },

    bgv: { title: 'BGV / onboarding hold', fields: function (c) {
      const x = ctxApp(c.app ? c : { app: 'APP-1042' }), o = D.offer(x.a[0]) || [];
      return [{ l: 'Candidate', ro: 1, v: x.cd[1] }, { l: 'Client', ro: 1, v: x.cl[1] }, { l: 'Offer date', ro: 1, v: D.date(o[2]) }, { l: 'Planned DOJ', ro: 1, v: D.date(o[3]) },
        { l: 'BGV by', opts: ['Client vendor', 'MAVRO vendor'], v: 'Client vendor', req: 1 }, { l: 'BGV start', type: 'date', v: o[5] || today, req: 1 }, { l: 'Expected completion', type: 'date', v: o[6] || '', req: 1 }, { l: 'Actual completion', type: 'date', v: o[7] || '' },
        { l: 'BGV status', type: 'radio', opts: ['Initiated', 'In progress', 'On hold', 'Clear', 'Discrepancy'], v: 'On hold', req: 1, full: 1 },
        { l: 'Onboarding', type: 'radio', opts: ['On hold', 'Proceed to join'], v: 'On hold', req: 1, w: 2 }, { l: 'Hold reason', opts: ['Previous employer verification', 'Education verification', 'Address verification', 'Client approvals', 'Documents pending'], v: 'Previous employer verification', w: 2 },
        { l: 'Note', type: 'textarea', full: 1, v: 'Interview ok, candidate ok. Client BGV vendor waiting on previous-employer check; candidate told not to resign before written DOJ.' }];
    }, done: () => 'BGV and onboarding dates saved · shows in the BGV hold queue' },

    closure: { title: 'Joining & closure', fields: function (c) {
      const x = ctxApp(c.app ? c : { app: 'APP-1049' });
      return [{ l: 'Candidate', ro: 1, v: x.cd[1] }, { l: 'Requirement', ro: 1, v: x.r[0] + ' · ' + x.r[2], w: 2 }, { l: 'Positions', ro: 1, v: x.r[5] + ' of ' + x.r[4] + ' filled' },
        { l: 'Joining status', type: 'radio', opts: D.joinStatus, v: 'Joined', req: 1, full: 1 },
        { l: 'Status date', type: 'date', v: today, req: 1 }, { l: 'Closure reason', opts: D.closure.map((r) => r[1]), v: 'Position filled by MAVRO', req: 1, w: 2, id: 'm_cr' }, { l: 'Reason side', ro: 1, v: 'Closed won', id: 'm_side' },
        { l: 'Client confirmed closure', type: 'radio', opts: ['Yes', 'Awaiting'], v: 'Yes', w: 2 }, { l: 'Close the requirement', type: 'radio', opts: ['Keep open', 'Close position'], v: 'Keep open', w: 2 },
        { l: 'Remarks', type: 'textarea', full: 1, ph: 'Why, and who confirmed it' }];
    }, after: function () { const s = A.$('m_cr'); s.addEventListener('change', () => { const r = D.closure.find((x) => x[1] === s.value); A.$('m_side').textContent = r ? r[2] : '—'; }); },
      done: () => 'Joining status saved · closure reason and side recorded' },

    comm: { title: 'Add communication log', fields: function (c) {
      const cd = D.cand(c.cand || 'CAN-26-0412');
      return [{ l: 'Told', type: 'radio', opts: ['Client', 'Candidate'], v: c.party || 'Candidate', req: 1, w: 2 }, { l: 'Channel', opts: ['Call', 'Email', 'WhatsApp', 'SMS', 'Meeting'], v: 'Call', req: 1 }, { l: 'Date and time', type: 'datetime-local', v: today + 'T11:30', req: 1 },
        { l: 'Candidate', ro: 1, v: cd[1] }, { l: 'Requirement', opts: D.appsOf(cd[0]).map((a) => a[2] + ' · ' + D.req(a[2])[2]), v: (D.appsOf(cd[0])[0] || [])[2] ? D.appsOf(cd[0])[0][2] + ' · ' + D.req(D.appsOf(cd[0])[0][2])[2] : '', w: 2 }, { l: 'Contact person', v: cd[1] },
        { l: 'What was said', type: 'textarea', full: 1, req: 1, ph: 'Exactly what was communicated' },
        { l: 'Follow-up on', type: 'date' }, { l: 'Visible to', opts: ['Team', 'Only me'], v: 'Team' }];
    }, sm: 1, done: () => 'Logged · shows on the candidate, the requirement and the communication log' },

    po: { title: 'Add / edit PO', fields: () => [
      { l: 'PO number', v: 'PO-TCS-2612', mono: 1, req: 1 }, { l: 'Client', opts: D.clients.filter((c) => c[2] === 'Client').map((c) => c[1]), v: 'Tessera Cloud Systems', req: 1, w: 2 }, { l: 'Requirement', opts: D.reqs.filter((r) => r[3] === 'Contract').map((r) => r[0] + ' · ' + r[2]), v: 'REQ-26-0144 · DevOps Engineer · 6 months', req: 1 },
      { l: 'PO released on', type: 'date', v: today, req: 1 }, { l: 'Valid from', type: 'date', v: '2026-12-07', req: 1 }, { l: 'Valid to', type: 'date', v: '2027-06-06', req: 1 }, { l: 'PO value (₹)', type: 'num', v: '1508000', req: 1 },
      { l: 'Bill rate (₹)', type: 'num', v: '1450', req: 1 }, { l: 'Rate unit', opts: ['per hour', 'per day', 'per month'], v: 'per hour' }, { l: 'Hours / days covered', type: 'num', v: '1040' }, { l: 'Billing cycle', opts: ['Monthly', 'Fortnightly'], v: 'Monthly' },
      { l: 'Renewal alert', opts: ['30 days before end', '15 days before end'], v: '30 days before end' }, { l: 'PO copy', type: 'file', w: 3 }],
      done: () => 'PO saved · placement can be deployed against it' },

    timesheet: { title: 'Add timesheet', fields: () => [
      { l: 'Placement', opts: D.placements.map((p) => p[0] + ' · ' + D.cand(p[1])[1]), v: 'PLC-0026 · Farhan Ali', req: 1, w: 2 }, { l: 'Period', opts: ['Nov-2026', 'Dec-2026'], v: 'Nov-2026', req: 1 }, { l: 'Unit', ro: 1, v: 'Hours' },
      { l: 'Hours / days', type: 'num', v: '48', req: 1 }, { l: 'Leave days', type: 'num', v: '0' }, { l: 'Approver (client)', v: 'Kiran Reddy', req: 1 }, { l: 'PO', ro: 1, v: 'PO-TCS-2611', mono: 1 },
      { l: 'Signed timesheet', type: 'file', w: 2 }, { l: 'Billable amount', ro: 1, v: '₹' + D.inr(48 * 1450) + ' · 48 × ₹1,450', w: 2 },
      { l: 'Notes', type: 'textarea', full: 1, ph: 'Work summary, overtime approvals' }],
      save: 'Submit for approval', done: () => 'Timesheet submitted · waiting for client approval' },

    publish: { title: 'Publish job', fields: function (c) {
      const r = D.req(c.req || 'REQ-26-0141');
      return [{ l: 'Requirement', ro: 1, v: r[0] }, { l: 'Job title', v: r[2], req: 1, w: 2 }, { l: 'Show client name', type: 'radio', opts: ['Confidential', 'Show'], v: 'Confidential' },
        { l: 'Post to', type: 'check', opts: ['Naukri', 'LinkedIn', 'Indeed', 'MAVRO career site', 'Employee referral', 'WhatsApp / network groups'], v: ['Naukri', 'LinkedIn', 'MAVRO career site'], req: 1, full: 1 },
        { l: 'Experience', v: r[6] }, { l: 'Location', v: r[10] + ' · ' + r[11] }, { l: 'Salary on posting', opts: ['Hide', 'Show range'], v: 'Show range' }, { l: 'Posting expires', type: 'date', v: '2026-12-31' },
        { l: 'Job description', type: 'textarea', full: 1, v: r[2] + ' with ' + r[6] + ' in ' + r[7] + '. ' + r[11] + ' role in ' + r[10] + '. Apply with current CTC and notice period.' }];
    }, save: 'Publish', done: () => 'Published · applicants flow into the requirement as Sourced with source tagged' }
  };

  A.open = function (id, ctx) {
    const m = M[id]; ctx = ctx || {};
    const body = m.html ? m.html(ctx) : A.form(m.fields(ctx), 4);
    if (m.drawer) {
      const sh = doc.createElement('div'); sh.className = 'shade'; const d = doc.createElement('aside'); d.className = 'drawer';
      d.innerHTML = '<div class="hd">' + esc(m.title) + '<button class="x" style="margin-left:auto" data-close>✕</button></div><div class="bd">' + body + '</div><div class="ft">' + (m.foot ? m.foot(ctx) : '') + '</div>';
      doc.body.appendChild(sh); doc.body.appendChild(d);
      const close = () => { d.remove(); sh.remove(); };
      sh.addEventListener('click', close); d.querySelector('[data-close]').addEventListener('click', close);
      d.querySelectorAll('[data-modal]').forEach((b) => b.addEventListener('click', () => { close(); A.open(b.getAttribute('data-modal'), JSON.parse(b.getAttribute('data-ctx') || '{}')); }));
      return;
    }
    const P = pop('<div class="hd">' + esc(m.title) + '<button class="x" data-close>✕</button></div><div class="bd">' + body + '</div><div class="ft"><span class="note">Fields with * are needed</span><span class="sp"></span><button class="btn" data-close>Cancel</button><button class="btn pri" data-save>' + esc(m.save || 'Save') + '</button></div>', 'mf' + (m.sm ? ' sm' : ''));
    A.bindGrids();
    if (m.after) { m.after(ctx); }
    P.el.querySelector('[data-save]').addEventListener('click', function () {
      let bad = 0;
      P.el.querySelectorAll('label.req').forEach(function (l) {
        const el = A.$(l.getAttribute('for')); if (!el || el.classList.contains('ro')) { return; }
        const empty = el.classList.contains('opts') ? !el.querySelector('input:checked') : !String(el.value).trim();
        el.classList.toggle('bad', empty); if (empty) { bad++; }
      });
      if (bad) { P.el.querySelector('.ft .note').innerHTML = '<span style="color:var(--err)">' + bad + ' required field' + (bad > 1 ? 's' : '') + ' missing</span>'; return; }
      P.close(); A.msg(m.done(ctx), 'ok'); if (A.onSave) { A.onSave(id, ctx); }
    });
    const f = P.el.querySelector('.bd input:not([readonly]), .bd select, .bd textarea'); if (f) { f.focus(); }
  };
})(window);

/* PDF kit in the format of the reference documents: jsPDF + autotable, Noto Sans,
   15 mm margins, company block left, title / No. / Date right, grey-label key-value rows,
   plain tables with a light grey head, approvals, system-generated footer. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { jsPDF } = require('jspdf');
const { autoTable } = require('jspdf-autotable');
const QR = require('qrcode');

const FONT = path.join(__dirname, 'fonts');
const REG = fs.readFileSync(path.join(FONT, 'NotoSans-Regular.ttf')).toString('base64');
const BOLD = fs.readFileSync(path.join(FONT, 'NotoSans-Bold.ttf')).toString('base64');
const GREY = [85, 85, 85], LINE = [186, 186, 186], HEAD = [242, 242, 242];

function make(D, o) {
  const land = o.landscape;
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: land ? 'landscape' : 'portrait' });
  doc.addFileToVFS('NotoSans-Regular.ttf', REG); doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal');
  doc.addFileToVFS('NotoSans-Bold.ttf', BOLD); doc.addFont('NotoSans-Bold.ttf', 'NotoSans', 'bold');
  doc.setProperties({ title: o.title + ' ' + o.no, creator: D.org.legal, author: D.org.legal });
  const W = land ? 297 : 210, H = land ? 210 : 297, M = 15, R = W - M;
  const k = {
    doc, D, W, H, M, R, y: 0,
    font(sz, bold, col) { doc.setFont('NotoSans', bold ? 'bold' : 'normal'); doc.setFontSize(sz); doc.setTextColor.apply(doc, col || [0, 0, 0]); },
    text(t, x, y, sz, bold, col, align) { k.font(sz, bold, col); doc.text(String(t), x, y, align ? { align } : undefined); },
    rule(y, w) { doc.setDrawColor.apply(doc, LINE); doc.setLineWidth(w || 0.2); doc.line(M, y, R, y); },
    /* company left, title right */
    header(extra) {
      k.text(D.org.legal, M, 19, 13, true);
      k.text(D.org.address + ' · ' + D.org.city + ' · ' + D.org.state + ' (' + D.org.stateCode + ') · ' + D.org.tag, M, 24, 8, false, GREY);
      k.text('GSTIN ' + D.org.gstin + ' · PAN ' + D.org.pan + ' · ' + (o.email || D.org.email) + ' · ' + D.org.phone, M, 28, 8, false, GREY);
      if (o.copy) { k.text(o.copy, R, 13.5, 7, false, GREY, 'right'); }
      k.text(o.title.toUpperCase(), R, 19, 14, true, null, 'right');
      k.font(8, true); const nw = doc.getTextWidth(o.no), dw = doc.getTextWidth(D.date(o.date));
      k.text(o.no, R, 24, 8, true, null, 'right'); k.text('No.', R - nw - 2.6, 24, 8, false, GREY, 'right');
      k.text(D.date(o.date), R, 28, 8, true, null, 'right'); k.text('Date', R - dw - 2.6, 28, 8, false, GREY, 'right');
      k.rule(33); k.y = 39;
    },
    /* key-value rows, two pairs a row: [[label, value], ...] */
    kv(pairs, opts) {
      opts = opts || {};
      const c2 = opts.c2 || (land ? 150 : 105), vx = opts.vx || 32, step = 5.4;
      for (let i = 0; i < pairs.length; i += 2) {
        [pairs[i], pairs[i + 1]].forEach((p, j) => {
          if (!p) { return; }
          const x = j ? c2 : M;
          k.text(p[0], x, k.y, 8, false, GREY);
          k.font(p[2] ? 7.6 : 9, false); const lim = (j ? R - c2 - vx : c2 - M - vx - 4);
          doc.text(doc.splitTextToSize(String(p[1]), lim)[0], x + vx, k.y);
        });
        k.y += step;
      }
      k.y += 1;
    },
    /* address blocks side by side: [{ h, lines }] */
    blocks(bs) {
      const c2 = land ? 150 : 105; let maxL = 0;
      bs.forEach((b, j) => {
        const x = j ? c2 : M; let y = k.y;
        k.text(b.h, x, y, 8, false, GREY); y += 4.5;
        b.lines.forEach((l, i) => { k.text(l, x, y, 9, i === 0); y += 4.2; });
        maxL = Math.max(maxL, b.lines.length);
      });
      k.y += 4.5 + maxL * 4.2 + 3;
    },
    qr(text, x, y, size, label) {
      const q = QR.create(text, { errorCorrectionLevel: 'M' }), n = q.modules.size, c = size / n;
      doc.setFillColor(0, 0, 0);
      for (let r = 0; r < n; r++) { for (let col = 0; col < n; col++) { if (q.modules.get(r, col)) { doc.rect(x + col * c, y + r * c, c, c, 'F'); } } }
      if (label) { k.text(label, x + size / 2, y + size + 2.6, 6.5, false, GREY, 'center'); }
    },
    need(h) { if (k.y + h > H - 18) { doc.addPage(); k.y = 20; } },
    section(t, h) { k.need((h || 20) + 7); k.y += 1; k.text(t, M, k.y + 3.5, 10, true); k.y += 6; },
    table(head, body, opts) {
      opts = opts || {};
      autoTable(doc, Object.assign({
        startY: k.y, head: [head], body, theme: 'plain', margin: { left: M, right: M, bottom: 18, top: 20 },
        styles: { font: 'NotoSans', fontSize: opts.fs || 8.5, textColor: [0, 0, 0], cellPadding: { top: opts.pad || 1.75, bottom: opts.pad || 1.75, left: 1.8, right: 1.8 }, lineColor: LINE, valign: 'middle', overflow: 'linebreak' },
        headStyles: { fillColor: HEAD, fontStyle: 'bold', lineWidth: { bottom: 0.25 } },
        bodyStyles: { lineWidth: { bottom: 0.15 } },
        columnStyles: opts.cols || {}
      }, opts.extra || {}));
      k.y = doc.lastAutoTable.finalY + 4;
    },
    totals(rows) {
      const x = land ? 205 : 123;
      rows.forEach((r, i) => {
        const last = i === rows.length - 1;
        if (last) { doc.setDrawColor.apply(doc, LINE); doc.setLineWidth(0.2); doc.line(x, k.y - 3.6, R, k.y - 3.6); }
        k.text(r[0], x, k.y, 9, last, last ? null : GREY); k.text(r[1], R, k.y, 9, last, null, 'right'); k.y += last ? 6.2 : 5.5;
      });
    },
    words(t) { k.need(8); k.text(t, M, k.y, 9, true); k.y += 6; },
    lines(list, sz) { k.y += 3.5; list.forEach((l, i) => { k.font(sz || 8.5, false); const s = doc.splitTextToSize((i + 1) + '. ' + l, R - M); doc.text(s, M, k.y); k.y += s.length * 4 + 0.6; }); k.y += 2; },
    sign(label) { k.need(24); k.y += 4; k.text('For ' + D.org.legal, R, k.y, 9, false, null, 'right'); k.y += 14; k.text(label || 'Authorised Signatory', R, k.y, 9, false, null, 'right'); },
    save(dir, file) {
      const pages = doc.getNumberOfPages(), raw = doc.output();
      const sha = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 10);
      for (let p = 1; p <= pages; p++) {
        doc.setPage(p);
        k.rule(H - 12.0, 0.2);
        k.text('System generated · ' + o.no + ' · SHA-256 ' + sha, M, H - 8, 7, false, GREY);
        k.text('Page ' + p + ' of ' + pages, R, H - 8, 7, false, GREY, 'right');
      }
      fs.writeFileSync(path.join(dir, file), Buffer.from(doc.output('arraybuffer')));
      return file;
    }
  };
  return k;
}

/* rupees in words, Indian grouping */
function words(n) {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (x) => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
  const three = (x) => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
  const r = Math.floor(n), p = Math.round((n - r) * 100);
  let s = '', cr = Math.floor(r / 1e7), l = Math.floor(r / 1e5) % 100, t = Math.floor(r / 1e3) % 100, h = r % 1000;
  if (cr) { s += three(cr) + ' Crore '; } if (l) { s += two(l) + ' Lakh '; } if (t) { s += two(t) + ' Thousand '; } if (h) { s += three(h); }
  return 'Rupees ' + s.trim() + (p ? ' and ' + two(p) + ' Paise' : '') + ' Only';
}

module.exports = { make, words };

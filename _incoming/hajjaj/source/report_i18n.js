// Builds the English or Turkish report: node report_i18n.js en|tr
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, ExternalHyperlink, LevelFormat, AlignmentType, Footer, PageNumber, PageBreak, ImageRun } = require('docx');
const LANG = process.argv[2];
const C = require(`./content_${LANG}.js`);
const FONT = "Amiri";
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: 23, ...o });
const runs = c => Array.isArray(c) ? c.map(x => Array.isArray(x) ? t(x[1], x[0] ? { bold: true } : {}) : t(x)) : [t(c)];
const link = (url, label) => new ExternalHyperlink({ link: url, children: [new TextRun({ text: label, font: FONT, size: 21, color: "0563C1", underline: {} })] });
const P = c => new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 140, line: 320 }, children: runs(c) });
const Q = s => new Paragraph({ indent: { right: 500, left: 500 }, spacing: { after: 140, line: 320 }, border: { left: { style: BorderStyle.SINGLE, size: 12, color: "B08D57", space: 8 } }, children: [t(s, { color: "3B3B3B" })] });
const H1 = s => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [t(s, { bold: true, size: 30, color: "4B5320" })] });
const H2 = s => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [t(s, { bold: true, size: 26, color: "8B5A2B" })] });
const L = c => new Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: 90, line: 310 }, children: runs(c) });
const N = c => new Paragraph({ numbering: { reference: "num", level: 0 }, spacing: { after: 90, line: 310 }, children: runs(c) });
const bd = { style: BorderStyle.SINGLE, size: 4, color: "9C9C9C" };
const borders = { top: bd, bottom: bd, left: bd, right: bd };
const cell = (c, w, head, fill) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders,
  shading: head ? { fill: "E4E0C8", type: ShadingType.CLEAR, color: "auto" } : (fill ? { fill, type: ShadingType.CLEAR, color: "auto" } : undefined),
  margins: { top: 70, bottom: 70, left: 90, right: 90 }, children: [new Paragraph({ children: [t(c, { size: 19, bold: head })] })] });
const table = (w, h, rows) => new Table({ width: { size: w.reduce((a, x) => a + x, 0), type: WidthType.DXA }, columnWidths: w,
  rows: [new TableRow({ tableHeader: true, children: h.map((x, i) => cell(x, w[i], true)) }),
    ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((x, i) => cell(x, w[i], false, i === 0 ? "F7F5EC" : undefined)) }))] });
const img = (f, w) => { const b = fs.readFileSync(f); const W = b.readUInt32BE(16), H = b.readUInt32BE(20);
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 200 }, children: [new ImageRun({ type: 'png', data: b, transformation: { width: w, height: Math.round(w * H / W) } })] }); };
const pb = () => new Paragraph({ children: [new PageBreak()] });

const k = [];
const [t1, t2, t3, t4] = C.title;
k.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 2400, after: 400 }, children: [t(t1, { bold: true, size: 48, color: "4B5320" })] }));
k.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [t(t2, { bold: true, size: 38, color: "8B5A2B" })] }));
k.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [t(t3, { bold: true, size: 38, color: "8B5A2B" })] }));
k.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [t(t4, { size: 25, color: "595959" })] }));
k.push(pb());
for (const b of C.body) {
  const [type, a, x, y] = b;
  if (type === 'H1') k.push(H1(a)); else if (type === 'H2') k.push(H2(a));
  else if (type === 'P') k.push(P(a)); else if (type === 'Q') k.push(Q(a));
  else if (type === 'L') k.push(L(a)); else if (type === 'N') k.push(N(a));
  else if (type === 'T') { k.push(table(a, x, y)); k.push(new Paragraph({ spacing: { after: 80 }, children: [] })); }
  else if (type === 'IMG') k.push(img(a, x));
  else if (type === 'PB') k.push(pb());
  else if (type === 'ROUTES') { for (const key of 'abcdefghij') { k.push(pb()); k.push(img(`${a}/route_${key}_${LANG}.png`, 600)); } }
  else throw new Error('unknown block ' + type);
}
k.push(H1(C.sourcesTitle));
C.sources.forEach(([l, u]) => k.push(new Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: 90 }, children: [link(u, l)] })));

const doc = new Document({
  creator: "Kuffo Alsinatakum", title: C.docTitle,
  styles: {
    default: { document: { run: { font: FONT, size: 23 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, bold: true }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [
    { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
    { reference: "num", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
  ] },
  sections: [{
    properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
    children: k,
  }],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(C.file, buf); console.log("ok", C.file); });

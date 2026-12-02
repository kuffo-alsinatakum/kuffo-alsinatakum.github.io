const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');

// Palette after the attached examples
const P = {
  event:   { fill: '#1F3864', text: '#fff', sub: '#D9E1F2' },
  head:    { fill: '#2F5597', text: '#fff', sub: '#FFD966' },
  witness: { fill: '#2F5597', text: '#fff', sub: '#D9E1F2' },
  thiqa:   { fill: '#4472C4', text: '#fff', sub: '#E7ECF7' },
  mixed:   { fill: '#E3A33B', text: '#fff', sub: '#FFF4E0' },
  unknown: { fill: '#C00000', text: '#fff', sub: '#FBE3E3' },
  weak:    { fill: '#7B1F2B', text: '#fff', sub: '#F3D9DC' },
  sahih:   { fill: '#548235', text: '#fff', sub: '#E2EFDA' },
  book:    { fill: '#BF8F00', text: '#fff', sub: '#FFF2CC' },
  nosanad: { fill: '#7F6000', text: '#fff', sub: '#FFF2CC' },
};
// light style (second example): pale fill, coloured border, dark text
const LIGHT = {
  event: ['#FFF2CC', '#BF8F00'], head: ['#FFF2CC', '#BF8F00'], witness: ['#FFF2CC', '#BF8F00'],
  thiqa: ['#DDEBF7', '#2F5597'], mixed: ['#FCE4D6', '#C55A11'], unknown: ['#FBE3E3', '#C00000'],
  weak: ['#F8D7DA', '#9C1C2B'], sahih: ['#E2EFDA', '#548235'], book: ['#E2EFDA', '#548235'], nosanad: ['#FFF2CC', '#7F6000'],
};
const EC = { ok: '#548235', q: '#C55A11', x: '#C00000', g: '#808080' };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tw = (s, fs) => s.length * fs * 0.47; // rough width of Arabic text in Amiri

function box(n, style) {
  const lines = n.sub || [];
  const fsN = n.big ? 22 : 18, fsS = 13.5;
  const w = n.w || Math.max(150, tw(n.name, fsN) + 34, ...lines.map(l => tw(l, fsS) + 30));
  const h = 18 + fsN + lines.length * (fsS + 5) + 12;
  n._w = w; n._h = h;
  const x = n.x - w / 2, y = n.y - h / 2;
  let s, tc, sc;
  if (style === 'light') {
    const [f, b] = LIGHT[n.c];
    s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${f}" stroke="${b}" stroke-width="${n.c === 'weak' ? 3 : 1.8}"/>`;
    tc = '#1a1a1a'; sc = '#333';
  } else {
    const p = P[n.c];
    s = `<rect x="${x + 2}" y="${y + 3}" width="${w}" height="${h}" rx="8" fill="#000" opacity="0.12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${p.fill}"/>`;
    tc = p.text; sc = p.sub;
  }
  let ty = y + 14 + fsN;
  s += `<text x="${n.x}" y="${ty}" font-size="${fsN}" font-weight="700" fill="${tc}" text-anchor="middle" direction="rtl">${esc(n.name)}</text>`;
  lines.forEach((l, i) => { s += `<text x="${n.x}" y="${ty + 6 + (i + 1) * (fsS + 5) - 4}" font-size="${fsS}" fill="${sc}" text-anchor="middle" direction="rtl">${esc(l)}</text>`; });
  return s;
}
function edge(a, b, e, style) {
  const x1 = a.x, y1 = a.y + a._h / 2, x2 = b.x, y2 = b.y - b._h / 2 - 2;
  const col = EC[e.k || (style === 'light' ? 'ok' : 'g')];
  const dash = e.k === 'q' ? ' stroke-dasharray="7 5"' : e.k === 'x' ? ' stroke-dasharray="2 5"' : '';
  let s = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2"${dash}${e.arrow === false ? '' : ` marker-end="url(#a-${e.k || (style === 'light' ? 'ok' : 'g')})"`}/>`;
  if (e.label) {
    const t = e.t ?? 0.5, mx = x1 + (x2 - x1) * t, my = y1 + (y2 - y1) * t;
    const lines = Array.isArray(e.label) ? e.label : [e.label];
    const right = e.side !== 'l';
    lines.forEach((l, i) => {
      s += `<text x="${mx + (right ? 10 : -10)}" y="${my + 5 + i * 17}" font-size="14.5" font-weight="700" fill="${col}" text-anchor="${right ? 'start' : 'end'}" direction="ltr">${esc(l)}</text>`;
    });
  }
  return s;
}
function legendBar(W, y, items) {
  let s = '';
  const step = (W - 80) / items.length;
  items.forEach(([c, l], i) => {
    const x = W - 40 - step * i - 30;
    s += `<rect x="${x - 4}" y="${y - 14}" width="20" height="20" rx="3" fill="${P[c].fill}"/><text x="${x - 12}" y="${y + 2}" font-size="15" fill="#333" text-anchor="start" direction="rtl">${esc(l)}</text>`;
  });
  return s;
}
function svgOpen(W, H) {
  const m = Object.entries(EC).map(([k, c]) => `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Amiri"><defs>${m}</defs><rect width="${W}" height="${H}" fill="#fff"/>`;
}
function save(file, svg) {
  const tmp = file.replace('.png', '.svg');
  fs.writeFileSync(tmp, svg);
  require('child_process').execFileSync('rsvg-convert', ['-z', '2', tmp, '-o', file]);
}
function draw(nodes, edges, style) {
  const N = Object.fromEntries(nodes.map(n => [n.id, n]));
  let nb = ''; nodes.forEach(n => { nb += box(n, style); });
  let eb = ''; edges.forEach(e => { eb += edge(N[e.f], N[e.to], e, style); });
  return eb + nb;
}
const title = (W, t, s) => `<text x="${W / 2}" y="46" font-size="30" font-weight="700" fill="#1F3864" text-anchor="middle" direction="rtl">${esc(t)}</text>` + (s ? `<text x="${W / 2}" y="80" font-size="17" fill="#555" text-anchor="middle" direction="rtl">${esc(s)}</text>` : '');
const footer = (W, H) => `<text x="${W / 2}" y="${H - 18}" font-size="13" fill="#888" text-anchor="middle">kuffo-alsinatakum.github.io</text>`;

// ================= Combined tree (first example) =================
{
  const W = 2440, H = 1660;
  const cx = { bk: 2230, wq: 1800, am: 1290, yz: 900, hy: 560, ns: 200 };
  const r = [140, 250, 370, 490, 610, 740, 870, 990];
  const nodes = [
    { id: 'ev', x: W / 2, y: r[0] - 10, c: 'event', big: true, name: 'الواقعة: حصار الحجاج لابن الزبير بمكة', sub: ['من ذي القعدة ٧٢ إلى جمادى ٧٣هـ'] },
    // heads
    { id: 'h1', x: cx.bk, y: r[1], c: 'head', name: 'صحيح البخاري', sub: ['المستوى الأول • الطرق (أ، ب، ج)'] },
    { id: 'h2', x: cx.wq, y: r[1], c: 'head', name: 'طريق الواقدي', sub: ['مدار أكثر الروايات • الطرق (د، هـ، و)'] },
    { id: 'h3', x: cx.am, y: r[1], c: 'head', name: 'الأعمش عن محمد بن زيد', sub: ['مستقل عن الواقدي • الطريق (ز)'] },
    { id: 'h4', x: cx.yz, y: r[1], c: 'head', name: 'يزيد أبو خالد', sub: ['مستقل عن الواقدي • الطريق (ح)'] },
    { id: 'h5', x: cx.hy, y: r[1], c: 'head', name: 'خبر الهيثم بن عدي', sub: ['أمر عبد الملك • الطريق (ط)'] },
    { id: 'h6', x: cx.ns, y: r[1], c: 'head', name: 'أخبار بلا إسناد', sub: ['أو مرسلة أو مبهمة'] },
    // Bukhari
    { id: 'b1', x: cx.bk, y: r[2], c: 'witness', name: 'سعيد بن جبير', sub: ['شاهد، ثقة (٩٦٦)'] },
    { id: 'b1b', x: cx.bk, y: r[3], c: 'witness', name: 'سعيد بن عمرو بن سعيد', sub: ['شاهد (٩٦٧)'] },
    { id: 'b2', x: cx.bk, y: r[4], c: 'thiqa', name: 'رجال الصحيح', sub: ['محمد بن سوقة، المحاربي، زكريا', 'إسحاق بن سعيد، أحمد بن يعقوب'] },
    { id: 'b3', x: cx.bk, y: r[5] + 10, c: 'sahih', name: 'صحيح البخاري (٩٦٦، ٩٦٧)', sub: ['أنكر ابن عمر إدخال السلاح الحرم'] },
    { id: 'b4', x: cx.bk, y: r[6] + 10, c: 'sahih', name: 'صحيح البخاري (١٦٤٠)', sub: ['نافع: إن الناس كائن بينهم قتال'] },
    // Waqidi
    { id: 'w1', x: cx.wq, y: r[2], c: 'mixed', name: 'ستة شهود مجموعون', sub: ['عباد، أبو عون، عروة، أبو الحارث', 'أم بكر بنت المسور، يوسف بن ماهك'] },
    { id: 'w2', x: cx.wq, y: r[3] + 10, c: 'mixed', name: 'رواتهم إلى الواقدي', sub: ['مصعب، شرحبيل، ابن أبي الزناد', 'المخرمي، موسى الزمعي، إسحاق بن يحيى'] },
    { id: 'w3', x: cx.wq, y: r[4] + 20, c: 'weak', name: 'الواقدي', sub: ['متروك، ساق الطرق سياقاً واحداً'] },
    { id: 'w4', x: cx.wq + 130, y: r[5] + 20, c: 'thiqa', name: 'ابن سعد', sub: ['الطبقات ٢/٩٤-٩٥'] },
    { id: 'w5', x: cx.wq - 190, y: r[5] + 20, c: 'book', name: 'الفاكهي ٢/٣٧٢', sub: ['قال الواقدي: بلا اتصال'] },
    { id: 'w6', x: cx.wq + 260, y: r[6] + 40, c: 'book', name: 'الطبري ٦/١٨٧', sub: ['عن الحارث عن ابن سعد'] },
    { id: 'w7', x: cx.wq + 30, y: r[7] + 10, c: 'book', name: 'البلاذري ٧/١٢١', sub: ['عن ابن سعد'] },
    { id: 'w8', x: cx.wq - 200, y: r[6] + 40, c: 'book', name: 'ابن عساكر ٢٨/٢٣٣', sub: ['من طريق ابن سعد'] },
    // A'mash
    { id: 'a1', x: cx.am, y: r[2], c: 'mixed', name: 'محمد بن زيد', sub: ['العبدي عند ابن معين، مقبول'] },
    { id: 'a2', x: cx.am, y: r[3], c: 'thiqa', name: 'الأعمش', sub: ['ثقة، يدلّس، وقد عنعن'] },
    { id: 'a3', x: cx.am, y: r[4], c: 'thiqa', name: 'أبو بكر بن عياش', sub: ['ثقة، ساء حفظه لما كبر'] },
    { id: 'a4', x: cx.am + 150, y: r[5] + 20, c: 'book', name: 'ابن معين ٣/٥٧٦', sub: ['سؤال الدوري: على البيت'] },
    { id: 'a5', x: cx.am - 120, y: r[5] + 20, c: 'unknown', name: 'رجلان لم نعرفهما', sub: ['محمد بن عبد الله، إبراهيم بن حبيب'] },
    { id: 'a6', x: cx.am - 120, y: r[6] + 40, c: 'book', name: 'الدينوري، المجالسة ٧/٢٢', sub: ['اتهمه الدارقطني: على ابن الزبير'] },
    { id: 'a7', x: cx.am - 120, y: r[7] + 30, c: 'book', name: 'ابن عساكر ٢٨/٢٢٢', sub: ['من طريق الدينوري'] },
    // Yazid
    { id: 'y1', x: cx.yz, y: r[2], c: 'unknown', name: 'يزيد أبو خالد', sub: ['مؤذن مكة، مسكوت عنه'] },
    { id: 'y2', x: cx.yz, y: r[3] + 30, c: 'unknown', name: 'عباس بن الفضل الطبري', sub: ['لم نجد فيه جرحاً ولا تعديلاً'] },
    { id: 'y3', x: cx.yz, y: r[4] + 40, c: 'book', name: 'الفاكهي ٢/٣٦٠ (١٦٥٦)', sub: ['الحجارة تقع على الكعبة'] },
    // Haytham
    { id: 'z1', x: cx.hy, y: r[2], c: 'thiqa', name: 'الزهري', sub: ['ثقة'] },
    { id: 'z2', x: cx.hy, y: r[3], c: 'thiqa', name: 'يونس بن يزيد', sub: ['ثقة'] },
    { id: 'z3', x: cx.hy, y: r[4], c: 'weak', name: 'الهيثم بن عدي', sub: ['كذّاب عند أبي داود'] },
    { id: 'z4', x: cx.hy, y: r[5] + 10, c: 'unknown', name: 'حفص بن عمر العمري', sub: ['لم نجد فيه جرحاً ولا تعديلاً'] },
    { id: 'z5', x: cx.hy, y: r[6] + 20, c: 'book', name: 'البلاذري ٧/٢٠٥', sub: ['رمى البيت بأمر عبد الملك'] },
    // no isnad
    { id: 'n1', x: cx.ns, y: r[2], c: 'nosanad', name: 'خليفة بن خياط ص٢٦٩', sub: ['نصب المنجنيق على الكعبة'] },
    { id: 'n2', x: cx.ns, y: r[3], c: 'nosanad', name: 'البلاذري ٧/١١٨-١١٩', sub: ['يرمي البيت، وكتاب ابن عمر'] },
    { id: 'n3', x: cx.ns, y: r[4], c: 'nosanad', name: 'عوانة، البلاذري ٧/١٢١', sub: ['رُميت الكعبة حتى ارتجّت'] },
    { id: 'n4', x: cx.ns, y: r[5], c: 'mixed', name: 'قتادة، مرسل • الطريق (ي)', sub: ['الحجر يقع قرب ابن الزبير'] },
    { id: 'n5', x: cx.ns, y: r[6], c: 'nosanad', name: 'المدائني عن أشياخ', sub: ['رمى الحجاج البيت'] },
  ];
  const E = (f, to, o = {}) => ({ f, to, ...o });
  const edges = [
    ...['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map(h => E('ev', h, { arrow: false })),
    E('h1', 'b1', { arrow: false }), E('b1', 'b1b', { arrow: false }), E('b1b', 'b2'), E('b2', 'b3'), E('b3', 'b4', { arrow: false }),
    E('h2', 'w1', { arrow: false }), E('w1', 'w2'), E('w2', 'w3'), E('w3', 'w4', { label: 'أخبرنا', side: 'r' }), E('w3', 'w5', { k: 'x', label: 'قال', side: 'l' }),
    E('w4', 'w6'), E('w4', 'w7'), E('w4', 'w8'),
    E('h3', 'a1', { arrow: false }), E('a1', 'a2', { k: 'q', label: 'عن' }), E('a2', 'a3', { k: 'q', label: 'عن' }), E('a3', 'a4', { k: 'q', label: 'سؤال لا رواية' }), E('a3', 'a5', { label: 'حدثنا', side: 'l' }), E('a5', 'a6'), E('a6', 'a7'),
    E('h4', 'y1', { arrow: false }), E('y1', 'y2', { k: 'q', label: ['حدثني (١٦٥٦)', 'عن مُرّة (٢٥٠٣)'] }), E('y2', 'y3'),
    E('h5', 'z1', { arrow: false }), E('z1', 'z2', { k: 'q', label: 'عن' }), E('z2', 'z3', { k: 'q', label: 'عن' }), E('z3', 'z4'), E('z4', 'z5'),
    E('h6', 'n1', { arrow: false }), E('n1', 'n2', { arrow: false }), E('n2', 'n3', { arrow: false }), E('n3', 'n4', { arrow: false }), E('n4', 'n5', { arrow: false }),
  ];
  let s = svgOpen(W, H) + title(W, 'الشجرة الجامعة لروايات رمي الكعبة في حصار الحجاج', 'حصار سنة ٧٢-٧٣هـ وحده، دون روايات حصار الحصين بن نمير سنة ٦٤هـ');
  s += draw(nodes, edges, 'solid');
  const vy = 1100;
  s += `<line x1="80" y1="${vy - 20}" x2="${W - 80}" y2="${vy - 20}" stroke="#ccc" stroke-width="2"/>`;
  s += `<text x="${W / 2}" y="${vy + 30}" font-size="28" font-weight="700" fill="#1F3864" text-anchor="middle" direction="rtl">الحكم النهائي</text>`;
  const px = 420, pw = W - 840, py = vy + 60, ph = 290;
  s += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="#E2EFDA" stroke="#548235" stroke-width="2.5"/>`;
  const V = [
    ['ثابت بسند صحيح:', 'الحصار والقتال في الحرم وقت الحج، وإنكار ابن عمر إدخال السلاح الحرم (البخاري)'],
    ['ثابت بتضافر طرق ضعيفة:', 'نصب المنجنيق على أبي قبيس ورمي ابن الزبير وأصحابه في المسجد'],
    ['لا يمكن الجزم به:', 'إصابة بناء الكعبة، فأكثر طرقها عن الواقدي، والطريقان الآخران ضعيفان'],
    ['لم يثبت:', 'تعمّد الحجاج استهداف الكعبة أو هدمها، وأمر عبد الملك برمي البيت، ونفي الإصابة'],
  ];
  V.forEach(([h, t], i) => {
    const y = py + 58 + i * 62;
    s += `<text x="${px + pw - 40}" y="${y}" font-size="21" fill="#375623" text-anchor="start" direction="rtl"><tspan font-weight="700">${esc(h)}</tspan> ${esc(t)}</text>`;
  });
  s += legendBar(W, 1530, [['witness', 'شاهد أو راوٍ أصلي'], ['thiqa', 'ثقة أو صدوق'], ['mixed', 'فيه كلام'], ['unknown', 'مجهول أو لم نعرفه'], ['weak', 'متروك أو متّهم'], ['sahih', 'صحيح البخاري'], ['book', 'كتب مخرِّجة'], ['nosanad', 'خبر بلا إسناد']]);
  s += `<text x="${W / 2}" y="1590" font-size="16" fill="#555" text-anchor="middle" direction="rtl">الخط المتصل اتصال مصرّح به، والمتقطع البرتقالي عنعنة أو اتصال غير مؤكد، والمنقّط الأحمر انقطاع</text>`;
  s += footer(W, H) + '</svg>';
  save('combined_tree.png', s);
}

// ================= Single trees (second example) =================
function single(file, W, H, t, sub, nodes, edges, note) {
  let s = svgOpen(W, H) + title(W, t, sub) + draw(nodes, edges, 'light');
  if (note) {
    const lines = note; const nw = 420, nh = 22 + lines.length * 22;
    s += `<rect x="20" y="20" width="${nw}" height="${nh}" rx="10" fill="#F7F7F7" stroke="#999"/>`;
    lines.forEach((l, i) => { s += `<text x="${20 + nw - 14}" y="${46 + i * 22}" font-size="14" fill="#333" text-anchor="start" direction="rtl">${esc(l)}</text>`; });
  }
  s += footer(W, H) + '</svg>';
  save(file, s);
}

single('tree1_bukhari.png', 1200, 1000, 'شجرة إسنادَي البخاري في إنكار ابن عمر على الحجاج', 'صحيح البخاري، كتاب العيدين (٩٦٦، ٩٦٧)، رواية أبي ذر الهروي', [
  { id: 'j', x: 870, y: 170, c: 'witness', name: 'سعيد بن جبير', sub: ['شاهد الواقعة، كان مع ابن عمر بمنى'] },
  { id: 'a', x: 330, y: 170, c: 'witness', name: 'سعيد بن عمرو بن سعيد', sub: ['شاهد الواقعة، كان عند ابن عمر'] },
  { id: 'ms', x: 870, y: 330, c: 'thiqa', name: 'محمد بن سوقة', sub: ['من رجال الصحيح'] },
  { id: 'is', x: 330, y: 330, c: 'thiqa', name: 'إسحاق بن سعيد', sub: ['ابنه، من رجال الصحيح'] },
  { id: 'mh', x: 870, y: 490, c: 'thiqa', name: 'المحاربي', sub: ['من رجال الصحيح'] },
  { id: 'ay', x: 330, y: 560, c: 'thiqa', name: 'أحمد بن يعقوب', sub: ['من رجال الصحيح'] },
  { id: 'zk', x: 870, y: 650, c: 'thiqa', name: 'زكريا بن يحيى', sub: ['من رجال الصحيح'] },
  { id: 'bk', x: 600, y: 820, c: 'sahih', name: 'البخاري، الصحيح (٩٦٦، ٩٦٧)', sub: ['أنت أصبتني... وأدخلت السلاح في الحرم', 'رواية أبي ذر: فروق لفظية لا تغيّر المعنى'] },
], [
  { f: 'j', to: 'ms', label: 'عن' }, { f: 'ms', to: 'mh', label: 'حدثنا' }, { f: 'mh', to: 'zk', label: 'حدثنا' }, { f: 'zk', to: 'bk', label: 'حدثنا' },
  { f: 'a', to: 'is', label: 'عن أبيه', side: 'l' }, { f: 'is', to: 'ay', label: 'حدثني', side: 'l' }, { f: 'ay', to: 'bk', label: 'حدثنا', side: 'l' },
]);

single('tree2_waqidi.png', 1700, 1450, 'شجرة طريق الواقدي في حصار الحجاج', 'كل هذه الكتب ترجع إلى الواقدي، فهي طريق واحد مهما تعددت', [
  { id: 'abbad', x: 1530, y: 160, c: 'witness', name: 'عباد بن عبد الله بن الزبير', sub: ['ثقة'] },
  { id: 'urwa', x: 1260, y: 160, c: 'witness', name: 'عروة بن الزبير', sub: ['ثقة'] },
  { id: 'abuawn', x: 990, y: 160, c: 'unknown', name: 'أبو عون', sub: ['مستور الحال'] },
  { id: 'umbakr', x: 730, y: 160, c: 'mixed', name: 'أم بكر بنت المسور', sub: ['مقبولة'] },
  { id: 'abuharith', x: 460, y: 160, c: 'unknown', name: 'أبو الحارث بن عبد الله', sub: ['مجهول'] },
  { id: 'yusuf', x: 180, y: 160, c: 'witness', name: 'يوسف بن ماهك', sub: ['ثقة'] },
  { id: 'abulaswad', x: 1530, y: 320, c: 'thiqa', name: 'أبو الأسود يتيم عروة', sub: ['ثقة'] },
  { id: 'hisham', x: 1260, y: 320, c: 'thiqa', name: 'هشام بن عروة', sub: ['ثقة ربما دلّس'] },
  { id: 'musab', x: 1530, y: 500, c: 'mixed', name: 'مصعب بن ثابت', sub: ['لين الحديث'] },
  { id: 'ibnzinad', x: 1260, y: 500, c: 'mixed', name: 'ابن أبي الزناد', sub: ['صدوق تغيّر حفظه'] },
  { id: 'shurahbil', x: 1010, y: 500, c: 'unknown', name: 'شرحبيل بن أبي عون', sub: ['مستور الحال'] },
  { id: 'abdallah', x: 750, y: 500, c: 'thiqa', name: 'عبد الله بن جعفر المخرمي', sub: ['ليس به بأس'] },
  { id: 'musa', x: 470, y: 500, c: 'mixed', name: 'موسى بن يعقوب الزمعي', sub: ['صدوق سيئ الحفظ'] },
  { id: 'ishaq', x: 180, y: 500, c: 'weak', name: 'إسحاق بن يحيى', sub: ['متروك'] },
  { id: 'waqidi', x: 850, y: 740, c: 'weak', name: 'الواقدي (ت ٢٠٧هـ)', sub: ['متروك مع سعة علمه', 'ساق الطرق كلها سياقاً واحداً'] },
  { id: 'ibnsad', x: 1100, y: 940, c: 'thiqa', name: 'ابن سعد', sub: ['الطبقات ٢/٩٤-٩٥'] },
  { id: 'fakihi', x: 560, y: 940, c: 'book', name: 'الفاكهي، أخبار مكة ٢/٣٧٢', sub: ['قال الواقدي، ولم يدركه'] },
  { id: 'tabari', x: 1420, y: 1140, c: 'book', name: 'الطبري ٦/١٨٧', sub: ['عن الحارث عن ابن سعد'] },
  { id: 'baladhuri', x: 1100, y: 1140, c: 'book', name: 'البلاذري ٧/١٢١', sub: ['حدثني محمد بن سعد'] },
  { id: 'ibnasakir', x: 780, y: 1140, c: 'book', name: 'ابن عساكر ٢٨/٢٣٣', sub: ['من طريق ابن سعد'] },
], [
  { f: 'abbad', to: 'abulaswad' }, { f: 'abulaswad', to: 'musab' },
  { f: 'urwa', to: 'hisham', k: 'q', label: ['عن أبيه', 'وعند الفاكهي: هشام رأى'], side: 'l' }, { f: 'hisham', to: 'ibnzinad' },
  { f: 'abuawn', to: 'shurahbil', label: 'عن أبيه' }, { f: 'abuawn', to: 'abdallah' }, { f: 'umbakr', to: 'abdallah' },
  { f: 'abuharith', to: 'musa', label: 'عن عمه' }, { f: 'yusuf', to: 'ishaq' },
  ...['musab', 'ibnzinad', 'shurahbil', 'abdallah', 'musa', 'ishaq'].map(f => ({ f, to: 'waqidi', arrow: true })),
  { f: 'waqidi', to: 'ibnsad', label: 'أخبرنا' }, { f: 'waqidi', to: 'fakihi', k: 'x', label: 'قال', side: 'l' },
  { f: 'ibnsad', to: 'tabari' }, { f: 'ibnsad', to: 'baladhuri' }, { f: 'ibnsad', to: 'ibnasakir' },
], ['ملاحظة: الأسانيد الستة ضعّفها محقق الطبقات كلها،', 'ولا يُعرف لأيها تعود جملة رمي الكعبة،', 'لأن الواقدي ساقها سياقاً واحداً.']);

single('tree3_amash.png', 1200, 1250, 'شجرة رواية الأعمش عن محمد بن زيد', 'المرمى مختلف بين الطريقين: على البيت، أم على ابن الزبير', [
  { id: 'mz', x: 600, y: 170, c: 'mixed', name: 'محمد بن زيد', sub: ['هو العبدي عند ابن معين، مقبول', 'وابن عبد الله بن عمر عند الدينوري'] },
  { id: 'am', x: 600, y: 370, c: 'thiqa', name: 'الأعمش', sub: ['ثقة حافظ، يدلّس'] },
  { id: 'ab', x: 600, y: 540, c: 'thiqa', name: 'أبو بكر بن عياش', sub: ['ثقة، ساء حفظه لما كبر، وكتابه صحيح'] },
  { id: 'im', x: 900, y: 760, c: 'book', name: 'ابن معين، التاريخ ٣/٥٧٦', sub: ['سؤال الدوري', 'لفظه: وضع المنجنيق على البيت'] },
  { id: 'ma', x: 330, y: 720, c: 'unknown', name: 'محمد بن عبد الله', sub: ['لم نعرفه'] },
  { id: 'ih', x: 330, y: 870, c: 'unknown', name: 'إبراهيم بن حبيب', sub: ['لم نجد له ترجمة'] },
  { id: 'dn', x: 330, y: 1030, c: 'book', name: 'الدينوري، المجالسة ٧/٢٢', sub: ['اتهمه الدارقطني', 'لفظه: وضع المنجنيق على ابن الزبير'] },
  { id: 'ia', x: 820, y: 1060, c: 'book', name: 'ابن عساكر ٢٨/٢٢٢', sub: ['من طريق الدينوري'] },
], [
  { f: 'mz', to: 'am', k: 'q', label: 'عن' }, { f: 'am', to: 'ab', k: 'q', label: 'عن' },
  { f: 'ab', to: 'im', k: 'q', label: 'سؤال لا رواية' }, { f: 'ab', to: 'ma', label: 'حدثنا', side: 'l' },
  { f: 'ma', to: 'ih', label: 'حدثنا', side: 'l' }, { f: 'ih', to: 'dn', label: 'حدثنا', side: 'l' },
], null);
// ibn asakir from dinawari: draw separately as right-going edge
single('tree4_yazid.png', 1100, 900, 'شجرة رواية يزيد أبي خالد عند الفاكهي', 'في الرواية ٢٥٠٣ واسطة اسمها مُرّة سقطت في الروايتين ١٦٥٦ و١٦٧٦', [
  { id: 'yz', x: 550, y: 170, c: 'unknown', name: 'يزيد أبو خالد، مؤذن مكة', sub: ['ذكره ابن أبي حاتم وسكت عنه', 'وسُمّي في الرواية ١٦٧٦ يزيد بن خالد'] },
  { id: 'mr', x: 280, y: 400, c: 'unknown', name: 'مُرّة', sub: ['مجهول، في الرواية ٢٥٠٣ وحدها'] },
  { id: 'ab', x: 550, y: 570, c: 'unknown', name: 'عباس بن الفضل الطبري (ت ٢٧٨هـ)', sub: ['لم نجد فيه جرحاً ولا تعديلاً'] },
  { id: 'fk', x: 550, y: 740, c: 'book', name: 'الفاكهي، أخبار مكة ٢/٣٦٠ (١٦٥٦)', sub: ['سمع ابن الزبير صوت الحجارة تقع على الكعبة'] },
], [
  { f: 'yz', to: 'ab', k: 'q', label: 'حدثني (١٦٥٦، ١٦٧٦)' }, { f: 'yz', to: 'mr', label: 'ثنا', side: 'l' },
  { f: 'mr', to: 'ab', k: 'q', label: 'عن', side: 'l' }, { f: 'ab', to: 'fk', label: 'حدثنا' },
], null);

single('tree5_haytham.png', 1000, 1000, 'شجرة خبر الهيثم بن عدي في أمر عبد الملك', 'البلاذري ٧/٢٠٥: فلم يلبث أن رماه الحجاج وهو عامله وصاحبه بأمره', [
  { id: 'zh', x: 500, y: 170, c: 'thiqa', name: 'الزهري', sub: ['ثقة'] },
  { id: 'yn', x: 500, y: 330, c: 'thiqa', name: 'يونس بن يزيد الأيلي', sub: ['ثقة'] },
  { id: 'hy', x: 500, y: 500, c: 'weak', name: 'الهيثم بن عدي', sub: ['كذّاب عند أبي داود', 'كان يكذب، عند البخاري وابن معين'] },
  { id: 'hf', x: 500, y: 680, c: 'unknown', name: 'حفص بن عمر العمري', sub: ['لم نجد فيه جرحاً ولا تعديلاً'] },
  { id: 'bl', x: 500, y: 840, c: 'book', name: 'البلاذري، أنساب الأشراف ٧/٢٠٥', sub: ['الخبر ساقط بالهيثم'] },
], [
  { f: 'zh', to: 'yn', k: 'q', label: 'عن' }, { f: 'yn', to: 'hy', k: 'q', label: 'عن' },
  { f: 'hy', to: 'hf', label: 'عن' }, { f: 'hf', to: 'bl', label: 'حدثني' },
], null);
console.log('done');

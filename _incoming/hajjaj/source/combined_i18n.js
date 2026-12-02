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
const LANG = process.argv[2] || 'en';
const DIR = LANG === 'ar' ? 'rtl' : 'ltr';
const tw = (s, fs) => s.length * fs * (DIR === 'rtl' ? 0.47 : 0.5);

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
  s += `<text x="${n.x}" y="${ty}" font-size="${fsN}" font-weight="700" fill="${tc}" text-anchor="middle" direction="${DIR}">${esc(n.name)}</text>`;
  lines.forEach((l, i) => { s += `<text x="${n.x}" y="${ty + 6 + (i + 1) * (fsS + 5) - 4}" font-size="${fsS}" fill="${sc}" text-anchor="middle" direction="${DIR}">${esc(l)}</text>`; });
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
    const right = (DIR === 'rtl') ? e.side !== 'l' : e.side === 'l';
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
    const x = 70 + step * i;
    s += `<rect x="${x}" y="${y - 14}" width="20" height="20" rx="3" fill="${P[c].fill}"/><text x="${x + 28}" y="${y + 2}" font-size="15" fill="#333" text-anchor="start" direction="ltr">${esc(l)}</text>`;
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
const title = (W, t, s) => `<text x="${W / 2}" y="46" font-size="30" font-weight="700" fill="#1F3864" text-anchor="middle" direction="${DIR}">${esc(t)}</text>` + (s ? `<text x="${W / 2}" y="80" font-size="17" fill="#555" text-anchor="middle" direction="${DIR}">${esc(s)}</text>` : '');
const footer = (W, H) => `<text x="${W / 2}" y="${H - 18}" font-size="13" fill="#888" text-anchor="middle">kuffo-alsinatakum.github.io</text>`;


// ================= Translated combined tree =================
const T = {
 en: {
  title: 'Combined Tree of the Reports That the Kaaba Was Struck in al-Hajjaj\'s Siege',
  subtitle: 'The siege of 72-73 AH only, excluding reports of the siege of al-Husayn ibn Numayr in 64 AH',
  ev: ['Event: al-Hajjaj besieges Ibn al-Zubayr in Mecca', 'From Dhu al-Qa\'da 72 to Jumada 73 AH'],
  h1: ['Sahih al-Bukhari', 'First level • Routes (A, B, C)'],
  h2: ['Route of al-Waqidi', 'Hub of most reports • Routes (D, E, F)'],
  h3: ['al-A\'mash from Muhammad ibn Zayd', 'Independent of al-Waqidi • Route (G)'],
  h4: ['Yazid Abu Khalid', 'Independent of al-Waqidi • Route (H)'],
  h5: ['Report of al-Haytham ibn \'Adi', '\'Abd al-Malik\'s order • Route (I)'],
  h6: ['Reports without a chain', 'or mursal, or from unnamed sources'],
  b1: ['Sa\'id ibn Jubayr', 'Witness, trustworthy (966)'],
  b1b: ['Sa\'id ibn \'Amr ibn Sa\'id', 'Witness (967)'],
  b2: ['Narrators of the Sahih', 'Ibn Suqa, al-Muharibi, Zakariyya', 'Ishaq ibn Sa\'id, Ahmad ibn Ya\'qub'],
  b3: ['Sahih al-Bukhari (966, 967)', 'Ibn \'Umar objected to arms in the Sanctuary'],
  b4: ['Sahih al-Bukhari (1640)', 'Nafi\': there will be fighting'],
  w1: ['Six witnesses combined', '\'Abbad, Abu \'Awn, \'Urwa, Abu al-Harith', 'Umm Bakr bint al-Miswar, Yusuf ibn Mahak'],
  w2: ['Their narrators to al-Waqidi', 'Mus\'ab, Shurahbil, Ibn Abi al-Zinad', 'al-Makhrami, Musa al-Zam\'i, Ishaq ibn Yahya'],
  w3: ['al-Waqidi', 'Abandoned; merged the chains into one account'],
  w4: ['Ibn Sa\'d', 'al-Tabaqat 2/94-95'],
  w5: ['al-Fakihi 2/372', '"al-Waqidi said": broken'],
  w6: ['al-Tabari 6/187', 'from al-Harith from Ibn Sa\'d'],
  w7: ['al-Baladhuri 7/121', 'from Ibn Sa\'d'],
  w8: ['Ibn \'Asakir 28/233', 'via Ibn Sa\'d'],
  a1: ['Muhammad ibn Zayd', 'al-\'Abdi per Ibn Ma\'in; accepted'],
  a2: ['al-A\'mash', 'Trustworthy, practiced tadlis, used \'an'],
  a3: ['Abu Bakr ibn \'Ayyash', 'Trustworthy; memory declined with age'],
  a4: ['Ibn Ma\'in 3/576', 'al-Duri asked: "against the House"'],
  a5: ['Two unidentified men', 'Muhammad ibn \'Abd Allah', 'Ibrahim ibn Habib'],
  a6: ['al-Dinawari, al-Mujalasa 7/22', 'Accused by al-Daraqutni: "against Ibn al-Zubayr"'],
  a7: ['Ibn \'Asakir 28/222', 'via al-Dinawari'],
  y1: ['Yazid Abu Khalid', 'Muezzin of Mecca; critics silent'],
  y2: ['\'Abbas ibn al-Fadl al-Tabari', 'No criticism or praise found'],
  y3: ['al-Fakihi 2/360 (1656)', 'Stones striking the Kaaba'],
  z1: ['al-Zuhri', 'Trustworthy'], z2: ['Yunus ibn Yazid', 'Trustworthy'],
  z3: ['al-Haytham ibn \'Adi', 'A liar per Abu Dawud'],
  z4: ['Hafs ibn \'Umar al-\'Umari', 'No criticism or praise found'],
  z5: ['al-Baladhuri 7/205', 'Fired at the House on \'Abd al-Malik\'s order'],
  n1: ['Khalifa ibn Khayyat p. 269', 'Set up the mangonel against the Kaaba'],
  n2: ['al-Baladhuri 7/118-119', 'Firing at the House; Ibn \'Umar\'s letter'],
  n3: ['\'Awana, al-Baladhuri 7/121', 'The Kaaba was pelted until it shook'],
  n4: ['Qatada, mursal • Route (J)', 'A stone lands near Ibn al-Zubayr'],
  n5: ['al-Mada\'ini from elders', 'Al-Hajjaj fired at the House'],
  L: { akhbarana: 'informed us', qala: 'said', an: '\'an', sual: 'a question, not a narration', haddathana: 'narrated to us', y: ['narrated to me (1656)', 'from Murra (2503)'] },
  vt: 'Final Verdict',
  V: [
   ['Established by an authentic chain:', 'the siege and fighting in the Sanctuary during Hajj, and Ibn \'Umar\'s objection to arms in the Sanctuary (al-Bukhari)'],
   ['Established by converging weak routes:', 'the mangonel set up on Abu Qubays and fired at Ibn al-Zubayr and his men in the Mosque'],
   ['Cannot be asserted:', 'that the Kaaba structure was hit; most routes are from al-Waqidi, and the other two are weak'],
   ['Not established:', 'that al-Hajjaj deliberately targeted or demolished the Kaaba, that \'Abd al-Malik ordered it, or that it was not hit'],
  ],
  leg: [['witness', 'Witness or original narrator'], ['thiqa', 'Trustworthy or truthful'], ['mixed', 'Criticized'], ['unknown', 'Unknown or unidentified'], ['weak', 'Abandoned or accused'], ['sahih', 'Sahih al-Bukhari'], ['book', 'Collecting books'], ['nosanad', 'Report without a chain']],
  lines: 'Solid line: stated connection • Orange dashed: \'an\'ana or unconfirmed connection • Red dotted: a break',
 },
 tr: {
  title: 'Haccâc Kuşatmasında Kâbe\'ye Atış Rivayetlerinin Câmi Ağacı',
  subtitle: 'Yalnızca 72-73 H. kuşatması; 64 H.\'deki Husayn b. Numeyr kuşatmasının rivayetleri hariç',
  ev: ['Olay: Haccâc\'ın Mekke\'de İbnü\'z-Zübeyr\'i kuşatması', '72 Zilkade\'den 73 Cemâziyelevvel\'e kadar'],
  h1: ['Sahîh-i Buhârî', 'Birinci seviye • Tarikler (A, B, C)'],
  h2: ['Vâkıdî tariki', 'Rivayetlerin çoğunun medârı • Tarikler (D, E, F)'],
  h3: ['A\'meş, Muhammed b. Zeyd\'den', 'Vâkıdî\'den bağımsız • Tarik (G)'],
  h4: ['Yezîd Ebû Hâlid', 'Vâkıdî\'den bağımsız • Tarik (H)'],
  h5: ['Heysem b. Adî\'nin haberi', 'Abdülmelik\'in emri • Tarik (I)'],
  h6: ['İsnadsız haberler', 'veya mürsel ya da mübhem'],
  b1: ['Saîd b. Cübeyr', 'Şahit, sika (966)'],
  b1b: ['Saîd b. Amr b. Saîd', 'Şahit (967)'],
  b2: ['Sahîh\'in râvileri', 'İbn Sûka, el-Muhâribî, Zekeriyyâ', 'İshak b. Saîd, Ahmed b. Ya\'kûb'],
  b3: ['Sahîh-i Buhârî (966, 967)', 'İbn Ömer Harem\'e silah sokulmasına itiraz etti'],
  b4: ['Sahîh-i Buhârî (1640)', 'Nâfi\': İnsanlar arasında savaş olacak'],
  w1: ['Bir araya getirilmiş altı şahit', 'Abbâd, Ebû Avn, Urve, Ebü\'l-Hâris', 'Ümmü Bekir bt. Misver, Yûsuf b. Mâhek'],
  w2: ['Onlardan Vâkıdî\'ye râviler', 'Mus\'ab, Şurahbîl, İbn Ebü\'z-Zinâd', 'el-Mahramî, Mûsâ ez-Zem\'î, İshak b. Yahyâ'],
  w3: ['el-Vâkıdî', 'Metrûk; tarikleri tek metinde birleştirdi'],
  w4: ['İbn Sa\'d', 'et-Tabakât 2/94-95'],
  w5: ['Fâkihî 2/372', '"Vâkıdî dedi ki": munkatı'],
  w6: ['Taberî 6/187', 'Hâris\'ten, İbn Sa\'d\'dan'],
  w7: ['Belâzürî 7/121', 'İbn Sa\'d\'dan'],
  w8: ['İbn Asâkir 28/233', 'İbn Sa\'d tarikiyle'],
  a1: ['Muhammed b. Zeyd', 'İbn Maîn\'e göre el-Abdî; makbul'],
  a2: ['A\'meş', 'Sika, müdellis, an\'ane ile rivayet etti'],
  a3: ['Ebû Bekir b. Ayyâş', 'Sika; yaşlanınca hafızası bozuldu'],
  a4: ['İbn Maîn 3/576', 'Dûrî\'nin sorusu: "Beyt\'e karşı"'],
  a5: ['Tanınmayan iki kişi', 'Muhammed b. Abdullah', 'İbrâhim b. Habîb'],
  a6: ['Dîneverî, el-Mücâlese 7/22', 'Dârekutnî itham etti: "İbnü\'z-Zübeyr\'e karşı"'],
  a7: ['İbn Asâkir 28/222', 'Dîneverî tarikiyle'],
  y1: ['Yezîd Ebû Hâlid', 'Mekke müezzini; hakkında sükût edilmiş'],
  y2: ['Abbâs b. el-Fazl et-Taberî', 'Cerh ve ta\'dil bulunamadı'],
  y3: ['Fâkihî 2/360 (1656)', 'Taşlar Kâbe\'ye düşüyor'],
  z1: ['Zührî', 'Sika'], z2: ['Yûnus b. Yezîd', 'Sika'],
  z3: ['Heysem b. Adî', 'Ebû Dâvûd\'a göre kezzâb'],
  z4: ['Hafs b. Ömer el-Ömerî', 'Cerh ve ta\'dil bulunamadı'],
  z5: ['Belâzürî 7/205', 'Abdülmelik\'in emriyle Beyt\'e atış'],
  n1: ['Halîfe b. Hayyât s. 269', 'Mancınığı Kâbe\'ye karşı kurdu'],
  n2: ['Belâzürî 7/118-119', 'Beyt\'e atış; İbn Ömer\'in mektubu'],
  n3: ['Avâne, Belâzürî 7/121', 'Kâbe sarsılıncaya kadar taşlandı'],
  n4: ['Katâde, mürsel • Tarik (J)', 'Taş İbnü\'z-Zübeyr\'in yakınına düşüyor'],
  n5: ['Medâinî, şeyhlerden', 'Haccâc Beyt\'e atış yaptı'],
  L: { akhbarana: 'ahberanâ', qala: 'dedi ki', an: 'an', sual: 'soru, rivayet değil', haddathana: 'haddesenâ', y: ['haddesenî (1656)', 'Mürre\'den (2503)'] },
  vt: 'Nihai Hüküm',
  V: [
   ['Sahih isnadla sabit:', 'hac vaktinde Harem\'de kuşatma ve savaş, İbn Ömer\'in Harem\'e silah sokulmasına itirazı (Buhârî)'],
   ['Zayıf tariklerin birleşmesiyle sabit:', 'mancınığın Ebû Kubeys\'e kurulması ve Mescid\'deki İbnü\'z-Zübeyr ile adamlarına atış'],
   ['Kesin hüküm verilemez:', 'Kâbe binasının isabet alması; tariklerin çoğu Vâkıdî\'den, diğer ikisi zayıf'],
   ['Sabit değil:', 'Haccâc\'ın Kâbe\'yi kasten hedef alması veya yıkması, Abdülmelik\'in emri ve isabetin olmadığı iddiası'],
  ],
  leg: [['witness', 'Şahit veya asıl râvi'], ['thiqa', 'Sika veya sadûk'], ['mixed', 'Hakkında söz var'], ['unknown', 'Meçhul veya tanınmayan'], ['weak', 'Metrûk veya müttehem'], ['sahih', 'Sahîh-i Buhârî'], ['book', 'Tahric eden kitaplar'], ['nosanad', 'İsnadsız haber']],
  lines: 'Düz çizgi: açık ittisal • Turuncu kesikli: an\'ane veya kesin olmayan ittisal • Kırmızı noktalı: inkıta',
 },
}[LANG];

{
  const W = 2440, H = 1660;
  const M = x => W - x; // mirror for left-to-right reading
  const cx0 = { bk: 2230, wq: 1800, am: 1290, yz: 900, hy: 560, ns: 200 };
  const cx = Object.fromEntries(Object.entries(cx0).map(([k, v]) => [k, M(v)]));
  const r = [140, 250, 370, 490, 610, 740, 870, 990];
  const N = (id, x, y, c, o = {}) => ({ id, x, y, c, name: T[id][0], sub: T[id].slice(1), ...o });
  const nodes = [
    N('ev', W / 2, r[0] - 10, 'event', { big: true }),
    N('h1', cx.bk, r[1], 'head'), N('h2', cx.wq, r[1], 'head'), N('h3', cx.am, r[1], 'head'),
    N('h4', cx.yz, r[1], 'head'), N('h5', cx.hy, r[1], 'head'), N('h6', cx.ns, r[1], 'head'),
    N('b1', cx.bk, r[2], 'witness'), N('b1b', cx.bk, r[3], 'witness'), N('b2', cx.bk, r[4], 'thiqa'),
    N('b3', cx.bk, r[5] + 10, 'sahih'), N('b4', cx.bk, r[6] + 10, 'sahih'),
    N('w1', cx.wq, r[2], 'mixed'), N('w2', cx.wq, r[3] + 10, 'mixed'), N('w3', cx.wq, r[4] + 20, 'weak'),
    N('w4', cx.wq - 130, r[5] + 20, 'thiqa'), N('w5', cx.wq + 150, r[5] + 20, 'book'),
    N('w6', cx.wq - 190, r[6] + 40, 'book'), N('w7', cx.wq - 30, r[7] + 10, 'book'), N('w8', cx.wq + 200, r[6] + 40, 'book'),
    N('a1', cx.am, r[2], 'mixed'), N('a2', cx.am, r[3], 'thiqa'), N('a3', cx.am, r[4], 'thiqa'),
    N('a4', cx.am - 120, r[5] + 20, 'book'), N('a5', cx.am + 150, r[5] + 20, 'unknown'),
    N('a6', cx.am + 150, r[6] + 40, 'book'), N('a7', cx.am + 150, r[7] + 30, 'book'),
    N('y1', cx.yz, r[2], 'unknown'), N('y2', cx.yz, r[3] + 30, 'unknown'), N('y3', cx.yz, r[4] + 40, 'book'),
    N('z1', cx.hy, r[2], 'thiqa'), N('z2', cx.hy, r[3], 'thiqa'), N('z3', cx.hy, r[4], 'weak'),
    N('z4', cx.hy, r[5] + 10, 'unknown'), N('z5', cx.hy, r[6] + 20, 'book'),
    N('n1', cx.ns, r[2], 'nosanad'), N('n2', cx.ns, r[3], 'nosanad'), N('n3', cx.ns, r[4], 'nosanad'),
    N('n4', cx.ns, r[5], 'mixed'), N('n5', cx.ns, r[6], 'nosanad'),
  ];
  const L = T.L;
  const E = (f, to, o = {}) => ({ f, to, ...o });
  const edges = [
    ...['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map(h => E('ev', h, { arrow: false })),
    E('h1', 'b1', { arrow: false }), E('b1', 'b1b', { arrow: false }), E('b1b', 'b2'), E('b2', 'b3'), E('b3', 'b4', { arrow: false }),
    E('h2', 'w1', { arrow: false }), E('w1', 'w2'), E('w2', 'w3'), E('w3', 'w4', { label: L.akhbarana, side: 'r' }), E('w3', 'w5', { k: 'x', label: L.qala, side: 'l' }),
    E('w4', 'w6'), E('w4', 'w7'), E('w4', 'w8'),
    E('h3', 'a1', { arrow: false }), E('a1', 'a2', { k: 'q', label: L.an }), E('a2', 'a3', { k: 'q', label: L.an }), E('a3', 'a4', { k: 'q', label: L.sual }), E('a3', 'a5', { label: L.haddathana, side: 'l' }), E('a5', 'a6'), E('a6', 'a7'),
    E('h4', 'y1', { arrow: false }), E('y1', 'y2', { k: 'q', label: L.y }), E('y2', 'y3'),
    E('h5', 'z1', { arrow: false }), E('z1', 'z2', { k: 'q', label: L.an }), E('z2', 'z3', { k: 'q', label: L.an }), E('z3', 'z4'), E('z4', 'z5'),
    E('h6', 'n1', { arrow: false }), E('n1', 'n2', { arrow: false }), E('n2', 'n3', { arrow: false }), E('n3', 'n4', { arrow: false }), E('n4', 'n5', { arrow: false }),
  ];
  let s = svgOpen(W, H) + title(W, T.title, T.subtitle);
  s += draw(nodes, edges, 'solid');
  const vy = 1100;
  s += `<line x1="80" y1="${vy - 20}" x2="${W - 80}" y2="${vy - 20}" stroke="#ccc" stroke-width="2"/>`;
  s += `<text x="${W / 2}" y="${vy + 30}" font-size="28" font-weight="700" fill="#1F3864" text-anchor="middle">${esc(T.vt)}</text>`;
  const px = 300, pw = W - 600, py = vy + 60, ph = 290;
  s += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="#E2EFDA" stroke="#548235" stroke-width="2.5"/>`;
  T.V.forEach(([h, t], i) => {
    const y = py + 58 + i * 62;
    s += `<text x="${px + 40}" y="${y}" font-size="20" fill="#375623" text-anchor="start" direction="ltr"><tspan font-weight="700">${esc(h)}</tspan> ${esc(t)}</text>`;
  });
  s += legendBar(W, 1530, T.leg);
  s += `<text x="${W / 2}" y="1590" font-size="16" fill="#555" text-anchor="middle">${esc(T.lines)}</text>`;
  s += footer(W, H) + '</svg>';
  save(`combined_tree_${LANG}.png`, s);
  console.log('ok', LANG);
}

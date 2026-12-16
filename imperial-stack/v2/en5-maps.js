/* The Imperial Stack v2 · en5-maps.js (round EN-5c-pick3, 16 Dec 2026; handoff prototypes/en-5/HANDOFF-EN5c-pick3.md in imperial-stack-work)
   WHERE, ON A MAP; HOW, ON THE ORRERY. Elias, 16 Dec: the orrery “shows how the order works very well, but seen alone, scene after scene, it
   goes stale”; maps “in more scenes beside the orrery”, and an introduction that moves, on the world map. Every scene of both depths has one
   choice (FORM, below; the table is prototypes/en-5/pick3/TABLE.md in imperial-stack-work): the orrery (how it works), the map (where:
   places, flows, routes, chokepoints, blocs), or both (the orrery, and a small map beside it in the left column).
   A map scene is a list of pages; each page a list of items (v2/en5-mapkit.js) shown from a flag the line already fires (its cues in
   v2/lines.js and v2/en4-lines.js), so the map changes with the words, as the orrery does. Items of the pages before stay; Back takes them
   away again. Places, members and dates are those the line names or the site already shows; a figure carries its date and source.
   New words on the maps are drafts (EN-5c-pick3 report, “New copy”). */
(function () {
  'use strict';
  var X = window.ISX; if (!X || !X.en4 || !X.mapkit) return;
  var PH = function () { return window.innerWidth < 641; };

  /* ---------- places ([lon, lat]) ---------- */
  var P = { london: [-0.13, 51.51], washington: [-77.04, 38.91], newyork: [-74.0, 40.71], moscow: [37.62, 55.75], beijing: [116.4, 39.9], genoa: [8.93, 44.41], amsterdam: [4.9, 52.37],
    buenos: [-58.38, -34.6], montreal: [-73.57, 45.5], bombay: [72.88, 19.08], sydney: [151.21, -33.87], cape: [18.42, -33.92], calcutta: [88.36, 22.57], shenzhen: [114.06, 22.54], cupertino: [-122.03 + 360, 37.32],
    seville: [-5.98, 37.39], caffa: [35.38, 45.03], mexico: [-99.13, 19.43], potosi: [-65.75, -19.58], berlin: [13.4, 52.52], tokyo: [139.69, 35.69], cairo: [31.24, 30.04], lagos: [3.38, 6.52], kl: [101.69, 3.14], ottawa: [-75.7, 45.42],
    bw: [-71.44, 44.26], gulf: [50.1, 26.29], brasilia: [-47.88, -15.79], seoul: [126.98, 37.57], bangkok: [100.5, 13.76], jakarta: [106.85, -6.21], brussels: [4.35, 50.85], frankfurt: [8.68, 50.11], maastricht: [5.69, 50.85],
    shanghai: [121.47, 31.23], delhi: [77.21, 28.61], kyiv: [30.52, 50.45], sv: [-122.06 + 360, 37.39], sf: [-122.42, 37.77] };
  /* ---------- members (ISO 3166-1 numeric, world-atlas): only lists with a date and a document ---------- */
  var NATO49 = ['840', '124', '826', '250', '056', '528', '442', '578', '208', '352', '380', '620'];   /* the North Atlantic Treaty, Washington, 4 April 1949: its twelve signatories */
  var WP55 = ['643', '804', '112', '440', '428', '233', '498', '268', '051', '031', '398', '860', '795', '417', '762', '616', '203', '703', '348', '642', '100', '008'];   /* the Warsaw Pact, 14 May 1955: the Soviet Union (its republics, today's borders), Poland, Czechoslovakia (today's Czechia and Slovakia), Hungary, Romania, Bulgaria, Albania; East Germany below */
  var OTT32 = ['826', '124', '036', '554', '710', '356', '586', '050', '104', '716', '372'];   /* the Ottawa agreements, 1932 (the site's tag: 21 July to 20 August 1932): the United Kingdom, Canada (Newfoundland with it today), Australia, New Zealand, South Africa, British India (today's India, Pakistan, Bangladesh, Myanmar), Southern Rhodesia (Zimbabwe), the Irish Free State */
  var EURO99 = ['276', '250', '380', '724', '528', '056', '040', '620', '246', '372', '442'];   /* the euro's eleven, 1 January 1999 */
  var PAX = ['840', '392', '410', '702', '826', '376', '036', '634', '784', '356', '752', '608', '246', '578', '528', '276', '300', '398', '032', '152', '188', '222', '591', '380', '600'];   /* Pax Silica's signatories in the order they signed, 12 Dec 2025 to 23 Oct 2026 (data/orbit.json, US State Department lists as compiled 23 Oct 2026); the EU's signature is not a country */
  var TETH = [P.ottawa, P.cairo, P.delhi, P.buenos, P.lagos, [149.13, -35.28], P.kl];   /* 1944's drawing: Britain's tethers (Canada, Egypt, India, Argentina, West Africa, Australia, Malaya) */
  var TETHN = ['Canada', 'Egypt', 'India', 'Argentina', 'West Africa', 'Australia', 'Malaya'];
  var W1 = [-128, 4, 150, 74], W1p = [-20, 20, 80, 70], AT = [-80, -40, 160, 64], ATp = [-30, 5, 40, 62];
  function tags(L) { return L; }
  /* the event tags of the orrery (v2/orderin.js EV), set on the map where they happened: the same words, the same dates */
  function ev(id, at, n, d, cue, side) { return { k: 'lab', id: id, at: at, n: n, d: d, cue: cue, cls: 'ev ' + (side || ''), la: side === 'l' ? 'end' : side === 'r' ? 'start' : 'middle' }; }

  /* ---------- the scenes on a map (pages: a list of items, or null where that sentence keeps the orrery) ---------- */
  var S = {
    /* the long version's prologue: three times before */
    l1: { form: 'map', pages: [
      [{ k: 'view', box: [-12, 36, 22, 57], pbox: [-6, 40, 14, 56] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'Ricardo’s England', side: 'l', cls: 'hub' }],
      [{ k: 'seat', id: 'ge', at: P.genoa, n: 'GENOA', side: 'r', delay: 0 }, { k: 'seat', id: 'am', at: P.amsterdam, n: 'AMSTERDAM', side: 'r', dy: -12, delay: 500 },
       { k: 'view', box: [-80, 30, 30, 60], pbox: [-78, 32, 16, 58] }, { k: 'seat', id: 'us', at: P.newyork, n: 'THE UNITED STATES', d: 'today', side: 'b', cls: 'hub b', delay: 1200 }],
      [{ k: 'leg', id: 'a', a: P.genoa, b: P.amsterdam, bow: -.22, cls: 'mf', ms: 900 }, { k: 'leg', id: 'b', a: P.amsterdam, b: P.london, bow: .35, cls: 'mf', ms: 600, delay: 900 }, { k: 'leg', id: 'c', a: P.london, b: P.newyork, bow: .16, cls: 'mf', ms: 1300, delay: 1500 }],
      [{ k: 'lab', id: 'seq', at: [-30, 37.5], n: 'TRADE · PRODUCTION · FINANCE · THE STATE', d: 'the sequence, each time', cls: 'sm' }]] },
    l2: { form: 'map', pages: [
      [{ k: 'view', box: [-6, 36, 62, 54], pbox: [0, 38, 52, 52] }, { k: 'seat', id: 'ge', at: P.genoa, n: 'GENOA', d: '15th to early 17th century', side: 'l', cls: 'hub' }],
      [{ k: 'seat', id: 'cf', at: P.caffa, n: 'CRIMEA', d: 'the western end of the overland route', side: 'b', cls: 'sm', delay: 700 }, { k: 'leg', id: 'bs', a: P.genoa, b: P.caffa, bow: .12, g: 'ship', cls: 'mf', ms: 1600, delay: 300 },
       { k: 'view', box: [-6, 34, 90, 56], pbox: [0, 36, 82, 54] }, { k: 'leg', id: 'ch', a: P.caffa, b: [84, 42.5], bow: -.08, g: 'box', n: 'the overland route to China, kept open by the Mongol empire', lt: .5, ly: -12, cls: 'mf', ms: 1800, delay: 1900 }],
      [],
      [{ k: 'lab', id: 'war', at: [10, 49.5], n: 'the protection-producing industry', d: 'war, after Frederic Lane', cls: 'sm' }],
      [{ k: 'view', box: [-100, -22, 90, 58], pbox: [-90, -20, 82, 56] }, { k: 'seat', id: 'sp', at: P.seville, n: 'SPAIN', d: 'the military muscle', side: 'l', dy: 6 }, { k: 'leg', id: 'cq', a: P.seville, b: P.mexico, bow: .18, g: 'ship', n: 'global conquest', ly: -10, cls: 'gd', ms: 1700, delay: 300 },
       { k: 'leg', id: 'fi', a: P.genoa, b: P.seville, bow: .3, g: 'coin', n: 'the financial management', lt: .45, ly: 22, cls: 'ln', ms: 800 }]] },
    l3: { form: 'map', pages: [
      [{ k: 'view', box: [-10, 44, 16, 58], pbox: [-6, 46, 10, 56] }, { k: 'seat', id: 'am', at: P.amsterdam, n: 'AMSTERDAM', d: 'late 16th to most of the 18th c.', side: 'r', cls: 'hub' }, { k: 'seat', id: 'lo', at: P.london, n: 'ENGLAND', side: 'l', cls: 'sm' }],
      [{ k: 'lab', id: 'wo', at: [-3.2, 53.2], n: 'WILLIAM OF ORANGE · 1689', d: 'the Dutch prince on the English throne', cls: 'sm', la: 'end' },
       { k: 'leg', id: 'k', a: P.amsterdam, b: P.london, bow: .3, g: 'coin', n: 'debt and stock', ly: -10, cls: 'ln', ms: 1200, delay: 300 }]] },
    l4: { form: 'map', pages: [
      [{ k: 'view', box: [-130, -45, 160, 66], pbox: [-40, -40, 60, 62] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the method, scaled up to the world', side: 'r', cls: 'hub' },
       { k: 'leg', id: 'a', a: P.london, b: P.bombay, bow: .16, cls: 'mf', ms: 1200, delay: 200 }, { k: 'leg', id: 'b', a: P.london, b: P.buenos, bow: -.12, cls: 'mf', ms: 1200, delay: 400 }, { k: 'leg', id: 'c', a: P.london, b: P.sydney, bow: .1, cls: 'mf', ms: 1600, delay: 600 }, { k: 'leg', id: 'd', a: P.london, b: P.montreal, bow: -.1, cls: 'mf', ms: 1000, delay: 800 }]] },
    /* Part one */
    britain: { form: 'map', pages: [null,
      [{ k: 'view', box: AT, pbox: ATp }, { k: 'seat', id: 'lon', at: P.london, n: 'LONDON', d: 'the workshop and its banker', side: 'r', cls: 'hub' },
       { k: 'leg', id: 'in1', a: P.buenos, b: P.london, bow: -.16, g: 'ship', cue: 'gbIn', cls: 'gd' },
       { k: 'leg', id: 'in2', a: P.montreal, b: P.london, bow: -.12, g: 'ship', n: 'food and raw materials', lt: .45, ly: -12, cue: 'gbIn', cls: 'gd', delay: 160 },
       { k: 'leg', id: 'in3', a: P.bombay, b: P.london, bow: .14, cue: 'gbIn', cls: 'gd', delay: 320 },
       { k: 'leg', id: 'in4', a: P.sydney, b: P.london, bow: .1, cue: 'gbIn', cls: 'gd', delay: 480 },
       { k: 'leg', id: 'ou1', a: P.london, b: P.bombay, bow: .2, n: 'manufactures', lt: .55, ly: -10, cue: 'gbOut', cls: 'mf' },
       { k: 'leg', id: 'ou2', a: P.london, b: P.buenos, bow: -.3, cue: 'gbOut', cls: 'mf', delay: 200 },
       { k: 'leg', id: 'lo1', a: P.london, b: P.buenos, bow: .06, g: 'coin', n: 'loans from the City', lt: .6, la: 'start', lx: 12, ly: 4, cue: 'gbLoan', cls: 'ln' },
       { k: 'leg', id: 'lo2', a: P.london, b: P.cape, bow: .08, cue: 'gbLoan', cls: 'ln', delay: 180 },
       { k: 'leg', id: 'lo3', a: P.london, b: P.montreal, bow: .26, cue: 'gbLoan', cls: 'ln', delay: 360 },
       { k: 'seat', id: 'ba', at: P.buenos, n: 'Argentina', side: 'l', cls: 'sm', cue: 'gbIn' }, { k: 'seat', id: 'ca', at: P.montreal, n: 'Canada', side: 'l', cls: 'sm', cue: 'gbIn' },
       { k: 'seat', id: 'in', at: P.bombay, n: 'India', side: 'r', cls: 'sm', cue: 'gbIn' }, { k: 'seat', id: 'au', at: P.sydney, n: 'Australia', side: 'l', cls: 'sm', cue: 'gbIn' },
       { k: 'seat', id: 'sa', at: P.cape, n: 'South Africa', side: 'r', cls: 'sm', cue: 'gbLoan' }]],
      cap: [[1, 'ev5lend', 'British capital abroad by 1914: about £3.8bn', 'some £1.5bn of it in railways · Feis, 1930, as given by Fieldhouse']] },
    rivals: { form: 'map', pages: [null,
      [{ k: 'view', box: [-125, 18, 150, 66], pbox: [-20, 30, 40, 62] }, { k: 'bloc', id: 'gb', iso: ['826'], cls: 'b' }, { k: 'seat', id: 'lo', at: P.london, n: 'BRITAIN', side: 'l', cls: 'hub' },
       { k: 'bloc', id: 'r', iso: ['276', '840', '392'], cls: 'a', cue: 'gbRiv', step: 380 }, { k: 'seat', id: 'de', at: P.berlin, n: 'GERMANY', side: 'r', cue: 'gbRiv' },
       { k: 'seat', id: 'us', at: [-80, 40.4], n: 'THE UNITED STATES', side: 'b', cue: 'gbRiv', delay: 380 }, { k: 'seat', id: 'jp', at: P.tokyo, n: 'JAPAN', side: 'l', cue: 'gbRiv', delay: 760 }]] },
    late: { form: 'map', pages: [null,
      [{ k: 'view', box: [-115, -46, 180, 66], pbox: [-30, -40, 90, 62] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the City', side: 'l', cls: 'hub' },
       { k: 'bloc', id: 'ott', iso: OTT32, cls: 'b', cue: 'gbPref', step: 120 }, ev('ott', [-20, 22], 'OTTAWA · 21 JULY TO 20 AUGUST 1932', 'the British Empire Economic Conference: preference inside the empire', 'gbPref'),
       ev('gold', [-12, 61.5], 'OFF GOLD · 21 SEPTEMBER 1931', 'the sterling area forms round the pound', 'gbSter')]] },
    l6: { form: 'map', pages: [
      [{ k: 'view', box: [-115, -46, 180, 66], pbox: [-30, -40, 90, 62] }, { k: 'bloc', id: 'ott', iso: OTT32, cls: 'b' }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the sterling area’s centre', side: 'l', cls: 'hub' },
       { k: 'lab', id: 'f', at: [40, -8], n: 'BY FORCE AND COERCION', d: 'where the empire had ruled by economic superiority', cls: 'sm' }]] },
    war2: { form: 'map', pages: [
      [{ k: 'view', box: [-40, -12, 110, 60], pbox: [-15, 0, 90, 58] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the claims, kept here', side: 'l', cls: 'hub' },
       { k: 'leg', id: 'in', a: P.delhi, b: P.london, bow: .18, g: 'coin', n: 'claims on London', ly: -10, cls: 'ln', ms: 1500 }, { k: 'leg', id: 'eg', a: P.cairo, b: P.london, bow: .12, g: 'coin', cls: 'ln', ms: 1200, delay: 300 },
       { k: 'leg', id: 'wa', a: P.lagos, b: P.london, bow: -.14, g: 'coin', cls: 'ln', ms: 1300, delay: 600 }, { k: 'leg', id: 'ma', a: P.kl, b: P.london, bow: .12, g: 'coin', cls: 'ln', ms: 1800, delay: 900 },
       { k: 'seat', id: 'i', at: P.delhi, n: 'India', side: 'r', cls: 'sm' }, { k: 'seat', id: 'e', at: P.cairo, n: 'Egypt', side: 'b', cls: 'sm' }, { k: 'seat', id: 'w', at: P.lagos, n: 'West Africa', side: 'b', cls: 'sm' }, { k: 'seat', id: 'm', at: P.kl, n: 'Malaya', side: 'b', cls: 'sm' }]] },
    /* Part three: 1944 in its film; the map inside the frame (look C kept) */
    y1944: { form: 'map', gate: true, pages: [
      [{ k: 'view', box: [-115, -40, 160, 62], pbox: [-90, -10, 40, 60] }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub', cue: 'cw44' }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'in debt to Washington', side: 'r', cls: 'past', cue: 'cw44' }]
        .concat(TETH.map(function (q, i) { return { k: 'leg', id: 't' + i, a: q, b: P.washington, bow: q[0] > 0 ? -.1 : .12, cls: 'mf', ms: 1400, delay: 120 * i, cue: 'cw44' }; }))
        .concat(TETH.map(function (q, i) { return { k: 'seat', id: 's' + i, at: q, n: TETHN[i], side: i ? 'b' : 't', cls: 'sm', delay: 120 * i, cue: 'cw44' }; }))
        .concat([ev('bw', P.bw, '1944 · BRETTON WOODS', 'Britain’s tethers, re-tied to Washington', 'cw44', 'r')]),
      [{ k: 'bloc', id: 'out', iso: WP55.concat(['156']), cls: 'b', step: 30 }, { k: 'lab', id: 'o', at: [92, 58], n: 'OUTSIDE IT', d: 'for almost half a century', cls: '' }],
      [ev('peg', [-77, 30], '$35 = ONE OUNCE OF GOLD', 'par values in gold or dollars: IMF Articles of Agreement, 22 July 1944', 'ev5peg', 'r')]] },
    l8: { form: 'map', pages: [
      [{ k: 'view', box: [-128, 4, 150, 74], pbox: W1p }, { k: 'bloc', id: 'su', iso: WP55, cls: 'x' }, { k: 'lab', id: 'su', at: [80, 63], n: 'THE SOVIET UNION', d: 'at Bretton Woods in 1944; never ratified', cls: '' }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', d: 'one bloc’s constitution', side: 'l', cls: 'hub' }]] },
    y1949: { form: 'map', pages: [
      [{ k: 'view', box: [-40, -12, 110, 60], pbox: [-15, 0, 90, 58] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', side: 'l', cls: 'hub' },
       { k: 'leg', id: 'in', a: P.delhi, b: P.london, bow: .18, cls: 'ln', ms: 1200 }, { k: 'leg', id: 'eg', a: P.cairo, b: P.london, bow: .12, cls: 'ln', ms: 1000, delay: 200 },
       { k: 'seat', id: 'i', at: P.delhi, n: 'India', d: 'balances in London', side: 'r', cls: 'sm' }, { k: 'seat', id: 'e', at: P.cairo, n: 'Egypt', side: 'b', cls: 'sm' },
       ev('dev', [-14, 44], '£1 = $4.03 → $2.80', 'sterling devalued, 18 September 1949', 'ev5dev', 'l')]] },
    two: { form: 'map', pages: [
      [{ k: 'view', box: W1, pbox: W1p }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub' }, { k: 'seat', id: 'mo', at: P.moscow, n: 'MOSCOW', side: 'r', cls: 'hub b', cue: 'cwBloc' },
       { k: 'bloc', id: 'nato', iso: NATO49, cls: 'a', cue: 'al', n: 'NATO', d: '4 April 1949 · its twelve founders', lab: [-36, 36], step: 110 },
       { k: 'bloc', id: 'wp', iso: WP55, cls: 'b', cue: 'cwBloc', n: 'WARSAW PACT', d: '14 May 1955 · its eight members', lab: [76, 63], step: 45 },
       { k: 'bloc', id: 'de', iso: ['276'], cls: 's', cue: 'cwBloc' }, { k: 'lab', id: 'del', at: [6, 61], n: 'GERMANY, DIVIDED', d: 'West in NATO, East in the Pact, both 1955', cls: 'sm', la: 'end', cue: 'cwBloc' }],
      [{ k: 'view', box: [-100, 20, 40, 66], pbox: [-80, 25, 25, 62] }, { k: 'leg', id: 'ex', a: [8, 50], b: P.newyork, bow: .14, g: 'ship', n: 'exports to American markets', ly: -11, cls: 'gd', ms: 1600 },
       { k: 'lab', id: 'um', at: [6, 59], n: 'THE SECURITY UMBRELLA', d: 'provided by the Americans', cls: '', cue: 'C:iso:USA+GBR+FRA+DEU' }]] },
    l9: { form: 'map', pages: [
      [{ k: 'view', box: [-90, 25, 30, 62], pbox: [-78, 30, 10, 58] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the eurodollar market', side: 'r', cls: 'hub' }, { k: 'seat', id: 'ny', at: P.newyork, n: 'NEW YORK', side: 'b', cls: 'sm' },
       { k: 'leg', id: 'd', a: P.newyork, b: P.london, bow: -.14, g: 'coin', n: 'dollars, offshore', ly: -10, cls: 'ln', ms: 1500 }, { k: 'lab', id: 'r', at: [-22, 36], n: 'OUTSIDE EVERY STATE’S RULEBOOK', d: 'tolerated, then encouraged, by Washington', cls: 'sm' }]] },
    l11: { form: 'map', pages: [
      [{ k: 'view', box: [-110, -40, 70, 50], pbox: [-90, -40, 60, 45] }, { k: 'seat', id: 'gf', at: P.gulf, n: 'THE GULF', d: 'oil money', side: 'r' }, { k: 'seat', id: 'ws', at: P.newyork, n: 'WALL STREET', d: 'the absorber', side: 'l', cls: 'hub' },
       { k: 'leg', id: 'o', a: P.gulf, b: P.newyork, bow: .16, g: 'coin', cls: 'ln', ms: 1600 },
       { k: 'leg', id: 'm', a: P.newyork, b: P.mexico, bow: .2, cls: 'mf', ms: 1000, delay: 1600 }, { k: 'leg', id: 'b', a: P.newyork, b: P.brasilia, bow: -.12, cls: 'mf', ms: 1200, delay: 1800 }, { k: 'leg', id: 'a', a: P.newyork, b: P.buenos, bow: -.18, n: 'lent on to the Global South', lt: .8, la: 'start', lx: 10, ly: 4, cls: 'mf', ms: 1300, delay: 2000 }], null, null] },
    y1991: { form: 'map', pages: [
      [{ k: 'view', box: W1, pbox: W1p }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub' }, { k: 'bloc', id: 'nato', iso: NATO49, cls: 'a' }]
        .concat([{ k: 'bloc', id: 'wp', iso: WP55, cls: 'x' }, { k: 'lab', id: 'g', at: [80, 63], n: 'THE SOVIET UNION · DISSOLVED', d: '26 December 1991: one camp left', cls: '', cue: 'cwGone' }])] },
    /* 1995 on */
    market: { form: 'mini', title: 'Trade with Russia and China, to change them', pages: [null,
      [{ k: 'view', box: [-5, 20, 125, 62] }, { k: 'seat', id: 'de', at: P.berlin, n: 'GERMANY', side: 'l', cls: 'hub' }, { k: 'seat', id: 'ru', at: P.moscow, n: 'RUSSIA', side: 't', cls: 'b', cue: 'ru' }, { k: 'seat', id: 'cn', at: P.beijing, n: 'CHINA', side: 'b', cls: 'b', cue: 'cn' },
       { k: 'leg', id: 'r', a: P.berlin, b: P.moscow, bow: -.2, cls: 'gd', cue: 'ru', ms: 900 }, { k: 'leg', id: 'c', a: P.berlin, b: P.beijing, bow: -.1, cls: 'gd', cue: 'cn', ms: 1400, n: 'Wandel durch Handel', ly: 18 }]] },
    again: { form: 'mini', title: 'Factories move; profits stay home', pages: [
      [{ k: 'view', box: [100, 0, 290, 52] }, { k: 'seat', id: 'us', at: P.sv, n: 'THE UNITED STATES', side: 'b', cls: 'hub' }, { k: 'seat', id: 'as', at: P.shenzhen, n: 'ASIA', side: 'b', cls: 'b', cue: 'arrow' },
       { k: 'leg', id: 'f', a: P.sv, b: P.shenzhen, bow: .14, g: 'box', n: 'factories', ly: -10, cls: 'gd', cue: 'arrow', ms: 1500 }, { k: 'leg', id: 'p', a: P.shenzhen, b: P.sv, bow: .14, g: 'coin', n: 'profits', ly: 20, cls: 'ln', cue: 'fx', ms: 1500 }], []] },
    l12: { form: 'mini', title: 'After 1997: reserves as self-insurance', pages: [
      [{ k: 'view', box: [92, -12, 290, 46] }, { k: 'seat', id: 'kr', at: P.seoul, n: 'Seoul', side: 'r', cls: 'sm' }, { k: 'seat', id: 'th', at: P.bangkok, n: 'Bangkok', side: 'l', cls: 'sm' }, { k: 'seat', id: 'id', at: P.jakarta, n: 'Jakarta', side: 'b', cls: 'sm' },
       { k: 'seat', id: 'us', at: [P.washington[0] + 360, P.washington[1]], n: 'DOLLAR RESERVES', side: 'b', cls: 'hub' }, { k: 'leg', id: 'r', a: P.bangkok, b: [P.washington[0] + 360, P.washington[1]], bow: -.14, g: 'coin', cls: 'ln', ms: 1800, delay: 300 }]] },
    l13: { form: 'map', pages: [
      [{ k: 'view', box: [-14, 34, 34, 62], pbox: [-10, 36, 26, 60] }, { k: 'bloc', id: 'eu', iso: EURO99, cls: 'a', step: 70, n: 'THE EURO', d: '1 January 1999 · its eleven', lab: [-4.5, 43.8] }],
      [ev('maas', P.maastricht, 'MAASTRICHT · 7 FEBRUARY 1992', 'the Treaty on European Union, signed', 'ev5maas', 'r')]] },
    billion: { form: 'map', pages: [
      [{ k: 'view', box: [-20, -12, 150, 66], pbox: [20, -10, 140, 60] }, { k: 'bloc', id: 'cn', iso: ['156'], cls: 'a', cue: 'count' }, { k: 'seat', id: 'cn', at: P.shanghai, n: 'CHINA', d: 'the WTO, 2001', side: 'r', cls: 'hub', cue: 'count' },
       { k: 'bloc', id: 'in', iso: ['356'], cls: 'a', cue: 'count', delay: 500 }, { k: 'seat', id: 'in', at: P.delhi, n: 'INDIA', d: 'opens, 1991', side: 'l', cue: 'count', delay: 500 },
       { k: 'bloc', id: 'su', iso: WP55, cls: 'a', step: 25, cue: 'count', delay: 1000 }, { k: 'lab', id: 'su', at: [70, 63], n: 'THE FORMER SOVIET BLOC', d: '1991', cue: 'count', delay: 1000 }],
      [{ k: 'lab', id: 'gvc', at: [40, 8], n: 'AN EMPIRE OF GLOBAL VALUE CHAINS', d: 'shareholder logic sovereign in the West', cls: 'sm' }]] },
    trips: { form: 'mini', title: 'Where the phone is made, and where its profit goes', pages: [null, null,
      [{ k: 'view', box: [100, 8, 250, 52] }, { k: 'seat', id: 'cn', at: P.shenzhen, n: 'CHINA', d: 'assembly', side: 'b', cls: 'b', cue: 'iph' },
       { k: 'seat', id: 'ca', at: P.cupertino, n: 'CALIFORNIA', d: 'Apple', side: 'b', cls: 'hub', cue: 'C:iso:USA+CHN' },
       { k: 'leg', id: 'pr', a: P.shenzhen, b: P.cupertino, bow: -.16, g: 'coin', n: 'most of the profit', lt: .5, ly: -10, cue: 'C:iso:USA+CHN', cls: 'ln', ms: 1500 }]] },
    recycle: { form: 'mini', title: 'The recycling, across the Pacific', pages: [
      [{ k: 'view', box: [100, 0, 290, 52] }, { k: 'seat', id: 'as', at: P.shenzhen, n: 'ASIA', d: 'the factories', side: 'b', cls: 'b' }, { k: 'seat', id: 'ny', at: [P.newyork[0] + 360, P.newyork[1]], n: 'NEW YORK', side: 'b', cls: 'hub', cue: 'fx' }, { k: 'seat', id: 'sv', at: P.sv, n: 'SILICON VALLEY', side: 't', cls: 'hub', cue: 'fx' }],
      [{ k: 'leg', id: 'g', a: P.shenzhen, b: P.sv, bow: -.14, g: 'box', n: 'goods', ly: -10, cls: 'gd', cue: 'def', ms: 1400 }, { k: 'leg', id: 't', a: P.shenzhen, b: [P.washington[0] + 360, P.washington[1]], bow: .2, g: 'coin', n: 'into US Treasuries', lt: .55, ly: 20, cls: 'ln', cue: 'tic', ms: 1700 }]] },
    china: { form: 'map', pages: [
      [{ k: 'view', box: [-12, 8, 150, 66], pbox: [40, 10, 140, 60] }, { k: 'bloc', id: 'cn', iso: ['156'], cls: 'a', cue: 'a2001' }, { k: 'seat', id: 'cn', at: P.beijing, n: 'CHINA', d: 'an increasingly autonomous base', side: 'l', dy: -10, cls: 'hub', cue: 'a2001' },
       { k: 'leg', id: 'eu', a: P.frankfurt, b: P.shanghai, bow: -.12, g: 'coin', n: 'European investment', ly: -10, cls: 'ln', cue: 'a2001', ms: 1700, delay: 300 },
       { k: 'lab', id: 'sc', at: [118, 18], n: 'THE SUPPLY CHAINS', cls: 'sm', cue: 'a2016' },
       { k: 'bloc', id: 'ru', iso: ['643'], cls: 'b', cue: 'life' }, { k: 'leg', id: 'ru', a: [90, 60], b: P.beijing, bow: .1, g: 'tank', n: 'commodities', ly: -10, la: 'start', lx: 8, cls: 'gd', cue: 'life', ms: 1200 }]] },
    west: { form: 'mini', title: 'The resentment’s outlets', pages: [null,
      [{ k: 'view', box: [-90, 30, 20, 60] }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', d: 'the Capitol, 6 January 2021', side: 'b', cls: 'hub', cue: 'cap' }, { k: 'seat', id: 'br', at: P.brussels, n: 'BRUSSELS', d: 'the populists', side: 't', cls: 'b', cue: 'Y:2021' }]] },
    moscow: { form: 'map', pages: [
      [{ k: 'view', box: [8, 24, 150, 70], pbox: [20, 30, 130, 66] }, { k: 'bloc', id: 'ru', iso: ['643'], cls: 'b', cue: 'ruN' }, { k: 'seat', id: 'mo', at: P.moscow, n: 'MOSCOW', side: 'l', cls: 'hub b', cue: 'ruN' }],
      [{ k: 'bloc', id: 'cn', iso: ['156'], cls: 'a', cue: 'life' }, { k: 'seat', id: 'bj', at: P.beijing, n: 'BEIJING', side: 'r', cls: 'hub', cue: 'life' },
       { k: 'leg', id: 'oil', a: P.moscow, b: P.beijing, bow: -.12, g: 'tank', n: 'oil and gas', lt: .5, ly: -11, cue: 'life', cls: 'gd', ms: 1700 },
       { k: 'leg', id: 'gds', a: P.beijing, b: P.moscow, bow: -.12, g: 'box', n: 'machines, cars, electronics', lt: .5, ly: 20, cue: 'life', cls: 'mf', ms: 1700, delay: 500 }]] },
    l16: { form: 'map', pages: [
      [{ k: 'view', box: [-130, -45, 160, 66], pbox: [-90, -40, 150, 62] }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', d: 'Pax Silica, 12 December 2025', side: 'l', cls: 'hub' },
       { k: 'bloc', id: 'pax', iso: PAX, cls: 'a', step: 140, n: 'PAX SILICA', d: '25 countries and the EU, in the order they signed, to 23 Oct 2026', lab: [-30, 30] }],
      [{ k: 'lab', id: 'w', at: [-30, 18], n: 'THE WTO’S AIM, MADE COERCIVE AND INFORMAL', cls: 'sm' }]] }
  };
  /* ---------- the driver: on every beat and cue (after v2/en4.js has drawn its layer) ---------- */
  var MAP = null, MINI = null, on = '', stageEl = null;
  /* the page the box is on, for this beat: the stage draws a new beat before the box has turned to it, so the page is found by its words */
  function page(b) { try { var w = X.narrator && X.narrator.where && X.narrator.where(); if (!w) return 0; var D = X.LINES && X.LINES.profit; if (!D || !D.beatsOf) return w.page || 0;
    var B = D.beatsOf(w.beats >= 40 ? 'longue' : 'pattern'), k = B.indexOf(b); return k >= 0 && k === w.beat ? (w.page || 0) : 0; } catch (e) { return 0; } }
  /* the camera's flags (C:…) are taken by the stage before the beat reaches v2/en4.js: the box's own list of what fired is read too */
  function fired() { try { var w = X.narrator && X.narrator.where && X.narrator.where(); return (w && w.fired) || []; } catch (e) { return []; } }
  function itemsOf(sp, pg, F, pre) {
    var out = [], view = null, has = function (f) { return !f || (F || []).indexOf(f) >= 0; };
    (sp.pages || []).forEach(function (L, i) { if (i > pg) return; (L || []).forEach(function (it) {
      if (!(i < pg || has(it.cue))) return; if (it.k === 'view') view = PH() && it.pbox ? it.pbox : it.box; else out.push(Object.assign({}, it, { id: pre + ':' + it.k + ':' + it.id })); }); });
    return { items: out, view: view, on: !!(sp.pages && sp.pages[pg]) };
  }
  /* the part of the stage a map may use: right of the left column and of the panels standing in it, left of an archive piece, above the box */
  function vis(e) { if (!e || !e.getClientRects().length) return null; var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .05 || cs.display === 'none') return null; var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null; }
  function vis2(e) { var r = vis(e); if (!r) return null; for (var a = e.parentNode; a && a !== stageEl && a.nodeType === 1; a = a.parentNode) { var cs = getComputedStyle(a); if (+cs.opacity < .05 || cs.visibility === 'hidden' || cs.display === 'none') return null; } return r; }
  function safeFull(R) {
    var s = stageEl, sr = s.getBoundingClientRect(), nb = document.getElementById('isx-nrb'), nr = nb && !nb.hidden && nb.getClientRects().length ? nb.getBoundingClientRect() : null;
    var b = nr && nr.top > sr.top + 160 ? nr.top - sr.top - 18 : R.h - 20, l = PH() ? 12 : Math.round(Math.min(R.w * .24, 300)), t = PH() ? 120 : 56, r = R.w - (PH() ? 12 : 40);
    if (!PH()) {
      s.querySelectorAll('.orr-enhs rect.enh-plate, .en4-tri.on').forEach(function (g) { var q = vis2(g); if (q && q.left - sr.left < 60 && q.top - sr.top < b) l = Math.max(l, q.right - sr.left + 18); });
      s.querySelectorAll('.en4-plate.on .it, .en4-plate.on .pl').forEach(function (g) { var q = vis(g); if (q && q.left - sr.left > R.w * .55) r = Math.min(r, q.left - sr.left - 18); });
      l = Math.min(l, R.w * .42); r = Math.max(r, l + R.w * .35);
    }
    return { l: l, t: t, r: r, b: Math.max(t + 80, b) };
  }
  function ensure(form, ctx, host) {
    if (form === 'map') { if (MAP && MAP.el.isConnected && MAP.el.parentNode === host) return MAP; if (MAP) MAP.destroy();
      MAP = X.mapkit.make(host, { cls: 'full', id: 'mkf', safe: host === ctx.stage ? safeFull : function (R) { return { l: 16, t: 16, r: R.w - 16, b: R.h - 16 }; } });
      var ly = host === ctx.stage ? ctx.stage.querySelector(':scope > .orr-rc, :scope > .orr-hud, :scope > .orr-enhs, :scope > .en4-layer') : null; if (ly) ctx.stage.insertBefore(MAP.el, ly); return MAP; }   /* under the clock, the panels and the archive: over the orrery's drawing only */
    if (MINI && MINI.el.isConnected && MINI.host.parentNode === ctx.stage) return MINI; if (MINI) { MINI.destroy(); if (MINI.host.parentNode) MINI.host.parentNode.removeChild(MINI.host); }
    var h = document.createElement('figure'); h.className = 'en5-mini'; h.innerHTML = '<figcaption><b>On the map</b><span></span></figcaption><div class="mh"></div>';
    var ly2 = ctx.stage.querySelector('.en4-layer'); ctx.stage.insertBefore(h, ly2 || null);
    MINI = X.mapkit.make(h.querySelector('.mh'), { cls: 'mini', id: 'mkm', safe: function (R) { return { l: 14, t: PH() ? 10 : 44, r: R.w - 14, b: R.h - 12 }; } }); MINI.host = h; return MINI;
  }
  /* the longue durée's “Where the centre stood” (v2/orderin.js) stands in the left column while the map shows the same seats; it goes back after */
  function arrAside() { var g = stageEl && stageEl.querySelector('.orr-enhs g.enh-arr'); if (!g) return; g.style.transition = 'none'; g.style.transform = ''; if (!X.root.classList.contains('en5-mapon')) return;
    var r = g.getBoundingClientRect(), sr = stageEl.getBoundingClientRect(); if (!r.width) return; var t = g.getAttribute('transform') || '', m = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\s*\)/.exec(t), x0 = m ? +m[1] : 0, y0 = m ? +m[2] : 0;
    var yr = stageEl.querySelector('.orr-fn'), fb = yr && yr.getClientRects().length ? yr.getBoundingClientRect() : null, tx = 18 - (r.left - sr.left), ty = (fb ? fb.bottom - sr.top + 16 : 230) - (r.top - sr.top);
    void g.getBoundingClientRect(); g.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; g.style.transform = 'translate(' + (x0 + tx).toFixed(1) + 'px, ' + (y0 + ty).toFixed(1) + 'px)'; }
  function off(which) {
    if (!which || which === 'map') { var ga = stageEl && stageEl.querySelector('.orr-enhs g.enh-arr'); if (ga) ga.style.transform = ''; }
    if ((!which || which === 'map') && MAP) { MAP.el.classList.remove('on'); MAP.stop(); X.root.classList.remove('en5-mapon'); }
    if ((!which || which === 'mini') && MINI) { MINI.host.classList.remove('on'); MINI.stop(); }
  }
  function capOf(sp, pg, F) { var h = ''; (sp.cap || []).forEach(function (c) { if (pg > c[0] || (pg === c[0] && (F || []).indexOf(c[1]) >= 0)) h = '<b>' + c[2] + '</b><span>' + c[3] + '</span>'; }); return h; }
  var LAST = null;
  function hook() { if (hook.on || typeof X.emit !== 'function') return; hook.on = 1; var e0 = X.emit;
    X.emit = function (n, d) { var r = e0.apply(this, arguments); if (n === 'narrator' && d && d.act === 'page' && d.id === 'profit' && LAST) { var L0 = LAST; setTimeout(function () { if (LAST === L0) try { maps(L0[0], [], L0[1], L0[2], true); } catch (e) { /* the next beat draws it */ } }, 0); } return r; }; }
  function maps(b, F, era, ctx, viaPage) {
    if (!b || !ctx || !ctx.stage) return; stageEl = ctx.stage; LAST = [b, era, ctx]; hook(); var sp = S[b.id];
    if (!sp) { off(); on = ''; return; }
    var pg = page(b), F2 = (F || []).concat(fired()), r = itemsOf(sp, pg, F2, b.id);
    if (!r.on) { off(); on = b.id + '#' + pg; return; }
    var gate = sp.gate && X.root.dataset.film === 'c' ? ctx.stage.querySelector('.en5-strip .gate') : null, host = gate || ctx.stage;
    var was = sp.form === 'map' ? !!(MAP && MAP.el.classList.contains('on') && MAP.el.parentNode === host) : !!(MINI && MINI.host.classList.contains('on')), M = ensure(sp.form, ctx, host); if (!M) return;
    var fresh = on.split('#')[0] !== b.id; on = b.id + '#' + pg;
    off(sp.form === 'map' ? 'mini' : 'map');
    M.el.dataset.era = era; if (sp.form === 'map') { M.el.classList.add('on'); M.el.classList.toggle('ingate', !!gate); X.root.classList.add('en5-mapon'); } else { M.host.classList.add('on'); M.host.dataset.era = era; M.host.querySelector('figcaption span').textContent = sp.title || ''; placeMini(); }
    if (fresh) M.set([], { instant: true });
    if (sp.form === 'map' && !PH()) setTimeout(arrAside, 60);
    if (r.view && (fresh || String(r.view) !== String(M.box))) M.view(r.view, fresh && !was ? 0 : 1300);
    M.set(r.items, { instant: false }); M.caption(capOf(sp, pg, F2));
    if (sp.form === 'map') { [450, 1500].forEach(function (ms) { setTimeout(function () { if (on === b.id + '#' + pg && M.box) M.refit(700); }, ms); }); }   /* a panel or an archive piece that arrives with the words: the camera makes room for it */
  }
  function placeMini() { if (!MINI || !stageEl) return; var h = MINI.host, sr = stageEl.getBoundingClientRect(), nb = document.getElementById('isx-nrb'), nr = nb && !nb.hidden && nb.getClientRects().length ? nb.getBoundingClientRect() : null;
    if (PH()) { h.style.left = ''; h.style.top = ''; h.style.bottom = ''; } else { var bt = nr ? nr.top - sr.top : sr.height - 200; h.style.left = '16px'; h.style.top = Math.max(200, Math.round(bt - 14 - 176)) + 'px'; }
    MINI.fit(); }
  window.addEventListener('resize', function () { setTimeout(function () { if (MAP && MAP.el.classList.contains('on')) MAP.fit(); if (MINI && MINI.host.classList.contains('on')) placeMini(); }, 160); });

  /* ---------- the introduction: the world map behind the entry screen, its own claim in motion from the first second ----------
     Where the centre stood: Genoa, Amsterdam, London, New York (Arrighi's four cycles, his dates), then the second pole. The camera starts
     close on the Ligurian coast and the North Sea, draws back over the Atlantic, then back again to the whole world from Beijing to Genoa.
     Once, about eleven seconds; then it rests. Reduced motion shows the end state. */
  var INTRO = null;
  var BJ = [P.beijing[0] - 360, P.beijing[1]], SH = [121.47 - 360, 31.23];
  function introItems() { var Z = 0.42; return [   /* dz: past this zoom (map units a pixel) a seat shows its name only, on the side far gives */
    { k: 'seat', id: 'ge', at: P.genoa, n: 'GENOA', d: '15th to early 17th century', side: 'r', cls: 'past', delay: 300, dz: Z, far: 'b' },
    { k: 'leg', id: 'l1', a: P.genoa, b: P.amsterdam, bow: -.22, g: 'ship', delay: 900, ms: 1100, cls: 'mf' },
    { k: 'seat', id: 'am', at: P.amsterdam, n: 'AMSTERDAM', d: 'late 16th to most of the 18th c.', side: 'r', dy: -12, cls: 'past', delay: 1950, dz: Z, far: 't' },
    { k: 'leg', id: 'l2', a: P.amsterdam, b: P.london, bow: .35, g: 'ship', delay: 2150, ms: 700, cls: 'mf' },
    { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'mid-18th to early 20th century', side: 'l', dy: 20, cls: 'past', delay: 2800, dz: Z, far: 'l' },
    { k: 'leg', id: 'l3', a: P.london, b: P.newyork, bow: .16, g: 'steam', delay: 3700, ms: 1700, cls: 'mf' },
    { k: 'seat', id: 'ny', at: P.newyork, n: 'NEW YORK', d: 'the United States, late 19th century on', side: 'b', cls: 'hub', delay: 5350, dz: 1.5, far: 'b' },
    { k: 'leg', id: 'l4', a: P.newyork, b: SH, bow: -.12, g: 'box', delay: 6900, ms: 2300, cls: 'gd' },
    { k: 'seat', id: 'bj', at: BJ, n: 'BEIJING', d: 'a second pole, since 2001', side: 'b', cls: 'hub b', delay: 9000 }]; }
  var IV = [[-6, 38, 22, 56], [-90, 18, 28, 62], [-250, -4, 24, 62]], IVp = [-262, 0, 20, 64];
  function introOn() {
    var land = document.getElementById('en4-land'); if (!land || !land.classList.contains('intro') || !X.en5World) return;
    if (INTRO) { INTRO.destroy(); INTRO = null; }
    var host = document.createElement('div'); host.className = 'en5-introbg'; land.insertBefore(host, land.firstChild); land.classList.add('mapped');
    var hero = land.querySelector('.hero5');
    INTRO = X.mapkit.make(host, { cls: 'intro', id: 'mki', safe: function (R) { var hr = hero && hero.getBoundingClientRect(), lr = host.getBoundingClientRect(), tx = hero && hero.querySelector('.tx'), tr = tx ? tx.getBoundingClientRect() : null;
      if (PH()) { var vh = window.innerHeight; return { l: 14, t: 14, r: R.w - 14, b: Math.round(vh * .27) }; }
      var c3 = land.querySelector('.three'), cr = c3 ? c3.getBoundingClientRect() : null, bot = cr ? cr.top - lr.top - 14 : (hr ? hr.bottom - lr.top : R.h * .45), l = tr ? tr.right - lr.left + 34 : R.w * .48;
      return { l: Math.round(l), t: 52, r: R.w - 30, b: Math.round(Math.max(200, bot)) }; } });
    INTRO.el.dataset.era = 'now'; INTRO.el.classList.add('on');
    var inst = !!(INTRO && (X.reduce === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)));
    INTRO.view(inst ? (PH() ? IVp : IV[2]) : IV[0], 0); INTRO.set(introItems(), { instant: inst });
    INTRO.caption('<b>Where the centre stood</b><span>After Giovanni Arrighi, <i>The Long Twentieth Century</i> (1994), his dates. The second pole: China joins the WTO, 11 December 2001.</span>');
    if (!inst) { var me = INTRO; setTimeout(function () { if (INTRO === me) me.view(IV[1], 1500); }, 2900); setTimeout(function () { if (INTRO === me) me.view(PH() ? IVp : IV[2], 1900); }, 5700); }
  }
  /* ---------- the seams: v2/en4.js draws first; the map follows ---------- */
  var E = X.en4, b0 = E.beat, h0 = E.hold, e0 = E.end, u0 = E.busy, i0 = E.intro, o0 = E.landOff;
  E.beat = function (b, F, era, ctx) { b0.apply(E, arguments); try { maps(b, F, era, ctx); } catch (e) { if (window.console) console.error(e); } };
  E.hold = function () { var r = h0.apply(E, arguments); [MAP, MINI].forEach(function (M) { if (M && M.busy()) M.finish(); }); return r; };   /* a press lands the map at once, and still goes on to the words: a map never takes a press for itself */
  E.busy = function () { return u0.apply(E, arguments) || !!(MAP && MAP.el.classList.contains('on') && MAP.busy()) || !!(MINI && MINI.host.classList.contains('on') && MINI.busy()); };
  E.end = function () { e0.apply(E, arguments); off(); on = ''; if (MAP) { MAP.destroy(); MAP = null; } if (MINI) { MINI.destroy(); if (MINI.host.parentNode) MINI.host.parentNode.removeChild(MINI.host); MINI = null; } };
  E.intro = function () { var r = i0.apply(E, arguments); if (r) try { introOn(); } catch (e) { if (window.console) console.error(e); } return r; };
  E.landOff = function () { if (INTRO) { INTRO.destroy(); INTRO = null; } return o0.apply(E, arguments); };
  X.en5Maps = { S: S, intro: introOn };
})();

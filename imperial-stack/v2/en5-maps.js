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
    shanghai: [121.47, 31.23], delhi: [77.21, 28.61], kyiv: [30.52, 50.45], sv: [-122.06 + 360, 37.39], sf: [-122.42, 37.77],
    milan: [9.19, 45.46], venice: [12.33, 45.44], florence: [11.25, 43.77], rome: [12.5, 41.9], naples: [14.25, 40.85], piacenza: [9.69, 45.05], besancon: [6.02, 47.24],
    scranton: [-75.66, 41.41], unterluss: [10.29, 52.83], hague: [4.3, 52.08], biysk: [85.21, 52.54] };
  /* ---------- members (ISO 3166-1 numeric, world-atlas): only lists with a date and a document ---------- */
  var NATO49 = ['840', '124', '826', '250', '056', '528', '442', '578', '208', '352', '380', '620'];   /* the North Atlantic Treaty, Washington, 4 April 1949: its twelve signatories */
  /* EN-5c-pick6 (Elias, 17 Dec: “I think you missed some”): the socialist states, as the Cold War set them, on today's borders: the Warsaw Pact's
     (WP55, below), China (1949), Mongolia, North Korea, Vietnam (the North from 1954; whole from 1976) and Cuba (1959); Yugoslavia apart (YU) */
  var SOC = ['156', '496', '408', '704', '192'], YU = ['705', '191', '070', '688', '499', '807'];
  var WP55 = ['643', '804', '112', '440', '428', '233', '498', '268', '051', '031', '398', '860', '795', '417', '762', '616', '203', '703', '348', '642', '100', '008'];   /* the Warsaw Pact, 14 May 1955: the Soviet Union (its republics, today's borders), Poland, Czechoslovakia (today's Czechia and Slovakia), Hungary, Romania, Bulgaria, Albania; East Germany below */
  var OTT32 = ['826', '124', '036', '554', '710', '356', '586', '050', '104', '716', '372'];   /* the Ottawa agreements, 1932 (the site's tag: 21 July to 20 August 1932): the United Kingdom, Canada (Newfoundland with it today), Australia, New Zealand, South Africa, British India (today's India, Pakistan, Bangladesh, Myanmar), Southern Rhodesia (Zimbabwe), the Irish Free State */
  var EURO99 = ['276', '250', '380', '724', '528', '056', '040', '620', '246', '372', '442'];   /* the euro's eleven, 1 January 1999 */
  var PAX = ['840', '392', '410', '702', '826', '376', '036', '634', '784', '356', '752', '608', '246', '578', '528', '276', '300', '398', '032', '152', '188', '222', '591', '380', '600'];   /* Pax Silica's signatories in the order they signed, 12 Dec 2025 to 23 Oct 2026 (data/orbit.json, US State Department lists as compiled 23 Oct 2026); the EU's signature is not a country */
  var TETH = [P.ottawa, P.cairo, P.delhi, P.buenos, P.lagos, [149.13, -35.28], P.kl];   /* 1944's drawing: Britain's tethers (Canada, Egypt, India, Argentina, West Africa, Australia, Malaya) */
  var TETHN = ['Canada', 'Egypt', 'India', 'Argentina', 'West Africa', 'Australia', 'Malaya'];
  var W1 = [-128, 4, 150, 74], W1p = [-20, 20, 80, 70], AT = [-80, -40, 160, 64], ATp = [-30, 5, 40, 62];
  function tags(L) { return L; }
  /* EN-5c-pick4 (Elias, 17 Dec: “Italy and Spain, Moscow Narodny Bank”): things on the map that open a sourced card, as the tobacco tin opens larger.
     [title, what it is (drafts), source]; v2/en5-mapkit.js draws the button beside the item and the card. */
  var CARD = {
    cd: ['The condottieri', 'Captains who sold their companies’ service to a city by contract, the condotta; the cities paid them with borrowed money.', 'Giovanni Arrighi, The Long Twentieth Century (2010 ed.), pp. 38–40.'],
    ar: ['The Arsenal of Venice', 'The Venetian Republic’s own shipyard, where its war galleys were built and fitted out. On this map it stands for what the war money bought: an illustration. Arrighi’s point, after McNeill, is the soldiers’ pay spent in the towns.', 'Arrighi (2010 ed.), p. 39, after William McNeill (1984). A source for the galleys themselves: not collected.'],
    as: ['The asientos', 'Contracts by which Genoese bankers advanced money to the Spanish crown, to be repaid from the American silver landing at Seville. They paid for Philip II’s wars, the Army of Flanders among them.', 'Carlos Álvarez-Nogal and Christophe Chamley, European Review of Economic History 25:4 (2021).'],
    mnb: ['The Moscow Narodny Bank', 'A Soviet bank in London, registered as a British company since 1919 and a central player in the eurodollar market. Communist countries would not keep their dollars in New York, where they could be frozen, as happened after the Soviet invasion of Hungary in 1956. George Bolton, chairman of the Bank of London and South America and a pioneer of the market, welcomed them as a way to build interdependence between the blocs.', 'Martin Daunton, The Economic Government of the World, 1933–2023 (2023), ch. 21, p. 608.']
  };
  /* the 44 delegations of July 1944, at their capitals (the Final Act's signatories; Chongqing for China, Ottawa for Canada) */
  var D44 = [[149.13, -35.28], [4.35, 50.85], [-68.15, -16.5], [-43.2, -22.9], [-75.7, 45.42], [-70.67, -33.45], [106.55, 29.56], [-74.07, 4.71], [-84.09, 9.93], [-82.37, 23.13], [14.42, 50.09], [-69.93, 18.49], [-78.47, -.18], [31.24, 30.04], [-89.19, 13.69], [38.75, 9.03],
    [2.35, 48.86], [23.73, 37.98], [-90.51, 14.63], [-72.34, 18.54], [-87.21, 14.07], [-21.94, 64.15], [77.21, 28.61], [51.39, 35.69], [44.37, 33.31], [-10.8, 6.3], [6.13, 49.61], [-99.13, 19.43], [4.9, 52.37], [174.78, -41.29], [-86.25, 12.13], [10.75, 59.91],
    [-79.52, 8.98], [-57.58, -25.26], [-77.04, -12.05], [120.98, 14.6], [21.01, 52.23], [28.19, -25.75], [37.62, 55.75], [-.13, 51.51], [-77.04, 38.91], [-56.16, -34.9], [-66.9, 10.49], [20.46, 44.79]];
  /* the event tags of the orrery (v2/orderin.js EV), set on the map where they happened: the same words, the same dates */
  function ev(id, at, n, d, cue, side) { return { k: 'lab', id: id, at: at, n: n, d: d, cue: cue, cls: 'ev ' + (side || ''), la: side === 'l' ? 'end' : side === 'r' ? 'start' : 'middle' }; }

  /* ---------- the scenes on a map (pages: a list of items, or null where that sentence keeps the orrery) ---------- */
  var S = {
    /* the long version's prologue: three times before */
    l1: { form: 'map', pages: [
      [{ k: 'clk', t: '13  ' }, { k: 'view', box: [-12, 36, 22, 57], pbox: [-6, 40, 14, 56] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'Ricardo’s England', side: 'l', cls: 'hub' }],
      [{ k: 'clk', t: '13  ' }, { k: 'seat', id: 'ge', at: P.genoa, n: 'GENOA', side: 'r', delay: 0 }, { k: 'seat', id: 'am', at: P.amsterdam, n: 'AMSTERDAM', side: 'r', dy: -12, delay: 500 },
       { k: 'view', box: [-80, 30, 30, 60], pbox: [-78, 32, 16, 58] }, { k: 'seat', id: 'us', at: P.newyork, n: 'THE UNITED STATES', d: 'today', side: 'b', cls: 'hub b', delay: 1200 }],
      [{ k: 'leg', id: 'a', a: P.genoa, b: P.amsterdam, bow: -.22, cls: 'mf', ms: 900 }, { k: 'leg', id: 'b', a: P.amsterdam, b: P.london, bow: .35, cls: 'mf', ms: 600, delay: 900 }, { k: 'leg', id: 'c', a: P.london, b: P.newyork, bow: .16, cls: 'mf', ms: 1300, delay: 1500 }],
      [{ k: 'lab', id: 'seq', at: [-30, 37.5], n: 'TRADE · PRODUCTION · FINANCE · THE STATE', d: 'the sequence, each time', cls: 'sm' }]] },
    /* EN-5c-pick3b · indexed by sentence (by: 's'): 0 the 13th century (its second half, sub 1, takes the map east), 1 the getting, 2 war as the sink,
       3–6 the intermezzo (Elias, 16 Dec: the wars of Italy and what their money bought), 7 Spain, 8 the asientos, 9 the silver and the Spanish Road */
    l2: { form: 'map', by: 's', pages: [
      [{ k: 'clk', t: '13  ' }, { k: 'view', box: [-6, 36, 62, 54], pbox: [0, 38, 52, 52] }, { k: 'seat', id: 'ge', at: P.genoa, n: 'GENOA', d: '15th to early 17th century', side: 'l', cls: 'hub', until: 2 },
       { k: 'view', sub: 1, box: [-6, 34, 90, 56], pbox: [0, 36, 82, 54] },
       { k: 'seat', sub: 1, id: 'cf', at: P.caffa, n: 'CRIMEA', d: 'the western end of the overland route', side: 'b', cls: 'sm', delay: 700, until: 2 }, { k: 'leg', sub: 1, id: 'bs', a: P.genoa, b: P.caffa, via: [[12.6, 37.9], [19.5, 36.4], [26, 37.6], [26.4, 40.2], [29.1, 41.2], [31.5, 43.4]], g: 'carrack', cls: 'mf', ms: 2000, delay: 300, until: 2 },
       /* EN-5c-pick6 (Elias, 17 Dec: “at the moment of the mongol empire, the relevant powers should be shown … generalized names instead of granular detail”):
          the four khanates of c. 1300 as one empire, the Mamluks, and names for Byzantium, the Latin West and the Italian city-states; today's borders, approximate */
       { k: 'bloc', sub: 1, id: 'mo', iso: ['156', '496', '398', '860', '795', '417', '762', '004', '364', '368', '031', '051', '268', '643', '804'], cls: 'b', step: 60, n: 'THE MONGOL EMPIRE', d: 'four khanates, c. 1300', lab: [62, 47.5], delay: 400, until: 1, ph: { lab: [58, 49.5] } },
       { k: 'bloc', sub: 1, id: 'ml', iso: ['818', '760', '422', '376', '275', '400'], cls: 'a', step: 60, n: 'THE MAMLUKS', lab: [31, 35.2], delay: 900, until: 1 },
       { k: 'lab', sub: 1, id: 'bz', at: [27.5, 39.2], n: 'BYZANTIUM', cls: 'sm', delay: 1100, until: 1 },
       { k: 'lab', sub: 1, id: 'lw', at: [2.5, 47.2], n: 'THE LATIN WEST', cls: 'sm', delay: 1200, until: 1 },
       { k: 'lab', sub: 1, id: 'it', at: [12.4, 41.6], n: 'THE ITALIAN CITY-STATES', cls: 'sm', delay: 1300, until: 1 },
       { k: 'leg', sub: 1, id: 'ch', a: P.caffa, b: [84, 42.5], bow: -.08, g: 'box', n: 'the overland route to China, kept open by the Mongol empire', lt: .5, ly: -12, cls: 'mf', ms: 1800, delay: 2300, until: 2 }],
      [{ k: 'clk', t: '13  ' }],
      [{ k: 'clk', t: '14  ' }, { k: 'lab', id: 'war', at: [10, 49.5], n: 'the protection-producing industry', d: 'war, after Frederic Lane', cls: 'sm', until: 2 }],
      /* pick3b, looked at: the battles carry their year only (their names are in the caption), so the north of Italy stays legible; the marks of what the money bought stand beside the places, not on them */
      [{ k: 'clk', t: '1378' }, { k: 'view', box: [-4.5, 40.4, 19.6, 46.9], pbox: [6.6, 40.0, 18.6, 48.4] }, { k: 'seat', id: 'ge2', at: P.genoa, n: 'GENOA', side: 'l', cls: 'hub', dz: .6, far: 'r', ph: { side: 't' } },   /* Genoa from here on by its name alone */
       { k: 'seat', id: 'mi', at: P.milan, n: 'MILAN', side: 'l', delay: 100, until: 6 }, { k: 'seat', id: 've', at: P.venice, n: 'VENICE', side: 'r', delay: 250, until: 6 },
       { k: 'seat', id: 'fl', at: P.florence, n: 'FLORENCE', side: 'l', dy: 4, delay: 400, until: 6 }, { k: 'seat', id: 'ro', at: P.rome, n: 'THE PAPACY', side: 'l', delay: 550, until: 6 },
       { k: 'seat', id: 'na', at: P.naples, n: 'NAPLES', side: 'r', delay: 700, until: 6 },
       { k: 'seat', id: 'w1', at: [12.28, 45.22], war: 1, n: '1378–81', side: 'b', cls: 'sm yr', delay: 1100, until: 6 }, { k: 'seat', id: 'w2', at: [11.87, 44.33], war: 1, n: '1424', side: 'r', cls: 'sm yr', delay: 1350, until: 6 },
       { k: 'seat', id: 'w3', at: [10.04, 45.48], war: 1, n: '1427', side: 't', cls: 'sm yr', delay: 1600, until: 6 }, { k: 'seat', id: 'w4', at: [12.05, 43.54], war: 1, n: '1440', side: 'r', cls: 'sm yr', delay: 1850, until: 6 },
       { k: 'seat', id: 'w5', at: [9.64, 45.5], war: 1, n: '1448', side: 'b', cls: 'sm yr', delay: 2100, until: 6 }],
      [{ k: 'clk', t: '1424' }, { k: 'lab', id: 'cd', at: [13.7, 42.5], la: 'start', n: 'the condottieri', d: 'hired companies, paid with borrowed money', cls: 'sm', until: 6, card: CARD.cd, ph: { at: [15.4, 42.9], la: 'middle', d: '' } }],
      [{ k: 'clk', t: '1440' }, { k: 'rise', id: 'ar', at: P.milan, q: 1, ox: -178, oy: -26, n: 'ARMOUR', d: 'the workshops of Milan', until: 6, ph: { ox: -30, oy: -50 } }, { k: 'rise', id: 'gl', at: P.venice, q: 1, ox: 52, oy: 44, n: 'GALLEYS', d: 'the Arsenal of Venice', delay: 500, until: 6, card: CARD.ar, ph: { ox: 34, oy: -42 } }],
      [{ k: 'clk', t: '1454' }, { k: 'rise', id: 'tw', at: P.florence, q: 1, ox: -104, oy: 62, n: 'HORSES, BREAD, CLOTH', d: 'wherever the companies camped', until: 6, ph: { ox: -86, oy: 44 } }],
      [{ k: 'clk', t: '15  ' }, { k: 'view', box: [-108, 6, 24, 52], pbox: [-100, 4, 20, 50] }, { k: 'seat', id: 'sp', at: P.seville, n: 'SPAIN', d: 'the military muscle', side: 'b', dy: 4 }, { k: 'leg', id: 'cq', a: P.seville, b: P.mexico, bow: .18, g: 'carrack', n: 'global conquest', ly: -10, cls: 'gd', ms: 1700, delay: 300, until: 8 },
       { k: 'leg', id: 'fi', a: P.genoa, b: P.seville, bow: -.3, g: 'coin', n: 'the financial management', lt: .5, ly: -12, cls: 'ln', ms: 800, until: 8 }],
      [{ k: 'clk', t: '155 ' }, { k: 'view', box: [-75, -24, 22, 52], pbox: [-72, -24, 20, 54] }, { k: 'leg', id: 'ag', a: P.potosi, b: P.seville, via: [[-70, -10], [-45, 5], [-25, 25]], g: 'carrack', n: 'American silver', lt: .55, ly: -10, cls: 'gd', ms: 2000 },
       { k: 'lab', id: 'as', at: [-24, 50], n: 'asientos', d: 'loans to Philip II, from the 1550s', cls: 'sm', delay: 1200, until: 8, card: CARD.as }],
      [{ k: 'clk', t: '1567' }, { k: 'view', box: [-12, 34, 20, 54], pbox: [-10, 34, 18, 55] }, { k: 'leg', id: 'sv', a: P.seville, b: P.genoa, via: [[-2, 36.6], [4, 39.5]], g: 'coin', n: 'silver', lt: .5, ly: 18, cls: 'gd', ms: 1300 },
       { k: 'leg', id: 'sr', a: P.genoa, b: P.brussels, via: [[9.19, 45.46], [7.5, 46.4], [6.02, 47.24], [5.9, 49.2]], g: 'flag', n: 'the Spanish Road', lt: .55, lx: 10, la: 'start', ly: 0, cls: 'mf', ms: 2200, delay: 1300 },
       { k: 'seat', id: 'fla', at: P.brussels, n: 'THE ARMY OF FLANDERS', d: 'paid through Genoa', side: 'l', delay: 3300 }]],
      cap: [[0, '', 'The powers, c. 1300', 'The four khanates of the Mongol empire (Golden Horde, Chagatai, Ilkhanate, Yuan) drawn as one, on today’s borders, approximate: Simeon Netchev, “Map of the Four Khanates of the Mongol Empire, c. 1300”, World History Encyclopedia, 15 July 2025. The empire kept the Central Asian route to China open and safe; Genoa held its Black Sea end: Arrighi, <i>The Long Twentieth Century</i> (2010 ed.), pp. 116–17.', 1],
        [3, '', 'The wars of Italy', 'Battles, by year: Chioggia 1378–81, Zagonara 1424, Maclodio 1427, Anghiari 1440, Caravaggio 1448; the Peace of Lodi, 9 April 1454. Arrighi, <i>The Long Twentieth Century</i> (2010 ed.), pp. 38–40.', 4],
        [5, '', 'What the money bought', 'Soldiers’ pay spent in the towns, a small-scale “military Keynesianism”: Arrighi (2010 ed.), p. 39, after William McNeill (1984).', 6],
        [8, '', 'Genoa and Spain', 'Asientos and the Army of Flanders: Álvarez-Nogal and Chamley, <i>European Review of Economic History</i> 25:4 (2021); Geoffrey Parker, <i>The Army of Flanders and the Spanish Road, 1567–1659</i> (1972).']] },
    l2x: { form: 'map', by: 's', pages: [   /* pick3b, looked at: Europe close, out to the Atlantic for the United States, back, then Europe kept for the last words */
      [{ k: 'view', box: [-14, 38, 62, 64], pbox: [-8, 40, 50, 62] }, { k: 'bloc', id: 'ua', iso: ['804'], cls: 'b' }, { k: 'seat', id: 'fr', at: [37.6, 47.9], war: 1, n: 'UKRAINE', d: 'invaded 24 February 2022', side: 'b' }],
      [{ k: 'rise', id: 'ru', at: P.moscow, ox: 34, oy: -30, ph: { ox: -96, oy: 84, until: 1 }, n: 'RUSSIA', d: 'shells, mortar rounds, rockets', v0: 7 / 17, v1: 7, a0: '≈0.4m', a1: '≈7m', y0: '2021', y1: '2025' }],
      [{ k: 'view', box: [-98, 24, 64, 64], pbox: [-90, 26, 40, 62] }, { k: 'rise', id: 'us', at: P.scranton, ox: -70, oy: -40, sp: 64, ph: { ox: -4, oy: 84, sp: 64, until: 2 }, n: 'UNITED STATES', d: '155-mm shells a month', v0: 14, v1: 36, goal: 100, a0: '14,000', a1: '36,000', ag: '100,000', y0: 'Feb. 2022', y1: 'Mar. 2026', yg: 'goal' }],
      [{ k: 'view', box: [-14, 38, 62, 64], pbox: [-8, 40, 50, 62] }, { k: 'rise', id: 'de', at: P.unterluss, ox: 26, oy: -58, sp: 52, ph: { ox: -66, oy: 76, until: 3 }, n: 'GERMANY · RHEINMETALL', d: 'artillery shells a year', v0: .07, v1: 1.1, a0: '70,000', a1: '1.1m', y0: '2022', y1: '2027, plan' },
       { k: 'seat', id: 'ul', at: P.unterluss, n: 'Unterlüß', d: 'opened Aug. 2025', side: 'r', dy: 6, cls: 'sm', ph: { until: 3 } }],
      [{ k: 'rise', id: 'nl', at: P.hague, ox: -112, oy: -24, ph: { ox: -40, oy: 84 }, n: 'NETHERLANDS', d: 'defence, share of GDP', v0: 1.4, v1: 2.59, a0: '1.4%', a1: '2.6%', y0: '2021', y1: '2025' }],
      [{ k: 'seat', id: 'born', at: [5.82, 51.0], n: 'Born · VDL', d: 'Ukrainian drones, licence 16 Apr. 2026', side: 'r', dy: 6, cls: 'sm' }],   /* pick6 (Elias, 16–17 Dec: the Netherlands makes drones now) */
      []],
      cap: [[1, '', 'Russia', 'Estonian Foreign Intelligence Service, annual report 2026, 11 February 2026: about 7 million in 2025, a more than seventeenfold rise since 2021 (2021 here: 7 ÷ 17).'],
        [2, '', 'United States', 'US Department of War Inspector General, DOWIG-2026-095, July 2026: 14,000 rounds a month before the invasion, 36,000 as of March 2026; goal 100,000 by October 2025.'],
        [3, '', 'Germany', 'Rheinmetall: about 70,000 shells in 2022, 1.1 million planned for 2027 (company graphic, Handelsblatt, via Kyiv Post); plant at Unterlüß opened 27 August 2025 (Rheinmetall).'],
        [4, '', 'Netherlands', 'NATO: 2.59 per cent of GDP in 2025 (via NL Times, 26 March 2026); 2021: 1.38 per cent, NATO Defence Planning Capability Review 2021/2022. No large-scale national ammunition factory: Tweede Kamer, 36 800 X, nr. 46 (2026).'],
        [5, '', 'Born', 'VDL’s licence with Ukraine’s GreentechHarvest for two drone types in Born, signed 16 April 2026: Aanhangsel Handelingen II 2025–2026, nr. 1944 (answers received 19 May 2026). €248 million for drones produced in the Netherlands and Ukraine: Defensie, 22 April 2026; Reuters, 15 April 2026.']] },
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
    /* EN-5d (Elias, 18 Dec: the fort must show): 'late' keeps the orrery on “fenced it in”, where the chains go taut and the fort lands (v2/orderin.js draw13); a map stood
       over them since EN-5c-pick3. The same map, Ottawa's members lit, comes one scene later (l6). */
    l6: { form: 'map', pages: [
      [{ k: 'view', box: [-115, -46, 180, 66], pbox: [-30, -40, 90, 62] }, { k: 'bloc', id: 'ott', iso: OTT32, cls: 'b' }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the sterling area’s centre', side: 'l', cls: 'hub' },
       { k: 'lab', id: 'f', at: [40, -8], n: 'BY FORCE AND COERCION', d: 'where the empire had ruled by economic superiority', cls: 'sm' }]] },
    war2: { form: 'map', pages: [
      [{ k: 'view', box: [-40, -12, 110, 60], pbox: [-15, 0, 90, 58] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the claims, kept here', side: 'l', cls: 'hub' },
       { k: 'leg', id: 'in', a: P.delhi, b: P.london, bow: .18, g: 'coin', n: 'claims on London', ly: -10, cls: 'ln', ms: 1500 }, { k: 'leg', id: 'eg', a: P.cairo, b: P.london, bow: .12, g: 'coin', cls: 'ln', ms: 1200, delay: 300 },
       { k: 'leg', id: 'wa', a: P.lagos, b: P.london, bow: -.14, g: 'coin', cls: 'ln', ms: 1300, delay: 600 }, { k: 'leg', id: 'ma', a: P.kl, b: P.london, bow: .12, g: 'coin', cls: 'ln', ms: 1800, delay: 900 },
       { k: 'seat', id: 'i', at: P.delhi, n: 'India', side: 'r', cls: 'sm' }, { k: 'seat', id: 'e', at: P.cairo, n: 'Egypt', side: 'b', cls: 'sm' }, { k: 'seat', id: 'w', at: P.lagos, n: 'West Africa', side: 'b', cls: 'sm' }, { k: 'seat', id: 'm', at: P.kl, n: 'Malaya', side: 'b', cls: 'sm' }], []] },   /* pick4: page 2, the ledger turns (ledger(), below) */
    /* Part three: 1944 in its film; the map inside the frame (look C kept) */
    y1944: { form: 'map', gate: true, pages: [
      /* EN-5c-pick4: the reel opens on the hotel (v2/en4.js full frame, A:mwh), then the 44 delegations arrive as seats, before Britain's tethers */
      [{ k: 'view', box: [-128, -44, 178, 66], pbox: [-100, -40, 60, 62] }].concat(D44.map(function (q, i) { return { k: 'seat', id: 'd' + i, at: q, cls: 'dg', delay: 1100 + i * 55, cue: 'bw44', until: 0 }; }))
        .concat([{ k: 'seat', id: 'bwh', at: P.bw, n: 'BRETTON WOODS', d: '1–22 July 1944', side: 'r', cls: 'hub', delay: 400, until: 0 }, { k: 'lab', id: 'n44', at: [-11, -33], n: '44 DELEGATIONS', d: 'they signed the Final Act, 22 July 1944', cls: 'sm', delay: 3600, cue: 'bw44', until: 0 }]),
      [{ k: 'view', box: [-115, -40, 160, 62], pbox: [-90, -10, 40, 60] }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub', cue: 'cw44' }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'in debt to Washington', side: 'r', cls: 'past', cue: 'cw44' }]
        .concat(TETH.map(function (q, i) { return { k: 'leg', id: 't' + i, a: q, b: P.washington, bow: q[0] > 0 ? -.1 : .12, cls: 'mf', ms: 1400, delay: 120 * i, cue: 'cw44' }; }))
        .concat(TETH.map(function (q, i) { return { k: 'seat', id: 's' + i, at: q, n: TETHN[i], side: i ? 'b' : 't', cls: 'sm', delay: 120 * i, cue: 'cw44' }; }))
        .concat([ev('bw', P.bw, '1944 · BRETTON WOODS', 'Britain’s tethers, re-tied to Washington', 'cw44', 'r')]),
      [{ k: 'view', box: [-25, -8, 175, 74], pbox: [20, 0, 150, 72] }, { k: 'bloc', id: 'out', iso: WP55.concat(SOC), cls: 'b', step: 30 }, { k: 'bloc', id: 'yu', iso: YU, cls: 's', step: 30, delay: 700 }, { k: 'lab', id: 'o', at: [84, 46], n: 'OUTSIDE IT', d: 'the socialist states, for almost half a century', cls: '' }],
      [ev('peg', [-77, 30], '$35 = ONE OUNCE OF GOLD', 'par values in gold or dollars: IMF Articles of Agreement, 22 July 1944', 'ev5peg', 'r')]],
      cap: [[2, '', 'The socialist states', 'On today’s borders: the Warsaw Pact of 1955 (East Germany not drawn); China, North Korea, North Vietnam (Daunton, p. 342); Cuba from 1959 (p. 400); Mongolia. Hatched: Yugoslavia, outside the Pact; in GATT from 1966 (p. 392).', 2]] },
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
       { k: 'bloc', id: 'de', iso: ['276'], cls: 's', cue: 'cwBloc' }, { k: 'lab', id: 'del', at: [-33, 52.5], ld: [10.4, 51.4], n: 'GERMANY, DIVIDED', d: 'West in NATO, East in the Pact, both 1955', cls: 'sm', la: 'middle', cue: 'cwBloc', until: 0 }],
      [{ k: 'view', box: [-100, 20, 40, 66], pbox: [-80, 25, 25, 62] }, { k: 'leg', id: 'ex', a: [8, 50], b: P.newyork, bow: .24, g: 'ship', n: 'exports to American markets', ly: -11, cls: 'gd', ms: 1600 },
       { k: 'dome', id: 'um', from: P.washington, at: [21, 53.5], span: [36, 67.5], lab: [-18, 64.6], ph: { lab: [-25, 66.4] }, n: 'THE SECURITY UMBRELLA', d: 'provided by the Americans', ms: 1700, cue: 'C:iso:USA+GBR+FRA+DEU' }]] },   /* EN-5d: the umbrella itself, held from Washington, opening over the allies */
    /* EN-5c-pick4: Bretton Woods thickened (sentences: v2/en4-lines.js, drafts; places and dates as the lines give them). Indexed by sentence. */
    l8b: { form: 'map', by: 's', pages: [
      [{ k: 'view', box: [-112, 8, 150, 64], pbox: [-20, 18, 145, 60] }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub' }, { k: 'seat', id: 'eu', at: P.frankfurt, n: 'WESTERN EUROPE', side: 't', delay: 200 },
       { k: 'seat', id: 'jp', at: P.tokyo, n: 'JAPAN', side: 't', delay: 400 }, { k: 'leg', id: 'ex', a: P.frankfurt, b: P.newyork, bow: .16, g: 'ship', n: 'exports to American markets', ly: 14, cls: 'gd', ms: 1600, delay: 600 },
       { k: 'lab', id: 'cc', at: [-35, 22], n: 'FIXED RATES · CAPITAL CONTROLS', d: 'endorsed at Bretton Woods, 1944', cls: 'sm', delay: 1400 }],
      [{ k: 'leg', id: 'mp', a: P.washington, b: P.frankfurt, bow: -.34, g: 'coin', n: 'Marshall aid, 1948–52', ly: -10, cls: 'ln', ms: 1500, cue: 'bwM' }],
      [{ k: 'lab', id: 'dm', at: [P.frankfurt[0], P.frankfurt[1] - 7], n: 'DM 4.20 = $1', d: 'from September 1949', cls: 'ev', cue: 'bwP' }, { k: 'lab', id: 'yen', at: [P.tokyo[0], P.tokyo[1] - 7], n: '¥360 = $1', d: 'from 25 April 1949', cls: 'ev', delay: 400, cue: 'bwP' }],
      [{ k: 'lab', id: 'ab', at: [-77, 30.5], n: 'THE ABSORBER', d: 'the American state, sending dollars abroad', cls: 'sm', la: 'middle' }]],
      cap: [[0, '', 'The semi-planned order', 'Eric Helleiner, <i>States and the Reemergence of Global Finance</i> (1994), pp. 45–46, 58–61; Martin Daunton, <i>The Economic Government of the World</i> (2023), pp. 200, 475. The pegs: ¥360 from 25 April 1949 (Daunton, p. 475, gives the year), DM 4.20 from September 1949.']] },
    l9: { form: 'map', by: 's', pages: [
      [{ k: 'view', box: [-90, 25, 30, 62], pbox: [-78, 30, 10, 58] }, { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'the eurodollar market', side: 'r', cls: 'hub' }, { k: 'seat', id: 'ny', at: P.newyork, n: 'NEW YORK', side: 'b', cls: 'sm' },
       { k: 'leg', id: 'd', a: P.newyork, b: P.london, bow: -.14, g: 'coin', n: 'dollars, offshore', ly: -10, cls: 'ln', ms: 1500 }, { k: 'lab', id: 'r', at: [-22, 36], n: 'OUTSIDE EVERY STATE’S RULEBOOK', d: 'tolerated, then encouraged, by Washington', cls: 'sm' }],
      [{ k: 'lab', id: 'sc', at: [-6, 45.5], n: 'THE STERLING CRISIS · 1957', d: 'London’s bankers turn to dollars', cls: 'ev', la: 'end' }],
      [{ k: 'view', box: [-78, 30, 62, 64], pbox: [-14, 38, 44, 62] }, { k: 'seat', id: 'mo', at: P.moscow, n: 'MOSCOW', d: 'after Hungary, 1956', side: 'r', cls: 'b' }, { k: 'leg', id: 'sv', a: P.moscow, b: P.london, bow: .18, g: 'coin', n: 'Soviet dollars', ly: -10, cls: 'ln', ms: 1400, delay: 300 },
       { k: 'lab', id: 'mnb', at: [5, 56.5], n: 'MOSCOW NARODNY BANK', d: 'Soviet dollars, kept in London', cls: 'sm', delay: 1200, card: CARD.mnb, ph: { at: [10, 57.5] } }],
      [{ k: 'view', box: [-90, 25, 62, 64], pbox: [-78, 30, 44, 62] }, { k: 'leg', id: 'us', a: P.newyork, b: P.london, bow: .2, g: 'coin', n: 'US banks follow, from 1963', ly: 16, cls: 'gd', ms: 1500 },
       { k: 'lab', id: 'iet', at: [-74, 33.5], n: 'INTEREST EQUALIZATION TAX', d: 'US capital controls, July 1963', cls: 'ev' }]],
      cap: [[1, '', 'The eurodollar market', 'Helleiner (1994), pp. 81–91; Daunton (2023), p. 608.']] },
    l10a: { form: 'map', by: 's', pages: [
      [{ k: 'view', box: [-100, 18, 40, 62], pbox: [-86, 22, 18, 58] }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub' }, { k: 'seat', id: 'eu', at: P.brussels, n: 'WESTERN EUROPE', d: 'and Japan', side: 't', cls: 'sm' },
       { k: 'lab', id: 'c20', at: [-20, 45], n: 'JOINT CAPITAL CONTROLS', d: 'proposed in the C-20, 1972–74; refused', cls: 'sm', delay: 500 },
       { k: 'lab', id: 'us74', at: [-74, 33], n: 'US CONTROLS END · JANUARY 1974', d: 'announced February 1973', cls: 'ev', la: 'start', delay: 1100 }],
      [{ k: 'lab', id: 'con', at: [-36, 56], n: '“OUR CURRENCY BUT IT’S YOUR PROBLEM”', d: 'John Connally to the Group of Ten, 1971', cls: 'sm', ph: { at: [-42, 53.5], la: 'middle' } }],
      [{ k: 'lab', id: 'a4', at: [-74, 27.5], n: 'SECOND AMENDMENT · 1976', d: 'in force 1978; Article IV: goods, services and capital', cls: 'ev', la: 'start' }]],
      cap: [[0, '', 'Opening the borders to money', 'Helleiner (1994), pp. 106–13; Daunton (2023), p. 494. The Second Amendment in force from 1 April 1978: IMF.']] },
    l10b: { form: 'map', by: 's', pages: [
      [{ k: 'view', box: [-100, 4, 72, 58], pbox: [-84, 8, 56, 50] }, { k: 'seat', id: 'gf', at: P.gulf, n: 'THE GULF', d: '$3.02 → $11.60 a barrel, late 1973', side: 'l' }],
      [{ k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub' }, { k: 'lab', id: 'imf', at: [-77, 31], n: 'RECYCLING THROUGH THE IMF', d: 'Witteveen’s plans, 1974 and 1975: vetoed', cls: 'ev', delay: 400, ph: { at: [-40, 35], la: 'middle' } }],
      [{ k: 'seat', id: 'ny', at: P.newyork, n: 'NEW YORK', side: 't', cls: 'sm' }, { k: 'leg', id: 'om', a: P.gulf, b: P.newyork, bow: .18, g: 'coin', n: 'the largest share, expected in July 1974', ly: -10, cls: 'ln', ms: 1600 },
       { k: 'lab', id: 'sa', at: [P.gulf[0] - 4, P.gulf[1] - 8], n: '83 % IN DOLLARS', d: 'Saudi assets, late 1970s', cls: 'ev', delay: 1500, ph: { at: [P.gulf[0] + 2, P.gulf[1] - 14], la: 'end' } }]],
      cap: [[1, '', 'Who banks the oil money', 'Daunton (2023), p. 538; Helleiner (1994), pp. 111–14, after Spiro (1989).']] },
    l11: { form: 'map', pages: [
      [{ k: 'view', box: [-110, -40, 70, 50], pbox: [-90, -40, 60, 45] }, { k: 'seat', id: 'gf', at: P.gulf, n: 'THE GULF', d: 'oil money', side: 'r' }, { k: 'seat', id: 'ws', at: P.newyork, n: 'WALL STREET', d: 'the absorber', side: 'l', cls: 'hub' },
       { k: 'leg', id: 'o', a: P.gulf, b: P.newyork, bow: .16, g: 'coin', cls: 'ln', ms: 1600 },
       { k: 'leg', id: 'm', a: P.newyork, b: P.mexico, bow: .2, cls: 'mf', ms: 1000, delay: 1600 }, { k: 'leg', id: 'b', a: P.newyork, b: P.brasilia, bow: -.12, cls: 'mf', ms: 1200, delay: 1800 }, { k: 'leg', id: 'a', a: P.newyork, b: P.buenos, bow: -.18, n: 'lent on to the Global South', lt: .8, la: 'start', lx: 10, ly: 4, cls: 'mf', ms: 1300, delay: 2000 }], null, null] },
    l11b: { form: 'map', by: 's', pages: [
      [{ k: 'view', box: [-110, 13, -64, 43], pbox: [-106, 12, -70, 42] }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', d: 'the Federal Reserve', side: 'l', cls: 'hub' },
       { k: 'rise', id: 'cpi', at: P.washington, ox: 34, oy: 150, n: 'US INFLATION, CPI', v0: 13.5, v1: 3.2, a0: '13.5 %', a1: '3.2 %', y0: '1980', y1: '1983', H: 54, until: 1, ph: { ox: -150, oy: 130 } }],
      [{ k: 'seat', id: 'mx', at: P.mexico, n: 'MEXICO CITY', side: 'l', cls: 'b' }, { k: 'rise', id: 'rr', at: P.mexico, ox: 190, oy: 20, n: 'REAL INTEREST RATE', v0: .8, v1: 11, a0: '0.8 %', a1: '11.0 %', y0: '1971–80', y1: '1982', H: 64, sp: 62, until: 1, ph: { ox: 70, oy: -20 } }],
      [{ k: 'leg', id: 'call', a: P.mexico, b: P.washington, bow: .22, n: '12 August 1982: Silva Herzog’s call', lt: .42, la: 'end', lx: -10, ly: 0, cls: 'mf', ms: 1300 }, { k: 'lab', id: 'owe', at: [P.mexico[0], P.mexico[1] - 2.6], n: 'OWING MORE THAN $80BN', cls: 'ev', delay: 900 }],
      [{ k: 'leg', id: 'br', a: P.washington, b: P.mexico, bow: .1, g: 'coin', n: '$1bn for oil · $1.85bn via the BIS', lt: .5, la: 'start', lx: 12, ly: 4, cls: 'ln', ms: 1400, ph: { lt: .74 } },
       { k: 'leg', id: 'fl', a: P.mexico, b: P.newyork, bow: -.22, g: 'coin', n: 'about $30bn fled, 1978–82', lt: .62, la: 'start', lx: 12, ly: 4, cls: 'gd', ms: 1600, delay: 700 }],
      [{ k: 'lab', id: 'nat', at: [-91, 18], n: '1 SEPTEMBER · BANKS NATIONALISED', d: 'and exchange controls', cls: 'ev', la: 'start', ph: { at: [-105, 33.5] } }, { k: 'lab', id: 'rev', at: [-91, 15.4], n: '1 DECEMBER · CONTROLS DROPPED', d: 'the IMF lent once the banks did', cls: 'ev', la: 'start', delay: 900, ph: { at: [-105, 31] } }]],
      cap: [[1, '', 'Mexico, 1982', 'Helleiner (1994), pp. 175–79; inflation: BLS, CPI-U annual averages.']] },
    y1991: { form: 'map', pages: [
      [{ k: 'view', box: W1, pbox: W1p }, { k: 'seat', id: 'wa', at: P.washington, n: 'WASHINGTON', side: 'l', cls: 'hub' }, { k: 'bloc', id: 'nato', iso: NATO49, cls: 'a' }]
        .concat([{ k: 'bloc', id: 'wp', iso: WP55, cls: 'b brk', step: 8, drift: 'cwGone', hub: '643' },   /* EN-5d: whole until “its victory of 1991”, then its pieces drift apart */ { k: 'lab', id: 'g', at: [80, 63], n: 'THE SOVIET UNION · DISSOLVED', d: '26 December 1991: one camp left', cls: '', cue: 'cwGone' }])] },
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
    /* EN-5c-pick6 · the euro's prelude: reunification and the Treuhand (by sentence), then the euro, Hartz and where the surplus went */
    l13a: { form: 'map', by: 's', pages: [
      [{ k: 'clk', t: '1990' }, { k: 'view', box: [-2, 44.5, 24, 56.5], pbox: [4, 46, 18, 56] }, { k: 'bloc', id: 'de', iso: ['276'], cls: 'b', n: 'GERMANY', d: 'reunified, 3 October 1990', lab: [10.2, 54.6] }],
      [{ k: 'clk', t: '1990' }, { k: 'lab', id: 'th', at: [12.6, 51.2], n: 'THE TREUHAND', d: 'East German firms sold, 1990–94', cls: 'sm' }],
      [{ k: 'clk', t: '1994' }, { k: 'lab', id: 'dm', at: [12.6, 49.2], n: 'ABOUT DM 270 BN', d: 'its debts at closing, socialised', cls: 'sm' }],
      [{ k: 'clk', t: '1994' }]],
      cap: [[2, '', 'The Treuhand', 'Around 270 billion Deutschmarks: his figure (A Civilisation Worth Defending, 27 June 2026); bpb, after Marcus Böick, <i>Die Treuhand</i> (2018): a deficit of 270 bn DM; the Treuhand’s final accounts for 1994: 256.4 bn DM (Bundestag, Drucksache 13/1834). It closed on 30–31 December 1994.']] },
    l13: { form: 'map', by: 's', pages: [
      [{ k: 'clk', t: '1999' }, { k: 'view', box: [-14, 34, 34, 62], pbox: [-10, 36, 26, 60] }, { k: 'bloc', id: 'eu', iso: EURO99, cls: 'a', step: 70, n: 'THE EURO', d: '1 January 1999 · its eleven', lab: [-4.5, 43.8] }],
      [{ k: 'clk', t: '1992' }, ev('maas', P.maastricht, 'MAASTRICHT · 7 FEBRUARY 1992', 'the Treaty on European Union, signed', 'ev5maas', 'r')],
      [{ k: 'clk', t: '1999' }],
      [{ k: 'clk', t: '2003' }, { k: 'lab', id: 'hz', at: [16.5, 53.4], n: 'HARTZ · 2003–05', d: 'wages held down, exports up', cls: 'sm', la: 'start' }],
      [{ k: 'clk', t: '20  ' }, { k: 'view', box: [-80, 26, 34, 62], pbox: [-30, 30, 30, 60] }, { k: 'seat', id: 'fr', at: [8.68, 50.11], n: 'GERMAN SURPLUS', side: 't', cls: 'hub' },
       { k: 'leg', id: 'es', a: [8.68, 50.11], b: [-3.7, 40.42], bow: .18, g: 'coin', cls: 'gd', ms: 1100 }, { k: 'leg', id: 'gr', a: [8.68, 50.11], b: [23.73, 37.98], bow: -.16, g: 'coin', cls: 'gd', ms: 1100, delay: 250 }, { k: 'leg', id: 'ie', a: [8.68, 50.11], b: [-6.26, 53.35], bow: -.2, g: 'coin', cls: 'gd', ms: 900, delay: 500 },
       { k: 'seat', id: 'per', at: [-3.7, 40.42], n: 'SPAIN, GREECE, IRELAND', d: 'cheap credit', side: 'b', cls: 'sm', delay: 900 },
       { k: 'leg', id: 'mbs', a: [8.68, 50.11], b: P.newyork, bow: .14, g: 'coin', n: 'mortgage-backed securities', lt: .5, ly: -12, cls: 'ln', ms: 1700, delay: 700 }, { k: 'seat', id: 'ny', at: P.newyork, n: 'NEW YORK', side: 'l', cls: 'sm', delay: 1800 }]],
      cap: [[3, '', 'Hartz', 'The Hartz laws, 2003–05; Hartz IV in force from 1 January 2005.', 3], [4, '', 'Where the surplus went', 'From his essay A Civilisation Worth Defending (27 June 2026); the flows are drawn as an illustration, not measured.']] },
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
  /* EN-5c-pick3b: a scene marked by: 's' is indexed by SENTENCE, not by the box's page, because a long sentence is cut into more pages on a
     narrow box; an item with sub: k waits for the k-th part of its sentence (or the last part, where the sentence is cut into fewer) */
  /* EN-5d (18 Dec; found on “Two worlds”): every scene is now indexed by sentence. Indexed by the box's page, a map went away halfway through any sentence the
     box had cut in two (three scenes on a laptop, eight on a small phone). by: 's' still says that the scene's items may wait for a part of their sentence (sub). */
  var SUB = 0;
  function page(b) { SUB = 0; try { var w = X.narrator && X.narrator.where && X.narrator.where(); if (!w) return 0; var D = X.LINES && X.LINES.profit; if (!D || !D.beatsOf) return w.page || 0;
    var B = D.beatsOf(w.beats >= 40 ? 'longue' : 'pattern'), k = B.indexOf(b); if (!(k >= 0 && k === w.beat)) return 0;
    var sp = S[b.id]; if (sp && sp.by === 's' && w.sent >= 0) { SUB = Math.max(w.sub || 0, (w.sub || 0) === (w.subs || 1) - 1 ? 99 : 0); return w.sent; } return w.sent >= 0 ? w.sent : w.page || 0; } catch (e) { return 0; } }
  /* the camera's flags (C:…) are taken by the stage before the beat reaches v2/en4.js: the box's own list of what fired is read too */
  function fired() { try { var w = X.narrator && X.narrator.where && X.narrator.where(); return (w && w.fired) || []; } catch (e) { return []; } }
  function itemsOf(sp, pg, F, pre) {
    var out = [], view = null, clk = null, has = function (f) { return !f || (F || []).indexOf(f) >= 0; };
    (sp.pages || []).forEach(function (L, i) { if (i > pg) return; (L || []).forEach(function (it) {
      if (it.ph && PH()) it = Object.assign({}, it, it.ph);   /* pick3b: ph, what an item changes on a phone (offsets, place, until) */
      if (!(i < pg || has(it.cue))) return; if (it.drift) it = Object.assign({}, it, { dr: i < pg || has(it.drift) }); if (i === pg && it.sub && SUB < it.sub) return; if (it.until != null && pg > it.until) return; if (it.k === 'view') view = PH() && it.pbox ? it.pbox : it.box; else if (it.k === 'clk') clk = it.t; else out.push(Object.assign({}, it, { id: pre + ':' + it.k + ':' + it.id })); }); });
    return { items: out, view: view, clk: clk, on: !!(sp.pages && sp.pages[pg]) };
  }
  /* the part of the stage a map may use: right of the left column and of the panels standing in it, left of an archive piece, above the box */
  function vis(e) { if (!e || !e.getClientRects().length) return null; var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .05 || cs.display === 'none') return null; var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null; }
  function vis2(e) { var r = vis(e); if (!r) return null; for (var a = e.parentNode; a && a !== stageEl && a.nodeType === 1; a = a.parentNode) { var cs = getComputedStyle(a); if (+cs.opacity < .05 || cs.visibility === 'hidden' || cs.display === 'none') return null; } return r; }
  function safeFull(R) {
    var s = stageEl, sr = s.getBoundingClientRect(), nb = document.getElementById('isx-nrb'), nr = nb && !nb.hidden && nb.getClientRects().length ? nb.getBoundingClientRect() : null;
    var b = nr && nr.top > sr.top + 160 ? nr.top - sr.top - 18 : R.h - 20, l = PH() ? 12 : Math.round(Math.min(R.w * .24, 300)), t = PH() ? 120 : 56, r = R.w - (PH() ? 12 : 40);
    var cp = MAP && MAP.el.querySelector(':scope > .cap'), cq = cp && !cp.hidden ? vis(cp) : null; if (cq) t = Math.max(t, Math.round(cq.bottom - sr.top + 8));   /* pick3b: below the map's caption */
    if (!PH()) {
      s.querySelectorAll('.orr-enhs rect.enh-plate, .en4-tri.on').forEach(function (g) { var q = vis2(g); if (q && q.left - sr.left < 60 && q.top - sr.top < b) l = Math.max(l, q.right - sr.left + 18); });
      s.querySelectorAll('.en4-plate.on .it, .en4-plate.on .pl, .en5-ldg.on').forEach(function (g) { var q = vis(g); if (q && q.left - sr.left > R.w * .55) r = Math.min(r, q.left - sr.left - 18); });
      l = Math.min(l, R.w * .42); r = Math.max(r, l + R.w * .35);
    }
    return { l: l, t: t, r: r, b: Math.max(t + 80, b) };
  }
  function ensure(form, ctx, host) {
    if (form === 'map') { if (MAP && MAP.el.isConnected && MAP.el.parentNode === host) return MAP; if (MAP) MAP.destroy();
      MAP = X.mapkit.make(host, { cls: 'full', id: 'mkf', safe: host === ctx.stage ? safeFull : function (R) { var tr = !PH() && document.querySelector('.en4-tri.on'), q = tr && tr.getClientRects().length ? tr.getBoundingClientRect() : null; return { l: q ? Math.max(16, q.right - host.getBoundingClientRect().left + 14) : 16, t: 16, r: R.w - 16, b: R.h - 16 }; } });   /* EN-6: the reel is as wide as the stage now; the places stay clear of the card */
      var ly = host === ctx.stage ? ctx.stage.querySelector(':scope > .orr-rc, :scope > .orr-hud, :scope > .orr-enhs, :scope > .en4-layer') : null; if (ly) ctx.stage.insertBefore(MAP.el, ly); return MAP; }   /* under the clock, the panels and the archive: over the orrery's drawing only */
    if (MINI && MINI.el.isConnected && MINI.host.parentNode === ctx.stage) return MINI; if (MINI) { MINI.destroy(); if (MINI.host.parentNode) MINI.host.parentNode.removeChild(MINI.host); }
    var h = document.createElement('figure'); h.className = 'en5-mini'; h.innerHTML = '<figcaption><b>On the map</b><span></span></figcaption><div class="mh"></div>';
    var ly2 = ctx.stage.querySelector('.en4-layer'); ctx.stage.insertBefore(h, ly2 || null);
    MINI = X.mapkit.make(h.querySelector('.mh'), { cls: 'mini', id: 'mkm', safe: function (R) { return { l: 14, t: PH() ? 10 : 44, r: R.w - 14, b: R.h - 12 }; } }); MINI.host = h; return MINI;
  }
  /* the longue durée's “Where the centre stood” (v2/orderin.js) stands in the left column while the map shows the same seats; it goes back after */
  /* PERF-2 (Elias, 18 Dec: “the card on the left keeps dashing across the screen with every new step”): every page cleared the card's place to
     measure it, so it jumped back to the middle at full size and slid left again. Its place is now worked out from its group's own origin, and a
     card that already stands there is left alone. */
  function arrAside() { var g = stageEl && stageEl.querySelector('.orr-enhs g.enh-arr'); if (!g || !X.root.classList.contains('en5-mapon')) return;
    var m = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)/.exec((g.parentNode && g.parentNode.getAttribute('transform')) || ''); if (!m) return;
    var sr = stageEl.getBoundingClientRect(), yr = stageEl.querySelector('.orr-fn'), fb = yr && yr.getClientRects().length ? yr.getBoundingClientRect() : null;
    var to = 'translate(' + (18 - m[1]).toFixed(1) + 'px, ' + ((fb ? fb.bottom - sr.top + 16 : 230) - m[2]).toFixed(1) + 'px)'; if (g.__aside === to && g.style.transform) return;
    g.__aside = to; g.style.transition = g.style.opacity === '0' ? 'none' : 'transform .5s cubic-bezier(.2,.8,.2,1), opacity .4s cubic-bezier(.2,.8,.2,1)'; g.style.transform = to; }
  /* off the map it goes back to the middle only while it is still shown; one that leaves with its page fades where it stands */
  var arrT = 0;
  function arrBack() { var g = stageEl && stageEl.querySelector('.orr-enhs g.enh-arr'); if (!g || !g.style.transform) return; clearTimeout(arrT);
    arrT = setTimeout(function () { if (g.style.opacity !== '0') { if (!X.root.classList.contains('en5-mapon')) g.style.transform = ''; return; }
      arrT = setTimeout(function () { if (g.style.opacity === '0') { g.style.transition = 'none'; g.style.transform = ''; void g.getBoundingClientRect(); g.style.transition = ''; } }, 600); }, 80); }
  function off(which) {
    if (!which || which === 'map') arrBack();
    if ((!which || which === 'map') && MAP) { if (MAP.el.classList.contains('on') && X.orderFlow) X.orderFlow.leave(MAP, stageEl); MAP.el.classList.remove('on'); MAP.stop(); X.root.classList.remove('en5-mapon'); }
    if ((!which || which === 'mini') && MINI) { MINI.host.classList.remove('on'); MINI.stop(); }
  }
  function capOf(sp, pg, F) { var h = ''; (sp.cap || []).forEach(function (c) { if (c[4] != null && pg > c[4]) return; if (pg > c[0] || (pg === c[0] && (!c[1] || (F || []).indexOf(c[1]) >= 0))) h = '<b>' + c[2] + '</b><span>' + c[3] + '</span>'; }); return h; }
  var LAST = null;
  function hook() { if (hook.on || typeof X.emit !== 'function') return; hook.on = 1; var e0 = X.emit;
    X.emit = function (n, d) { var r = e0.apply(this, arguments); if (n === 'narrator' && d && d.act === 'page' && d.id === 'profit' && LAST) { var L0 = LAST; setTimeout(function () { if (LAST === L0) try { maps(L0[0], [], L0[1], L0[2], true); } catch (e) { /* the next beat draws it */ } }, 0); } return r; }; }
  /* EN-5c-pick4 (Elias, 17 Dec: “A then C”): the war's claims as a ledger kept in London; on the scene's second sentence its page turns, and
     the next page is kept in dollars, in Washington's hand. Figures: the Bank of England and Hansard (the sources list); the par values: the
     IMF's Articles of Agreement, 22 July 1944. Words on the pages: drafts. Reduced motion: the new page at once. */
  var LDG = null;
  function ledger(b, pg, stage) {
    var want = b && b.id === 'war2' ? (pg >= 1 ? 'b' : 'a') : '';
    if (!want) { if (LDG) { var o = LDG; LDG = null; o.classList.remove('on'); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 420); } return; }
    if (!LDG || !LDG.isConnected || LDG.parentNode !== stage) {
      if (LDG && LDG.parentNode) LDG.parentNode.removeChild(LDG);
      LDG = document.createElement('figure'); LDG.className = 'en5-ldg';
      LDG.innerHTML = '<figcaption class="vh">A ledger page turning: the sterling balances held in London, then par values in dollars</figcaption>' +
        '<div class="pg b"><div class="hd">Par values</div><div class="sb">in gold, or in US dollars of the weight and fineness in effect on 1 July 1944</div>' +
        '<table><tr><td>Gold, one fine ounce</td><td>$35.00</td></tr><tr><td>Sterling, £1</td><td>$4.03</td></tr><tr><td class="h" colspan="2">44 delegations · Bretton Woods · 22 July 1944</td></tr></table>' +
        '<div class="nt">IMF Articles of Agreement, Article IV, 22 July 1944. Sterling stayed at $4.03 until 18 September 1949.</div></div>' +
        '<div class="pg a"><div class="hd">Sterling balances</div><div class="sb">held in London · £ million</div>' +
        '<table><tr><td>India, Reserve Bank · 28 Dec 1945</td><td>1,251</td></tr><tr><td>Egypt · mid-1945</td><td>402</td></tr><tr class="t"><td>All overseas holders · end of 1945</td><td>3,567</td></tr></table>' +
        '<div class="nt">Bank of England, Quarterly Bulletin, 1963; Hansard, 17 April 1947; M. de Paiva Abreu.</div></div>';
      var ly = stage.querySelector(':scope > .en4-layer'); stage.insertBefore(LDG, ly || null);
      requestAnimationFrame(function () { if (LDG) LDG.classList.add('on'); });
    }
    if (LDG.dataset.pg === want) return; var inst = !LDG.dataset.pg || X.reduce === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || X.orrPaused;
    LDG.dataset.pg = want; LDG.classList.toggle('inst', !!inst); LDG.classList.toggle('turned', want === 'b');
    LDG.querySelector('.pg.a').setAttribute('aria-hidden', String(want === 'b')); LDG.querySelector('.pg.b').setAttribute('aria-hidden', String(want !== 'b'));
  }
  function maps(b, F, era, ctx, viaPage) {
    if (!b || !ctx || !ctx.stage) return; stageEl = ctx.stage; LAST = [b, era, ctx]; hook(); var sp = S[b.id];
    try { ledger(b, sp ? page(b) : 0, ctx.stage); } catch (e) { /* the map goes on */ }
    if (!sp) { off(); on = ''; X.en5Clk = null; return; }
    var pg = page(b), F2 = (F || []).concat(fired()), r = itemsOf(sp, pg, F2, b.id);
    if (!r.on) { off(); on = b.id + '#' + pg; return; }
    var gate = sp.gate && X.root.dataset.film === 'c' ? ctx.stage.querySelector('.en5-strip .gate') : null, host = gate || ctx.stage;
    var was = sp.form === 'map' ? !!(MAP && MAP.el.classList.contains('on') && MAP.el.parentNode === host) : !!(MINI && MINI.host.classList.contains('on')), M = ensure(sp.form, ctx, host); if (!M) return;
    var fresh = on.split('#')[0] !== b.id; on = b.id + '#' + pg;
    off(sp.form === 'map' ? 'mini' : 'map');
    M.el.dataset.era = era; if (sp.form === 'map') { M.el.classList.add('on'); M.el.classList.toggle('ingate', !!gate); X.root.classList.add('en5-mapon'); } else { M.host.classList.add('on'); M.host.dataset.era = era; M.host.querySelector('figcaption span').textContent = sp.title || ''; placeMini(); }
    if (fresh) M.set([], { instant: true }); var OF = X.orderFlow, ln = OF && sp.form === 'map' ? OF.leanOf(sp, pg, SUB, r.items) : null, from = !was && fresh && sp.form === 'map' && OF && OF.stood(b) ? 1 : 0;
    if (sp.form === 'map' && !PH()) setTimeout(arrAside, 60);
    M.caption(capOf(sp, pg, F2));   /* pick3b: the caption first, so the camera fits the map below it (Elias, 16 Dec: captions kept legible) */
    var lk = ln ? ln.p.join() + ln.z : ''; if (r.view && (fresh || String(r.view) !== String(M.box) || (M.leanK || '') !== lk)) { M.leanK = lk; M.view(r.view, fresh && !was ? 0 : sp.form === 'map' ? 2100 : 1300, ln); }
    if (from && r.view) { var hub = OF.hubOf(sp, pg), ce = X.orrEnLive && X.orrEnLive.centre && X.orrEnLive.centre(); if (hub && ce && !PH() && host === ctx.stage) M.dive(hub, [ce.x, ce.y], 1.9); }   /* OI-1: from the orrery to the map the camera goes on: it comes up out of the place the centre stood for */
    M.set(r.items, { instant: false });
    X.en5Clk = r.clk != null ? { id: b.id, t: r.clk } : null;
    if (r.clk != null && X.orrEnLive && X.orrEnLive.clockTo && maps.clk !== b.id + r.clk) { maps.clk = b.id + r.clk; X.orrEnLive.clockTo(r.clk); }   /* EN-5c-pick6 (Elias, 17 Dec: the 1300s' time did not move with the map): a page may set the clock ({ k: 'clk', t }) */
    else if (r.clk == null) maps.clk = '';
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
    { k: 'leg', id: 'l1', a: P.genoa, b: P.amsterdam, via: [[6.5, 41.6], [1.5, 38.6], [-5.6, 35.95], [-9.9, 37.6], [-9.8, 43.3], [-5.2, 48.4], [1.4, 50.6]], g: 'carrack', delay: 900, ms: 2400, cls: 'mf' },
    { k: 'seat', id: 'am', at: P.amsterdam, n: 'AMSTERDAM', d: 'late 16th to most of the 18th c.', side: 'r', dy: -12, cls: 'past', delay: 3250, dz: Z, far: 't' },
    { k: 'leg', id: 'l2', a: P.amsterdam, b: P.london, bow: .35, g: 'fluyt', delay: 3450, ms: 1000, cls: 'mf' },
    { k: 'seat', id: 'lo', at: P.london, n: 'LONDON', d: 'mid-18th to early 20th century', side: 'l', dy: 20, cls: 'past', delay: 4100, dz: Z, far: 'l' },
    { k: 'leg', id: 'l3', a: P.london, b: P.newyork, bow: .16, g: 'steam', delay: 5000, ms: 1700, cls: 'mf' },
    { k: 'seat', id: 'ny', at: P.newyork, n: 'NEW YORK', d: 'the United States, late 19th century on', side: 'b', cls: 'hub', delay: 6650, dz: 1.5, far: 'b' },
    { k: 'leg', id: 'l4', a: P.newyork, b: SH, via: [[-73, 30], [-76.5, 18], [-79.7, 9.3], [-95, 12], [-140, 24], [-200, 30]], g: 'box', delay: 8200, ms: 3200, cls: 'gd' },
    { k: 'seat', id: 'bj', at: BJ, n: 'BEIJING', d: 'a second pole, since 2001', side: 'b', cls: 'hub b', delay: 11300 }]; }
  var IV = [[-14, 34, 22, 56], [-90, 18, 28, 62], [-250, -4, 24, 62]], IVp = [-262, 0, 20, 64];
  function introOn() {
    var land = document.getElementById('en4-land'); if (!land || !land.classList.contains('intro') || !X.en5World) return;
    if (INTRO) { INTRO.destroy(); INTRO = null; }
    var host = document.createElement('div'); host.className = 'en5-introbg'; land.insertBefore(host, land.firstChild); land.classList.add('mapped');
    var hero = land.querySelector('.hero5');
    INTRO = X.mapkit.make(host, { cls: 'intro', id: 'mki', safe: function (R) { var hr = hero && hero.getBoundingClientRect(), lr = host.getBoundingClientRect(), tx = hero && hero.querySelector('.tx'), tr = tx ? tx.getBoundingClientRect() : null;
      if (PH()) { var vh = window.innerHeight; return { l: 14, t: 14, r: R.w - 14, b: Math.round(vh * .27) }; }
      var c3 = land.querySelector('.three'), cr = c3 ? c3.getBoundingClientRect() : null, bot = cr ? cr.top - lr.top - 14 : (hr ? hr.bottom - lr.top : R.h * .45), l = tr ? tr.right - lr.left + 34 : R.w * .48;
      return { l: Math.round(l), t: PH() ? 52 : 96, r: R.w - 30, b: Math.round(Math.max(200, bot)) }; } });
    INTRO.el.dataset.era = 'now'; INTRO.el.classList.add('on');
    var inst = !!(INTRO && (X.reduce === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)));
    INTRO.view(inst ? (PH() ? IVp : IV[2]) : IV[0], 0); INTRO.set(introItems(), { instant: inst });
    INTRO.caption('<b>Where the centre stood</b><span>After Giovanni Arrighi, <i>The Long Twentieth Century</i> (1994), his dates. The second pole: China joins the WTO, 11 December 2001.</span>');
    if (!inst) { var me = INTRO; setTimeout(function () { if (INTRO === me) me.view(IV[1], 1500); }, 4200); setTimeout(function () { if (INTRO === me) me.view(PH() ? IVp : IV[2], 1900); }, 7000); }
  }
  /* ---------- the seams: v2/en4.js draws first; the map follows ---------- */
  var E = X.en4, b0 = E.beat, h0 = E.hold, e0 = E.end, u0 = E.busy, i0 = E.intro, o0 = E.landOff;
  E.beat = function (b, F, era, ctx) { b0.apply(E, arguments); try { maps(b, F, era, ctx); } catch (e) { if (window.console) console.error(e); } };
  E.hold = function () { var r = h0.apply(E, arguments); [MAP, MINI].forEach(function (M) { if (M && M.busy()) M.finish(true); }); return r; };   /* a press lands the map at once, and still goes on to the words: a map never takes a press for itself */
  E.busy = function () { return u0.apply(E, arguments) || !!(MAP && MAP.el.classList.contains('on') && MAP.busy()) || !!(MINI && MINI.host.classList.contains('on') && MINI.busy()); };
  E.end = function () { e0.apply(E, arguments); off(); on = ''; ledger(null); if (MAP) { MAP.destroy(); MAP = null; } if (MINI) { MINI.destroy(); if (MINI.host.parentNode) MINI.host.parentNode.removeChild(MINI.host); MINI = null; } };
  E.intro = function () { var r = i0.apply(E, arguments); if (r) try { introOn(); } catch (e) { if (window.console) console.error(e); } return r; };
  E.landOff = function () { if (INTRO) { INTRO.destroy(); INTRO = null; } return o0.apply(E, arguments); };
  X.en5Maps = { S: S, intro: introOn };
})();

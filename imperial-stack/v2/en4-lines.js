/* The Imperial Stack v2 · en4-lines.js (round EN-4, phase 3, 14 Dec 2026; handoff claude/handoffs/en-4-film-depths-doors-13-dec.md, part C)
   THE ORDER IN TWO DEPTHS. Elias, 14 Dec: the pair is “The pattern” and “The longue durée”. This file adds to the order's telling in
   v2/lines.js (profit.intro), without changing a sentence there:
   · five establishing scenes (est), one per order, each a title card in its era's medium with the triad in the margin (v2/en4.js);
   · a newsreel scene (reel), 1914 to 1918, between the challengers and imperial preference: the front pages of the war and the revolution;
   · two pages, one in 1944 and one in the Cold War, so neither era passes in two presses;
   · the archive (A:… cues): a poster, a tin, a front page or a cover shown as an insert while the line that names it is typed;
   · eighteen scenes for the longue durée only (deep: 1), from his own prose (claude/drafts/multiplex-imperialism-proposed-6-dec.md and
     A Civilisation Worth Defending; DEPTHS.md in imperial-stack-work, prototypes/en-4, tags every sentence with its source).
   Every beat carries its era (type: the silent film, telex: the newspaper, term: the terminal, now: today). A deep beat stands on the
   picture its scene comes after (inherit, below). New sentences are drafts (EN-4 report, “New copy”). */
(function () {
  'use strict';
  var X = window.ISX; if (!X || !X.LINES || !X.LINES.profit) return;
  var D = X.LINES.profit, I = D.intro; if (D.en4) return; D.en4 = true;
  var at = function (id) { for (var i = 0; i < I.length; i++) if (I[i].id === id) return I[i]; return null; };
  var page = function (id, k) { var b = at(id); return b ? b.pages[k] : null; };
  var cue = function (id, k, words, flag) { var p = page(id, k); if (p) { p.cue = p.cue || []; p.cue.push([words, flag]); } };

  /* ---------- the archive, on the sentences that name it ---------- */
  cue('rivals', 0, 'conditions to catch up', 'A:door');
  cue('late', 1, 'fenced it in', 'A:empire');
  cue('late', 1, 'imperial preference', 'A:abdulla');
  cue('history', 1, 'The end of history', 'A:fuku');
  /* EN-5c-pick4: the hotel's cue moved to 1944's new first page (below), where the reel opens on it */

  /* ---------- EN-4 phase 5 (Elias, 15 Dec): where a sentence has an event, the camera goes to it (C:…, v2/stage8.js) and the picture shows it (ev5…,
     v2/orderin.js EV: a dated tag with its source). Sentences unchanged; the cues ride on words already in them. ---------- */
  var cues = function (id, k, words, flags) { var p = page(id, k); if (p) { p.cue = p.cue || []; p.cue.push([words].concat(flags)); } };
  cues('britain', 1, 'the City of London lent', ['ev5lend']);
  cues('machine', 0, 'two halves of one machine', ['C:gb:arg+lon']);
  cues('late', 0, 'finance', ['C:gb:lon']);
  cues('late', 1, 'fenced it in', ['C:all']);
  cues('late', 1, 'imperial preference', ['ev5ott']);
  cues('late', 1, 'the sterling area', ['ev5gold']);
  cues('two', 0, 'Washington led one camp', ['ev5nato', 'C:al']);
  cues('two', 0, 'Moscow the other', ['ev5wp', 'C:cw:su']);
  cues('y1991', 0, 'its victory of 1991', ['C:cw:su']);
  cues('market', 1, 'Russia and China', ['C:iso:RUS+CHN']);
  cues('trips', 1, 'A treaty called TRIPS', ['C:iso:USA', 'ev5trips']);
  cues('trips', 1, 'protected patents and copyrights everywhere', ['shd']);   /* EN-4 zoom (Elias, 15 Dec): “a solar shield for profits” */
  cues('trips', 2, 'assembled in China', ['C:iso:CHN']);
  cues('trips', 2, 'Apple in California', ['C:iso:USA+CHN']);
  cues('west', 1, 'stormed the Capitol', ['C:iso:USA']);
  cues('moscow', 1, 'he said to Putin in 2023', ['C:iso:RUS+CHN']);   /* EN-4 zoom: both ends of the lifeline (alone on Russia, 3.4× cut China's sun at the top) */

  /* ---------- the two added pages ---------- */
  at('y1944').pages.push({ s: 'What came out instead was a system built on the dollar, pegged to gold at $35 an ounce, in which only the debtors had to adjust.', tag: 'v', cue: [['pegged to gold at $35 an ounce', 'ev5peg']] });
  cue('y1944', 2, 'a system built on the dollar', 'A:fact');   /* EN-5c-pick2: on the page just added */
  /* EN-5c-pick4 (Elias, 17 Dec: transition “A then C”): the ledger turns at the end of the war's claims (war2, below; v2/en5-maps.js draws it),
     and 1944 opens on the Mount Washington Hotel, full frame, with the 44 delegations arriving on the map as seats before any line on
     Britain's debts. The sentence is a draft; the hotel and the count are the archive's own (the postcard; the Final Act, 22 July 1944). */
  at('y1944').pages.unshift({ s: 'In July 1944, forty-four delegations met at a hotel in the White Mountains of New Hampshire, at Bretton Woods.', tag: 'n', cue: [['at Bretton Woods', 'A:mwh'], ['forty-four delegations', 'bw44']] });
  at('two').pages.push({ s: 'Europe was recovering from the Second World War, could export to American markets, and the Americans provided the security umbrella. This was of course not without self-interest, as the Americans needed a thriving bulwark against communism.', tag: 'v', cue: [['the security umbrella', 'C:iso:USA+GBR+FRA+DEU']] });

  /* ---------- the scenes the telling adds (est: a title card; reel: the newsreel) ---------- */
  var ADD = {
    E1: { id: 'e-britain', t: 'Britain’s Order', est: 'britain', y: 0, clk: '18  ', scene: 'gb', on: ['gbSun'], pages: [{ s: 'Part one. Britain’s Order: the workshop of the world, and its banker.', tag: 'n' }] },
    E2: { id: 'e-rivals', t: 'The Challengers', est: 'rivals', y: 0, clk: '1870', scene: 'gb', on: ['gbSun', 'gbRing', 'gbLoop'], pages: [{ s: 'Part two. The Challengers, and the crash, 1870 to 1945.', tag: 'n' }] },
    /* EN-5c-pick3 (Elias, 16 Dec): the newsreel becomes a story told in order: one paper a page, on the words that name it, with one line of
       what it meant for the order (drafts). The first page keeps its sentence. */
    R1: { id: 'war', t: '1914 to 1918', y: 0, clk: '1914', scene: 'gb', on: ['gbSun', 'gbRing', 'gbLoop', 'gbRiv'], pages: [{ s: '1914 to 1918: the war, and the revolution in Russia.', tag: 'n' },
      { s: '28 June 1914: the heir to Austria-Hungary is shot in Sarajevo. Within six weeks the powers that had grown rich inside Britain’s open order were at war with one another.', tag: 'n', cue: [['shot in Sarajevo', 'A:p1914a']] },
      { s: '5 August 1914: Britain is at war with Germany, the rival that now made more steel than it did.', tag: 'n', cue: [['at war with Germany', 'A:p1914b']] },
      { s: 'March 1917: revolution in Russia. Within a year a state stood outside the world market altogether, the first crack in an order that would later split the world in two.', tag: 'n', cue: [['revolution in Russia', 'A:p1917']] },
      { s: '11 November 1918: the war is over. Britain won it in debt to the United States: the world’s banker now owed money to New York.', tag: 'n', cue: [['the war is over', 'A:p1918']] }] },
    E3: { id: 'e-y1944', t: 'America’s Order', est: 'y1944', y: 0, clk: '1944', scene: 'cw', on: ['us'], cam: 'us', pages: [{ s: 'Part three. America’s Order. “Bretton Woods Foes Concede Acceptance”: the Associated Press, 16 July 1945.', tag: 'n' }] },
    E4: { id: 'e-y1991', t: 'One world market', est: 'y1991', y: 0, clk: '1991', scene: 'cw', on: ['us', 'al', 'alp', 'cwPole', 'cwBloc'], cam: 'all', pages: [{ s: 'World order BIOS, 26 December 1991. USSR: dissolved. Camps: one. Loading one world market. WTO, 1 January 1995: ready.', tag: 'n' }] },
    /* EN-5c, 16 Dec: the cross-cut (EN-5a's order 2, set by the build handoff; Elias did not remember choosing 1949, and this is why): the war's claims on London
       come after 1932; 1949 lands inside the dollar order, after the 1944 pages, because on 18 September 1949 sterling was devalued from $4.03 to $2.80
       (run U, row 90) and the clock only runs forward. C1's line is a draft; C2's is his (l6), with “it” named as Britain for this place (draft). */
    C1: { id: 'war2', t: 'The war’s claims', y: 0, clk: '1945', scene: 'gb', era: 'type', on: ['gbSun', 'gbRing', 'gbLoop', 'gbRiv', 'gbFin', 'gbFence', 'gbPref', 'gbSter', 'gbWar'], play: ['gbWar'], pages: [{ s: 'During the war Britain paid its colonies in promises: claims on London, kept in London, that grew every year it fought.', tag: 'n' },
      { s: 'By the end of 1945 the ledger ran to more than £3.5 billion. Its next page would be kept in dollars, and written in Washington.', tag: 'n' }] },   /* EN-5c-pick4: the ledger's turn (draft; the figure: Bank of England, see the sources) */
    C2: { id: 'y1949', t: '1949', y: 0, clk: '1949', scene: 'gb', era: 'telex', on: ['gbSun', 'gbRing', 'gbLoop', 'gbRiv', 'gbFin', 'gbFence', 'gbPref', 'gbSter', 'gbWar', 'gb49'], play: ['gb49'], pages: [{ s: 'After the war, Britain effectively shook down its former colonies: in 1949 it devalued sterling by 30 per cent while most of those balances were still unsettled, and what it owed them, measured in dollars, shrank by almost a third overnight.', tag: 'v', cue: [['devalued sterling by 30 per cent', 'ev5dev']] }] },
    E5: { id: 'e-now', t: 'The calm before the storm', est: 'now', y: 2001, lay: 'earn', scene: '', on: ['full', 'names'], cam: 'cn', pages: [{ s: 'From 2001. The calm before the storm: one market, two poles.', tag: 'n' }] },   /* pick3b: draft (Elias, 16 Dec); was “Today” · “2001 to today. One market, two poles: the order as it stands.” */
    /* EN-5c-pick4 (Elias, 17 Dec: “Yes split, but I believe the current last portrait should stay as the last one”): an era from 2014, its own card,
       the triad kept as now14 since pick3b; the narrator keeps the present portrait. Words: drafts. */
    E6: { id: 'e-14', t: 'Interdependence as a weapon', est: 'y2014', y: 2014, lay: 'earn', scene: '', on: ['full', 'names'], cam: 'all', pages: [{ s: 'From 2014. Sanctions on Russia’s financial system: interdependence becomes a weapon.', tag: 'n' }] }
  };
  /* ---------- the longue durée (deep: 1). [scene id, after which beat, era, clock, pages] ---------- */
  var DEEP = [
    ['l1', 'Three times before', '^', 'type', '13  ', [
      '“In order to comprehend German fascism, we must revert to Ricardian England,” wrote Karl Polanyi in 1944.',
      'Before we get to 1944 and the dollar, we go back to the thirteenth century, because what the United States is doing today has been done three times before: by Genoa, by Amsterdam and by London.',
      'A centre grows rich on trade and production; its methods spread; profits fall; its capital withdraws into finance; and the state is put to work to defend the returns.',
      'Watch for that sequence. It returns in every era of this telling.']],
    ['l2', 'Genoa', 'l1', 'type', '13  ', [
      'In the 13th century, numerous Italian city-states expanded their trading efforts in the east. The Genoese in particular made their fortunes on the overland route to China, which the Mongol empire kept open and safe, and on their near-monopoly over its western end on the Black Sea, in Crimea.',
      'The getting was good as long as there were goods to be gotten, and everyone became more prosperous in the process.',
      'War became the sink for excess capital, part of what the historian Frederic Lane, on whom Arrighi draws, called the ‘protection-producing industry’.',
      'Picture Italy in the century before the Peace of Lodi in 1454: Milan, Venice, Florence, the Papacy and Naples at war almost without pause.',
      'They fought with hired companies under captains called condottieri, paid for with borrowed money.',
      'That money did not vanish. It bought armour in Milan and galleys at the Arsenal of Venice.',
      'Wherever the companies camped, it bought horses, bread and cloth. War kept the workshops busy.',
      'Spain provided the military muscle for global conquest, while Genoa provided the financial management, launching what Arrighi counts as the first global cycle of capitalism.',
      'From the 1550s Genoese bankers lent Philip II the money for his wars, to be repaid in American silver.',
      'The silver landed in Seville, crossed to Genoa, and paid the Army of Flanders, which marched north along the Spanish Road.']],
    ['l2x', 'Then and now', 'l2', 'now', '2026', [
      'The pattern has not gone away. Since Russia invaded Ukraine on 24 February 2022, war has set the pace of factories again.',
      'Russia made about seven million artillery shells, mortar rounds and rockets in 2025, more than seventeen times its output of 2021.',
      'The US Army’s plants made 14,000 shells of 155 mm a month before the invasion, and 36,000 by March 2026, against a goal of 100,000.',
      'In Germany, Rheinmetall made about 70,000 artillery shells in 2022 and plans 1.1 million for 2027. Its new plant at Unterlüß opened in August 2025.',
      'The Netherlands raised its defence spending from 1.4 to 2.6 per cent of GDP between 2021 and 2025, and still has no large shell factory of its own.',
      'But it has begun to build drones. On 16 April 2026 VDL signed a licence to make two Ukrainian drone types at the former Nedcar car plant in Born; that week The Hague set aside €248 million for drones made in the Netherlands and in Ukraine.',
      'War as an industry is no relic of Renaissance Italy. Back now to the city that took Genoa’s place.']],
    ['l3', 'Amsterdam', 'l2x', 'type', '1689', [
      'The chokepoint that undid them was a law.',
      'Unable to stop England’s rise, Dutch capital bought a share in it: it invested in the English national debt and in English stock, all the more after a Dutch prince, William of Orange, took the English throne in 1689. The old centre financed the new one.']],
    ['l4', 'London', 'l3', 'type', '18  ', ['Britain inherited the method and scaled it up to the whole world.']],
    ['l5', 'What the hegemon does next', 'late', 'type', '1932', [
      'Instead, capital owners pull back from production and start investing in high-return specialised production, or simply start speculating globally.',
      'A rising power thinks like an engineer. A ruling power thinks like an investor.']],
    ['l6', 'Legacy assets', 'l5', 'type', null, [
      'Where the earlier empire had ruled through economic superiority, this so-called sterling area was ruled by force and coercion.']],   /* EN-5c: its second sentence, 1949, moved to the cross-cut's 1949 (y1949), after the 1944 pages */
    ['l7', 'The bancor', 'y1944', 'telex', '1944', [
      'Keynes had proposed an international clearing union with its own currency, the bancor, and a rule that cut both ways: countries that piled up surpluses would be penalised as severely as those that ran deficits. The United States, then the world’s great creditor, vetoed it.',
      'It did prove serviceable. The question is to whom.']],
    ['l8', 'One bloc', 'l7', 'telex', '1947', ['The bargain that was meant to include everyone became the economic constitution of one bloc.']],
    /* EN-5c-pick4: the semi-planned order (his words, thesis and Part III of the draft, first and last; the middle two drafts, after Helleiner ch. 2–3 and Daunton) */
    ['l8b', 'The semi-planned order', 'l8', 'telex', '1949', [
      'Bretton Woods enabled export-led growth in Western Europe and Japan through fixed exchange rates, capital controls, and guaranteed access to US markets.',
      'The controls were deliberate: the conference wrote the right to control capital into the Fund’s Articles, and Marshall aid offset the capital that fled Europe all the same.',
      'Nothing obliged a surplus country to revalue. The pegs of 1949, 4.20 marks and 360 yen to the dollar, grew cheaper as Germany and Japan grew stronger.',
      'The absorber of that era was the American state itself, sending dollars abroad.'], [['Marshall aid', 'bwM'], ['The pegs of 1949', 'bwP']]],
    ['l9', 'London, the hub', 'two', 'telex', '1960', ['This offshore pool of dollars, the eurodollar market, sat outside every state’s rulebook, and Washington tolerated and then encouraged it.',
      'It began in London in the late 1950s. After the sterling crisis of 1957, London’s bankers turned to lending in dollars, and the Bank of England encouraged them.',
      'Soviet-bloc dollars came too. After the invasion of Hungary in 1956 had shown that dollars in New York could be frozen, the bloc kept them in London.',
      'When Washington taxed the outflow of capital from 1963, American banks followed the dollars to London, and Washington let them go: the market made the dollar attractive to hold.']],   /* pick4: pages 2–4 drafts, after Helleiner ch. 4 and Daunton ch. 21 */
    ['l10', '1971', 'l9', 'telex', '1971', ['In August 1971 the gold link was severed; the world economy remained dollar-centred, now without formal constraint on the US deficit. The result was not the resolution of contradiction but its reorganisation.'], [['the gold link was severed', 'A:nixon']]],
    ['l10a', 'Opening the borders to money', 'l10', 'telex', '1974', [
      'Then Washington chose to open the borders to money. It refused the joint capital controls that Western Europe and Japan proposed in 1972–74, and lifted its own in January 1974.',
      'In 1971 John Connally, Nixon’s Treasury Secretary, had told the other finance ministers of the Group of Ten that the “dollar may be our currency but it’s your problem”.',
      'The IMF’s Second Amendment, agreed in 1976 and in force from 1978, named capital beside goods and services in the Fund’s purpose. Eric Helleiner, after Riccardo Parboni, calls the strategy the “dollar weapon”.']],   /* pick4: its own scene, so the 1971 front page keeps l10 (drafts, after Helleiner ch. 5 and Daunton ch. 17) */
    ['l10b', 'The oil shock', 'l10a', 'telex', '1974', [
      'In late 1973 OPEC nearly quadrupled the price of oil, from $3.02 to $11.60 a barrel, and the question became who would bank the exporters’ windfall.',
      'When European governments proposed IMF-coordinated recycling mechanisms to pool risk and distribute adjustment burdens, the United States opposed them. It vetoed the plan that the IMF’s managing director, Johannes Witteveen, put forward in January 1974, and a second one in 1975.',
      'An American report of July 1974 expected US markets to receive the largest share of the Arab money. By the late 1970s, 83 per cent of Saudi assets were held in dollars.']],   /* pick4: drafts, after Helleiner ch. 5 (Spiro 1989) and Daunton ch. 19 */
    ['l11', 'The petrodollar and the bailiff', 'l10b', 'telex', '1974', [
      'The absorber was Wall Street: the banks lent the oil money on to the Global South.',
      'A financial crisis in the periphery does not weaken the regime; it feeds it.',
      'That is what I mean by the weaponisation of capital flows: they are not meant to balance. They are the imperial arm of American financial planning.']],
    /* EN-5c-pick4: the debt crisis, told in order (drafts, after Helleiner ch. 8; inflation: BLS CPI-U annual averages) */
    ['l11b', 'Mexico, 1982', 'l11', 'telex', '1982', [
      'Then the Federal Reserve raised interest rates to break inflation, which fell from 13.5 per cent in 1980 to 3.2 per cent in 1983.',
      'The real interest rate on bank loans to developing countries went from 0.8 per cent, the average of 1971–80, to 11.0 per cent in 1982.',
      'On 12 August 1982 Mexico’s finance minister, Jesús Silva Herzog, called Washington: Mexico, owing more than $80 billion, could not pay.',
      'Within two days Washington bridged the gap: $1 billion paid in advance for Mexican oil, and a $1.85 billion loan from the central banks of the Bank for International Settlements, about half of it American. About $30 billion had already fled Mexico since 1978.',
      'On 1 September the president, José López Portillo, nationalised the banks and imposed exchange controls. On 1 December his successor, Miguel de la Madrid, took office and dropped the controls; the IMF released its loan only once the banks had put in new money.']],
    ['l12', '1997', 'again', 'term', null, ['The same playbook ran during the Asian financial crisis of 1997, after which many countries, wary of ever needing the IMF again, started to run surpluses and pile up dollar reserves as self-insurance, and thus reinforced the same system.']],
    /* EN-5c-pick6 (Elias, 17 Dec: “a little bit more of a prelude to what would eventually cause the huge imbalances within the Eurozone. I described that in my essay”):
       reunification, the Treuhand, the burden on workers, Maastricht, the euro, Hartz and the surplus abroad, in his order and from his sentences (A Civilisation Worth Defending, 27 June 2026) */
    ['l13a', 'Reunification', 'l12', 'term', '1990', [
      'To understand the crisis of European liberalism, we must return to the fall of the wall and German reunification: for it was there that Europe’s ordering power forged the imbalance that would eventually consume it.',
      'Between 1990 and 1994, formerly state-owned East German enterprises were sold off at extraordinary speed.',
      'The so-called “Treuhandanstalt” closed in 1994 having accumulated debts of around 270 billion Deutschmarks, which were socialised onto the German public.',
      'The cost of reunification was enormous, and rather than raise taxes on capital or wealth to cover it, the burden was shifted onto workers and welfare recipients.']],
    ['l13', 'The euro', 'l13a', 'term', '1992', [
      'In fact, as I argued in A Civilisation Worth Defending, the euro was the crystallisation of the same imperial logic of open capital flows, only within the EU.',
      'When Maastricht enshrined that asymmetry in 1992 — removing the last monetary safety valves without building the fiscal architecture to replace them — it didn’t complete the European project. It perverted it.',
      'The euro arrived in 1999 and removed the last adjustment mechanism: before it, a country running a large trade deficit with Germany could at least devalue its currency. The euro made that impossible.',
      'High unemployment numbers set the stage for the infamous Hartz reforms under Schröder, from 2003 to 2005. Real wages fell, corporate profits rose, and the resulting surplus that German workers could no longer spend at home went abroad as exports.',
      'Surplus German capital needed outlets. It flooded into mortgage-backed securities in the United States, and was pressed onto the periphery — Spain, Greece, Ireland — as cheap credit.'], [['When Maastricht enshrined', 'ev5maas', 'C:iso:DEU+FRA']]],
    /* EN-5c-pick6 (Elias, 17 Dec: “you also completely lose the fact that since 2014 central banks were net sellers of treasuries and profit took its place”):
       the five bands of claims (guide spine P11, R5, P12), checked against TIC (E1) and Klein and Pettis; drafts except where marked as his.
       EN-5c-land (Elias, 17 Dec): the 2014 Treasuries sentence says only that demand dried up since then (TIC E1: net official selling 2014–22, small buying 2023–25). */
    ['l14', 'Each fix the next crisis', 'recycle', 'now', '2008', [
      'Each era produced different claims for the world to hold. From 1944 to 1971, dollars tied to gold. From 1974 to 1982, oil money, recycled through private banks.',
      'After the Asian crisis of 1997, governments piled up dollars as insurance against ever needing the IMF again: about $970 billion in dollar reserve assets on the eve of the crisis, $5.2 trillion by the middle of 2008.',
      'The federal budget was in surplus from 1998 to 2001, so new Treasuries ran short. Buyers took the bonds of the mortgage agencies, and about $2.5 trillion of private mortgage-backed securities between 2001 and mid-2007: American households issued the claims, by borrowing against their homes.',
      'From 2008 the government’s own debt took over, and central banks bought it.',
      'So: the state under Bretton Woods, the banks in the petrodollar years, the household through its mortgage, and then the state again through its deficit. Each was the answer to the crisis before it.']],
    ['l15', '2014', 'l14', 'now', '2014', [
      '2014 is also the year in which the world’s central banks stopped adding to their American debt.',
      'Since then, in the US Treasury’s own count, their demand for Treasury notes, bonds and bills has dried up.',
      'Profit took their place. Private foreigners kept buying American claims, more and more of them shares: a net $686 billion of US shares in 2025 alone.',
      'At home, the federal deficit became the largest source of US profits: 6.3 per cent of GDP a year since 2014, against 4.5 per cent from firms’ net investment.',
      'That is where the present cycle begins.']],
    /* EN-5c-pick6 (Elias, 17 Dec: “You also randomly introduce multiplexity without any reason to”): his structure (Acharya, then Farrell and Newman, then
       Klein and Pettis, “Each describes a shared mechanism, but no one was able to connect the dots. I have”), at 2016; the cinema sentence moves here from l17.
       His words: sentence 4, the second half of 5 and 6 (log 6 Oct), 7 (MIN). Acharya's date: 2017 (the article that answers Brexit and Trump); his own book is 2014. */
    ['lmx', 'Multiplex imperialism', 'west', 'now', '2017', [
      'In 2017, in answer to the rise of populism, Brexit and Donald Trump, the political scientist Amitav Acharya called the order that was coming a “multiplex” world.',
      'In 2019 Henry Farrell and Abraham Newman named weaponised interdependence: the networks of the world economy turned into chokepoints by the states at their hubs.',
      'In 2020 Matthew Klein and Michael Pettis published Trade Wars Are Class Wars: the imbalances between countries as the outcome of inequality within them.',
      'Each describes a shared mechanism, but no one was able to connect the dots. I have; I call this multiplex imperialism.',
      'Multiplex refers to a cinema in which several films play at once on different screens. International society is now organised around those frontlines.',
      'The imperialism part is my addition to Acharya’s interesting but flawed concept. It shows that economics and class struggle have been the driving force of this development.',
      'Alliances form on some terrains while the same states fight on others.']],
    ['l16', 'Pax Silica, the new sterling area', 'crisis', 'now', null, [
      'Pax Americana has ended. The American ruling class has admitted as much by naming the new age Pax Silica.',
      'It is the WTO’s aim, made coercive and informal.']],
    ['l17', 'More Concert of Europe than Cold War', 'l16', 'now', null, [
      'The better comparison is not the Cold War but the Concert of Europe.',
      'Picture the Concert of Europe, hyperglobalised and hypertechnological: an order that has taken something from each of its two predecessors and is neither.']],
    ['l18', 'Every order', 'l17', 'now', null, ['Each settlement resolved the crisis before it and seeded the one after. Every peace carried the seeds of the next conflict; every order the logic of its own undoing.']]
  ];

  var ON5 = { l1: ['arr'], l2: ['arr1'], l3: ['arr2'], l4: ['arr3'] };
  /* the order of the whole telling: [what, before or after which beat] */
  var out = [], pos = function (id) { for (var i = 0; i < out.length; i++) if (out[i].id === id) return i; return -1; };
  I.forEach(function (b) { out.push(b); });
  var before = function (id, b) { var k = pos(id); out.splice(k < 0 ? out.length : k, 0, b); };
  var after = function (id, b) { var k = pos(id); out.splice(k < 0 ? out.length : k + 1, 0, b); };
  before('britain', ADD.E1); before('rivals', ADD.E2); before('late', ADD.R1); before('y1944', ADD.E3); before('y1991', ADD.E4); before('billion', ADD.E5); before('west', ADD.E6);
  after('late', ADD.C1); after('y1944', ADD.C2);   /* EN-5c: the cross-cut */
  /* a deep beat stands on the picture its scene comes after: the beat's own flags and every flag its lines fired */
  var inherit = function (b) { var o = (b.on || []).slice(); (b.pages || []).forEach(function (p) { (p.on || []).forEach(function (f) { o.push(f); }); (p.cue || []).forEach(function (c) { c.slice(1).forEach(function (f) { if (!/^A:/.test(f)) o.push(f); }); }); }); return o; };
  DEEP.forEach(function (d) {
    var prev = d[2] === '^' ? null : out[pos(d[2])], b = { id: d[0], t: d[1], deep: 1, era: d[3], y: prev ? prev.y : 0, lay: prev && prev.lay, scene: prev ? prev.scene : 'gb', cam: prev && prev.cam, on: prev ? inherit(prev) : [], pages: d[5].map(function (s) { return { s: s, tag: 'v' }; }) };
    if (d[4]) b.clk = d[4]; else if (prev && prev.clk != null) b.clk = prev.clk;
    if (d[6]) d[6].forEach(function (c) { b.pages.forEach(function (p) { if (p.s.indexOf(c[0]) >= 0) p.cue = (p.cue || []).concat([c.slice()]); }); });
    if (ON5[d[0]]) ON5[d[0]].forEach(function (f) { b.on.push(f); });   /* EN-4 phase 5: where the centre stood (Genoa, Amsterdam, London), on the first pages */
    if (d[2] === '^') before('e-britain', b); else after(d[2], b);
  });
  /* the era of every beat (v2/orderin.js used to count beats; the new scenes moved the counts) */
  var ERA = { 'e-britain': 'type', britain: 'type', machine: 'type', 'e-rivals': 'type', rivals: 'type', war: 'type', late: 'type', 'e-y1944': 'telex', y1944: 'telex', two: 'telex', 'e-y1991': 'term', y1991: 'term', history: 'term', market: 'term', pyramid: 'term', again: 'term', 'e-now': 'now' };
  var e = 'type'; out.forEach(function (b) { if (b.era) e = b.era; else if (ERA[b.id]) e = ERA[b.id]; b.era = b.era || e; });
  /* est and reel scenes show whole: their card is the page, and a press never has to finish typing nobody sees */
  out.forEach(function (b) { if (b.est || b.reel) b.whole = 1; });
  D.intro = out;
  var tAfter = function (id, ev) { for (var k = 0; k < D.time.length; k++) if (D.time[k][0] === id) { D.time.splice(k + 1, 0, ev); return; } };
  tAfter('rivals', ['war', '1914', 'The war']); tAfter('two', ['l10', '1971', 'The gold link severed']);
  D.time.unshift(['l1', '1300s', 'Three times before']);
  /* EN-5c-pick6 (Elias, 17 Dec: “link to my substack pieces whenever there is a relevant moment with a small button that is adjusted to the period of time”):
     scene → piece; every URL opened on 17 Dec 2026 (S4 §4.2's six were opened on 13 Nov). A proposal: his to change, one table. */
  var SUB = 'https://eliasrutten.substack.com/p/';
  D.subs = {
    l2x: ['$200 Oil and World War Four', SUB + '200-oil-and-world-war-four', 'Oct 2026'],
    l10b: ['Why Oil Falls When Pipelines Burn', SUB + 'why-oil-falls-when-pipelines-burn', 'Nov 2026'],
    l13: ['A Civilisation Worth Defending', SUB + 'a-civilisation-worth-defending', 'Jun 2026'],
    l15: ['How Grandma is Funding the Imperial Stack', SUB + 'how-grandma-is-funding-the-imperial', 'Jun 2026'],
    trips: ['Paul Krugman is right about AI. That’s why he’s wrong.', SUB + 'paul-krugman-is-right-about-ai-thats', 'Dec 2026'],
    lmx: ['It’s War, but No One Sees It.', SUB + 'its-war-but-no-one-sees-it', 'Nov 2026'],
    l16: ['Pax Silica and the “Silicon Curtain”', SUB + 'pax-silica-and-the-silicon-curtain', 'Nov 2026'],
    interregnum: ['A Civilisation Worth Defending', SUB + 'a-civilisation-worth-defending', 'Jun 2026']
  };
  tAfter('l10', ['l11b', '1982', 'Mexico']); for (var tk = 0; tk < D.time.length; tk++) if (D.time[tk][0] === 'west') { D.time.splice(tk, 0, ['e-14', '2014', 'A weapon']); break; }   /* pick4 (drafts) */
  tAfter('l1', ['l2x', '2026', 'Then and now']);   /* pick6: Genoa's pages turn the clock (en5-maps.js, k: 'clk'); no extra mark, the bar's left end is full */ tAfter('l2x', ['l3', '1689', 'Amsterdam']);   /* pick3b: the excursion to 2026 has its own mark, so the box no longer says 1300s over Ukraine (drafts) */

  /* EN-4 phase 5: the sources of the events' tags (drafts) */
  D.src.push('EN-5c-pick6 · The five bands: Bretton Woods to 2008 as in the guide (P11, R5). Dollar reserve assets of about $970bn on the eve of the Asian crisis and $5.2tn by mid-2008; about $2.5tn of private-label mortgage-backed securities from the start of 2001 to mid-2007: Matthew C. Klein and Michael Pettis, Trade Wars Are Class Wars (2020), ch. “The American Exception”. Budget surpluses 1998–2001: OMB Historical Table 1.1 (FRED, FYFSD).',
    'Foreign official net sales of US Treasury notes and bonds (transactions) plus the change in official holdings of bills, by calendar year, US Treasury TIC history table npr_history (file of 13 Oct 2026, read 17 Nov 2026): 2014 −$18bn, 2015 −$229bn, 2016 −$371bn, 2017 −$130bn, 2018 −$181bn, 2019 −$378bn, 2020 −$75bn, 2021 −$161bn, 2022 −$182bn (2014–22: −$1.72tn); 2023 +$64bn, 2024 +$30bn, 2025 +$53bn; January–August 2026 −$37bn. Private foreign net purchases of US shares, 2025: $685.6bn (same table). The deficit’s part of US profits, 2014–2025 average, 6.3% of GDP against 4.5% from net investment: BEA NIPA, as computed for the profit tab (guide P12).',
    'The Treuhand: around 270 billion Deutschmarks is his figure (A Civilisation Worth Defending, 27 June 2026); bpb after Marcus Böick, Die Treuhand (2018): 270 bn DM; the Treuhand’s final accounts for 1994: 256.4 bn DM (Bundestag, Drucksache 13/1834). VDL’s drone licence, 16 April 2026: Aanhangsel Handelingen II 2025–2026, nr. 1944.');
  /* EN-5d: what the 1913 picture and its notes rest on (run T) */
  D.src.push('Britain’s places: those under formal rule after the Statesman’s Year-Book, 1913 (link not stored). Egypt: the British declaration of 28 February 1922 (link not stored). Argentina: the Convention and Protocol signed in London on 1 May 1933, the Roca–Runciman treaty: https://en.wikipedia.org/wiki/Roca%E2%80%93Runciman_Treaty. Persia: the Anglo-Russian Convention, 1907. The Ottoman Debt: the Ottoman Public Debt Administration, 1881 (links not stored). Whether Argentina belonged to an informal empire is disputed among historians: Andrew Thompson argues against it, A. G. Hopkins for it.');
  D.src.push('British capital abroad: about £3.8bn by 1914, some £1.5bn of it (40.7 per cent) in railways; Herbert Feis, Europe: The World’s Banker, 1870–1914 (1930), as given by David Fieldhouse (link not stored). George Paish’s estimate for the end of 1913 was not less than £4,000 million (1914).',
    'The pound left the gold standard on 21 September 1931. The British Empire Economic Conference, Ottawa, 21 July to 20 August 1932. Sterling devalued from $4.03 to $2.80 on 18 September 1949.',
    'Articles of Agreement of the International Monetary Fund, Bretton Woods, 22 July 1944: par values expressed in gold or in the US dollar of the gold content of 1 July 1944, that is $35 an ounce (the price set on 31 January 1934).',
    'The Agreement on Trade-Related Aspects of Intellectual Property Rights (TRIPS), Annex 1C of the Marrakesh Agreement Establishing the World Trade Organization, signed 15 April 1994, in force 1 January 1995 (link not stored).',
    'The North Atlantic Treaty, Washington, 4 April 1949. The Warsaw Pact (Treaty of Friendship, Co-operation and Mutual Assistance), Warsaw, 14 May 1955. The Treaty on European Union, Maastricht, 7 February 1992.',
    'The sterling balances: £3,567 million at the end of 1945 (old series), £2,327 million of it held by overseas sterling countries; India and Egypt the largest holders. Bank of England, “Overseas sterling holdings”, Quarterly Bulletin, 1963. The Reserve Bank of India’s sterling holdings: £1,250.8 million on 28 December 1945 (Hansard, written answer, 17 April 1947). Egypt: £402 million in mid-1945 (Marcelo de Paiva Abreu, PUC-Rio discussion paper 661).',
    'Bretton Woods to 1982 (pick4 drafts, checked against the books in pick5): Eric Helleiner, States and the Reemergence of Global Finance (1994): the right to control capital in the Articles, pp. 45–46; Marshall aid as offsetting financing, pp. 58–61; London from 1957 and the Bank of England, pp. 82–84; US capital controls from July 1963 and the US banks in London, pp. 85–91; the C-20, 1972–74, pp. 106–09; US controls ended January 1974 (announced February 1973), p. 111; the Second Amendment, 1976, p. 110; Witteveen’s plans of January 1974 and 1975, pp. 111–12; the “dollar weapon”, p. 113, after Parboni (1986); the US report of July 1974 and 83 per cent of Saudi assets in dollars (after Spiro 1989), p. 114; real rates 0.8 to 11.0 per cent and Mexico, 12 August to 1 December 1982, pp. 175–79. Martin Daunton, The Economic Government of the World, 1933–2023 (2023): no obligation to revalue, p. 200 (ch. 8); ¥360 in 1949, p. 475 (ch. 17); Connally to the Group of Ten, p. 494 (ch. 18); OPEC’s price, $3.02 to $11.60 a barrel, October–December 1973, p. 538 (ch. 19); the Soviet bloc’s dollars, George Bolton and the Moscow Narodny Bank, p. 608 (ch. 21). The Second Amendment in force 1 April 1978: IMF (link not stored). DM 4.20 from September 1949 (link not stored). US inflation: BLS, CPI-U annual averages, 13.5 per cent in 1980 and 3.2 per cent in 1983 (link not stored; Daunton, p. 577, dates the 13.5 per cent to 1981).',
    'Where the centre stood: Giovanni Arrighi’s systemic cycles of accumulation, The Long Twentieth Century (1994): the Genoese (fifteenth to early seventeenth century), the Dutch (late sixteenth through most of the eighteenth), the British (mid-eighteenth to early twentieth), the American (late nineteenth to today); the dates are his and approximate.');
  /* EN-5d (Elias, 18 Dec: “I'd say just cut the short version”): one telling, the longue durée, every scene. “The pattern” (the same scenes without the deep ones) is gone; the
     function keeps its name and takes any depth, so older calls still get the telling. */
  D.depths = {
    longue: { name: 'The longue durée', line: 'From Genoa to Britain’s empire to today’s interregnum, with the inventions, ideas and institutions behind every turn.', wip: 'Draft: the added sentences still wait for Elias’s check against his text.' }
  };
  D.beatsOf = function (depth) { return D.intro.slice(); };
  D.minutes = function (depth) { var w = 0, n = 0; D.beatsOf(depth).forEach(function (b) { n++; b.pages.forEach(function (p) { w += p.s.split(/\s+/).length; }); }); return { scenes: n, min: Math.round(w / 230 + n * .06) }; };   /* EN-5b: measured, not guessed: a reader at 230 words a minute, a few seconds a scene for the picture (prototypes/en-5/PACE.md) */
})();

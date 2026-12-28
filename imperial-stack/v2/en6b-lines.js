/* The Imperial Stack v2 · en6b-lines.js (round EN-6b, 28 Dec 2026; handoff claude/handoffs/rounds-27-dec.md, section B; spec prototypes/en-5/EN6-SPEC.md in imperial-stack-work)
   THE HISTORY THE TELLING SKIPS. This file adds scenes to the order's telling (v2/lines.js, v2/en4-lines.js); no sentence that stood there is changed or taken away here. On his yes of 28 Dec, two were changed where they stand: the page on Hungary, 1956 (l9) is cut, because h9 tells the Soviet dollars; “Britain’s machine again” (again) now runs backwards. What each
   scene shows is in v2/en6b-scenes.js. Core of the round: the reversal (rev): from 15 August 1971 America runs Britain's machine backwards.
   tag says whose sentence it is: 'v' his, word for word; 'vf' his, with one small change (named in the comment); 'n' a draft for him to rewrite (where src names a source, one of its sentences is his).
   src: T his thesis, From Bretton Woods to Blockchain (§) · U his draft “US dollar flows” · F his essay Multiplex Imperialism (6 Dec draft) · R his Revolutionary Minds draft (11 Dec) · P his post “$200 Oil and World War Four”
   (6 Oct 2026, read on the page on 28 Dec) · C his words in chat, 15–16 Dec.
   Figures: only those run U calls safe (briefs/EN5-U-NOTES.md); no starred value. Dates of the telling run forward (v2/orderflow.js CLOCK). */
(function () {
  'use strict';
  var X = window.ISX; if (!X || !X.LINES || !X.LINES.profit || !X.LINES.profit.en4) return;
  var D = X.LINES.profit, I = D.intro; if (D.en6b) return; D.en6b = true;
  var pos = function (id) { for (var i = 0; i < I.length; i++) if (I[i].id === id) return i; return -1; };
  var inherit = function (b) { var o = (b.on || []).slice(); (b.pages || []).forEach(function (p) { (p.on || []).forEach(function (f) { o.push(f); }); (p.cue || []).forEach(function (c) { c.slice(1).forEach(function (f) { if (!/^(A:|C:|oi)/.test(f)) o.push(f); }); }); }); return o; };
  var DRAWN = '* An illustration: the flows are drawn, not measured.';

  /* [id, title, after which scene, era, clock, pages [sentence, tag, source], note under the picture] */
  var NEW = [
    /* ---------- Britain's order: how London became the banker ---------- */
    ['h1', 'After Napoleon, London', 'e-britain', 'type', '18  ', [
      ['Napoleon’s Continental System, a trade embargo against Britain, bled the economies of his own allies. When Russia broke with it in 1810, the road to Moscow and the end of his empire opened.', 'vf', 'P'],   /* his: “His Continental System” */
      ['The war against Napoleon made the City of London. Amsterdam had been occupied and its bankers scattered; London had financed the coalition that won.', 'n'],
      ['In 1817 Barings of London lent France the money to pay its war indemnity. The loser of the war borrowed from the winner’s bankers to pay the winner.', 'n'],
      ['In 1821 the pound went back to gold, and from 1822 London lent to the new republics of Latin America, until the crash of 1825. The first Latin American debt crisis was made in London.', 'n']], DRAWN],
    /* ---------- the challengers, and the crash ---------- */
    ['h2', 'The long depression', 'e-rivals', 'type', '1873', [
      ['From 1873 prices fell for more than twenty years. Profits shrank, and the powers went looking for them abroad.', 'n'],
      ['In 1884 they met in Berlin to agree the rules for dividing Africa.', 'n'],
      ['In 1902, the English economist John Hobson argued that Britain pushed its capital abroad because its own workers were too poorly paid to buy what its factories produced.', 'v', 'P'],
      ['Lenin added that once the great powers had divided the world between them, nothing was left to fight over but its redivision.', 'v', 'P']], DRAWN],
    ['h3', 'Debts and gold', 'war', 'type', '1923', [
      ['Germany now owed everyone. Its reparations went to Paris and London, and from there the war debts went on to Washington.', 'n'],
      ['In 1925 Britain went back to gold at the old rate, to restore the City’s credit.', 'n'],
      ['Under the pre-war gold standard, governments had imposed deflationary austerity to preserve convertibility, transmitting crisis globally and deepening unemployment.', 'v', 'T §4.1'],
      ['In 1931 the pound left gold, and the next year the empire closed its doors behind it.', 'n']], DRAWN],
    ['h4', 'The lesson', 'l6', 'type', '1933', [
      ['Authority over monetary policy shifted from central banks and financiers toward treasuries committed to recovery and employment, and the lesson Allied planners drew was that finance had to serve the productive economy rather than dominate it.', 'v', 'T §4.1']], '* An illustration: the balance is drawn, not measured.'],
    /* ---------- America's order, 1944 to 1971: how the constellation changed ---------- */
    ['h44', 'Who stood where', 'y1944', 'telex', '1944', [
      ['It also reflected and consolidated US material pre-eminence — bullion reserves, trade surpluses, industrial capacity —', 'v', 'T §4.1'],   /* one sentence of his, turned at the dash */
      ['and was deployed in the early Cold War as a geopolitical instrument: stabilising allied economies, anchoring them to dollar markets, and demonstrating capitalism’s superior productive capacity against the Soviet alternative.', 'v', 'T §4.1']], '* An illustration: the ties to Washington are drawn, not measured.'],
    ['h5', 'The compromise', 'l7', 'telex', '1944', [
      ['The settlement was at once a class compromise — the “euthanasia of the rentier” Keynes had called for, with rentier finance (claims on production rather than production itself) politically subordinated to industrial capital and labour — and what Ruggie termed embedded liberalism: openness politically managed, socially embedded, distinct from nineteenth-century laissez-faire.', 'v', 'T §4.1'],
      ['What capital controls in effect do is trap domestic capital within the country, forcing capitalists to invest domestically.', 'v', 'U'],
      ['Capitalists could not credibly threaten to leave, so they had to negotiate: with the state over investment, and with labour over wages.', 'v', 'U']], DRAWN],
    ['h6', 'The bankers and 1947', 'h5', 'telex', '1947', [
      ['With Roosevelt gone, the New York bankers who had fought capital controls regained their influence and pushed for a rapid return to free-flowing money.', 'vf', 'U'],   /* his: “who had fought them” */
      ['For the bankers, free-flowing capital meant power. The freedom to move money is also the freedom to withhold it.', 'v', 'U'],
      ['When Britain made sterling convertible in July 1947 as the condition for an American loan, its reserves drained within weeks, much of its capital fleeing to New York.', 'v', 'U'],
      ['By 20 August, convertibility was suspended and exchange controls were back, in Britain and across Western Europe.', 'v', 'U']], DRAWN],
    ['h7', 'A third world war', 'two', 'telex', '1955', [
      ['The superpowers never fought each other directly, but the Cold War had everything else a world war needs: two blocs fighting for ideological supremacy and the right to impose their system on the rest of the world, proxy wars from Korea to Afghanistan, embargoes on strategic technology, and an oil weapon.', 'v', 'P']], '* An illustration: the two camps are drawn in.'],
    ['h9', 'The Soviet dollars', 'h7', 'telex', '1955', [
      ['Cold War rivalry between the communist bloc and the capitalist bloc increased the fear of asset seizures by the US after the Americans decided to block Yugoslav gold in the late 1940s — where the US froze and refused to release around $50 million in monetary gold reserves belonging to the National Bank of Yugoslavia.', 'v', 'U'],
      ['The Soviets — in need of dollar liquidity for global trade, but fearful of asset seizure — decided to move their deposits to Soviet-owned banks operating in Western Europe, such as the Moscow Narodny Bank in London and the Banque Commerciale pour l’Europe du Nord in Paris.', 'v', 'U'],
      ['Unknowingly the Soviets provided the material basis for a huge expansion of American power in the future.', 'v', 'U']], '* An illustration: the flows of dollars are drawn, not measured.'],
    ['h10', 'The leak', 'l9', 'telex', '1963', [
      ['Controls that stop money at one border but let it through at another will always leak.', 'v', 'U'],
      ['For the world to have enough dollars, America has to run deficits; the more deficits it runs, the less its promise of gold is worth. The system depended on a fiction it would itself dissolve.', 'v', 'F']], '* An illustration: the flows of dollars are drawn, not measured.'],
    /* ---------- the reversal ---------- */
    ['rev', 'Britain’s machine, backwards', 'l10', 'telex', '1971', [
      ['Under Nixon and Kissinger, the choice was made geopolitically. From then on, nothing outside America set a limit to what it could owe the world.', 'n', 'first sentence T §4.3, the second after C'],
      ['America had run Britain’s machine for a quarter of a century: it sent out capital and took back interest. Now it ran it in reverse: it opened the doors to money so that it could take in the world’s goods and pay for them with claims on itself.', 'n', 'after C'],
      ['Britain exported its surplus capital and collected the interest. The United States draws in the world’s surplus capital and spends it.', 'v', 'F'],
      ['By issuing dollar liabilities willingly held abroad, the US temporarily resolves the global demand shortfall generated by inequality.', 'v', 'T §5.4'],
      ['What should have been a weakness, a deficit and a market anyone could flee, became a source of power: in every crisis the world runs to the dollar, and Washington decides who gets one.', 'n', 'after C']], '* An illustration: the two machines are drawn, not measured.'],
    /* ---------- one world market ---------- */
    ['h13', 'The Open Door', 'again', 'term', '1998', [
      ['The same logic was extended through the 1990s “Open Door” strategy that fused market access with US security objectives, exporting financial liberalisation to East Asia through IMF conditionality and framing capital controls as “financial repression” incompatible with modernisation.', 'v', 'T §5.2']], DRAWN],
    /* ---------- today ---------- */
    ['h14', 'What Beijing held down', 'trips', 'now', '2007', [
      ['Beijing deliberately suppressed household income and consumption relative to economic value creation to sustain investment-driven growth.', 'v', 'T §6.1']], DRAWN],
    ['swap', 'The tether', 'l14', 'now', null, [
      ['In 2008 the tether became visible: the Federal Reserve lent dollars to fourteen central banks, and since 2013 five of them hold a line that never closes.', 'n', 'after C']], '* An illustration: the lines are drawn, not measured.'],
    ['h15', 'Two classes', 'swap', 'now', null, [
      ['The post-2008 settlement therefore produced two class formations at once: an oligarchic stratum enriched by cheap liquidity and platform monopoly, and a dispossessed industrial workforce whose resentment would soon become politically available.', 'v', 'T §6.3']], '* An illustration: the two lines are drawn, not measured.'],
    ['h16', 'The frozen reserves', 'moscow', 'now', null, [
      ['In 2022, the West froze Russia’s central bank reserves. What a state holds in one theatre becomes leverage in the next.', 'v', 'P (two sentences of the same post)']], DRAWN],
    ['h17', 'Stablecoins', 'crisis', 'now', null, [
      ['The pattern — responding to structural contradiction not by resolving it but by constructing new private dollar infrastructure to absorb it — would repeat.', 'v', 'T §5.4'],
      ['Washington has found a new channel in stablecoins, dollar-pegged tokens whose issuers hold their reserves largely in short-term Treasuries, creating fresh demand for American debt worldwide.', 'v', 'P'],
      ['A mother in Onitsha can hold one on her phone.', 'n']], DRAWN],
    ['h18', 'The ultimate contradiction', 'l17', 'now', null, [
      ['AI is the ultimate contradiction: the technology that is meant to keep the world’s profits flowing to America also makes what it produces cheap enough for anyone to copy.', 'n', 'after C'],
      ['If one can access cheap Chinese open weight models with similar technological capabilities, the US crisis is terminal. Its economy has become an all-in bet on finance and technology, one that cannot fail.', 'v', 'R'],
      ['Decades of strong dollar policy have attracted the world’s capital to finance its imperial stack: it is now coming back home to roost. Capital is digging its own grave.', 'v', 'R'],
      ['What is terminal is America’s hegemony, not the dollar system. Instability does not produce collapse; it produces reconfiguration.', 'n', 'last sentence T §5.4']], '* An illustration: the machine is drawn, not measured.']
  ];
  NEW.forEach(function (d) {
    var k = pos(d[2]), prev = I[k]; if (k < 0) return;
    var b = { id: d[0], t: d[1], deep: 1, h6: 1, era: d[3], y: prev.y, lay: prev.lay, scene: prev.scene, cam: prev.cam, on: prev.est ? (prev.on || []).slice() : inherit(prev), note: d[6],
      pages: d[5].map(function (p) { return { s: p[0], tag: p[1], src6: p[2] || '' }; }) };
    b.on = b.on.filter(function (f) { return !/^(pil|iph|ghost$|count$|roy$)/.test(f); });   /* the panels of the scene before (pillars, the phone, the small machine) stay with that scene */
    if (d[4]) b.clk = d[4]; else if (prev.clk != null) b.clk = prev.clk;
    I.splice(k + 1, 0, b);
  });
  /* two scenes that stood already get one more page at their end */
  var more = function (id, s, tag, src) { var k = pos(id); if (k >= 0) I[k].pages.push({ s: s, tag: tag, src6: src }); };
  more('l10b', 'The difference between official and private flows, which today’s debate treats as a fact to be measured, was in 1974 a political decision.', 'v', 'U');
  more('l11b', 'When the Federal Reserve sharply tightened in 1979, global interest rates rose, capital inflows reversed, and debtor states were pushed into insolvency.', 'v', 'T §5.2');

  /* where a sentence too long for the box turns the page (v2/narrator.js splitTurn): no sentence is changed */
  var turn = function (id, k, w) { var b = I[pos(id)], p = b && b.pages[k]; if (p) p.turn = w; };
  turn('h2', 2, ['because its own']); turn('h3', 2, ['transmitting crisis']); turn('h4', 0, ['and the lesson Allied']); turn('h44', 1, ['stabilising allied', 'and demonstrating']); turn('h5', 0, ['the “euthanasia', 'with rentier finance', 'and what Ruggie', 'openness politically']); turn('h6', 0, ['regained their influence']); turn('h6', 2, ['its reserves drained']);
  turn('h7', 0, ['two blocs fighting', 'proxy wars from']); turn('h9', 0, ['after the Americans', 'where the US froze']); turn('h9', 1, ['decided to move', 'such as the Moscow']); turn('h13', 0, ['exporting financial', 'and framing capital']); turn('h15', 0, ['an oligarchic stratum', 'and a dispossessed']); turn('h17', 1, ['whose issuers', 'creating fresh']); turn('l11b', 5, ['and debtor states']);

  for (var t = 0; t < D.time.length; t++) if (D.time[t][0] === 'manager') { D.time.splice(t, 0, ['swap', '2008', 'The tether']); break; }
  var OIL = ['$200 Oil and World War Four', 'https://eliasrutten.substack.com/p/200-oil-and-world-war-four', 'Oct 2026'];
  D.subs = D.subs || {}; ['h2', 'h7', 'h16'].forEach(function (id) { D.subs[id] = OIL; });

  /* the sources of what the new scenes state (drafts); run U, 16 Dec 2026 */
  D.src.push(
    'London after 1815: the first instalment of the Baring and Hope loan to France, 10 February 1817: Kim Oosterlinck, Loredana Ureche-Rangau and Jacques-Marie Vaslin, EHES working paper 41, p. 11. London in Amsterdam’s place “following the French wars”: Marc Flandreau and Juan Flores, “Bonds and Brands”, Journal of Economic History 69:3 (2009), p. 656; first suspensions, Peru in April and Colombia in May 1826, pp. 658–59. Bank of England notes payable in gold coin from 1 May 1821: Hansard, 19 March 1821. Latin American government bonds floated in London in 1822–25, £21m at face value: Gerardo della Paolera and Alan M. Taylor, NBER working paper 18363, p. 3. “The first Latin American debt crisis”: Federal Reserve Bank of New York, Liberty Street Economics, 10 April 2015.',
    'The long depression: Sauerbeck’s index of wholesale prices, 1867–77 = 100, stood at 61 in 1896. The Berlin West Africa Conference, 15 November 1884 to 26 February 1885: German Federal Foreign Office, Political Archive; fourteen signatories: the General Act.',
    'Britain’s war debt to the United States, funded in 1923 at $4.6bn over 62 years: President Harding’s message to Congress, 7 February 1923. The return to gold, announced 28 April 1925: Hansard; at $4.86 to the pound: UK Parliament, Living Heritage. The end of gold: Gold Standard (Amendment) Act, 21 September 1931.',
    'US monetary gold, $20.1bn at the end of 1945 and $24.6bn at the end of 1949, of a world total of $33.3bn and $35.0bn (without the Soviet Union, the rest of Eastern Europe and China): Board of Governors of the Federal Reserve System, Banking and Monetary Statistics, Supplement, section 14, table 3.',
    'Capital controls after 1944 stood mostly abroad: Lee Ohanian, Paulina Restrepo-Echavarria, Diana Van Patten and Mark Wright, NBER working paper 31595 (2023). “Embedded liberalism”: John Ruggie, International Organization 36:2 (1982). The American loan of $3.75bn, signed 6 December 1945: Foreign Relations of the United States (FRUS) 1946, vol. V. Sterling convertible from 15 July to 20 August 1947; $175.9m lost in five days, 10–15 August: FRUS 1947, vol. III, telegram 4459.',
    'The Yugoslav gold: $46.8m, blocked in New York, released with the settlement of 19 July 1948: FRUS 1948, vol. IV. The Soviet Union kept dollars at the Banque Commerciale pour l’Europe du Nord in the early 1950s for fear of “blocking or vesting”: Dach, International Lawyer 1:3 (written 1965), p. 393. No early source found ties the two cases.',
    'The US current account by calendar year, 1959–1973: Bureau of Economic Analysis, International Transactions Accounts: a deficit in 1959, a surplus in every year from 1960 to 1970, a deficit of $1.4bn in 1971. The deficits of the 1960s stood in the overall balance of payments. The Interest Equalization Tax, July 1963 to 1974.',
    'The Federal Reserve’s swap lines: first with the ECB and the Swiss National Bank, 12 December 2007; fourteen central banks by 29 October 2008; $583bn outstanding on 17 December 2008: Yale Program on Financial Stability. Standing lines with the ECB, the Bank of England, the Bank of Japan, the Swiss National Bank and the Bank of Canada: Federal Reserve, press release, 31 October 2013.',
    'Russia’s reserves: the sanctions of 28 February 2022 on its central bank by the EU, the United States and their allies. The GENIUS Act, signed 18 July 2025.');
})();

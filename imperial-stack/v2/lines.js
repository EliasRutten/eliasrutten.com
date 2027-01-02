/* The Imperial Stack v2 · lines.js (round EN-1, 12 Dec 2026; handoff claude/handoffs/en-1-entrance-build-12-dec.md §0a and §2)
   EVERY NARRATOR'S LINE, AS DATA. One entry a tab: who speaks, the introduction (its beats), and the lines said outside it, keyed by
   step or object, each with an “unprompted” flag (true: said once by itself the first time the reader meets that step; false: only when
   the chip is pressed). A tab moves from a quiet narrator to a fully narrated one by adding lines here, not code (Elias, 12 Dec).
   The Circuit has no entry: Elias kept its tutorial (v2/welcome.js) and Max stays in the story (his word, 12 Dec, night).
   A beat is one picture: { id, t (its title on the plate), pages: [{ s, tag, on, cue }] } and whatever its tab's stage reads (the order's:
   y, lay, cam, on, scene). A page is what one press shows; s is the text; tag says whose words they are ('v' Elias's sentence, unchanged,
   dashes included; 'vf' his, one typo fixed; 'n' a draft for him to rewrite); on: what the picture gains as the page starts; cue:
   [the words that name it, what the picture gains], fired when the typing reaches those words.
   ALL COPY HERE IS A DRAFT unless tagged 'v' or 'vf'. Listed in full in claude/handoffs/en-1-report.md. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  /* Elias tells the order in the dashboard's own hand, not the story's device (his word, 12 Dec): shape 'lens' is a caption in the orrery's
     materials with him as a hologram (v2/narrator.css). His four line portraits are one sheet: 0 at rest, 1 a raised brow, 2 reading (a quotation), 3 a knowing smile.
     eyes: a second sheet of the same size, the light in his eyes (Elias, 12 Dec: “where my eyes light up”) and a glint on his nose stud
     (13 Dec: “a tiny bit more apparent”); it brightens while he speaks. No other cyborg parts (his word, 13 Dec). */
  var ELIAS = { id: 'elias', name: 'Elias Rutten', mono: 'ER', skin: 'lens', faces: { src: '/imperial-stack/v2/narr/elias-holo.webp', eyes: '/imperial-stack/v2/narr/elias-eyes.webp', n: 4, holo: true } };

  X.LINES = {
    /* ================= THE ORDER · Elias Rutten, in his own words: 22 beats (his essays' sentences; two new beats on Britain's decline) =================
       The stage reads: y (the year the beat starts in; 0: before the picture's data, a drawn scene), lay (the flow layer), cam, scene ('gb'
       the British order, drawn in sepia and marked as an illustration; 'cw' the two camps; '' the stage itself), on (what stands when the
       beat starts), clk (a drawn scene's date on the clock at the upper left; a space is a blank tile: “18  ” is the 1800s). The three pillars
       leave before the last beat (Elias, 12 Dec: they conflicted with the last page). Cue words that start with a capital and a colon are orders to the stage: Y:2007 (the years glide there), L:clear (the
       layer), C:cn (the camera). Everything else is a part of the picture (v2/stage8.js names them). */
    profit: {
      who: ELIAS, n: '03', tab: 'The order', chip: '<b>Elias Rutten</b> · the introduction', end: 'Where to go next',
      /* the timeline under the caption: an event unlocks when the telling reaches its beat. [beat id, date as shown, name]. A data beat's
         date is the picture's own year at that beat; the drawn scenes carry the dates their lines give (1913, 1932, 1944, 1991) */
      time: [['britain', '1800s', 'Britain’s order'], ['rivals', '1913', 'The rivals catch up'], ['late', '1932', 'Imperial preference'], ['y1944', '1944', 'Bretton Woods'],
        ['two', 'Cold War', 'Two camps'], ['y1991', '1991', 'The Soviet Union ends'], ['market', '1995', 'One world market'], ['billion', '2001', 'Three billion workers'],
        ['trips', '2007', 'Rents and recycling'], ['manager', '2012', 'Manager and producer'], ['west', '2016', 'The gains divide'], ['moscow', '2021', 'Moscow and Beijing move'],
        ['crisis', '2023', 'Stability ends'], ['interregnum', '2026', 'The interregnum']],
      intro: [
        /* --- Act 0 · the first model --- */
        { id: 'britain', t: 'Britain', y: 0, clk: '18  ', scene: 'gb', on: ['gbSun'], pages: [
          { s: 'In the nineteenth century, Britain opened its market to the world.', tag: 'v', cue: [['opened its market', 'gbRing']] },
          { s: 'It bought cheap food and raw materials and sold its manufactures, and the City of London lent the world money to build railways, mines and ports.', tag: 'v', cue: [['bought cheap food', 'gbIn'], ['sold its manufactures', 'gbOut'], ['the City of London lent', 'gbLoan']] }] },
        { id: 'machine', t: 'Two halves of one machine', y: 0, clk: '18  ', scene: 'gb', on: ['gbSun', 'gbRing', 'gbIn', 'gbOut', 'gbLoan'], pages: [
          { s: 'Free trade and lending were two halves of one machine: countries that borrowed in London could only pay back because they could sell to Britain: the open market was the guarantee on the loans.', tag: 'v', cue: [['two halves of one machine', 'gbLoop'], ['the open market was the guarantee', 'gbPulse']] }] },
        { id: 'rivals', t: 'The challengers', y: 0, clk: '1913', scene: 'gb', on: ['gbSun', 'gbRing', 'gbLoop'], pages: [
          { s: 'The order Britain kept gave everyone else the conditions to catch up.', tag: 'n' },
          { s: 'Behind its open markets and its loans, Germany, the United States and Japan built industries of their own; by 1913 Germany and the United States each made more steel than Britain.', tag: 'n', cue: [['Germany, the United States and Japan', 'gbRiv'], ['more steel than Britain', 'gbSteel']] }] },
        { id: 'late', t: 'A late hegemon', y: 0, clk: '1932', scene: 'gb', on: ['gbSun', 'gbRing', 'gbLoop', 'gbRiv'], pages: [
          { s: 'Overtaken in production, Britain leaned on what it still commanded: finance. The City’s golden years came after the factories had lost their lead.', tag: 'n', cue: [['finance', 'gbFin']] },
          { s: 'And when the balance had tipped far enough, Britain turned from consent to coercion. It stopped keeping the order open and fenced it in: imperial preference in trade, the sterling area in money.', tag: 'n', on: ['gbFin'], cue: [['fenced it in', 'gbFence'], ['imperial preference', 'gbPref'], ['the sterling area', 'gbSter']] }] },
        { id: 'y1944', t: '1944', y: 0, clk: '1944', scene: 'cw', on: ['us'], cam: 'us', pages: [
          { s: 'America built something similar after 1944 at Bretton Woods and completed it in 1995 with the World Trade Organization.', tag: 'v', cue: [['after 1944', 'cw44']] },
          { s: 'In between, for almost half a century, half the world stayed outside it.', tag: 'n', cue: [['half the world stayed outside', 'cwPole', 'C:all']] }] },
        /* --- Act I · two worlds, then one --- */
        { id: 'two', t: 'Two worlds', y: 0, clk: '19  ', scene: 'cw', on: ['us', 'cwPole'], cam: 'all', pages: [
          { s: 'Washington led one camp and Moscow the other, and every other capital was asked which side it was on.', tag: 'n', cue: [['Washington led one camp', 'al', 'alp'], ['Moscow the other', 'cwBloc']] }] },
        { id: 'y1991', t: '1991', y: 0, clk: '1991', scene: 'cw', on: ['us', 'al', 'alp', 'cwPole', 'cwBloc'], cam: 'all', pages: [
          { s: 'The Western liberal world order carried within its victory of 1991 the formula for its own dissolution.', tag: 'v', cue: [['its victory of 1991', 'cwGone']] }] },
        { id: 'history', t: 'The end of history', y: 0, clk: '1991', scene: 'cw', on: ['us', 'al', 'alp', 'cwPole', 'cwBloc', 'cwGone'], cam: 'al', pages: [
          { s: 'The moment the bipolar struggle between the Soviets and the Americans transformed into a de facto American unipolarity, a “neocolonial hubris”, in Abraham Newman’s phrase, took hold in the West.', tag: 'v', cue: [['American unipolarity', 'aln']] },
          { s: 'The end of history was declared.', face: 1, tag: 'v' }] },
        { id: 'market', t: 'One great democratic market', y: 1995, lay: 'earn', scene: '', on: ['us', 'al', 'alp'], cam: 'all', pages: [
          { s: 'According to the political scientist Francis Fukuyama, the overwhelming superiority of capitalism would turn the globe into one great democratic market.', tag: 'v', cue: [['would turn the globe', 'r0', 'r1'], ['one great democratic market', 'r2', 'r3', 'r4']] },
          { s: 'In Europe a comparable vision was shared, illustrated by the German Wandel durch Handel — the belief that trade with countries such as Russia and China would democratise them.', tag: 'v', cue: [['Russia and China', 'ru', 'ruN', 'cn', 'conv']] }] },
        /* --- Act II · the machine that was built --- */
        { id: 'pyramid', t: 'The pyramid · 1995', y: 1995, lay: 'earn', scene: '', on: ['us', 'al', 'alp', 'ru', 'cn', 'r0', 'r1', 'r2', 'r3', 'r4'], cam: 'all', pages: [
          { s: 'Under its umbrella, the world economy was organised like a pyramid.', tag: 'v', cue: [['Under its umbrella', 'rim', 'rimI']] },
          { s: 'At the bottom: assembly, where margins are thin and countries compete on cheap labour. At the top: design, brands, patents and finance, where the real money is made.', tag: 'v', cue: [['At the bottom', 'rn2', 'hl2', 'nm2'], ['At the top', 'rn0', 'rn1', 'hl0', 'nm1']] }] },
        { id: 'again', t: 'Britain’s machine again', y: 1998, lay: 'earn', scene: '', on: ['full', 'rn0', 'rn1', 'rn2'], cam: 'sys', pages: [
          { s: 'Capital flows were to be open, and trade were to be free, so that factories could move to the cheapest places while profits stayed at home.', tag: 'vf', cue: [['factories could move', 'arrow'], ['profits stayed at home', 'fx']] },
          { s: 'It was Britain’s machine again, now running backwards, at a scale Britain never reached: not goods against loans between an empire and its suppliers, but production itself, taken apart and spread across the whole world.', face: 1, tag: 'n', on: ['arrow', 'fx'], cue: [['Britain’s machine again', 'ghost'], ['production itself', 'rn3', 'nm3']] }] },
        { id: 'billion', t: 'Three billion', y: 2001, lay: 'earn', scene: '', on: ['full', 'names'], cam: 'cn', pages: [
          { s: 'The scale of transformation was enormous. Around three billion “cheap” labourers were integrated into the global workforce.', tag: 'v', cue: [['three billion', 'count', 'Y:2007']] },
          { s: 'The world market would henceforth be governed by an empire of global value chains, in which short-term shareholder logic became sovereign in the West.', tag: 'v', on: ['count'], cue: [['global value chains', 'fx']] }] },
        { id: 'trips', t: 'Patents everywhere', y: 2007, lay: 'earn', scene: '', on: ['full', 'names'], cam: 'all', pages: [
          { s: 'To facilitate this expansion, American planners doubled down on services and intellectual property, with the dollar as the world’s reserve currency.', tag: 'v', cue: [['services and intellectual property', 'hl0']] },
          { s: 'A treaty called TRIPS protected patents and copyrights everywhere, so whoever owned the technology kept collecting fees for it, wherever it was used.', tag: 'v', cue: [['kept collecting fees', 'roy']] },
          { s: 'Take the iPhone: it is assembled in China, but most of the profit goes to Apple in California.', face: 1, tag: 'v', on: ['roy'], cue: [['assembled in China', 'iph']] }] },
        { id: 'recycle', t: 'The recycling', y: 2007, lay: 'earn', scene: '', on: ['full', 'names'], cam: 'all', pages: [
          { s: 'Factories relocated to Asia; profits stayed in New York and Silicon Valley. Export-oriented economies became dependent on the American consumer market.', tag: 'v', cue: [['profits stayed', 'fx'], ['dependent on the American consumer market', 'L:clear', 'fx']] },
          { s: 'They sold goods to America, parked the proceeds in US Treasury bonds, and in doing so financed the next round of American consumption.', tag: 'v', on: ['L:clear', 'fx'], cue: [['sold goods to America', 'def'], ['parked the proceeds', 'L:paper', 'tic', 'Y:2012']] }] },
        { id: 'manager', t: 'The manager and the producer', y: 2012, lay: 'clear', scene: '', on: ['full', 'names'], cam: 'all', pages: [
          { s: 'On one side stands the manager, on the other the producer. The surplus economies are not dominant; they are determinant, because production is determinant.', tag: 'v', cue: [['the manager', 'hl0'], ['the producer', 'fx'], ['determinant', 'def']] },
          { s: 'Finance doesn’t make the chip; it owns a claim on the chip’s profits.', tag: 'v', cue: [['owns a claim', 'L:earn', 'fx']] }] },
        { id: 'pillars', t: 'Three pillars', y: 2012, lay: 'earn', scene: '', on: ['full', 'names', 'fx'], cam: 'all', pages: [
          { s: 'The Pax Americana had always rested on three interlocking pillars: geopolitical dominance, enforced through both hard and soft power; dollar hegemony and an open consumer market, which drew the world’s exports in and recycled the proceeds as American debt; and a domestic social contract, which promised broad prosperity in return for popular consent.', tag: 'v',
            cue: [['three interlocking pillars', 'pil'], ['geopolitical dominance', 'pil1'], ['dollar hegemony', 'pil2'], ['a domestic social contract', 'pil3']] }] },
        { id: 'second', t: 'The second pillar', y: 2012, lay: 'earn', scene: '', on: ['full', 'names', 'pil', 'pil1', 'pil2', 'pil3'], cam: 'all', pages: [
          { s: 'The logic of the second pillar gradually consumed the other two.', tag: 'v', cue: [['consumed the other two', 'pilB']] },
          { s: 'The industrial base that underwrote American power was offshored in pursuit of “cheaper” production; the prosperity that underwrote popular consent was captured by shareholders rather than shared with workers.', tag: 'v', on: ['pilB'], cue: [['was offshored', 'pilX1'], ['captured by shareholders', 'pilX3']] },
          { s: 'What remained was the financial market — which had devoured the order it was meant to serve.', face: 1, tag: 'v', on: ['pilB', 'pilX1', 'pilX3'], cue: [['the financial market', 'fx']] }] },
        /* --- Act III · the cracks --- */
        { id: 'china', t: 'China', y: 2012, lay: 'earn', scene: '', on: ['full', 'names', 'pil', 'pil1', 'pil2', 'pil3', 'pilB', 'pilX1', 'pilX3'], cam: 'cn', pages: [
          { s: 'China used that position — made possible in part by large-scale European investment — to build an increasingly autonomous economic base, supported by its grip on industrial supply chains and by closer ties with commodity exporters such as Russia.', tag: 'v',
            cue: [['China used that position', 'a2001', 'a2008', 'a2009'], ['an increasingly autonomous economic base', 'a2016', 'Y:2016'], ['such as Russia', 'life']] }] },
        { id: 'west', t: 'The West at war with itself', y: 2016, lay: 'earn', scene: '', on: ['full', 'names', 'pilAll', 'a2016'], cam: 'all', pages: [
          { s: 'The gains were unevenly distributed. Western shareholders and Asian industrialists profited enormously; Western workers lost ground.', tag: 'v', cue: [['Western workers lost ground', 'pilBr3']] },
          { s: 'That pent-up resentment sought an outlet: in Washington it stormed the Capitol, in Brussels it fed the populists who hollowed out European cooperation from within.', tag: 'v', on: ['pilBr3'], cue: [['sought an outlet', 'Y:2021'], ['stormed the Capitol', 'cap']] }] },
        { id: 'moscow', t: 'Moscow smells blood', y: 2021, lay: 'earn', scene: '', on: ['full', 'names', 'pilAll', 'pilBr3', 'a2016'], cam: 'cnru', pages: [
          { s: 'With the West at war with itself over the spoils of its own order, Moscow smelled blood.', tag: 'v', cue: [['Moscow smelled blood', 'ruN', 'Y:2023']] },
          { s: 'China — with its newfound technological base and booming industrial economy — offered the economic lifeline, and Xi Jinping knew it: “There are changes happening that we haven’t seen in 100 years,” he said to Putin in 2023. “And it is we who are driving these changes together.”', face: 2, tag: 'v', on: ['ruN'],
            cue: [['the economic lifeline', 'life'], ['he said to Putin in 2023', 'xi']] }] },
        { id: 'crisis', t: 'Crisis as a tool', y: 2023, lay: 'earn', scene: '', on: ['full', 'names', 'pilAll', 'pilBr3', 'a2016', 'life'], cam: 'all', pages: [
          { s: 'The stability the order had provided made predictable capital accumulation possible — but once political preferences started diverging, predictability was no longer in the interest of the United States.', tag: 'v', cue: [['political preferences started diverging', 'Y:2025']] },
          { s: 'And when stability is no longer in the interest of the stabiliser, crisis becomes its preferred tool to maintain dominance.', face: 1, tag: 'v', cue: [['crisis becomes its preferred tool', 'curt', 'lane', 'pilH', 'fence2']] }] },
        { id: 'interregnum', t: 'The interregnum', y: 2026, lay: 'earn', scene: '', on: ['full', 'names', 'a2016', 'a2026', 'curt', 'lane'], cam: 'all', next: 'Where to go next', pages: [
          { s: '“The crisis consists precisely in the fact that the old is dying and the new cannot yet be born; in this interregnum a great variety of morbid symptoms appear.”', face: 2, tag: 'v', cue: [['morbid symptoms', 'lists']] },
          { s: 'Like in Gramsci’s time, we are currently not in a “new world order” as many like to wishfully think, we are in an interregnum.', tag: 'v', on: ['lists'], cue: [['we are in an interregnum', 'fx']] },
          { s: 'From here the years are yours: press play, or drag them.', face: 3, tag: 'n', on: ['lists', 'fx'], cue: [['press play', 'hand']] }] }
      ],
      /* the chip: the introduction's beat that belongs to the chapter the reader is in (the stage's chapters, by id) */
      steps: { wto: 'pyramid', why: 'again', joins: 'billion', paper: 'recycle', own: 'china', squeeze: 'west', poles: 'crisis', now: 'interregnum', pp: 'manager', cl: 'recycle' },
      /* the dated facts and the sources of the introduction; shown under “Sources of the introduction” in chapter 1's “Read” */
      src: [
        'The British order is drawn, not measured: an illustration (the picture’s figures begin in 1995). The reading of Britain’s late turn to finance and then to a closed bloc follows Giovanni Arrighi, The Long Twentieth Century (1994).',
        'Steel in 1913: the United Kingdom 7.7 million tons, Germany 17.3 million (Board of Trade figures, written answer, House of Commons, 5 March 1924, Hansard); the United States about 31 million tons.',
        'Britain left the gold standard on 21 September 1931; the sterling area formed round the currencies that stayed pegged to the pound. Imperial preference: the Ottawa agreements, British Empire Economic Conference, 21 July to 20 August 1932.',
        'Bretton Woods conference, July 1944. The World Trade Organization and the TRIPS agreement: in force 1 January 1995 (Marrakesh Agreement).',
        'The Soviet Union dissolved on 26 December 1991 (Supreme Soviet, Declaration 142-N). The camps drawn: the allies lit are NATO’s members of 1991 and the treaty allies of the Pacific that stand on the picture; the Soviet Union, China and Vietnam are drawn in.',
        '“Neocolonial hubris”, Abraham Newman. Francis Fukuyama, “The End of History?”, The National Interest, summer 1989; the book, 1992.',
        'The world’s labour force: about 1.46 billion workers before China, India and the former Soviet bloc joined the world economy, about 2.93 billion after (Richard Freeman, “The Great Doubling”, 2006).',
        'The iPhone: Apple kept about 58% of the sales price of an iPhone 4; labour in China 1.8% (Kraemer, Linden and Dedrick, “Capturing Value in Global Networks: Apple’s iPad and iPhone”, July 2011).',
        'The storming of the Capitol: 6 January 2021. Xi Jinping to Vladimir Putin, Moscow, 21 March 2023 (filmed; the wording differs by translation).',
        'Antonio Gramsci, Prison Notebooks, Notebook 3, §34 (1930); Selections from the Prison Notebooks, ed. Hoare and Nowell Smith, 1971, p. 276.',
        'The pillars and the royalty line are illustrations: they carry no figure.'
      ]
    }
  };

  /* ================= THE MACHINERY · T. Bill (round EN-2, 13 Dec 2026; handoff claude/handoffs/en-2-machinery-12-dec.md) =================
     A block of its own: nothing above reads it. The tab's own device tells it (v2/tbill.js: his desk at the foot of the map and
     one decision ticket a call), never the shared box (Elias, 13 Dec: a tab's device comes from the tab's own logic).
     The reader is the President; T. Bill says “Mr President” and “you” (his word, 13 Dec). One track. No China here.
     A page is what one press shows: { s, tag, f, e, all, rest }. s: the line; tag: 'v' Elias's own words, unchanged; 'n' written for him,
     taken as final on 29 Dec 2026; 'vn' his sentence followed by one of those. f: T. Bill's face (0 rest, 1 speaks, 2 reports, 3 smirk, 4 grave). e: the
     map's lines that light with the page (their indices; the boxes at their ends light with them). all: every line lit; rest: all grey.
     A call: brief (pages on the line), ticket (one screen), ans (what the map answers, one link and one line a thing that moved; fl:
     an arrow on a gauge), rec (the dated record of what Washington did, in the page's own plain voice, not his).
     Every figure is one the page already stores, with its date; rec and each figure carry their source (src). 'Link not stored' where
     the page keeps none. Elias took the draft lines of this tab as the final text on 29 Dec 2026 (the tag 'n' stays, to show whose words they are).
     EN-2b (14 Dec 2026, copy round): decision 2 tells the Fed's two operations apart (bills bought with new reserves; mortgage repayments
     put into bills, which leaves the Fed's books the same size); the rate rise of 9 Dec 2026; the printer's reason (printer.why, a second
     page); the close's cliff; the Treasury's own phrase of 19 Aug 2026. A page or an answer may carry its own source (src: the line's
     Source button). Every changed line: prototypes/en-2/EN-2B-REPORT.md, branch wip/en-2 of imperial-stack-work. */
  X.LINES.sim = {
    who: { id: 'tbill', name: 'T. Bill', faces: { src: '/imperial-stack/v2/narr/t-bill-engraved.webp', n: 5 } },
    tab: 'The imperial machinery', meta: 'Treasury desk · debt management', eyes: 'For signature · the President',
    chip: '<b>T. Bill</b> · the briefing',
    enter: [
      { f: 1, all: true, tag: 'vn', s: 'The name’s Bill. T. Bill. Good evening, Mr President.' },
      { f: 0, rest: true, tag: 'n', cue: [['the AI build-out', [55, 58]]], s: 'You asked how the AI build-out is to be paid for. This is everybody who lends the money.' },
      { f: 3, rest: true, tag: 'n', s: 'I see to it that they keep lending. I run this machine, Mr President; allow me to show you how.', note: 'Four decisions want your signature.' }
    ],
    /* asked right after he has named himself (28 Dec 2026): one screen, three ways in. by: what T. Bill says of it; lv: how hard, 1 to 3. {n} is the
       number of steps the thesis view has, read from the page. Times: words at 200 a minute, plus the four decisions. Final text since 29 Dec 2026. */
    ways: { k: 'Before we begin', h: 'How shall I brief you, Mr President?', say: 'I can be brief, I can be thorough, or I can leave the room. I advise the first.', back: 'Back to the map',
      foot: 'You can change your mind at any time.', next: 'Choose your briefing',
      list: [
        { id: 'thesis', rec: 'T. Bill recommends', t: 'Explain the thesis', p: 'I light the map one piece at a time: how the world’s savings come to pay for the AI build-out, and how Washington keeps them coming.', len: '{n} short steps · about 3 minutes', lv: 1, lt: 'Easy', ln: 'start here if you are new', go: 'Explain it to me' },
        { id: 'full', t: 'The complete guide', p: 'We run the whole machine together. I bring you four decisions, you sign, and the map shows what each one sets in motion.', len: '4 decisions · about 10 minutes', lv: 2, lt: 'Medium', ln: 'some finance, terms explained', go: 'Guide me through it' },
        { id: 'own', t: 'Decline my advice', p: 'You know this machine already. The whole board is yours, with every box, dispatch and lever, and I keep quiet until you call.', len: 'No steps · at your own pace', lv: 3, lt: 'Expert', ln: 'you find your own way', go: 'Explore on my own' }
      ] },
    /* what he adds in the thesis view when he is the one who explains it: at the first step, where the state steps in, and at the end */
    tells: { k: 'explains the thesis', chain: 'Watch the map, Mr President. I light one piece at a time.', state: 'And this is where my department comes in.', end: 'That is the whole of it. Should you care to run it yourself, four decisions are waiting.', go: 'Take the complete guide' },
    /* the loop, in two lines (20 Dec 2026: the door from here into the old guide, “The loop, step by step”, is gone) */
    loop: [
      { f: 2, e: [35, 22, 36, 59, 60, 54, 58, 21], tag: 'n', cue: [['buy from the world', [35]], ['the world’s savings', [36, 22]], ['your shares', [59]], ['your bonds', [60]], ['pays for the build-out', [54, 58]], ['orders go abroad', [21]]], s: 'Americans buy from the world, and the world’s savings come back into your shares and your bonds. That pays for the build-out, whose orders go abroad again.' },
      { f: 1, e: [0, 1, 2], tag: 'n', cue: [['somebody buys your debt', [1, 2, 60]]], s: 'It turns only for as long as somebody buys your debt. That is my department.' }
    ],
    how: 'Your move: pick one and sign it. It happens the moment you do.',
    foot: 'No right answer, no score. What Washington did opens after you sign.',
    /* asked before he is dismissed (20 Dec 2026; Elias’s own words) */
    leave: { q: 'Leave T. Bill’s briefing?', p: 'You’ll go to Dispatches and Levers, and you can reopen the briefing anytime.', stay: 'Stay in briefing', go: 'Leave briefing' },
    /* the way back into an unfinished briefing (MD-1, 22 Dec 2026; the buttons' words are Elias's) */
    again: { k: 'Briefing paused', on: 'Return where you left off', over: 'Start over', own: 'Explore on my own', short: 'Welcome back, Mr President. We stopped at decision {n}.',
      left: { at: 'We stopped at decision {n}, {t}. The board is yours until you return, Mr President.', open: 'As you wish, Mr President. Until you return, the board is yours.' },
      back: { at: 'Welcome back, Mr President. We stopped at decision {n}, {t}.', open: 'Welcome back, Mr President. We had only just begun.' } },
    calls: [
      { k: '0-1', tab: 'Funding the deficit', mk: 'Deficit', when: 'January 2025', desk: 'The Treasury',
        brief: [
          { f: 1, e: [0, 36], tag: 'n', cue: [['foreign central banks', [36]], ['stopped adding', [0]]], s: 'For decades foreign central banks lent you much of what you borrowed, Mr President. Since 2014 they have stopped adding.' },
          { f: 0, e: [0, 1, 2], tag: 'n', cue: [['Somebody else must buy', [1, 2]]], s: 'The deficit has not stopped. Somebody else must buy, and what we sell decides who.' }
        ],
        ticket: { say: 'The foreigners have stopped buying, Mr President. Somebody else will have to. Sign one, and I shall see that they do.',
          h: 'The old buyers have stopped buying',
          lede: 'For decades foreign central banks lent Washington much of what it borrowed. Since 2014 they have stopped adding. The deficit keeps growing, and every {{treasuries|Treasury}} that falls due is repaid by selling a new one.',
          figs: [
            ['47% → 30%', 'of the federal debt held abroad, 2014 → 2025', 'As stored at the Circuit, step 00.'],
            ['4.34% · 4.63%', 'what a three-month bill and a ten-year note cost you a year · January 2025 averages', 'FRED, DGS3MO and DGS10: January 2025 averages of daily values.'],
            ['$2.55tn → <$100bn', 'money funds’ spare cash parked at the Fed, 30 Dec 2022 → 20 Dec 2024', 'Reuters (30 Dec 2022); Bloomberg (20 Dec 2024). Links not stored.']
          ],
          a: { t: 'Keep selling long bonds', p: 'You fix today’s rate for decades. Investors have to tie their money up for years, so long-term rates, and every loan priced off them, carry the cost.', wl: 'Buyers', w: 'funds on borrowed money, booked in the Caymans', m: ['higher long-term rates', 'dearer AI bonds', 'dearer mortgages'], fig: [0, 1],
            sig: 'Long bonds, then. Somebody will want paying to hold them.' },
          b: { t: 'Sell more bills', p: 'Cheaper today, and {{bills|bills}} work almost like cash, so the economy gets a quiet boost. You sell them again every few months, at whatever the rate is then.', wl: 'Buyers', w: 'money funds, banks, stablecoin issuers', m: ['near-money for money funds', 'easier credit, firmer markets', 'a cost that follows the Fed’s rate'], fig: [1, 2],
            sig: 'Bills it is. The money funds will be delighted, Mr President. They generally are.' } },
        real: 'b',
        ans: {
          a: [
            { e: [0], s: 'Every long bond wants a buyer, and the old ones have gone.' },
            { e: [10], fl: { Y10: '▲' }, s: 'Long-term rates rise to tempt new ones.' },
            { e: [61, 62], s: 'The new ones buy on borrowed money. Funds in the Caymans, mostly.' },
            { e: [56, 41], fl: { MTG: '▲' }, f: 4, cue: [['the AI bonds', [56]], ['the mortgages', [41]]], s: 'And every loan priced off your bonds gets dearer: the AI bonds, the mortgages.' }
          ],
          b: [
            { e: [1], s: 'Money funds take the bills. They hold them as if they were cash.' },
            { e: [2, 3], s: 'So do the banks and the stablecoin issuers: a bill is something to borrow against.' },
            { e: [53], s: 'More near-money, easier credit, firmer markets. Nobody complains.' },
            { n: ['FED', 'TSY'], f: 2, s: 'The price: you sell them again every few months, at whatever the Fed’s rate is then.' }
          ] },
        rec: 'The Treasury sold more bills: 23.4% of its debt outstanding in the market by November 2026. Scott Bessent had called that stimulus in June 2024, before the job was his.',
        src: 'Bills as a share of marketable debt outstanding, October 2026: as stored at the guide’s step 11 (there worded as “of the debt it sells”; it is a share of the debt outstanding). Scott Bessent, remarks at the Manhattan Institute (6 Jun 2024).' },
      { k: '0-7', tab: 'The repo backstop', mk: 'Repo', when: 'December 2025', desk: 'The Federal Reserve',
        brief: [
          { f: 2, e: [66, 1], tag: 'n', cue: [['The bills', [1]], ['parked at the Fed', [66]]], s: 'The bills were paid for with cash the money funds had parked at the Fed. That cash is spent.' },
          { f: 1, e: [67, 7, 62], tag: 'n', cue: [['Your Treasury’s own account', [67]], ['the Fed shrank its books', [7]], ['less to lend each night', [62]]], s: 'Your Treasury’s own account took $1tn more, and the Fed shrank its books until 1 December 2025. The banks have less to lend each night, so a night’s money costs more.' }
        ],
        ticket: { say: 'Strictly, this one is the Fed’s to sign. I have brought it to you all the same, Mr President.',
          h: 'Banks are running short of cash',
          lede: 'Every night banks, funds and dealers borrow cash against Treasuries: {{repo|repo}}, about $12.6tn of loans at any time. The spare cash is gone, and the price of a night’s loan keeps breaking above the Fed’s ceiling.',
          figs: [
            ['under $3tn', 'bank reserves, the cash banks keep at the Fed · October 2025', 'Fed H.4.1 via Bloomberg (23 Oct 2025).'],
            ['$50.35bn', 'the record night at the Fed’s {{srf|standing repo}}, 31 October 2025. Its $500bn limit was never reached', 'As stored at this decision (TBAC minutes, 4 Nov 2025; Reuters via StreetInsider, 29 Dec 2025). Links not stored.'],
            ['$2.1tn', 'mortgage bonds held by the Fed · 24 September 2025. From 1 December, what is repaid on them goes into bills: same total, different door', 'Federal Reserve, “Federal Reserve Balance Sheet Developments” (November 2025): agency mortgage-backed securities, $2,099bn on 24 Sep 2025. Into bills from 1 Dec 2025: FOMC implementation note of 29 Oct 2025 (federalreserve.gov, release monetary20251029a1).']
          ],
          a: { t: 'Hold the line', p: 'Change nothing and create nothing. The market finds the price of a night’s cash itself, and funds that cannot pay it sell bonds.', wl: 'Who pays', w: 'funds on borrowed money, then your bond market', m: ['dearer overnight cash', 'funds forced to sell bonds', 'higher long-term rates'], fig: [0, 1],
            sig: 'We do nothing, then. The market will let us know what it thinks.' },
          b: { t: 'Open the tap', p: 'The Fed lends overnight to anyone with Treasuries to pledge, with no overall limit, and buys bills with reserves it creates. New money; officially, a technical step.', wl: 'Who gains', w: 'banks, dealers, funds on borrowed money', m: ['new reserves, called technical', 'cash for the banks to lend', 'cheap funding for the funds'], fig: [0, 2],
            sig: 'The tap, then. They will call it reserve management. I should let them.' } },
        real: 'b',
        ans: {
          a: [
            { e: [67], s: 'The banks’ cash keeps draining into your Treasury’s account.' },
            { n: ['FED', 'MTG', 'MMF', 'BNK'], s: 'The Fed’s mortgage money still goes into bills, Mr President. That moves cash from one door to another. It adds none.' },
            { e: [62], s: 'A night’s money gets dearer, and the funds live on it.' },
            { e: [29, 61], fl: { MOV: '▲' }, s: 'Those who cannot pay sell bonds. Into your market.' },
            { e: [10, 56, 41], fl: { Y10: '▲', MTG: '▲' }, f: 4, s: 'Long-term rates jump, and everything priced off them.' }
          ],
          b: [
            { e: [7], s: 'The Fed buys bills and pays with reserves it creates: about $40bn a month at first. New money, Mr President. Officially it is technical, and no change of policy.' },
            { e: [6, 62], f: 3, s: 'The banks have cash to lend again, and the funds their overnight money. The market learns that we shall always be there. It borrows accordingly.' },
            { n: ['FED', 'MTG'], s: 'A second purse buys bills too: what homeowners repay on the Fed’s mortgage bonds. This one creates nothing. The Fed’s books stay the same size.' },
            { e: [1], n: ['MMF', 'BNK'], s: 'But the money comes back through bills: to money funds and dealers, not to the mortgage market, which must find other buyers. The homeowner repays either way; the Fed only chooses the door.' },
            { e: [12], f: 2, s: 'And while it buys bills, the Fed raises its rate: to 4.00%–4.25% on 9 December 2026, the second rise under Mr Warsh. It pays 4.15% on reserves from the 10th.',
              src: 'Federal Reserve, FOMC statement of 9 Dec 2026, approved 12 to 0 (federalreserve.gov, release monetary20261209a), and its implementation note: interest on reserve balances 4.15% from 10 Dec 2026. The first rise under Chair Warsh: 16 Sep 2026, as stored on the map.' },
            { e: [53], f: 3, s: 'The debt the public holds stands at 97% of GDP, Mr President. Every rise pays more to whoever holds the bills and the reserves.',
              src: 'Federal debt held by the public, 97.4% of GDP in the second quarter of 2026: FRED, series FYGFGDQ188S (Office of Management and Budget; St. Louis Fed), updated 28 Oct 2026.' }
          ] },
        rec: 'On 10 December 2025 the Fed lifted the limit on its standing repo and began buying bills with new reserves, about $40bn a month at first: “reserve management”. Its mortgage repayments go into bills too, since 1 December 2025. On 9 December 2026 it raised rates to 4.00%–4.25%.',
        src: 'Federal Reserve Bank of New York, statements of 10 Dec 2025 on standing overnight repo operations (newyorkfed.org/markets/opolicy/operating_policy_251210; the $500bn limit ended on 11 Dec 2025) and on reserve management purchases (operating_policy_251210a): about $40bn in the first month; the pace since, New York Fed, The Teller Window (31 Mar 2026). “No change of policy”: John Williams, New York Fed, speech of 7 Nov 2025 (newyorkfed.org/newsevents/speeches/2025/wil251107). Mortgage repayments into bills: New York Fed statement of 29 Oct 2025 (operating_policy_251029); about $15.4bn in the month from 15 Jan 2026 (New York Fed, Treasury securities operational details). The rate: Federal Reserve, FOMC statement of 9 Dec 2026, approved 12 to 0 (federalreserve.gov, release monetary20261209a).' },
      { k: '0-4', tab: 'The leverage rule', mk: 'Leverage', when: '2025', desk: 'The regulators',
        brief: [
          { f: 1, e: [2, 61, 63], tag: 'n', cue: [['funds in the Caymans', [61, 63]], ['borrowed money', [62]]], s: 'The long bonds went to funds in the Caymans, bought on borrowed money. About $1.85tn of them by the end of 2024.' },
          { f: 0, e: [62, 2, 8], tag: 'n', cue: [['lend them that money', [62]], ['every one of your auctions', [2]]], s: 'The dealer banks lend them that money, and must bid at every one of your auctions besides. They say they have run out of room.' }
        ],
        ticket: { say: 'The regulators’ paper, Mr President. The banks would like a little more room.',
          h: 'The banks that buy the debt are running out of room',
          lede: 'A few large banks, the {{dealer|primary dealers}}, bid at every auction and lend to the funds that buy the long bonds. Both take room on their books, and the {{eslr|leverage rule}} counts every Treasury in full.',
          figs: [
            ['≈$1.85tn', 'Treasuries held by hedge funds in the Cayman Islands · end of 2024, Fed staff estimate', 'Barth and others, Fed FEDS Notes, “The Cross-Border Trail of the Treasury Basis Trade” (15 Oct 2025).'],
            ['37%', 'of the new notes and bonds, net, taken by those funds · 2022 to 2024', 'Barth and others, Fed FEDS Notes (15 Oct 2025).'],
            ['$3.4tn', 'lent to hedge funds in repo, much of it by the dealers · June 2026', 'OFR Annual Report 2026 (Form PF, large hedge funds).']
          ],
          a: { t: 'Cut it', p: 'The largest banks need less capital against what they hold, so they can take more of the debt and lend more against it.', wl: 'Who gains', w: 'the largest banks, and the funds they lend to', m: ['auctions absorbed more easily', 'more lending to the funds', 'new deposits as banks buy bonds'], fig: [2],
            sig: 'Room it is. The banks will find a use for it.' },
          b: { t: 'Keep it', p: 'The rule stays as it is. The dealers keep their cushion, and their limits.', wl: 'Who carries it', w: 'the dealers, and your auctions', m: ['dealers stay full', 'tighter lending to the funds', 'bigger swings in a shock'], fig: [0, 1],
            sig: 'The cushion stays. So do the limits.' } },
        real: 'a',
        ans: {
          a: [
            { e: [8], s: 'The rule is eased. The largest banks need less capital against what they hold.' },
            { e: [2], s: 'Your auctions go down more easily.' },
            { e: [62], s: 'The same room lends to the funds, so they borrow more.' },
            { n: ['BNK', 'MMF'], f: 3, s: 'And a bank pays for a bond with a deposit it creates. New money, on somebody else’s books.' },
            { e: [8], n: ['FED', 'BNK'], f: 1, s: 'Then, on 10 December 2026, they came back. The Fed voted four to three to cut the surcharge on the largest banks as well. It takes effect in 2028.',
              src: 'The surcharge rule: Federal Reserve, press release of 10 Dec 2026 (federalreserve.gov, release bcreg20261210a), in force 1 Jan 2028, approved 4 to 3 (Hogan Lovells, “Federal Reserve finalizes recalibration of the GSIB surcharge”).' },
            { e: [8], n: ['REG', 'BNK'], f: 3, s: 'Governor Barr counts $33bn less in surcharges. And two of the banks, he says, now meet the leverage rule first. I expect they will be back, Mr President.',
              src: 'Governor Michael S. Barr, statement of 10 Dec 2026 (federalreserve.gov, barr-statement-20261210): “reduce capital surcharges by $33 billion”; the lower risk weights make “two bank holding companies bound by leverage requirements”.' }
          ],
          b: [
            { e: [2], s: 'The auctions keep growing, and the dealers stay full.' },
            { e: [62], s: 'They have less room to lend to the funds.' },
            { e: [29, 61], fl: { MOV: '▲' }, s: 'In the next shock, nobody takes the bonds.' },
            { e: [10, 56, 41], fl: { Y10: '▲', MTG: '▲' }, f: 4, s: 'Long-term rates jump, and the build-out pays more.' }
          ] },
        rec: 'The regulators cut it: a final rule of 25 November 2025, in force from 1 April 2026. The cut in the largest banks’ surcharge follows on 1 January 2028. The clearing-house rule of December 2023 was put back a year: to 31 December 2026 for cash trades, 30 June 2027 for repo.',
        src: 'The leverage rule: as stored at the guide’s step 21. The surcharge: Federal Reserve, press release of 10 Dec 2026 (federalreserve.gov, release bcreg20261210a). Clearing: Securities and Exchange Commission, Treasury clearing implementation (sec.gov/securities-topics/treasury-clearing-implementation), read 13 Dec 2026.' },
      { k: '0-6', tab: 'Long-term rates climb', mk: 'Long end', when: 'August 2026', desk: 'The Treasury',
        brief: [
          { f: 4, e: [56, 41], tag: 'n', s: 'The thirty-year reached 5.34% on 18 August 2026, Mr President. A nineteen-year high.' },
          { f: 1, e: [56, 58, 41, 29, 62], tag: 'n', cue: [['Your AI bonds', [56]], ['the data-centre loans', [13, 18]], ['the mortgages', [41]], ['sell when prices swing', [29, 62]]], s: 'Your AI bonds, the data-centre loans, the mortgages: all are priced off the long end. And much of it is held by funds who sell when prices swing.' }
        ],
        ticket: { say: 'The long end is getting away from us, Mr President. You may lean on it, or you may watch.',
          h: 'Long-term interest rates are climbing',
          lede: 'The 10-year rate is the benchmark for the build-out’s bonds, the loans behind its data centres, and mortgages. You still sell debt every week; what you sell, and whether you {{buyback|buy back}} old long bonds, is yours to decide.',
          figs: [
            ['5.34%', 'the 30-year Treasury rate on 18 August 2026, a 19-year high', 'Reuters (20 Aug 2026).'],
            ['4.68%', 'the 10-year rate, averaged over August 2026: a month’s average of a shorter bond, so below the 30-year’s one-day peak', 'FRED, DGS10: August 2026 average of daily values.'],
            ['≈$830bn', 'held in the {{basis|basis trade}} on overnight loans · September 2025', 'Monin, Fed FEDS Notes (22 Jun 2026).']
          ],
          a: { t: 'Buy back long bonds', p: 'You buy old long bonds back from investors, and pay with new short debt.', wl: 'Who gains', w: 'funds on borrowed money, and whoever holds long bonds', m: ['long bonds retired', 'more bills to pay for it', 'calmer bond prices'], fig: [0, 1],
            sig: 'We buy our own bonds back. Discreetly, with bills.' },
          b: { t: 'Leave the long end alone', p: 'You keep selling as planned, and the market prices the long bonds.', wl: 'Who pays', w: 'the build-out, and anyone with a mortgage', m: ['bond prices swing more', 'funds forced to sell', 'dearer AI bonds'], fig: [2],
            sig: 'We watch, then.' } },
        real: 'a',
        ans: {
          a: [
            { e: [11], s: 'Old long bonds leave private hands. The limit doubles from $2bn an operation to at least $4bn on 9 September 2026; on the 10th and the 24th it is set at $6bn.' },
            { n: ['TSY', 'MOV'], f: 3, s: 'Your Treasury’s stated reason, on 19 August 2026: “consistent strong sponsorship” from the market. The thirty-year had touched a nineteen-year high the day before. One admires the drafting.',
              src: 'U.S. Department of the Treasury, press release of 19 Aug 2026, “Treasury Announces Increased Sizes of Nominal Long-End Liquidity Support Buybacks Beginning September 9”. The 30-year’s high of 18 Aug 2026: as stored at this decision.' },
            { e: [10], fl: { MOV: '▼' }, s: 'Fewer long bonds to carry, calmer prices. The funds can borrow more against them.' },
            { e: [1], s: 'Paid for with new bills. Long bonds out, near-money in.' },
            { n: ['Y10'], fl: { Y10: '▲' }, f: 4, s: 'It does not always work, Mr President. Long-term rates kept climbing into October.' }
          ],
          b: [
            { n: ['MOV'], fl: { MOV: '▲' }, s: 'Bond prices begin to swing.' },
            { e: [29, 61], s: 'Funds on borrowed money sell.' },
            { e: [62], s: 'Their lenders pull back.' },
            { e: [56, 58, 54], fl: { Y10: '▲' }, f: 4, s: 'The build-out loses its market. And then we print anyway. We always do.' }
          ] },
        rec: 'The Treasury bought back more: from 9 September 2026 the limit rose from $2bn an operation to at least $4bn, and for the operations of 10 and 24 September it was set at $6bn. The 10-year rate still averaged 5.13% in October 2026.',
        src: 'The limit: U.S. Department of the Treasury, press release of 19 Aug 2026. The $6bn operations: the Treasury’s buyback schedule as reported by The Hill (9 Sep 2026); 24 Sep. The October average: as stored on the map (the line from the Treasury to bond volatility; the guide’s step 28).' }
    ],
    /* the secret money printer: earned when the fourth decision is signed, shown for one press, then it lives on the bar */
    printer: { f: 3, all: true, tag: 'n', s: 'Four signatures, Mr President: bills, reserves, room for the banks, buybacks. Together they print money, though nobody calls it that.', k: 'Secret money printer · unlocked', go: 'See how it prints',
      /* its reason, one sentence, on a second press under the same badge (EN-2b) */
      why: { f: 1, all: true, tag: 'n', s: 'It prints because your Treasury takes long bonds out of the market and issues bills while the Fed buys bills: seen as one balance sheet, that is the mix quantitative easing produces.' } },
    close: [
      { f: 1, all: true, tag: 'n', s: 'When the old buyers step back, we do not wait for the market to find new ones. We build them.' },
      /* the cliff (EN-2b): what lasts, what is contingent, and who cannot catch the long bond */
      { f: 0, e: [1, 7, 61, 62, 8], tag: 'n', cue: [['Reserves and bills', [1, 7]], ['the basis trade', [61]], ['the repo behind it', [62]], ['the eased leverage rule', [8]]], s: 'What we built is of two kinds, Mr President. Reserves and bills are durable. The leverage stacked on them is contingent: the basis trade, the repo behind it, the standing repo, the eased leverage rule.' },
      { f: 4, e: [1, 29, 10], n: ['MMF', 'Y10'], tag: 'n', cue: [['the long bond falls', [10]], ['the money funds', [1]]], s: 'And if the long bond falls, the money funds cannot catch it: their rule bars anything that runs past 397 days. There is your cliff.',
        src: 'Securities and Exchange Commission, Rule 2a-7 (17 CFR 270.2a-7(d)(1)): a money market fund may acquire no instrument with a remaining maturity of more than 397 calendar days, and its portfolio may average no more than 60. Read at ecfr.gov on 14 Dec 2026.' },
      { f: 0, rest: true, tag: 'n', s: 'So it is fragile, and you have seen where it breaks. That is no oversight, Mr President: the fragility is useful.' },
      { f: 3, all: true, thesis: true, tag: 'n', s: 'That is how your AI build-out is financed. The room is yours.' }
    ],

    /* ---------- the Treasury desk (19 Dec 2026): what T. Bill says outside the briefing. Final text since 29 Dec 2026. ----------
       idle: the desk with nothing open, by tab. node: one sentence the moment an actor or a gauge is pressed; {id} is that indicator's own value,
       read from the page when he speaks, so a figure here can never differ from the map's. Every other figure stands in the actor's own card
       (its description, its tiles or the line it gives), with its date and source there. dispatch: his word beside each page of an episode;
       the dated text beside it is the page's own and is not his. */
    idle: {
      plays: { f: 1, s: 'The room is yours, Mr President. Press any box on the board and I shall tell you what it is, or open a dispatch.' },
      levers: { f: 0, s: 'Every lever has a hand that pulls it. Pull one, Mr President, and watch who moves.' },
      done: { f: 2, s: 'That file is closed, Mr President. Another?' }
    },
    node: {
      CHP: [2, 'They fill the orders, Mr President: computers and parts at $601bn a year, and the dollars come home as savings.'],
      EXP: [0, 'They make what your shoppers buy, and they are paid in dollars, which is rather the point.'],
      OFF: [4, 'They hold {off}, Mr President, $166bn less than a year before. I have stopped expecting flowers.'],
      GOV: [3, 'Friends with something to lose: $550bn pledged from Tokyo, $350bn from Seoul. We call it partnership.'],
      SAV: [2, 'Other people’s pensions, Mr President. They buy your shares and your bonds, and they ask for very little.'],
      YEN: [1, 'The yen stands at {yen}. If it falls too far Tokyo sells Treasuries to save it, so on 31 July we bought yen together.'],
      DUA: [3, 'They keep your dollars on a telephone, without a US bank, and by law the tokens pay them nothing.'],
      CGR: [0, 'They wrote the law that makes every stablecoin issuer hold cash and short Treasuries. I sent a note of thanks.'],
      WH: [1, 'Your own house, Mr President. The tariffs, the export controls and the investment pledges all leave from here.'],
      TSY: [1, 'My department. Bills are {bills} of the debt in the market, and with the other hand we buy back long bonds.'],
      REG: [3, 'They cut the leverage rule for the largest banks from April 2026, and their surcharge from 2028. There is always room for one more Treasury.'],
      FED: [0, 'Independent, as everyone will tell you. The banks keep {res} with it, and when cash runs short it opens the tap.'],
      MMF: [2, 'They hold bills as if they were cash, Mr President. It is the kindest thing anyone does for this department.'],
      BNK: [3, 'They bid at your auctions, lend to the funds that buy the rest, and chair the committee that advises me on both.'],
      STB: [3, '{stb} of dollar tokens, backed mostly by bills and repo. The issuer keeps the yield; the holder keeps the token.'],
      CEN: [0, 'An address rather than an owner: the Treasuries booked here rose $248bn in a year, for clients who live elsewhere.'],
      HFD: [4, '{basis} of your bonds in the basis trade, carried on overnight money. Splendid buyers, until the night it is not renewed.'],
      INS: [0, 'Long money in search of yield. US life insurers held $85.2bn of AI-linked investments at the end of June 2026.'],
      PCR: [3, 'They pay for data centres off the platforms’ balance sheets. Out of sight is a financing technique, Mr President.'],
      Y10: [4, '{y10}, the close of 30 December. Every bond and loan behind the build-out is priced off it, and the mortgages besides.'],
      MOV: [1, 'The MOVE stands at {move}. When this needle jumps, the funds on borrowed money must sell, and what they sell is your bonds.'],
      MKM: [3, 'They trade your statements in milliseconds, Mr President, which is faster than anyone here can check them.'],
      HYP: [2, '{capex} of spending planned for 2026. Their own cash no longer covers it, which is where my department comes in.'],
      LAB: [0, 'They sign for the computers now, on contracts of several years. The revenue is expected to follow.'],
      SPX: [1, '{ai} of the S&P 500, Mr President. While it rises, the top tenth spend and the window for new shares stays open.'],
      ISS: [2, '{shr} of new shares in twelve months. The window is open while prices rise, and nobody asks me when it closes.'],
      BND: [2, '{bnd} of new bonds in twelve months, every one of them priced off your Treasury.'],
      CON: [0, 'Your shoppers, Mr President: {con} of the economy, and the customer of last resort for everyone else’s factories.'],
      TOP: [3, 'They own 88% of household stocks and do more than 45% of the spending. One keeps the market up, and they keep shopping.'],
      MTG: [4, '{mtg} on a thirty-year mortgage. This is where the long bond meets the voter.'],
      SVR: [4, 'They save {save} of their income. There is not much cushion in that chair, Mr President.'],
      FUEL: [4, 'Diesel at {diesel}, up 77% in a year: a tax, Mr President, and not even one of ours.'],
      OIL: [1, '{brent} a barrel, after a peak near $118 in late March. It reaches my ten-year sooner than it reaches the pump.'],
      HOR: [4, 'About a fifth of the world’s oil went through there, until 28 February 2026.'],
      PET: [3, 'For decades they sold us the oil and put the proceeds in our markets. An elegant arrangement, the petrodollar.'],
      ENG: [2, 'Emergency stocks, a waiver, a naval escort: what one reaches for when the price will not take instruction.'],
      INF: [0, '{pce} in the year to October. It is the one number on this board the Fed listens to before it listens to me.']
    },
    dispatch: {
      oil: [[4, 'The strait is shut, Mr President. The long end will hear of it by lunch.'], [1, 'We opened the reserves and looked away from some Russian cargoes. The price was not impressed.'], [3, 'One need not produce a barrel to move the price. A statement will do, if the machines are listening.'], [4, 'And here it reaches the pump, where everybody reads it.'], [4, 'Dearer oil, dearer money. The Fed raised, and the ten-year did the rest.'], [1, 'If the shopper stops, the dollars stop coming back. I should rather he did not stop.']],
      calm: [[4, 'Splendid buyers, until bond prices moved. Then the Fed bought what they threw out.'], [3, 'A tariff met the bond market, Mr President. The bond market was heard within the week.']],
      door: [[0, 'Two desks, one corridor. This one sells the bills, that one buys them.'], [3, 'One does keep meeting the same people, Mr President.'], [3, 'Mr Miran kept both chairs for four and a half months. Unpaid in one of them, naturally.'], [0, 'I should not call it coordination. I should call it a shared education.']],
      issue: [[2, 'When the cash runs short, one sells a little of the company. They sold rather a lot.'], [1, 'Shares or bonds, Mr President, both answer to my long end.']],
      yen: [[0, 'Tokyo may have two of the three. The currency is paying for the third.'], [2, 'We bought yen together. It is cheaper than watching them sell Treasuries.']],
      pledge: [[3, 'We raised the tariff, and they offered to invest. One hardly had to ask.'], [0, 'In the accounts, no. The accounts are very particular about this.'], [3, 'The accounts were never the point, Mr President.']]
    }
  };
})();

/* The Imperial Stack v2 · lines.js (round EN-1, 12 Dec 2026; handoff claude/handoffs/en-1-entrance-build-12-dec.md §0a and §2)
   EVERY NARRATOR'S LINE, AS DATA. One entry a tab: who speaks, the introduction (its beats), and the lines said outside it, keyed by
   step or object, each with an “unprompted” flag (true: said once by itself the first time the reader meets that step; false: only when
   the chip is pressed). A tab moves from a quiet narrator to a fully narrated one by adding lines here, not code (Elias, 12 Dec).
   A beat is one picture: { id, t (its title on the plate), pages: [{ s, tag, on, cue }] } and whatever its tab's stage reads (the order's:
   y, lay, cam, on, scene). A page is what one press shows; s is the text; tag says whose words they are ('v' Elias's sentence, unchanged,
   dashes included; 'vf' his, one typo fixed; 'n' a draft for him to rewrite); on: what the picture gains as the page starts; cue:
   [the words that name it, what the picture gains], fired when the typing reaches those words.
   {fig} in a Circuit line is that step's own figure (the card's, dated and sourced there), so no figure is typed twice.
   ALL COPY HERE IS A DRAFT unless tagged 'v' or 'vf'. Listed in full in claude/handoffs/en-1-report.md. */
(function () {
  'use strict';
  var X = window.ISX; if (!X) return;
  var MAX = { id: 'max', name: 'Max Moat', mono: 'M', img: '/imperial-stack/story/img/max-2.jpg' };
  /* Elias tells the order in the dashboard's own hand, not the story's device (his word, 12 Dec): skin 'oval' is a caption in the orrery's
     materials (v2/narrator.css). His four line portraits are one sheet: 0 at rest, 1 a raised brow, 2 reading (a quotation), 3 a knowing smile. */
  var ELIAS = { id: 'elias', name: 'Elias Rutten', mono: 'ER', skin: 'lens', faces: { src: '/imperial-stack/v2/narr/elias-holo.webp', n: 4, holo: true } };

  X.LINES = {
    /* ================= THE CIRCUIT · Max Moat: four beats, then the chip; each step's line once, unprompted, on its first visit ================= */
    map: {
      who: MAX, n: '01', tab: 'The Circuit', chip: '<b>Max</b> · ask me', end: 'Start the loop',
      intro: [
        { id: 'globe', t: 'Introduction', pages: [
          { s: 'My dashboard. Same loop as the story, no chaperone.', tag: 'n', cue: [['Same loop', 'same']] }] },
        { id: 'rent', t: 'Where it starts', pages: [
          { s: 'It starts where it always starts: the world pays rent to my platforms. {fig1} a year.', tag: 'n', cue: [['pays rent', 'rent']] },
          { s: 'The globe is live. Drag it; click a country for its figures. Each colour is a flow, and the thicker the arc, the more money it carries.', tag: 'n', on: ['legend'] }] },
        { id: 'loop', t: 'The whole loop', pages: [
          { s: 'Then it goes round: orders, machines, chips, surpluses, and back into my shares.', tag: 'n', cue: [['it goes round', 'loop']] },
          { s: 'Six figures across the top keep score. Every one has a date and a source. I insisted.', tag: 'n', cue: [['Six figures', 'figures']] }] },
        { id: 'route', t: 'Your turn', next: 'Start the loop', pages: [
          { s: 'This card tells the story; the bar under it is the route. Ten steps, five acts.', tag: 'n', cue: [['This card', 'card'], ['the bar under it', 'route']] },
          { s: 'The tabs at the top show the same machine from its other sides. Start here: press Next and watch where the money goes. I will be in the corner.', tag: 'n', cue: [['The tabs', 'tabs']] }] }
      ],
      /* one line a step, keyed by the step's key (STEPS in the page); said once, unprompted, on the reader's first visit to the step */
      steps: {
        all: { s: 'The whole loop at once. Foreigners hold {fig} of American shares, mine among them; that is what the dollar leans on now. Press a step and I will walk you round.', unprompted: false },
        rent: { s: 'Rent. The world pays my platforms {fig} a year for search, ads, cloud and card payments. I do not make things. I own the place where things happen.', unprompted: true },
        capex: { s: 'Then we spend it: {fig} planned for 2026, by four of us. Most of it leaves the country as orders for my friends in Asia.', unprompted: true },
        inputs: { s: 'The machines that make the chips come from a handful of allies. Even China bought {fig} of them in 2025. Awkward.', unprompted: true },
        chips: { s: 'Chips travel before they reach me. {fig} of them went from Taiwan into China alone in 2025.', unprompted: true },
        asm: { s: 'And here they land, as finished machines. From Taiwan alone America imported {fig} of computers and parts in 2025.', unprompted: true },
        surplus: { s: 'My suppliers save what I pay them. America’s current account in 2025: {fig}. Their surpluses are the other side of that number.', unprompted: true },
        recycle: { s: 'And the savings come home to my share price. {fig} of the American shares held abroad are booked in fund and custody centres. Nobody asks whose.', unprompted: true },
        gap: { s: 'Foreign central banks’ Treasuries: {fig} in a year. So Washington found other buyers for its debt. It is good to have friends.', unprompted: true },
        asset: { s: 'Liquidity lifts the market, and the market carries the shops. American households are worth {fig}. On paper. It is very good paper.', unprompted: true },
        loop: { s: 'With valuations like these, money is cheap: four of us sold {fig} of bonds in 2026 by early July. Back to step two.', unprompted: true }
      },
      none: { s: 'Nothing to add here. The card says it better than I would, and it has the sources.' }
    },

    /* ================= THE ORDER · Elias Rutten, in his own words: 22 beats (his essays' sentences; two new beats on Britain's decline) =================
       The stage reads: y (the year the beat starts in; 0: before the picture's data, a drawn scene), lay (the flow layer), cam, scene ('gb'
       the British order, drawn in sepia and marked as an illustration; 'cw' the two camps; '' the stage itself), on (what stands when the
       beat starts). Cue words that start with a capital and a colon are orders to the stage: Y:2007 (the years glide there), L:clear (the
       layer), C:cn (the camera). Everything else is a part of the picture (v2/stage8.js names them). */
    profit: {
      who: ELIAS, n: '03', tab: 'The order', chip: '<b>Elias Rutten</b> · the introduction', end: 'Play the years',
      /* the timeline under the caption: an event unlocks when the telling reaches its beat. [beat id, date as shown, name]. A data beat's
         date is the picture's own year at that beat; the drawn scenes carry the dates their lines give (1913, 1932, 1944, 1991) */
      time: [['britain', '1800s', 'Britain’s order'], ['rivals', '1913', 'The rivals catch up'], ['late', '1932', 'Imperial preference'], ['y1944', '1944', 'Bretton Woods'],
        ['two', 'Cold War', 'Two camps'], ['y1991', '1991', 'The Soviet Union ends'], ['market', '1995', 'One world market'], ['billion', '2001', 'Three billion workers'],
        ['trips', '2007', 'Rents and recycling'], ['manager', '2012', 'Manager and producer'], ['west', '2016', 'The gains divide'], ['moscow', '2021', 'Moscow and Beijing move'],
        ['crisis', '2023', 'Stability ends'], ['interregnum', '2026', 'The interregnum']],
      intro: [
        /* --- Act 0 · the first model --- */
        { id: 'britain', t: 'Britain', y: 0, scene: 'gb', on: ['gbSun'], pages: [
          { s: 'In the nineteenth century, Britain opened its market to the world.', tag: 'v', cue: [['opened its market', 'gbRing']] },
          { s: 'It bought cheap food and raw materials and sold its manufactures, and the City of London lent the world money to build railways, mines and ports.', tag: 'v', cue: [['bought cheap food', 'gbIn'], ['sold its manufactures', 'gbOut'], ['the City of London lent', 'gbLoan']] }] },
        { id: 'machine', t: 'Two halves of one machine', y: 0, scene: 'gb', on: ['gbSun', 'gbRing', 'gbIn', 'gbOut', 'gbLoan'], pages: [
          { s: 'Free trade and lending were two halves of one machine: countries that borrowed in London could only pay back because they could sell to Britain: the open market was the guarantee on the loans.', tag: 'v', cue: [['two halves of one machine', 'gbLoop'], ['the open market was the guarantee', 'gbPulse']] }] },
        { id: 'rivals', t: 'The challengers', y: 0, scene: 'gb', on: ['gbSun', 'gbRing', 'gbLoop'], pages: [
          { s: 'The order Britain kept gave everyone else the conditions to catch up.', tag: 'n' },
          { s: 'Behind its open markets and its loans, Germany, the United States and Japan built industries of their own; by 1913 Germany and the United States each made more steel than Britain.', tag: 'n', cue: [['Germany, the United States and Japan', 'gbRiv'], ['more steel than Britain', 'gbSteel']] }] },
        { id: 'late', t: 'A late hegemon', y: 0, scene: 'gb', on: ['gbSun', 'gbRing', 'gbLoop', 'gbRiv'], pages: [
          { s: 'Overtaken in production, Britain leaned on what it still commanded: finance. The City’s golden years came after the factories had lost their lead.', tag: 'n', cue: [['finance', 'gbFin']] },
          { s: 'And when the balance had tipped far enough, Britain turned from consent to coercion. It stopped keeping the order open and fenced it in: imperial preference in trade, the sterling area in money.', tag: 'n', on: ['gbFin'], cue: [['fenced it in', 'gbFence'], ['imperial preference', 'gbPref'], ['the sterling area', 'gbSter']] }] },
        { id: 'y1944', t: '1944', y: 0, scene: 'cw', on: ['us'], cam: 'us', pages: [
          { s: 'America built something similar after 1944 at Bretton Woods and completed it in 1995 with the World Trade Organization.', tag: 'v', cue: [['after 1944', 'cw44']] },
          { s: 'In between, for almost half a century, half the world stayed outside it.', tag: 'n', cue: [['half the world stayed outside', 'cwPole', 'C:all']] }] },
        /* --- Act I · two worlds, then one --- */
        { id: 'two', t: 'Two worlds', y: 0, scene: 'cw', on: ['us', 'cwPole'], cam: 'all', pages: [
          { s: 'Washington led one camp and Moscow the other, and every other capital was asked which side it was on.', tag: 'n', cue: [['Washington led one camp', 'al', 'alp'], ['Moscow the other', 'cwBloc']] }] },
        { id: 'y1991', t: '1991', y: 0, scene: 'cw', on: ['us', 'al', 'alp', 'cwPole', 'cwBloc'], cam: 'all', pages: [
          { s: 'The Western liberal world order carried within its victory of 1991 the formula for its own dissolution.', tag: 'v', cue: [['its victory of 1991', 'cwGone']] }] },
        { id: 'history', t: 'The end of history', y: 0, scene: 'cw', on: ['us', 'al', 'alp', 'cwPole', 'cwBloc', 'cwGone'], cam: 'al', pages: [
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
          { s: 'It was Britain’s machine again, at a scale Britain never reached: not goods against loans between an empire and its suppliers, but production itself, taken apart and spread across the whole world.', face: 1, tag: 'n', on: ['arrow', 'fx'], cue: [['Britain’s machine again', 'ghost'], ['production itself', 'rn3', 'nm3']] }] },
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
        { id: 'interregnum', t: 'The interregnum', y: 2026, lay: 'earn', scene: '', on: ['full', 'names', 'pilAll', 'pilBr3', 'pilH', 'a2016', 'a2026', 'curt', 'lane'], cam: 'all', next: 'Play the years', pages: [
          { s: '“The crisis consists precisely in the fact that the old is dying and the new cannot yet be born; in this interregnum a great variety of morbid symptoms appear.”', face: 2, tag: 'v', cue: [['morbid symptoms', 'lists']] },
          { s: 'Like in Gramsci’s time, we are currently not in a “new world order” as many like to wishfully think, we are in an interregnum.', tag: 'v', on: ['lists'], cue: [['we are in an interregnum', 'fx']] },
          { s: 'From here the years are yours: press play, or drag them.', face: 3, tag: 'n', on: ['lists', 'fx'], cue: [['press play', 'hand']] }] }
      ],
      /* the chip: the introduction's beat that belongs to the chapter the reader is in (the stage's chapters, by id) */
      steps: { wto: 'pyramid', why: 'again', joins: 'billion', paper: 'recycle', own: 'china', squeeze: 'west', poles: 'crisis', now: 'interregnum', pp: 'manager', cl: 'recycle' },
      /* the dated facts and the sources of the introduction; shown under “Sources of the introduction” in chapter 1's “Read” */
      src: [
        'The British order is drawn, not measured: an illustration (the picture’s figures begin in 1995). The reading of Britain’s late turn to finance and then to a closed bloc follows Giovanni Arrighi, The Long Twentieth Century (1994).',
        'Steel in 1913: the United Kingdom 7.7 million tons, Germany 17.3 million (Board of Trade figures, written answer, House of Commons, 5 March 1924, Hansard); the United States about 31 million tons (link not stored).',
        'Britain left the gold standard on 21 September 1931; the sterling area formed round the currencies that stayed pegged to the pound. Imperial preference: the Ottawa agreements, British Empire Economic Conference, 21 July to 20 August 1932.',
        'Bretton Woods conference, July 1944. The World Trade Organization and the TRIPS agreement: in force 1 January 1995 (Marrakesh Agreement).',
        'The Soviet Union dissolved on 26 December 1991 (Supreme Soviet, Declaration 142-N). The camps drawn: the allies lit are NATO’s members of 1991 and the treaty allies of the Pacific that stand on the picture; the Soviet Union, China and Vietnam are drawn in.',
        '“Neocolonial hubris”, Abraham Newman: link not stored. Francis Fukuyama, “The End of History?”, The National Interest, summer 1989; the book, 1992.',
        'The world’s labour force: about 1.46 billion workers before China, India and the former Soviet bloc joined the world economy, about 2.93 billion after (Richard Freeman, “The Great Doubling”, 2006).',
        'The iPhone: Apple kept about 58% of the sales price of an iPhone 4; labour in China 1.8% (Kraemer, Linden and Dedrick, “Capturing Value in Global Networks: Apple’s iPad and iPhone”, July 2011).',
        'The storming of the Capitol: 6 January 2021. Xi Jinping to Vladimir Putin, Moscow, 21 March 2023 (filmed; the wording differs by translation).',
        'Antonio Gramsci, Prison Notebooks, Notebook 3, §34 (1930); Selections from the Prison Notebooks, ed. Hoare and Nowell Smith, 1971, p. 276.',
        'The pillars and the royalty line are illustrations: they carry no figure.'
      ]
    }
  };
})();

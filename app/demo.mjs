import { rove } from './rove.mjs'
export const demo = {
  brief: {
    product: 'Rove',
    description:
      'Fictional field guide. A pocket deck of 24 walking loops in Bristol. Each card has a street map on one side and a small observation exercise on the reverse.',
    audience: 'Locals with an hour between plans',
    constraints: 'Keep the name Rove. Sell from independent bookshops. No app or subscription.',
  },
  steps: [
    {
      audience:
        'A Bristol resident has 45 minutes before meeting a friend. They want to go somewhere new without spending half the time planning.',
      alternatives:
        'A familiar lap is predictable. A map app covers more streets. A guided tour offers company. Rove competes when choosing the walk is the hard part.',
      evidence:
        'The format, city and number of routes come from the fictional brief. The planning friction is a hypothesis.',
      questions:
        'Tell me about the last spare hour you had in town. Where did you go? If discovery matters less than certainty of return, lead with the loop map.',
      segments:
        'Start with residents browsing at the till who want a new loop near home. A runner tracking pace needs reliable terrain data and live timing instead.',
    },
    {
      position:
        'For locals between plans, Rove makes an unfamiliar walk as easy to choose as the usual lap.',
      promise: 'See a new side of town and finish where you started.',
      proof:
        'One loop per card limits decisions. A printed map keeps the phone in your pocket. A prompt gives you a reason to look up. Street conditions can change.',
      principles:
        'Show the return point first. Put the whole route on one face. Leave room for a pencil note.',
      avoid:
        'Avoid wilderness imagery, speed rankings and guaranteed walking times. This is a city deck for discovery.',
      messages:
        'Reader — A loop starts where you are. Pick a card with a familiar landmark.\nGift buyer — Give someone a different way home. Try the first card together.\nBookseller — Put the sample card by the door. Let shoppers try a short loop before they buy.',
    },
    {
      name: 'Rove',
      story: 'Rhymes with cove. A short verb with enough room for an unplanned detour.',
      options: 'Keep Rove. Use city names for editions and landmarks for individual routes.',
      screen:
        'Common English word. Check UK marks, maps, publishing, handles and retail search before release.',
      architecture:
        'Rove / Bristol / 01 The Red Door. Future editions follow the same city and card numbering.',
    },
    {
      one: 'Street cuts — A folded line doubles back to its start. “Take the long way back.” Black grotesk on orange stock. A route number anchors each corner. High shelf visibility, possible wayfinding confusion.',
      two: 'Field notes — “What did you miss yesterday?” Pencil drawings on cream, narrow serif captions and open margins. Intimate, slower to produce.',
      three:
        'City clock — “An hour of your own.” Cobalt circular grids, monospaced times, gloss laminate. Clear on a counter, too close to fitness tracking.',
      boardOne:
        'Street cuts | Take the long way back. | Arial | #181911 | #faf4df | #ff572c | Fold',
      boardTwo:
        'Field notes | What did you miss yesterday? | Georgia | #412519 | #fff3dd | #865c48 | Bloom',
      boardThree:
        'City clock | An hour of your own. | Courier New | #172340 | #e3efff | #1551c8 | Orbit',
      pick: 'one',
      rationale:
        'Street cuts makes the loop visible at a glance and survives a one-colour print run. Keep municipal signs out of the artwork.',
    },
    {
      line: 'Take the long way back.',
      pitch:
        'Pick a card and follow a loop through Bristol. Turn it over for one thing to look for along the way.',
      voice: 'Start with a verb. Name a visible object. Give one invitation at a time.',
      lexicon:
        '“Look for a painted door” beats “discover hidden gems”. Replace “complete the challenge” with “try another street”.',
      moments:
        'Welcome — Pick a loop.\nDelay — Your deck leaves on Friday.\nSupport — Which street did you reach?\nThank you — Tell us what you spotted.',
      manifesto:
        'A street gets shorter each time you walk it. You stop seeing the tiles above the shops, the drainpipes, the names cut into stone. Take a different turn today. Give the street its length back.',
    },
    {
      mark: 'M4 26 L34 7 L66 25 L96 6 V74 L66 93 L34 75 L4 94 Z M18 34 V68 L34 58 L66 76 L82 66 V32 L66 42 L34 24 Z',
      symbol:
        'A folded street map drawn as a continuous loop. Leave one panel of space around it. Start at 24 px. Keep the centre open and never skew the folds.',
      ink: '#181911',
      paper: '#faf4df',
      accent: '#ff572c',
      secondary: '#dfed80',
      neutral: '#c4c0ae',
      display: 'Arial',
      body: 'Georgia',
      type: 'Bold 64/62 titles with tight spacing. Set notes at 18/26 in Georgia, falling back to serif. Numbers align left.',
      color:
        'Cream holds the map. Orange covers the box. Lime flags the reverse. Use dark ink for all small print.',
      layout:
        'Six columns on a card, twelve on desktop. Use an 8 px spacing scale. Collapse to one map above the notes on mobile. Square corners and solid arrows.',
    },
    {
      concept: 'Repeat the two diagonal folds in crops, page divisions and route markers.',
      shoot:
        'Street-level 35 mm photographs in late afternoon side light. Look across a corner. Keep the nearest sign just outside the frame.',
      hero: 'Wide editorial photograph of a hand holding a blank vermilion folded card at a Bristol street corner, warm limestone walls, oblique shadow, negative space to left, no lettering.',
      detail:
        'Vertical close view of a thumb turning an uncoated orange card, pale lime reverse, visible paper fibres, natural daylight, no type.',
      motion: 'Unfold once over 240 ms. Show the final state immediately with reduced motion.',
      rights:
        'Commission original street photography. Confirm releases, map rights and route permissions. The example contains no photographs.',
      illustration:
        'M4 27 L34 9 L65 25 L96 7 V72 L65 91 L34 75 L4 94 Z | M10 31 L34 17 V68 L10 82 Z M65 33 L90 18 V68 L65 83 Z | M14 50 L30 39 L48 49 L78 32 V39 L49 57 L30 47 L14 58 Z M44 65 H51 V72 H44 Z',
      alt: 'A folded street map with bright outer panels and a white route across the folds.',
    },
    {
      headline: 'Where can you get to before tea?',
      intro: '24 pocket walks through Bristol. Each one brings you back to the start.',
      cta: 'Explore the deck',
      sections:
        'Pick a corner\nStart with a landmark you know.\n\nFollow the fold\nEach card holds a complete loop on one side.\n\nTurn it over\nFind a question to carry down the next street.',
      touchpoint:
        'Box front — Rove / Bristol / 24 walks. Place the loop across the lower two thirds. Inside lid — Take one card. Leave the rest at home.',
      social:
        'How many different reds can you find on one street? Take a loop with Rove. Pair with a triptych of painted doors.',
      subject: 'A different turn through Bristol',
      email:
        'Hello Bristol,\n\nWe made a box of 24 ways to spend a spare hour. Each walk starts and finishes in the same place. Along the way, a small question invites you to look again.\n\nExplore the deck and pick your first loop.\n\nRove',
      featureOne: 'Pick a corner | Start with a landmark you know.',
      featureTwo: 'Follow the fold | Each card holds a complete loop on one side.',
      featureThree: 'Turn it over | Find a question to carry down the next street.',
      campaign:
        'Take the long way back | How many reds on one street? | A different turn before tea',
      onboarding:
        'Pick a familiar corner. | Follow the printed loop. | Flip the card for a question.',
    },
    {
      idea: 'One street, three reds. Invite bookshop visitors to spot three shades on a nearby loop.',
      calendar:
        'Week before — Retail lead places sample cards.\nLaunch — Host leads the first walk.\nWeek after — Editor shares permissioned observations in the shop window.',
      experiments:
        'Alternate display fronts by day for two weeks. Keep the route-first front if scans per visitor rise 15%. Compare two subject lines across equal opt-in groups and require a 10% lift in click rate. Treat low counts as inconclusive.',
      metrics:
        'Track decks sold per 100 sample cards taken using till counts and daily stock checks. Log route complaints separately.',
      operations:
        'Editor owns copy, cartographer verifies each loop, designer archives numbered print proofs. Recheck after street closures.',
      schedule:
        'Day -7 | Retail | Shop | Place a sample | Number of trials\nDay -2 | Editor | Routes | Walk the sample | Closures noted\nDay 0 | Host | Street | First walk | Participants\nDay 3 | Retail | Counter | Restock cards | Sales per trial\nDay 7 | Editorial | Window | Share observations | Repeat visits',
    },
    {
      verdict: 'Ready for concept review. Route details and name clearance remain open.',
      distinctiveness:
        'A rival walking guide could use the headline. The one-card loop and observation prompt give the box its signature.',
      consistency: 'The fold, the loop and the short instructions agree. Keep times approximate.',
      production:
        'Check every route in person, include surface and step information, test the mark on actual stock and verify naming rights.',
      edits:
        'Before printing, replace any fixed walking time with measured distance and an indicative range. Add a revision date to the map face.',
    },
  ],
  agency: {
    ...rove,
    market: {
      alternatives:
        'Familiar walk | Easy choice | Little novelty | Hypothesis\nPhone maps | Many options | Too much planning | Hypothesis\nGuided walk | Company | Fixed schedule | Hypothesis',
      customers:
        'Resident | Spare hour | Too many options | Will I get back in time? | Hypothesis\nGift buyer | A birthday | Generic souvenirs | Is it for locals? | Hypothesis',
      gap: 'Put the observation exercise on the back of a map. The prompt gives residents a reason to walk a street they already know.',
      claims:
        'S1 supports the number of cards and the printed format. Field-check distances and access before promising journey times.',
      interview:
        'Ask buyers for their last route. How did they choose it? What felt unfamiliar? Where did they stop? What surprised them? If planning was easy for four of five, test gifting as the lead.',
      references:
        'S1 and S2 are fictional product data. No real customer research has been conducted.',
    },
    form: {
      board: 'Street cuts | Take the long way back. | Arial | #181911 | #faf4df | #ff572c | Fold',
      mark: 'M4 26 L34 7 L66 25 L96 6 V74 L66 93 L34 75 L4 94 Z M18 34 V68 L34 58 L66 76 L82 66 V32 L66 42 L34 24 Z',
      idea: 'Street cuts — A folded line doubles back to its start. “Take the long way back.” Black grotesk on orange stock. A route number anchors each corner. High shelf visibility, possible wayfinding confusion.',
      copy: 'Take the long way back.',
      risk: 'Can compete with client work.',
      trial: 'Test recognition at tab size.',
    },
    story: {
      board:
        'Field notes | What did you miss yesterday? | Georgia | #412519 | #fff3dd | #865c48 | Bloom',
      mark: 'M50 49 C10 50 8 4 32 6 Q50 9 50 49 Z M51 50 C50 10 96 8 94 32 Q91 50 51 50 Z M50 51 C90 50 92 96 68 94 Q50 91 50 51 Z M49 50 C50 90 4 92 6 68 Q9 50 49 50 Z',
      idea: 'Field notes — “What did you miss yesterday?” Pencil drawings on cream, narrow serif captions and open margins. Intimate, slower to produce.',
      copy: 'Take the long way back.',
      risk: 'Relies on consistent art direction.',
      trial: 'Try a one-colour print proof.',
    },
    culture: {
      board:
        'City clock | An hour of your own. | Courier New | #172340 | #e3efff | #1551c8 | Orbit',
      mark: 'M50 3 C77 3 97 23 97 50 C97 77 77 97 50 97 C23 97 3 77 3 50 C3 23 23 3 50 3 Z M50 17 C94 17 94 83 50 83 C6 83 6 17 50 17 Z M45 23 H55 V48 L73 58 L67 68 L45 54 Z',
      idea: 'City clock — “An hour of your own.” Cobalt circular grids, monospaced times, gloss laminate. Clear on a counter, too close to fitness tracking.',
      copy: 'Take the long way back.',
      risk: 'May feel too technical.',
      trial: 'Compare shelf visibility at three metres.',
    },
    jury: {
      scores: '9|9|9|9\n8|9|7|7\n7|8|9|8',
      critique:
        'Street cuts makes the loop visible at a glance and survives a one-colour print run. Keep municipal signs out of the artwork.',
      safeguards: 'Leave the return point visible on both faces.',
    },
    packaging: {
      face: '24 walks through Bristol',
      side: 'Bristol / Edition 01',
      back: 'Pick a street, trace the loop, and find one detail you have never spotted before.',
      insert: 'Choose a landmark you know. Start with one card.',
      finish:
        'Uncoated stock with an aqueous coating on the sleeve. Proof folds on a full-size blank.',
      proof: 'Confirm deck depth and route revision dates with the printer.',
    },
    web: {
      layout: 'poster',
      about:
        'A street gets shorter each time you walk it. You stop seeing the tiles above the shops, the drainpipes, the names cut into stone. Take a different turn today. Give the street its length back.',
      faq: 'Where are the walks? | The first deck covers Bristol.\nDo I need a phone? | Each printed card includes a map.\nHow many walks are included? | One deck contains 24 cards.\nWhere does each walk end? | Follow the loop back to your starting point.',
      seo: '24 pocket walks through Bristol. Each one brings you back to the start.',
      signup: 'Take the long way back.',
      success: 'Keep a card in your pocket for the next free afternoon.',
    },
    cycle: {
      name: 'Bristol in colour',
      objective: 'Encourage shoppers to try one route and tell the bookshop about it.',
      plan: 'Window | How many reds? | Pick a card and take a street you think you know. Look for three different reds. | Take a loop | Cards taken\nSocial | Look above the shopfront | A painted tile, a chimney, a faded sign. What colour is hiding above your regular walk? | Share a colour | Replies\nEmail | A turn before tea | Meet a friend at a familiar corner and see where a card takes you. | Pick a corner | Clicks\nBookshop | Bring back a colour | Add the name of a colour you spotted to the window display. Bring the street name too. | Visit the shop | Notes received',
      experiment: 'Alternate a route display with the colour display. Count cards taken daily.',
      subject: 'What caught your eye?',
      email:
        'Tell us where you walked and which colour you brought back. We are building a new window display.',
    },
    sources: [
      {
        title: 'Product brief',
        notes:
          'Fictional field guide. A pocket deck of 24 walking loops in Bristol. Each card has a street map on one side and a small observation exercise on the reverse.',
        url: '',
      },
      {
        title: 'Creative constraints',
        notes: 'Keep the name Rove. Sell from independent bookshops. No app or subscription.',
        url: '',
      },
    ],
  },
}

// Sources: documentation.bloomreach.com/engagement/docs/segmentations,
// /engagement/docs/customer-filters, /engagement/docs/aggregates-and-running-aggregates (exists operator).
// Rendered on the real email preview (localhost:4477) on 2026-12-09, errors copied verbatim:
//   segmentations[s] with {% set s = "rfm" %}, segmentations["rfm"], segmentations["5f1c0ffee0ddba11c0ffee02"].
// No real segmentation exists in the test project, so no successful segmentation output is claimed.
(() => {
  const CUS = '#4f8a6b', SEG = '#c8932b', OK = '#3f8f5a', BAD = '#c2412d', TPL = '#7a5aa6';

  LESSONS['segmentations'] = {
    title: 'Segmentations',
    summary: 'Sort shop.example\'s customers into VIP, Regular and New, and see why tab order, "no value" and live references decide who ends up where.',
    minutes: 9, level: 'Intermediate',
    verified: 'Jinja errors rendered on the real Bloomreach email preview on 2026-12-09',
    learn: [
      'A segmentation is a set of customer filters, one per segment',
      'First matching segment wins, left to right',
      'Customers who match nothing get "no value"',
      'A saved segmentation becomes a customer attribute',
      'Filter templates are copies; segmentations are live',
      'segmentations["…"] in Jinja needs a literal ID',
    ],
    legend: [[CUS, 'customer'], [SEG, 'segmentation'], [OK, 'assigned'], [BAD, 'problem'], [TPL, 'template']],
    nodes: {
      maya: { x: 150, y: 90, kind: 'profile', icon: '👤', label: 'Maya' },
      tom: { x: 150, y: 270, kind: 'profile', icon: '🧑', label: 'Tom' },
      lena: { x: 150, y: 450, kind: 'profile', icon: '👩', label: 'Lena' },
      seg: { x: 500, y: 270, kind: 'engine', icon: '🗂️', label: 'Customer tier', sub: 'segmentation' },
      campaign: { x: 850, y: 120, kind: 'device', icon: '✉️', label: 'VIP campaign' },
      jinja: { x: 500, y: 130, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja' },
    },
    steps: [
      {
        label: 'The ask', tag: 'Setup', title: 'Three tiers for three customers',
        body: `<p>From the last lesson, every profile now has <code>total_spent</code> and <code>orders_total</code> aggregates.</p>
          <p>Marketing wants tiers: <b>VIP</b> (spent over €1,000) and <b>Regular</b> (2 or more orders). Maya spent €240 in 3 orders, Tom €1,250 in 9, and Lena just signed up.</p>`,
        callouts: [{ type: 'key', text: 'A segmentation divides <b>customers</b> into groups. To group events, use an event segmentation instead.' }],
        chips: [{ label: 'Customers', value: '3' }, { label: 'Segments', value: '0', tone: 'warn' }, { label: 'Tom', value: '?', tone: 'warn' }, { label: 'Lena', value: '?', tone: 'warn' }],
        nodes: { maya: { sub: '€240 · 3 orders' }, tom: { sub: '€1,250 · 9 orders' }, lena: { sub: '€0 · 0 orders' } },
        learned: 0,
      },
      {
        label: 'Tabs', tag: 'Solution', title: 'One tab per segment',
        body: `<p>Create it in <b>Analyses › Segmentations</b>. Each tab is a segment, and each segment is defined by <b>customer filters</b>.</p>
          <p>The analyst adds <b>Regular</b> first, then <b>VIP</b>.</p>`,
        callouts: [{ type: 'good', text: 'Customer filters can use attributes, including derived ones like aggregates and expressions, and funnels over the event history, joined with AND / OR.' }],
        changed: [['+', 'Tab 1 <code>Regular</code>: orders_total ≥ 2'], ['+', 'Tab 2 <code>VIP</code>: total_spent &gt; 1000']],
        chips: [{ label: 'Customers', value: '3' }, { label: 'Segments', value: '2', tone: 'ok' }, { label: 'Order', value: 'Regular, VIP' }, { label: 'Lena', value: '?', tone: 'warn' }],
        nodes: { maya: { sub: '€240 · 3 orders' }, tom: { sub: '€1,250 · 9 orders' }, lena: { sub: '€0 · 0 orders' }, seg: { badge: '2 tabs' } },
        cards: [{ x: 820, y: 270, w: 260, title: 'Tabs, left to right', lines: ['1. Regular: orders_total ≥ 2', '2. VIP: total_spent > 1000'] }],
        edges: [{ from: 'maya', to: 'seg', color: CUS }, { from: 'tom', to: 'seg', color: CUS }, { from: 'lena', to: 'seg', color: CUS }],
        learned: 1,
      },
      {
        label: 'Tom?', tag: 'Problem', title: 'Tom lands in Regular',
        body: `<p>Tom matches <b>both</b> segments: 9 orders and €1,250.</p>
          <p>A customer can only be in <b>one</b> segment of a segmentation. Bloomreach places them in the <b>first segment that matches, reading tabs left to right</b>. Regular is first, so your best customer never gets the VIP campaign.</p>`,
        callouts: [{ type: 'watch', text: 'Overlapping definitions are normal. Tab order is what decides, and it\'s easy to miss.' }],
        changed: [['-', 'Tom → Regular (should be VIP)']],
        chips: [{ label: 'Customers', value: '3' }, { label: 'VIP', value: '0', tone: 'bad' }, { label: 'Tom', value: 'Regular', tone: 'bad' }, { label: 'Lena', value: '?', tone: 'warn' }],
        nodes: { maya: { sub: '€240 · 3 orders', badge: 'Regular', badgeTone: 'ok' }, tom: { sub: '€1,250 · 9 orders', badge: 'Regular', badgeTone: 'bad', tone: 'bad' }, lena: { sub: '€0 · 0 orders' }, seg: { badge: 'Regular first', badgeTone: 'bad' } },
        cards: [{ x: 820, y: 270, w: 260, title: 'Tabs, left to right', tone: 'bad', lines: ['1. Regular ← Tom matches here first', '2. VIP (never reached by Tom)'] }],
        edges: [{ from: 'tom', to: 'seg', color: BAD, label: 'matches both' }],
        learned: 2,
      },
      {
        label: 'Reorder', tag: 'Solution', title: 'Most specific segment first',
        body: `<p>Move <b>VIP</b> to the first tab. Tom now matches VIP first and stops there. Maya still falls through to Regular.</p>
          <p>Rule of thumb: order tabs from <b>narrowest to broadest</b>.</p>`,
        callouts: [{ type: 'key', text: 'Read a segmentation like an if / elif chain: the first true condition wins.' }],
        changed: [['~', 'Tab order: VIP, Regular'], ['~', 'Tom Regular → VIP']],
        chips: [{ label: 'Customers', value: '3' }, { label: 'VIP', value: '1', tone: 'ok' }, { label: 'Tom', value: 'VIP', tone: 'ok' }, { label: 'Lena', value: '?', tone: 'warn' }],
        nodes: { maya: { sub: '€240 · 3 orders', badge: 'Regular', badgeTone: 'ok' }, tom: { sub: '€1,250 · 9 orders', badge: 'VIP', badgeTone: 'ok' }, lena: { sub: '€0 · 0 orders' }, seg: { badge: 'VIP first', badgeTone: 'ok' } },
        cards: [{ x: 820, y: 270, w: 260, title: 'Tabs, left to right', tone: 'ok', lines: ['1. VIP: total_spent > 1000', '2. Regular: orders_total ≥ 2'] }],
        edges: [{ from: 'tom', to: 'seg', color: OK, label: 'VIP' }, { from: 'maya', to: 'seg', color: OK, label: 'Regular' }],
        learned: 2,
      },
      {
        label: 'No value', tag: 'Problem', title: 'Lena matches nothing',
        body: `<p>Lena has no orders, so she matches neither tab. Customers outside every segment get <b>"no value"</b>.</p>
          <p>A welcome campaign aimed at "new customers" can't select her by tier, and a template that prints the tier prints nothing.</p>`,
        callouts: [{ type: 'watch', text: 'Check how many customers end up with "no value". It is often the biggest group.' }],
        changed: [['-', 'Lena: no value']],
        chips: [{ label: 'Customers', value: '3' }, { label: 'Assigned', value: '2 of 3', tone: 'warn' }, { label: 'Tom', value: 'VIP', tone: 'ok' }, { label: 'Lena', value: 'no value', tone: 'bad' }],
        nodes: { maya: { sub: '€240 · 3 orders', badge: 'Regular', badgeTone: 'ok' }, tom: { sub: '€1,250 · 9 orders', badge: 'VIP', badgeTone: 'ok' }, lena: { sub: '€0 · 0 orders', badge: 'no value', badgeTone: 'bad', tone: 'bad' }, seg: { badge: '2 tabs' } },
        edges: [{ from: 'lena', to: 'seg', color: BAD, label: 'no match', dashed: true }],
        learned: 3,
      },
      {
        label: 'New tab', tag: 'Solution', title: 'Give the leftovers a segment',
        body: `<p>Add a third tab, <b>New</b>, using an <code>exists › purchase</code> aggregate. It returns <code>0</code> for a customer who has never purchased.</p>
          <p>Lena now lands in New. Every customer you care about has a tier.</p>`,
        changed: [['+', 'Tab 3 <code>New</code>: exists › purchase = 0'], ['~', 'Lena no value → New']],
        chips: [{ label: 'Customers', value: '3' }, { label: 'Assigned', value: '3 of 3', tone: 'ok' }, { label: 'Segments', value: '3' }, { label: 'Lena', value: 'New', tone: 'ok' }],
        nodes: { maya: { sub: '€240 · 3 orders', badge: 'Regular', badgeTone: 'ok' }, tom: { sub: '€1,250 · 9 orders', badge: 'VIP', badgeTone: 'ok' }, lena: { sub: '€0 · 0 orders', badge: 'New', badgeTone: 'ok' }, seg: { badge: '3 tabs', badgeTone: 'ok' } },
        cards: [{ x: 820, y: 270, w: 260, title: 'Tabs, left to right', lines: ['1. VIP: total_spent > 1000', '2. Regular: orders_total ≥ 2', '3. New: exists › purchase = 0'] }],
        edges: [{ from: 'lena', to: 'seg', color: OK, label: 'New' }],
        learned: 3,
      },
      {
        label: 'Attribute', tag: 'Solution', title: 'The segmentation becomes an attribute',
        body: `<p>Saving the segmentation creates a <b>customer attribute</b>, <code>Customer tier</code>, with the values VIP, Regular and New.</p>
          <p>It shows on profiles and works anywhere you filter customers: a <b>campaign audience</b> ("Customer tier = VIP") or a <b>scenario condition</b>.</p>`,
        callouts: [
          { type: 'good', text: 'From the segmentation chart you can also show the customers in a segment or send a campaign to it.' },
          { type: 'watch', text: 'The <b>Movements</b> view (who moved between segments) needs event-based conditions. It doesn\'t work for segments built only on customer properties.' },
        ],
        changed: [['+', 'Customer attribute <code>Customer tier</code>'], ['+', 'Campaign audience: tier = VIP']],
        chips: [{ label: 'Tom', value: 'VIP', tone: 'ok' }, { label: 'Audience', value: '1 (Tom)', tone: 'ok' }, { label: 'Used in', value: 'campaign' }, { label: 'Lena', value: 'New', tone: 'ok' }],
        nodes: { maya: { sub: 'Customer tier: Regular' }, tom: { sub: 'Customer tier: VIP', badge: 'VIP', badgeTone: 'ok' }, lena: { sub: 'Customer tier: New' }, seg: { badge: 'saved', badgeTone: 'ok' }, campaign: { sub: 'audience: tier = VIP', badge: '1 recipient', badgeTone: 'ok' } },
        edges: [{ from: 'seg', to: 'campaign', color: SEG, label: 'tier = VIP' }, { from: 'tom', to: 'seg', color: OK }],
        learned: 4,
      },
      {
        label: 'Copies', tag: 'Problem', title: 'The threshold changes, the campaigns don\'t',
        body: `<p>A second team didn't use the segmentation. They saved "total_spent &gt; 1000" as a <b>customer filter template</b> and used it in three campaign audiences.</p>
          <p>VIP now starts at €1,500. Templates are <b>not a live reference</b>: updating one doesn't update the places it was already used. Those three campaigns still target €1,000+.</p>`,
        callouts: [{ type: 'watch', text: 'Filter templates are an assistant feature. Each use is a copy that you have to update by hand.' }],
        changed: [['~', 'VIP threshold €1,000 → €1,500'], ['-', '3 campaigns still use €1,000']],
        chips: [{ label: 'Threshold', value: '€1,500' }, { label: 'Campaigns updated', value: '0 of 3', tone: 'bad' }, { label: 'Source', value: 'copies', tone: 'bad' }, { label: 'Tom', value: 'VIP?', tone: 'warn' }],
        nodes: { tom: { sub: '€1,250 · 9 orders', badge: 'still targeted', badgeTone: 'bad', tone: 'warn' }, campaign: { label: '3 campaigns', sub: 'audience: total_spent > 1000<br>(copied template)', tone: 'bad', badge: 'stale', badgeTone: 'bad' } },
        cards: [{ id: 'tplf', x: 500, y: 300, w: 240, title: 'Filter template', lines: ['total_spent > 1500 (updated)', 'old copies: > 1000'] }],
        edges: [{ from: 'tplf', to: 'campaign', color: BAD, label: 'not synced', dashed: true, dots: false }],
        learned: 4,
      },
      {
        label: 'Live ref', tag: 'Solution', title: 'Point audiences at the segmentation',
        body: `<p>For a live reference, filter on the <b>segmentation</b>: "Customer tier = VIP". Change the VIP tab once, and every audience that uses the tier follows.</p>
          <p>At €1,500, Tom drops to Regular and out of the VIP campaign, without touching it.</p>`,
        callouts: [{ type: 'key', text: 'Define a group once, as a segmentation, and reference it. Don\'t copy its conditions around.' }],
        changed: [['~', 'Audiences: copied filter → <code>Customer tier = VIP</code>'], ['~', 'Tom VIP → Regular']],
        chips: [{ label: 'Threshold', value: '€1,500' }, { label: 'Campaigns updated', value: '3 of 3', tone: 'ok' }, { label: 'Source', value: 'segmentation', tone: 'ok' }, { label: 'Tom', value: 'Regular', tone: 'ok' }],
        nodes: { maya: { sub: 'Customer tier: Regular' }, tom: { sub: '€1,250 · 9 orders', badge: 'Regular', badgeTone: 'ok' }, seg: { sub: 'VIP: total_spent > 1500', badge: 'edited once', badgeTone: 'ok' }, campaign: { label: '3 campaigns', sub: 'audience: tier = VIP', badge: 'live', badgeTone: 'ok' } },
        edges: [{ from: 'seg', to: 'campaign', color: SEG, label: 'tier = VIP' }],
        learned: 5,
      },
      {
        label: 'Jinja', tag: 'Problem', title: 'Printing the tier in an email',
        body: `<p>The email should say "Your tier: Regular". Segmentations are read with <code>segmentations["…"]</code>, and like aggregates the key must be a <b>constant string</b> and the segmentation's <b>ID</b>.</p>
          <p>A variable key or a name fails <b>at compile time</b>, so the email can't be sent.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>Container segmentations can only be accessed with constant string keys</code> for a variable key; <code>Cannot use \'rfm\' as an ID for segmentations</code> for a name; <code>Segmentation 5f1c0ffee0ddba11c0ffee02 does not exist.</code> for an unknown ID.' },
          { type: 'good', text: 'Fix: <code>{{ segmentations["&lt;tier_id&gt;"] }}</code> with the real ID pasted in. The ID here is a placeholder, so no output is shown.' },
        ],
        changed: [['+', '<code>segmentations[s]</code>'], ['-', 'Compile error']],
        chips: [{ label: 'Compiles', value: 'no', tone: 'bad' }, { label: 'Key', value: 'variable', tone: 'bad' }, { label: 'Fix', value: 'literal ID', tone: 'ok' }, { label: 'Sent', value: '0', tone: 'bad' }],
        nodes: { maya: { sub: 'Customer tier: Regular' }, jinja: { tone: 'bad', badge: 'compile error', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 520, y: 380, w: 300, title: 'Email template', code: '{% set s = "rfm" %}\nYour tier: {{ segmentations[s] }}' },
          { id: 'err', x: 830, y: 230, w: 260, title: 'Bloomreach says', code: 'Container segmentations can only be accessed with constant string keys', tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'jinja', color: TPL }, { from: 'jinja', to: 'err', color: BAD }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>A segmentation is a set of tabs; each tab is a segment defined by <b>customer filters</b>.</li>
            <li>Each customer is in <b>one</b> segment: the <b>first match, left to right</b>. Put the narrowest tab first.</li>
            <li>Customers who match nothing get <b>"no value"</b>. Give them a segment if you need to reach them.</li>
            <li>A saved segmentation is a <b>customer attribute</b> for campaign audiences, scenario conditions and analyses.</li>
            <li>Filter templates are <b>copies</b>. Reference the segmentation for a <b>live</b> definition.</li>
            <li>In Jinja, <code>segmentations["…"]</code> takes the <b>ID as a literal string</b>.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next: ask questions of the same data in plain text with EQL.' }],
        chips: [{ label: 'Customers', value: '3' }, { label: 'Assigned', value: '3 of 3', tone: 'ok' }, { label: 'Source', value: 'segmentation', tone: 'ok' }, { label: 'Jinja key', value: 'literal ID', tone: 'ok' }],
        nodes: { maya: { badge: 'Regular', badgeTone: 'ok' }, tom: { badge: 'Regular', badgeTone: 'ok' }, lena: { badge: 'New', badgeTone: 'ok' }, seg: { sub: 'VIP · Regular · New', badge: 'live', badgeTone: 'ok' }, campaign: { sub: 'audience: tier = VIP' } },
        edges: [{ from: 'maya', to: 'seg', color: CUS }, { from: 'tom', to: 'seg', color: CUS }, { from: 'lena', to: 'seg', color: CUS }, { from: 'seg', to: 'campaign', color: SEG }],
        learned: 6,
      },
    ],
  };
})();

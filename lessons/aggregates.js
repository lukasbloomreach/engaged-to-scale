// Sources: documentation.bloomreach.com/engagement/docs/aggregates-and-running-aggregates,
// /engagement/docs/definition-expression.
// Rendered on the real email preview (localhost:4477) on 2026-12-09, errors copied verbatim:
//   aggregates[a] with {% set a = "total_spent" %}, aggregates["total_spent"],
//   aggregates["5f1c0ffee0ddba11c0ffee01"], and aggregates["total_spent"] inside {% if false %}.
// No real aggregate exists in the test project, so no successful aggregate output is claimed.
(() => {
  const EV = '#3f6f9a', AGG = '#c8932b', OK = '#3f8f5a', BAD = '#c2412d', TPL = '#7a5aa6';

  LESSONS['aggregates'] = {
    title: 'Aggregates, Running Aggregates, Expressions',
    summary: 'Turn Maya\'s purchase events into "total spent", "orders in the last 30 days" and "average order value", and learn which definition goes where, including Jinja.',
    minutes: 10, level: 'Intermediate',
    verified: 'Jinja errors rendered on the real Bloomreach email preview on 2026-12-09',
    learn: [
      'Aggregates: customer attributes calculated from events',
      'Time windows and group by for returns',
      'Expressions: formulas over attributes and aggregates',
      'Running aggregates are event attributes',
      'aggregates["…"] in Jinja needs a literal ID',
      'Aggregate keys are checked before any customer renders',
    ],
    legend: [[EV, 'events'], [AGG, 'calculation'], [OK, 'result'], [BAD, 'problem'], [TPL, 'template']],
    nodes: {
      events: { x: 150, y: 130, kind: 'device', icon: '🧾', label: 'purchase events' },
      agg: { x: 500, y: 130, kind: 'engine', icon: '∑', label: 'Aggregate' },
      maya: { x: 850, y: 130, kind: 'profile', icon: '👤', label: 'Maya' },
      sessions: { x: 150, y: 400, kind: 'device', icon: '🌐', label: 'session_start' },
      expr: { x: 500, y: 400, kind: 'engine', icon: 'ƒ', label: 'Expression' },
      running: { x: 850, y: 400, kind: 'engine', icon: '⟳', label: 'Running aggregate' },
      jinja: { x: 500, y: 400, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja' },
    },
    steps: [
      {
        label: 'The ask', tag: 'Setup', title: 'Three numbers on every profile',
        body: `<p>Maya has bought four times at <code>shop.example</code>. Each order is a <code>purchase</code> event with a <code>total_price</code>.</p>
          <p>Marketing wants three numbers on every customer: <b>total spent</b>, <b>orders in the last 30 days</b> and <b>average order value</b>. None of them is tracked. They all live <b>inside the events</b>.</p>`,
        callouts: [{ type: 'key', text: 'If the answer can be calculated from events you already track, don\'t track it again. Define it.' }],
        chips: [{ label: 'Purchases', value: '4' }, { label: 'Total spent', value: '?', tone: 'warn' }, { label: 'Orders 30d', value: '?', tone: 'warn' }, { label: 'AOV', value: '?', tone: 'warn' }],
        nodes: { events: { sub: '#1001 €120 · #1002 €80<br>#1003 €200 · #1004 €40', badge: '4 events' }, maya: { sub: 'no totals yet' } },
        edges: [{ from: 'events', to: 'maya', color: EV, label: '4 purchases', bend: -60 }],
        learned: 0,
      },
      {
        label: 'Naive fix', tag: 'Problem', title: 'Write the total into an attribute?',
        body: `<p>The first idea: let the shop backend send a <code>total_spent</code> customer attribute after every order.</p>
          <p>Now the number lives in <b>two places</b>: the events and a copy on the profile. Each new rule, like "don't count returns", has to be built in the backend too, and old copies stay wrong until someone resends them.</p>`,
        callouts: [{ type: 'watch', text: 'A stored copy can drift from the events it was calculated from. Nothing in Bloomreach tells you when it does.' }],
        changed: [['+', '<code>total_spent</code> attribute sent by the backend'], ['-', 'Second source of truth']],
        chips: [{ label: 'Purchases', value: '4' }, { label: 'Total spent', value: '€440 (copy)', tone: 'warn' }, { label: 'Orders 30d', value: '?', tone: 'warn' }, { label: 'Sources of truth', value: '2', tone: 'bad' }],
        nodes: { events: { sub: '#1001 €120 · #1002 €80<br>#1003 €200 · #1004 €40', badge: '4 events' }, maya: { sub: 'total_spent: 440 (sent by backend)', tone: 'warn', badge: 'copy', badgeTone: 'warn' } },
        edges: [{ from: 'events', to: 'maya', color: BAD, label: 'backend copy', bend: -60, dashed: true }],
        learned: 0,
      },
      {
        label: 'Aggregate', tag: 'Solution', title: 'Define aggregates instead',
        body: `<p>An <b>aggregate</b> is a custom <b>customer attribute calculated from existing data</b>. You pick an operator, an event and, optionally, an event attribute.</p>
          <p><code>sum › purchase › total_price</code> gives each customer's total spend. No backend change, and it follows the events.</p>
          <p>Orders in the last 30 days is a second aggregate, <code>count › purchase</code>, <b>limited to a time window</b>. Only <code>#1003</code> and <code>#1004</code> fall in it.</p>`,
        callouts: [
          { type: 'good', text: 'Operators: min/max, sum, count, avg, first/last, exists, most common, count distinct, distinct values. Create them in <b>Data &amp; Assets › Data manager › Definitions</b>, or inline in an analysis and save them.' },
          { type: 'watch', text: 'Send decimals with a dot (<code>12.34</code>). Otherwise <code>sum</code>, <code>avg</code> and other maths aggregates don\'t work properly.' },
          { type: 'good', text: '<code>first</code>, <code>last</code> and <code>most common</code> can <b>skip</b> values: "first › purchase › timestamp, skip 1" is the second purchase.' },
        ],
        changed: [['-', 'Backend-sent <code>total_spent</code>'], ['+', 'Aggregate <code>sum › purchase › total_price</code>'], ['+', 'Aggregate <code>count › purchase</code>, last 30 days']],
        chips: [{ label: 'Purchases', value: '4' }, { label: 'Total spent', value: '€440', tone: 'ok' }, { label: 'Orders 30d', value: '2', tone: 'ok' }, { label: 'Sources of truth', value: '1', tone: 'ok' }],
        nodes: { events: { sub: '#1001 €120 · #1002 €80<br>#1003 €200 · #1004 €40', badge: '4 events' }, agg: { sub: 'sum › purchase › total_price<br>count › purchase (30 days)', badge: 'customer attributes', badgeTone: 'ok' }, maya: { sub: 'total_spent: 440<br>orders_30d: 2' } },
        edges: [{ from: 'events', to: 'agg', color: EV }, { from: 'agg', to: 'maya', color: AGG, label: '€440' }],
        learned: 1,
      },
      {
        label: 'Returns', tag: 'Problem', title: 'Maya returned order #1003',
        body: `<p>Maya sends back the €200 order. The shop tracks a new <code>purchase</code> event for <code>#1003</code> with <code>status: return</code>.</p>
          <p>Filtering the aggregate to <code>status = success</code> doesn't help: the <b>original success event is still there</b>, so total spent stays at €440.</p>`,
        callouts: [{ type: 'watch', text: 'Any status that changes over time (bookings, orders, contracts) breaks a plain filter the same way.' }],
        changed: [['+', 'purchase #1003 <code>status: return</code>'], ['-', 'Total still counts €200']],
        chips: [{ label: 'Purchases', value: '5 events', tone: 'warn' }, { label: 'Total spent', value: '€440', tone: 'bad' }, { label: 'Should be', value: '€240', tone: 'warn' }, { label: 'Orders', value: '4', tone: 'bad' }],
        nodes: { events: { sub: '#1003 success €200<br>#1003 return', badge: '5 events', badgeTone: 'warn', tone: 'warn' }, agg: { sub: 'sum › purchase › total_price<br>where status = success', tone: 'bad' }, maya: { sub: 'total_spent: 440', tone: 'bad', badge: 'wrong', badgeTone: 'bad' } },
        edges: [{ from: 'events', to: 'agg', color: BAD }, { from: 'agg', to: 'maya', color: BAD, label: '€440' }],
        learned: 2,
      },
      {
        label: 'Group by', tag: 'Solution', title: 'Group by order ID, keep the last event',
        body: `<p>Turn on <b>Group by attribute</b>: group by the order ID and aggregate only the <b>last</b> event of each group.</p>
          <p>Grouping happens <b>before</b> filtering. For <code>#1003</code> the last event is the return, so the <code>status = success</code> filter drops the whole order. Total spent: <b>€240</b>.</p>`,
        callouts: [{ type: 'key', text: 'Group by first, filter second. That order is what makes "latest status wins" work.' }, { type: 'good', text: 'You can only group by attributes defined in the Data Manager schema.' }],
        changed: [['+', 'Group by <code>purchase_id</code>, last event'], ['~', 'Total €440 → €240'], ['+', 'Aggregate <code>orders_total</code> = 3, same grouping']],
        chips: [{ label: 'Purchases', value: '5 events' }, { label: 'Total spent', value: '€240', tone: 'ok' }, { label: 'Orders', value: '3', tone: 'ok' }, { label: 'AOV', value: '?', tone: 'warn' }],
        nodes: { events: { sub: '#1001 · #1002 · #1004 success<br>#1003 last = return', badge: '3 orders' }, agg: { sub: 'group by purchase_id (last)<br>then status = success', badge: 'fixed', badgeTone: 'ok' }, maya: { sub: 'total_spent: 240<br>orders_total: 3', tone: '' } },
        edges: [{ from: 'events', to: 'agg', color: EV }, { from: 'agg', to: 'maya', color: OK, label: '€240' }],
        learned: 2,
      },
      {
        label: 'Expression', tag: 'Solution', title: 'Average order value is a formula',
        body: `<p>AOV isn't a new calculation over events. It's <b>one aggregate divided by another</b>. That's an <b>expression</b>: a formula that works as a derived attribute.</p>
          <p>A customer expression can use customer attributes, aggregates and running aggregates. <code>total_spent / orders_total</code> gives Maya <b>€80</b>.</p>`,
        callouts: [
          { type: 'good', text: 'Up to 26 attributes per expression. Functions include <code>ifnull(A,B)</code>, <code>round</code>, <code>floor</code>, <code>concat(A,B)</code>, <code>max(A,B)</code> and <code>now()</code>. Operators are typed by hand.' },
          { type: 'key', text: 'Put a threshold you compare against in one expression. Change it once instead of in every filter.' },
        ],
        changed: [['+', 'Expression <code>aov = total_spent / orders_total</code>']],
        chips: [{ label: 'Total spent', value: '€240', tone: 'ok' }, { label: 'Orders', value: '3', tone: 'ok' }, { label: 'AOV', value: '€80', tone: 'ok' }, { label: 'Definitions', value: '3' }],
        nodes: { agg: { label: 'Aggregates', sub: 'total_spent · orders_total' }, expr: { sub: 'total_spent / orders_total', badge: 'customer attribute', badgeTone: 'ok' }, maya: { sub: 'total_spent: 240<br>orders_total: 3<br>aov: 80' } },
        edges: [{ from: 'agg', to: 'expr', color: AGG, label: '240 / 3' }, { from: 'expr', to: 'maya', color: OK, label: '€80', ctrl: [800, 330] }],
        learned: 3,
      },
      {
        label: 'Running agg.', tag: 'Solution', title: 'Revenue per country: a running aggregate',
        body: `<p>Next ask: revenue <b>per country</b>. Country is only tracked on <code>session_start</code>, not on <code>purchase</code>.</p>
          <p>A <b>running aggregate</b> is a custom <b>event</b> attribute. <code>last › session_start › country</code> looks back from <b>every purchase</b> to the session before it and stamps that country on the purchase.</p>`,
        callouts: [
          { type: 'watch', text: 'Running aggregates <b>can\'t be used in Jinja</b>. Only aggregates can.' },
          { type: 'good', text: 'Running aggregates have an include/exclude setting for the anchor event itself. It matters when the anchor event is the event you aggregate from, like conversion rate per country.' },
        ],
        changed: [['+', 'Running aggregate <code>last › session_start › country</code> on each purchase']],
        chips: [{ label: 'Attaches to', value: 'each event', tone: 'ok' }, { label: 'DE revenue', value: '€240', tone: 'ok' }, { label: 'In Jinja', value: 'no', tone: 'bad' }, { label: 'Definitions', value: '4' }],
        nodes: { sessions: { x: 150, y: 270, sub: 'country: DE' }, events: { x: 850, y: 270, sub: '#1001 · #1002 · #1004', badge: '+ country: DE', badgeTone: 'ok' }, running: { x: 500, y: 270, sub: 'last › session_start › country', badge: 'event attribute', badgeTone: 'ok' } },
        edges: [{ from: 'sessions', to: 'running', color: EV, label: 'country' }, { from: 'running', to: 'events', color: AGG, label: 'per purchase' }],
        learned: 4,
      },
      {
        label: 'Jinja key', tag: 'Problem', title: 'Reading the aggregate in an email',
        body: `<p>Now the email: "You've spent €240 with us." Aggregates are read in Jinja with <code>aggregates["…"]</code>.</p>
          <p>To keep the template tidy, the ID is put in a variable first. The email <b>doesn't compile</b>: container keys must be <b>constant strings</b>.</p>`,
        callouts: [{ type: 'live', text: 'Rendered: <code>Container aggregates can only be accessed with constant string keys</code> (a compile error, so nothing is sent).' }],
        changed: [['+', '<code>{% set a = "total_spent" %}</code>'], ['-', 'Compile error']],
        chips: [{ label: 'Compiles', value: 'no', tone: 'bad' }, { label: 'Key', value: 'variable', tone: 'bad' }, { label: 'Output', value: 'none', tone: 'bad' }, { label: 'Sent', value: '0', tone: 'bad' }],
        nodes: { maya: { x: 150, y: 110, sub: 'total_spent: 240' }, jinja: { tone: 'bad', badge: 'compile error', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 170, y: 330, w: 280, title: 'Email template', code: '{% set a = "total_spent" %}\n{{ aggregates[a] }}' },
          { id: 'err', x: 830, y: 360, w: 280, title: 'Bloomreach says', code: 'Container aggregates can only be accessed with constant string keys', tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'jinja', color: TPL }, { from: 'jinja', to: 'err', color: BAD }],
        learned: 5,
      },
      {
        label: 'ID, not name', tag: 'Problem', title: 'The key is the ID, not the name',
        body: `<p>Writing the name as a literal, <code>aggregates["total_spent"]</code>, fails too. The key is the aggregate's <b>ID</b>, and a name isn't accepted as one.</p>
          <p>The check runs <b>at compile time</b>. Even inside <code>{% if false %}</code>, which never runs, the bad key stops the whole email.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>Cannot use \'total_spent\' as an ID for aggregates</code>. An ID-shaped key that doesn\'t exist gives <code>Aggregate 5f1c0ffee0ddba11c0ffee01 does not exist.</code>' },
          { type: 'live', text: 'Rendered: the same <code>Cannot use \'total_spent\'…</code> error inside <code>{% if false %}…{% endif %}</code>.' },
        ],
        changed: [['~', 'Variable → literal name'], ['-', 'Still a compile error, even in a dead branch']],
        chips: [{ label: 'Compiles', value: 'no', tone: 'bad' }, { label: 'Key', value: 'name', tone: 'bad' }, { label: 'Dead branch', value: 'still fails', tone: 'bad' }, { label: 'Sent', value: '0', tone: 'bad' }],
        nodes: { maya: { x: 150, y: 110, sub: 'total_spent: 240' }, jinja: { tone: 'bad', badge: 'compile error', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 170, y: 330, w: 280, title: 'Email template', code: '{% if false %}\n  {{ aggregates["total_spent"] }}\n{% endif %}' },
          { id: 'err', x: 830, y: 360, w: 280, title: 'Bloomreach says', code: "Cannot use 'total_spent' as an ID for aggregates", tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'jinja', color: TPL }, { from: 'jinja', to: 'err', color: BAD }],
        learned: 6,
      },
      {
        label: 'Literal ID', tag: 'Solution', title: 'Paste the ID literally',
        body: `<p>Copy the aggregate's ID and write it <b>straight into the brackets</b>. One literal per aggregate. If a template needs to pick between aggregates, branch with <code>if</code>/<code>elif</code>, each branch with its own literal.</p>
          <p>Add a <code>default</code> for customers with no purchases.</p>`,
        callouts: [
          { type: 'watch', text: 'A <code>distinct values</code> aggregate over events that lack the attribute returns <code>[None]</code>, not an empty list, so <code>{% if not aggregates[…] %}</code> treats it as set. Add an event filter that the attribute <b>has value</b>.' },
          { type: 'good', text: 'The ID below is a placeholder. The test project has no such aggregate, so no output is shown.' },
        ],
        changed: [['~', 'Name → literal aggregate ID'], ['+', '<code>default</code> fallback']],
        chips: [{ label: 'Key', value: 'literal ID', tone: 'ok' }, { label: 'Branching', value: 'if/elif', tone: 'ok' }, { label: 'Running aggs', value: 'not in Jinja', tone: 'warn' }, { label: 'Output', value: 'placeholder', tone: 'warn' }],
        nodes: { maya: { x: 150, y: 110, sub: 'total_spent: 240' }, jinja: { x: 680, badge: 'pattern', badgeTone: 'ok' } },
        cards: [
          { id: 'tpl', x: 200, y: 330, w: 320, title: 'Pattern (placeholder ID)', code: 'You\'ve spent €{{ aggregates["<total_spent_id>"]\n  | default(0) }} with us.' },
        ],
        edges: [{ from: 'tpl', to: 'jinja', color: TPL }, { from: 'maya', to: 'jinja', color: AGG, label: 'aggregates' }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>An <b>aggregate</b> is a customer attribute calculated from events. No backend copy needed.</li>
            <li>Limit aggregates to a <b>time window</b>; use <b>group by + last event</b> so returns and status changes count right.</li>
            <li>An <b>expression</b> is a formula over attributes, aggregates and running aggregates, like AOV.</li>
            <li>A <b>running aggregate</b> is an <b>event</b> attribute, e.g. the country of the session before each purchase. Not usable in Jinja.</li>
            <li>In Jinja, <code>aggregates["…"]</code> takes the <b>ID as a literal string</b>. Variables and names fail at compile time, even in dead branches.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next: group customers by these numbers with segmentations.' }],
        chips: [{ label: 'Total spent', value: '€240', tone: 'ok' }, { label: 'Orders 30d', value: '2', tone: 'ok' }, { label: 'AOV', value: '€80', tone: 'ok' }, { label: 'Jinja key', value: 'literal ID', tone: 'ok' }],
        nodes: { events: { sub: 'purchase', badge: '5 events' }, agg: { label: 'Aggregates', sub: 'total_spent · orders_total · orders_30d' }, maya: { sub: 'total_spent: 240<br>orders_30d: 2<br>aov: 80', badge: 'up to date', badgeTone: 'ok' }, expr: { sub: 'aov' }, running: { sub: 'country per purchase' } },
        edges: [{ from: 'events', to: 'agg', color: EV }, { from: 'agg', to: 'maya', color: OK }, { from: 'agg', to: 'expr', color: AGG }],
        learned: 6,
      },
    ],
  };
})();

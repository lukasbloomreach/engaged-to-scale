// Sources: documentation.bloomreach.com/engagement/docs/jinjablocks (loop variables, scope, macros),
// /docs/datastructures ({% append %}), /docs/filters (generators + | list, groupby/max listed as not supported).
// Every template card ('tpl') and its output/error ('out') was rendered on the real Bloomreach email
// preview on 2026-12-09 and is quoted verbatim. Callout snippets marked "rendered" were rendered too.
(() => {
  const ORDERS = `{% set orders = [
  {"id": "A-1041", "total": 59.9},
  {"id": "A-1038", "total": 24.5},
  {"id": "A-1032", "total": 112.0},
  {"id": "A-1027", "total": 18.0},
  {"id": "A-1019", "total": 75.4}] %}`;
  const ORDERS_ST = `{% set orders = [
  {"id": "A-1041", "total": 59.9, "status": "shipped"},
  {"id": "A-1038", "total": 24.5, "status": "delivered"},
  {"id": "A-1032", "total": 112.0, "status": "shipped"},
  {"id": "A-1027", "total": 18.0, "status": "delivered"},
  {"id": "A-1019", "total": 75.4, "status": "returned"}] %}`;

  const step = o => {
    const s = jinjaStep(o);
    if (o.chips) s.chips = o.chips;
    return s;
  };
  const chips = (shown, total, renders, trap) => [
    { label: 'Orders shown', value: shown[0], tone: shown[1] },
    { label: 'Total', value: total[0], tone: total[1] },
    { label: 'Renders', value: renders ? 'yes' : 'no', tone: renders ? 'ok' : 'bad' },
    { label: 'Trap', value: trap[0], tone: trap[1] },
  ];

  LESSONS['jinja-loops'] = {
    title: 'Loops, Scoping and {% append %}',
    summary: 'Build a "your last 3 orders" block for Maya and find out why counters stay at 0, why break doesn\'t exist, and what to use instead.',
    minutes: 10, level: 'Beginner',
    verified: 'Every template rendered on the real Bloomreach email preview on 2026-12-09',
    learn: [
      'Why {% set %} inside a for loop doesn\'t stick',
      'Accumulating values with {% append %}',
      'No break, continue or namespace, and what to use instead',
      'List filters return generators: add | list',
      'sort | last instead of max',
      'groupby works, but is officially unsupported',
    ],
    legend: [[J.TPL, 'template'], [J.DATA, 'order data'], [J.OUT, 'rendered output'], [J.ERR, 'error']],
    nodes: {
      data: { x: 500, y: 95, kind: 'profile', icon: '🧾', label: "Maya's orders" },
      engine: { x: 500, y: 300, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja', sub: 'sandboxed fork' },
    },
    steps: [
      step({
        label: 'The list', tag: 'Setup', title: 'Five orders, one loop',
        body: `<p>Maya has ordered from <code>shop.example</code> five times. The account email should show her recent orders and what she spent.</p>
          <p>To keep the lesson readable, the orders sit in a list at the top of the template. In a real email they'd come from your data, but <b>the loop works the same way</b>.</p>
          <p>A <code>{% for %}</code> loop prints one line per order.</p>`,
        callouts: [{ type: 'good', text: 'Inside a loop you get <code>loop.index</code> (from 1), <code>loop.index0</code>, <code>loop.first</code>, <code>loop.last</code> and <code>loop.length</code>.' }],
        data: '5 orders', code: `${ORDERS}\n{% for o in orders %}\n{{ o.id }}: {{ o.total }} EUR<br>\n{% endfor %}`,
        out: 'A-1041: 59.9 EUR\nA-1038: 24.5 EUR\nA-1032: 112.0 EUR\nA-1027: 18.0 EUR\nA-1019: 75.4 EUR',
        chips: chips(['5', ''], ['—', ''], true, ['none yet', 'ok']), learned: 0,
      }),
      step({
        label: 'Total = 0', tag: 'Problem', title: 'The running total stays at 0',
        body: `<p>Next, the total. You start a counter at 0 and add each order to it inside the loop.</p>
          <p>The email says <b>Total: 0 EUR</b>. A <code>{% set %}</code> inside a <code>for</code> loop only lives <b>for that one pass</b>. When the loop ends, the outer <code>total</code> is still 0.</p>`,
        callouts: [
          { type: 'watch', text: 'No error, no warning. The wrong number goes out to every recipient.' },
          { type: 'good', text: 'Inside <code>{% if %}</code> it\'s different: a <code>set</code> there <b>does</b> survive the <code>endif</code>. Rendered: <code>{% set label = "new customer" %}{% if 3 &gt; 1 %}{% set label = "regular" %}{% endif %}{{ label }}</code> → <code>regular</code>.' },
        ],
        changed: [['+', 'Counter <code>total</code> updated inside the loop'], ['-', 'Total renders as 0']],
        data: '3 orders', code: `{% set orders = [
  {"id": "A-1041", "total": 59.9},
  {"id": "A-1038", "total": 24.5},
  {"id": "A-1032", "total": 112.0}] %}
{% set total = 0 %}
{% for o in orders %}
  {% set total = total + o.total %}
{% endfor %}
Total: {{ total }} EUR`,
        out: 'Total: 0 EUR', outTone: 'bad',
        chips: chips(['3', ''], ['0 EUR', 'bad'], true, ['set in for', 'bad']), learned: 1,
      }),
      step({
        label: 'namespace()', tag: 'Problem', title: 'The stock Jinja2 fix doesn\'t compile',
        body: `<p>In stock Jinja2 you'd fix this with <code>namespace()</code>, an object whose fields you can change inside a loop.</p>
          <p>Bloomreach doesn't allow it. <code>{% set ns.total = … %}</code> is a <b>syntax error</b>, so the template doesn't compile.</p>`,
        callouts: [{ type: 'watch', text: 'The other usual tricks fail too (all rendered): <code>{{ totals.append(o) }}</code> → <code>access to attribute \'append\' of \'list\' object is unsafe.</code> and <code>{% do … %}</code> → <code>Encountered unknown tag \'do\'.</code>' }],
        changed: [['+', '<code>namespace(total=0)</code>'], ['-', 'Compile error']],
        data: '2 numbers', compileError: true,
        code: `{% set ns = namespace(total=0) %}
{% for o in [1, 2] %}
  {% set ns.total = ns.total + o %}
{% endfor %}
{{ ns.total }}`,
        error: "Expected token 'end of statement block', got '.' at line 3",
        chips: chips(['—', ''], ['—', ''], false, ['namespace', 'bad']), learned: 1,
      }),
      step({
        label: '{% append %}', tag: 'Solution', title: 'Collect with {% append %}, then sum',
        body: `<p>Bloomreach has its own tag for this: <code>{% append value to list %}</code>. A list you append to <b>keeps its items after the loop</b>.</p>
          <p>Collect each order total, then add them up with the <code>sum</code> filter.</p>`,
        callouts: [
          { type: 'key', text: 'Rule of thumb: <b>don\'t count inside a loop, collect</b>. Append to a list, then use <code>sum</code>, <code>length</code> or <code>join</code> after the loop.' },
          { type: 'good', text: 'When you only need the sum, skip the loop: <code>{{ orders | sum(attribute="total") }}</code> gives the same <code>196.4</code> (rendered).' },
        ],
        changed: [['+', '<code>{% append o.total to totals %}</code>'], ['~', 'Total: 0 → 196.4 EUR']],
        data: '3 orders', code: `{% set orders = [
  {"id": "A-1041", "total": 59.9},
  {"id": "A-1038", "total": 24.5},
  {"id": "A-1032", "total": 112.0}] %}
{% set totals = [] %}
{% for o in orders %}
  {% append o.total to totals %}
{% endfor %}
Total: {{ totals | sum }} EUR`,
        out: 'Total: 196.4 EUR',
        chips: chips(['3', ''], ['196.4 EUR', 'ok'], true, ['solved', 'ok']), learned: 2,
      }),
      step({
        label: 'break', tag: 'Problem', title: 'Only the last 3: no {% break %}',
        body: `<p>The block should show only the <b>3 most recent</b> orders. The natural move is to leave the loop after the third pass.</p>
          <p>There is <b>no <code>{% break %}</code></b> in Bloomreach Jinja, and no <code>{% continue %}</code> either. The template doesn't compile.</p>`,
        callouts: [{ type: 'watch', text: 'Filtering on the loop counter fails as well. <code>{% for o in orders if loop.index &lt;= 3 %}</code> gives a render error that only says <code>Happened in loop on line 1</code> (rendered).' }],
        changed: [['+', '<code>{% break %}</code> after 3 orders'], ['-', 'Compile error']],
        data: '5 numbers', compileError: true,
        code: `{% for o in [1, 2, 3, 4, 5] %}
  {% if loop.index > 3 %}{% break %}{% endif %}
  {{ o }}
{% endfor %}`,
        error: "Encountered unknown tag 'break'. jinja was looking for the following tags: 'elif' or 'else' or 'endif'. the innermost block that needs to be closed is 'if'. at line 2",
        chips: chips(['—', ''], ['—', ''], false, ['break', 'bad']), learned: 2,
      }),
      step({
        label: 'Slice', tag: 'Solution', title: 'Cut the list before the loop',
        body: `<p>Instead of stopping the loop, <b>give it a shorter list</b>. <code>orders[:3]</code> is the first three items.</p>
          <p>To skip items (what <code>continue</code> would do), put the condition on the loop: <code>{% for o in orders if o.status != "returned" %}</code>. Then <code>loop.index</code> counts only the items that pass.</p>`,
        callouts: [{ type: 'key', text: 'No <code>break</code>, no <code>continue</code>: <b>shape the list first</b> (slice, <code>for … if</code>, filters), then loop over all of it.' }],
        changed: [['-', '<code>{% break %}</code>'], ['+', '<code>orders[:3]</code>']],
        data: '5 orders', code: `${ORDERS}\n{% for o in orders[:3] %}\n{{ loop.index }}. {{ o.id }}<br>\n{% endfor %}`,
        out: '1. A-1041\n2. A-1038\n3. A-1032',
        chips: chips(['3 of 5', 'ok'], ['—', ''], true, ['solved', 'ok']), learned: 3,
      }),
      step({
        label: 'Count', tag: 'Problem', title: '"2 orders on the way" errors out',
        body: `<p>Orders now carry a <code>status</code>. Above the list you want "On the way: 2". You select the shipped orders and take the <code>length</code>.</p>
          <p>Render error. Filters like <code>select</code>, <code>selectattr</code>, <code>reject</code>, <code>map</code> and <code>batch</code> return a <b>generator</b>, not a list, and a generator has no length.</p>`,
        callouts: [{ type: 'good', text: 'The docs say it directly: list filters return generator objects, and you add <code>| list</code> to turn them back into a list.' }],
        changed: [['+', '<code>status</code> on each order'], ['+', '<code>selectattr(…) | length</code>'], ['-', 'Render error']],
        data: '3 orders + status', code: `{% set orders = [
  {"id": "A-1041", "status": "shipped"},
  {"id": "A-1038", "status": "delivered"},
  {"id": "A-1032", "status": "shipped"}] %}
On the way: {{ orders
  | selectattr("status", "equalto", "shipped")
  | length }}`,
        error: "object of type 'generator' has no len()",
        chips: chips(['3', ''], ['—', ''], false, ['generator', 'bad']), learned: 3,
      }),
      step({
        label: '| list, sort', tag: 'Solution', title: 'Add | list, and find the biggest order',
        body: `<p>Put <code>| list</code> before <code>| length</code> and the count works.</p>
          <p>While you're here, marketing wants "your biggest order". There's <b>no <code>max</code> filter</b>. Sort by the field and take the <code>last</code> item instead (<code>first</code> for the smallest).</p>`,
        callouts: [{ type: 'watch', text: '<code>{{ (orders | max(attribute="total")).id }}</code> → <code>No filter named \'max\'</code> (rendered). <code>min</code> doesn\'t exist either.' }],
        changed: [['+', '<code>| list</code> before <code>| length</code>'], ['+', '<code>sort(attribute="total") | last</code>']],
        data: '5 orders + status', code: `${ORDERS_ST}
On the way: {{ orders
  | selectattr("status", "equalto", "shipped")
  | list | length }}<br>
{% set top = orders | sort(attribute="total") | last %}
Biggest: {{ top.id }} ({{ top.total }} EUR)`,
        out: 'On the way: 2\nBiggest: A-1032 (112.0 EUR)',
        chips: chips(['summary', ''], ['—', ''], true, ['solved', 'ok']), learned: 5,
      }),
      step({
        label: 'groupby', tag: 'Problem', title: 'groupby works, but it\'s on the "not supported" list',
        body: `<p>Last request: a count per status. <code>groupby</code> does exactly that, and it <b>renders fine</b>.</p>
          <p>But the official filter docs list <code>groupby</code> under <b>"Not supported filters"</b>. Working today doesn't mean it's guaranteed tomorrow.</p>`,
        callouts: [
          { type: 'watch', text: 'For client templates, say that you rely on an officially unsupported filter. The safe alternative is a loop with <code>{% append %}</code> per status.' },
          { type: 'good', text: 'Groups come out sorted by the key: delivered, returned, shipped.' },
        ],
        changed: [['+', '<code>groupby("status")</code>'], ['~', 'Officially unsupported']],
        data: '5 orders + status', outTone: 'warn',
        code: `${ORDERS_ST}\n{% for g in orders | groupby("status") %}\n{{ g.grouper }}: {{ g.list | length }}<br>\n{% endfor %}`,
        out: 'delivered: 2\nreturned: 1\nshipped: 2',
        chips: chips(['by status', ''], ['—', ''], true, ['unsupported', 'warn']), learned: 6,
      }),
      step({
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li><code>{% set %}</code> inside <code>for</code> is <b>lost</b> after the loop. Inside <code>if</code> it stays.</li>
            <li>Accumulate with <b><code>{% append x to list %}</code></b>, then <code>sum</code> / <code>length</code> / <code>join</code>.</li>
            <li>No <code>break</code>, <code>continue</code>, <code>do</code> or <code>namespace()</code>. Slice or use <code>for … if</code>.</li>
            <li><code>select…</code>, <code>reject…</code>, <code>map</code> return generators: add <b><code>| list</code></b> before <code>| length</code>.</li>
            <li>No <code>max</code>/<code>min</code>: <code>sort(attribute=…) | last</code> / <code>| first</code>.</li>
            <li><code>groupby</code> works but is <b>officially unsupported</b>.</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'Shape the list first, then loop. Collect, don\'t count.' }],
        data: '5 orders + status', code: `${ORDERS_ST}
{% set recent = orders[:3] %}
{% for o in recent %}
{{ loop.index }}. {{ o.id }}: {{ o.total }} EUR<br>
{% endfor %}
Total: {{ recent | sum(attribute="total") }} EUR<br>
On the way: {{ recent
  | selectattr("status", "equalto", "shipped")
  | list | length }}`,
        out: '1. A-1041: 59.9 EUR\n2. A-1038: 24.5 EUR\n3. A-1032: 112.0 EUR\nTotal: 196.4 EUR\nOn the way: 2',
        chips: chips(['3 of 5', 'ok'], ['196.4 EUR', 'ok'], true, ['none', 'ok']), learned: 6,
      }),
    ],
  };
})();

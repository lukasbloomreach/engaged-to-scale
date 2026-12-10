// Sources: documentation.bloomreach.com/engagement/docs/snippets (where snippets work, editor, Parameters tab,
// call syntax, Jinja values as parameters, limits), /docs/jinjablocks (macros; "template importing isn't supported").
// Rendered on the real Bloomreach email preview on 2026-12-09 (cards with id 'tpl', quoted verbatim):
// the local macro, {% include %}, {% import %}, and a snippet() call with an unknown ID.
// Cards with id 'pat' are docs-sourced patterns with placeholder IDs, not rendered (the test project has no snippets).
// The params-aliasing and Condition-node behaviour come from earlier tests in real projects, not from this render run.
(() => {
  const T = '#7a5aa6', D = '#3f6f9a', O = '#3f8f5a', E = '#c2412d';
  const chips = (copies, renders, params, reuse) => [
    { label: 'Copies to edit', value: copies[0], tone: copies[1] },
    { label: 'Renders', value: renders[0], tone: renders[1] },
    { label: 'Params arrive', value: params[0], tone: params[1] },
    { label: 'Reuse', value: reuse[0], tone: reuse[1] },
  ];
  const tpl = (code, title = 'Email template') => ({ id: 'tpl', x: 170, y: 370, w: 300, title, code });
  const pat = (code, title) => ({ id: 'pat', x: 170, y: 370, w: 300, title, code });
  const out = (o, ok = true, title) => ({ id: 'out', x: 840, y: 370, w: 250, title: title || (ok ? 'What Maya sees' : 'Bloomreach says'), code: o, tone: ok ? 'ok' : 'bad' });

  LESSONS['snippets'] = {
    title: 'Snippets and Parameters',
    summary: 'Stop copy-pasting the same price macro into every email. Why include and import fail, how snippets and their parameters work, and the scenario trick they unlock.',
    minutes: 9, level: 'Intermediate',
    verified: 'Macro, include, import and unknown-snippet templates rendered on the real Bloomreach email preview on 2026-12-09; snippet syntax from the docs',
    learn: [
      'Macros: reuse inside one template',
      'Why {% include %} and {% import %} fail',
      'Snippets in the Asset Manager and snippet() calls',
      'Parameters, and passing Jinja values into them',
      'Reference params.<name> literally, never through an alias',
      'Snippets in scenario Condition nodes',
    ],
    legend: [[T, 'template / call'], [D, 'snippet'], [O, 'rendered output'], [E, 'error']],
    nodes: {
      emails: { x: 150, y: 110, icon: '✉️', label: 'Email templates' },
      snippet: { x: 500, y: 110, icon: '🧩', label: 'Snippet', sub: 'Asset Manager' },
      cond: { x: 150, y: 110, icon: '🔀', label: 'Condition node', sub: 'scenario' },
      engine: { x: 500, y: 320, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja', sub: 'sandboxed fork' },
    },
    steps: [
      {
        label: 'Copy-paste', tag: 'Setup', title: 'The same macro in 24 emails',
        body: `<p>Every <code>shop.example</code> email shows prices. Someone wrote a small <b>macro</b>, a reusable piece of Jinja that works like a function, and it works well.</p>
          <p>Then it was pasted into the order confirmation, the abandoned cart, the newsletter… <b>24 templates</b> now carry their own copy.</p>`,
        callouts: [{ type: 'good', text: 'Macros can read variables set earlier in the same template. They\'re the right tool for reuse <b>inside one template</b>.' }],
        chips: chips(['24', 'warn'], ['yes', 'ok'], ['—', ''], ['per template', 'warn']),
        nodes: { emails: { badge: '24 copies', badgeTone: 'warn', sub: 'macro pasted in each' }, engine: { badge: 'rendered', badgeTone: 'ok' } },
        cards: [tpl('{% macro price(v) %}{{ "%.2f" | format(v) }} EUR{% endmacro %}\n{{ price(59.9) }}<br>\n{{ price(1299) }}'), out('59.90 EUR\n1299.00 EUR')],
        edges: [{ from: 'tpl', to: 'engine', color: T }, { from: 'engine', to: 'out', color: O }],
        learned: 1,
      },
      {
        label: 'include', tag: 'Problem', title: 'Pull it in with {% include %}?',
        body: `<p>Marketing wants "EUR" before the number. That's 24 edits, and one will be missed.</p>
          <p>In stock Jinja2 you'd keep the macro in one file and <code>{% include %}</code> it. Bloomreach templates <b>have no files to load from</b>. It fails when it renders.</p>`,
        changed: [['+', '<code>{% include "price-macros" %}</code>'], ['-', 'Render error']],
        chips: chips(['24', 'bad'], ['no', 'bad'], ['—', ''], ['none', 'bad']),
        nodes: { emails: { badge: '24 copies', badgeTone: 'bad', sub: 'one change = 24 edits', tone: 'warn' }, engine: { badge: 'render error', badgeTone: 'bad', tone: 'bad' } },
        cards: [tpl('{% include "price-macros" %}'), out('no loader for this environment specified', false)],
        edges: [{ from: 'tpl', to: 'engine', color: T }, { from: 'engine', to: 'out', color: E }],
        learned: 2,
      },
      {
        label: 'import', tag: 'Problem', title: '{% import %} doesn\'t work either',
        body: `<p>Next try: <code>{% import %}</code> the macros under a name. This time it's a <b>compile error</b>, because the name <code>m</code> never gets defined.</p>
          <p>The docs say it plainly: template importing isn't supported. <code>{% from … import %}</code> fails the same way.</p>`,
        callouts: [{ type: 'key', text: 'Inside one template, reuse with <b>macros</b>. Across templates, reuse with <b>snippets</b>.' }],
        changed: [['~', '<code>include</code> → <code>import</code>'], ['-', 'Compile error']],
        chips: chips(['24', 'bad'], ['no', 'bad'], ['—', ''], ['none', 'bad']),
        nodes: { emails: { badge: '24 copies', badgeTone: 'bad', tone: 'warn' }, engine: { badge: 'compile error', badgeTone: 'bad', tone: 'bad' } },
        cards: [tpl('{% import "price-macros" as m %}\n{{ m.price(59.9) }}'), out('Variables are possibly undefined: m', false)],
        edges: [{ from: 'tpl', to: 'engine', color: T }],
        learned: 2,
      },
      {
        label: 'Snippet', tag: 'Solution', title: 'Save it once as a snippet',
        body: `<p>A <b>snippet</b> is a saved piece of Jinja, HTML or text in <b>Asset Manager → Snippets</b>. Every template that calls it gets the current version.</p>
          <p>You call it by ID. The easiest way to get the call is the asset picker in the editor, with <b>Copy as a reference</b>.</p>
          <p>Snippets work in emails, blocks, custom rows, weblayers and scenario SMS, webhook, push and wait nodes. Not in in-app messages, experiments, tags or the consent page.</p>`,
        callouts: [
          { type: 'live', text: 'A wrong ID fails the whole template: <code>{{ snippet("000000000000000000000000") }}</code> → <code>Snippet with id 000000000000000000000000 doesn\'t exist</code>.' },
          { type: 'watch', text: '<b>Copy as code</b> pastes the snippet\'s content instead. That copy is not updated when the snippet changes.' },
        ],
        changed: [['+', 'Snippet <code>price</code> in the Asset Manager'], ['~', '24 copies → 24 calls to one snippet']],
        chips: chips(['1', 'ok'], ['yes', 'ok'], ['—', ''], ['all templates', 'ok']),
        nodes: { emails: { badge: '24 calls', badgeTone: 'ok', sub: 'snippet("…")' }, snippet: { badge: '1 copy', badgeTone: 'ok', sub: 'Asset Manager → Snippets' }, engine: { badge: 'rendered', badgeTone: 'ok' } },
        cards: [pat('{{ snippet("<snippet id>") }}', 'Call (pattern from the docs)'), { id: 'out', x: 840, y: 370, w: 250, title: 'Snippet limits (docs)', lines: ['10 kB per translation', '20 snippets per template', '20 parameters per snippet', 'no snippet inside a snippet'] }],
        edges: [{ from: 'emails', to: 'snippet', color: T, label: 'snippet("id")' }, { from: 'snippet', to: 'engine', color: D }],
        learned: 3,
      },
      {
        label: 'Parameters', tag: 'Solution', title: 'Make it flexible with parameters',
        body: `<p>The voucher block should show a different code per campaign. Inside the snippet, read it as <code>params.voucherCode</code>, and declare <code>voucherCode</code> in the snippet editor's <b>Parameters</b> tab. <b>Load parameters from the code editor</b> does that for you.</p>
          <p>The caller passes values as the second argument. Jinja values go in <b>without <code>{{ }}</code></b>. Join text with <code>~</code>.</p>`,
        callouts: [
          { type: 'watch', text: '<code>event</code> isn\'t available inside a snippet. Pass what you need as a parameter, for example <code>{"purchasePrice": event.total_price}</code>.' },
          { type: 'good', text: 'Parameters have types (string, number, list, date, image…), a default value, and can be marked required. A name with spaces needs <code>params["my name"]</code>.' },
        ],
        changed: [['+', '<code>params.voucherCode</code> in the snippet'], ['+', 'Parameter declared in the Parameters tab']],
        chips: chips(['1', 'ok'], ['yes', 'ok'], ['yes', 'ok'], ['all templates', 'ok']),
        nodes: { emails: { badge: '24 calls', badgeTone: 'ok', sub: 'pass voucherCode' }, snippet: { badge: 'params', badgeTone: 'ok', sub: 'params.voucherCode' }, engine: { badge: 'rendered', badgeTone: 'ok' } },
        cards: [
          pat('{{ snippet("<snippet id>", {\n  "voucherCode": "WINTER10",\n  "greeting": "Hi " ~ customer.first_name\n}) }}', 'Call with parameters (docs)'),
          { id: 'out', x: 840, y: 370, w: 250, title: 'Inside the snippet', code: '{{ params.greeting }},<br>\nyour code: {{ params.voucherCode }}' },
        ],
        edges: [{ from: 'emails', to: 'snippet', color: T, label: 'voucherCode' }, { from: 'snippet', to: 'engine', color: D }],
        learned: 4,
      },
      {
        label: 'Alias', tag: 'Problem', title: 'A shortcut that silently drops every parameter',
        body: `<p>A colleague tidies the snippet: <code>{% set p = params %}</code> at the top, then <code>p.voucherCode</code> everywhere.</p>
          <p>The code arrives <b>empty</b>. Bloomreach finds the parameters a snippet uses by <b>reading the code for literal <code>params.&lt;name&gt;</code></b>. With only <code>p.voucherCode</code> in the code, it doesn't see <code>voucherCode</code> at all.</p>`,
        callouts: [{ type: 'watch', text: 'Seen in a real project: declaring the parameter anyway fails on save with <code>Parameters are not used: …</code>, because the code only uses the alias.' }],
        changed: [['+', '<code>{% set p = params %}</code>'], ['-', 'Parameters no longer detected']],
        chips: chips(['1', 'ok'], ['yes', 'ok'], ['empty', 'bad'], ['broken', 'bad']),
        nodes: { emails: { badge: '24 calls', sub: 'pass voucherCode' }, snippet: { badge: 'no params', badgeTone: 'bad', tone: 'bad', sub: 'p.voucherCode' }, engine: { badge: 'blank code', badgeTone: 'bad' } },
        cards: [
          { id: 'pat', x: 170, y: 370, w: 300, title: 'Snippet (broken)', code: '{% set p = params %}\nyour code: {{ p.voucherCode }}', tone: 'bad' },
          { id: 'out', x: 840, y: 370, w: 250, title: 'Maya sees', code: 'your code:', tone: 'bad' },
        ],
        edges: [{ from: 'emails', to: 'snippet', color: E, label: 'voucherCode', dashed: true, dots: false }, { from: 'snippet', to: 'engine', color: D }, { from: 'engine', to: 'out', color: E }],
        learned: 4,
      },
      {
        label: 'Literal refs', tag: 'Solution', title: 'Write params.<name> out in full',
        body: `<p>Reference every parameter as <code>params.&lt;name&gt;</code>. If you want a short name, build it <b>from literal references</b>, so each one still appears in the code.</p>
          <p>Then declare each one in the Parameters tab and check it in the snippet's <b>Test</b> tab.</p>`,
        callouts: [{ type: 'key', text: 'The parameters are read from the code before it runs. If the text <code>params.voucherCode</code> isn\'t in the snippet, the value never arrives.' }],
        changed: [['-', '<code>{% set p = params %}</code>'], ['+', '<code>{"voucherCode": params.voucherCode}</code>']],
        chips: chips(['1', 'ok'], ['yes', 'ok'], ['yes', 'ok'], ['all templates', 'ok']),
        nodes: { emails: { badge: '24 calls', badgeTone: 'ok' }, snippet: { badge: 'params', badgeTone: 'ok', sub: 'params.voucherCode' }, engine: { badge: 'rendered', badgeTone: 'ok' } },
        cards: [
          { id: 'pat', x: 170, y: 370, w: 300, title: 'Snippet (fixed)', code: '{% set p = {"voucherCode": params.voucherCode} %}\nyour code: {{ p.voucherCode }}', tone: 'ok' },
          { id: 'out', x: 840, y: 370, w: 250, title: 'Parameters tab', lines: ['voucherCode (string)'] },
        ],
        edges: [{ from: 'emails', to: 'snippet', color: T, label: 'voucherCode' }, { from: 'snippet', to: 'engine', color: D }],
        learned: 5,
      },
      {
        label: 'Condition node', tag: 'Problem', title: 'No catalogs in a scenario Condition node',
        body: `<p>A back-in-stock scenario should only continue if the product still exists in the <code>products</code> catalog. You write the check in a <b>Condition node</b>'s code editor.</p>
          <p>It doesn't compile. In that editor <b><code>catalogs</code> isn't defined</b>.</p>`,
        callouts: [{ type: 'good', text: 'Write a condition as <code>{% if … %}True{% else %}False{% endif %}</code>. <code>{{ x }} == "y"</code> only prints text.' }],
        changed: [['+', 'Catalog lookup in a Condition node'], ['-', 'Compile error']],
        chips: chips(['—', ''], ['no', 'bad'], ['—', ''], ['blocked', 'bad']),
        nodes: { snippet: { sub: 'Asset Manager' }, cond: { badge: 'compile error', badgeTone: 'bad', tone: 'bad', sub: 'catalogs undefined' }, engine: { badge: 'compile error', badgeTone: 'bad', tone: 'bad' } },
        cards: [
          pat('{% if catalogs.products.item_by_id("<item id>") %}True{% else %}False{% endif %}', 'Condition node code'),
          out('Variables are possibly undefined: catalogs', false),
        ],
        edges: [{ from: 'cond', to: 'engine', color: E, label: 'catalogs.…' }, { from: 'engine', to: 'out', color: E }],
        learned: 5,
      },
      {
        label: 'Snippet trick', tag: 'Solution', title: 'Move the lookup into a snippet',
        body: `<p>Put the catalog lookup in a snippet and call the snippet from the Condition node, passing the item ID as a parameter. <b>Inside the snippet, <code>catalogs</code> works.</b></p>
          <p>An item ID that doesn't exist is falsy, so the <code>if</code> doubles as an existence check.</p>`,
        callouts: [
          { type: 'watch', text: 'The snippet docs don\'t list Condition nodes as a supported place. It worked when tested in a real project, but it isn\'t documented. Test it in your project before you rely on it.' },
          { type: 'good', text: 'Catalog names and item IDs here are placeholders.' },
        ],
        changed: [['+', 'Snippet <code>item-exists</code> with <code>params.itemId</code>'], ['~', 'Condition node calls the snippet']],
        chips: chips(['1', 'ok'], ['yes', 'ok'], ['yes', 'ok'], ['email + scenario', 'ok']),
        nodes: { snippet: { badge: 'catalogs OK', badgeTone: 'ok', sub: 'item_by_id(params.itemId)' }, cond: { badge: 'True / False', badgeTone: 'ok', sub: 'calls the snippet' }, engine: { badge: 'rendered', badgeTone: 'ok' } },
        cards: [
          pat('{{ snippet("<snippet id>",\n  {"itemId": "<item id>"}) }}', 'Condition node code'),
          { id: 'out', x: 840, y: 370, w: 250, title: 'Snippet', code: '{% if catalogs.products.item_by_id(params.itemId) %}True{% else %}False{% endif %}' },
        ],
        edges: [{ from: 'cond', to: 'snippet', color: T, label: 'itemId' }, { from: 'snippet', to: 'engine', color: D, label: 'catalogs.…' }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li><b>Macros</b> are for reuse inside one template.</li>
            <li><code>{% include %}</code> and <code>{% import %}</code> <b>don't work</b>: there's nothing to load from.</li>
            <li><b>Snippets</b> live in Asset Manager → Snippets. Call them with <code>{{ snippet("&lt;id&gt;", {…}) }}</code>.</li>
            <li>Parameters: <code>params.&lt;name&gt;</code>, declared in the Parameters tab. Pass Jinja values without <code>{{ }}</code>.</li>
            <li>Never alias <code>params</code>. Parameters are found by reading the code for <code>params.&lt;name&gt;</code>.</li>
            <li>A snippet gets <code>catalogs</code> into a scenario Condition node (works, but undocumented).</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'One snippet, many callers: fix it once, every template gets the fix.' }],
        chips: chips(['1', 'ok'], ['yes', 'ok'], ['yes', 'ok'], ['everywhere', 'ok']),
        nodes: { emails: { badge: '24 calls', badgeTone: 'ok' }, snippet: { y: 210, badge: '1 copy', badgeTone: 'ok', sub: 'params.voucherCode' }, cond: { y: 300, badge: 'True / False', badgeTone: 'ok' }, engine: { x: 850, y: 210, badge: 'rendered', badgeTone: 'ok' } },
        edges: [{ from: 'emails', to: 'snippet', color: T }, { from: 'cond', to: 'snippet', color: T }, { from: 'snippet', to: 'engine', color: D }],
        learned: 6,
      },
    ],
  };
})();

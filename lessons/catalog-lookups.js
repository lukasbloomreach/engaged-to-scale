// Sources: documentation.bloomreach.com/engagement/docs/personalization-using-jinja (catalogs[...].item_by_id,
// items_by_id, 100-ID limit), /docs/jinja (where Jinja works).
// Rendered on the real Bloomreach email preview (test project, catalog `products` with items 1001-1003) on 2026-12-09:
// every template and output/error in steps 1-9, the 101-ID error, and integer IDs. Errors are copied verbatim.
// Step 9: the snippet body was rendered with literal IDs 1001/1004 in place of params.itemId (True/False). The
// Condition-node limit itself comes from an earlier live test in a scenario, not from this email renderer.
(() => {
  const C = { TPL: '#7a5aa6', CAT: '#b0567a', DATA: '#3f6f9a', OUT: '#3f8f5a', ERR: '#c2412d' };

  const step = o => {
    const ok = !o.error;
    return {
      label: o.label, tag: o.tag, title: o.title, body: o.body, callouts: o.callouts, changed: o.changed, learned: o.learned,
      chips: [
        { label: 'Compiles', value: o.compileError ? 'no' : 'yes', tone: o.compileError ? 'bad' : 'ok' },
        { label: 'Renders', value: ok ? 'yes' : 'no', tone: ok ? 'ok' : 'bad' },
        { label: 'Items found', value: o.found, tone: o.foundTone || '' },
        { label: 'Maya sees', value: o.sees, tone: o.seesTone || (ok ? 'ok' : 'bad') },
      ],
      nodes: {
        profile: { sub: o.profile || 'viewed: 1001' },
        catalog: { sub: o.catSub || 'products<br>1001 · 1002 · 1003', badge: o.catBadge, badgeTone: o.catBadgeTone, tone: o.catTone || '' },
        engine: { tone: ok ? '' : 'bad', badge: o.compileError ? 'compile error' : o.error ? 'render error' : 'rendered', badgeTone: ok ? 'ok' : 'bad' },
      },
      cards: [
        { id: 'tpl', x: 175, y: 335, w: 310, title: o.tplTitle || 'Email template', code: o.code },
        { id: 'out', x: 830, y: 345, w: 270, title: ok ? 'What Maya sees' : 'Bloomreach says', code: o.error || o.out, tone: ok ? (o.outTone || 'ok') : 'bad' },
      ],
      edges: [
        { from: 'tpl', to: 'engine', color: C.TPL },
        { from: 'profile', to: 'engine', color: C.DATA, label: 'item ID' },
        ...(o.compileError ? [] : [{ from: 'catalog', to: 'engine', color: o.catEdgeColor || C.CAT, label: o.catEdge || 'item_by_id' }]),
        ...(o.compileError ? [] : [{ from: 'engine', to: 'out', color: ok ? C.OUT : C.ERR }]),
      ],
    };
  };

  LESSONS['catalog-lookups'] = {
    title: 'Catalog Lookups',
    summary: 'Pull product data into an email with item_by_id and items_by_id, and learn which mistakes stop the whole email and which ones fail silently.',
    minutes: 10, level: 'Intermediate',
    verified: 'Every template rendered on the real Bloomreach email preview, against a real catalog, on 2026-12-09',
    learn: [
      'item_by_id and reading catalog fields',
      'Unknown catalog names: compile vs render errors',
      'Catalog names in variables',
      'A missing item is falsy: the existence check',
      'items_by_id: order, gaps and the 100-ID limit',
      'Guarding [0] and catalogs in Condition nodes',
    ],
    legend: [[C.TPL, 'template'], [C.DATA, 'profile data'], [C.CAT, 'catalog lookup'], [C.OUT, 'rendered output'], [C.ERR, 'error']],
    nodes: {
      profile: { x: 170, y: 90, kind: 'profile', icon: '👤', label: 'Maya' },
      catalog: { x: 400, y: 90, kind: 'catalog', icon: '🗂️', label: 'Catalog' },
      engine: { x: 500, y: 300, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja', sub: 'email render' },
    },
    steps: [
      step({
        label: 'The brief', tag: 'Setup', title: 'Remind Maya what she looked at',
        body: `<p>shop.example sends a reminder to people who viewed a product but didn't buy. Maya looked at product <code>1001</code>.</p>
          <p>The profile only stores the <b>ID</b>. Title and price live in the <code>products</code> catalog. <code>catalogs.products.item_by_id("1001")</code> fetches the row, and you read its fields like <code>item.title</code>.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered against a real catalog with three items: 1001 (curtain), 1002 (bed set), 1003 (garden chair).' },
          { type: 'good', text: 'The item ID isn\'t one of the item\'s fields: <code>item.item_id</code> rendered empty. You already have the ID, because you passed it in.' },
        ],
        code: '{% set item = catalogs.products.item_by_id("1001") %}\n<p>You looked at {{ item.title }},\n{{ item.price }} EUR</p>',
        out: 'You looked at Blackout Curtain 140x245 Grey, 29.99 EUR', found: '1 of 1', foundTone: 'ok', sees: 'curtain', catBadge: '1001 found', catBadgeTone: 'ok', learned: 1,
      }),
      step({
        label: 'Typo', tag: 'Problem', title: 'One letter missing: product vs products',
        body: `<p>A colleague copies the block into a second email and writes <code>catalogs.product</code>.</p>
          <p>Bloomreach checks a written-out catalog name <b>when it compiles the template</b>. The name doesn't exist, so <b>nothing renders</b> for anyone.</p>`,
        callouts: [{ type: 'key', text: 'A compile error is the friendly kind: you see it in the preview before anything is sent.' }],
        changed: [['~', '<code>catalogs.products</code> → <code>catalogs.product</code>']],
        compileError: true,
        code: '{% set item = catalogs.product.item_by_id("1001") %}\n<p>You looked at {{ item.title }},\n{{ item.price }} EUR</p>',
        error: "Catalog with name product doesn't exist", found: '—', sees: 'nothing', catTone: 'ghost', catSub: 'product?<br>no such catalog', learned: 2,
      }),
      step({
        label: 'Name in a var', tag: 'Solution', title: 'Keep the catalog name in a variable',
        body: `<p>shop.example has one catalog per language, so the name should come from a variable. With catalogs that's allowed: <code>catalogs[name]</code>.</p>
          <p>Maya now viewed the bed set, <code>1002</code>. The price is a number, so <code>499.0</code> prints with one decimal. <code>"%.2f" | format(...)</code> fixes that.</p>`,
        callouts: [
          { type: 'good', text: '<code>aggregates[...]</code> and <code>reports[...]</code> need a literal key (see the Jinja Basics lesson). <b>Catalogs are the exception.</b>' },
          { type: 'live', text: 'Without the format filter the same line rendered <code>499.0 EUR</code>.' },
        ],
        changed: [['+', '<code>{% set name = "products" %}</code>'], ['+', '<code>"%.2f" | format(item.price)</code>']],
        profile: 'viewed: 1002',
        code: '{% set name = "products" %}\n{% set item = catalogs[name].item_by_id("1002") %}\n<p>You looked at {{ item.title }},\n{{ "%.2f" | format(item.price) }} EUR</p>',
        out: 'You looked at Bed & Mattress Set, 499.00 EUR', found: '1 of 1', foundTone: 'ok', sees: 'bed set', catBadge: '1002 found', catBadgeTone: 'ok', catEdge: 'catalogs[name]', learned: 3,
      }),
      step({
        label: 'Var typo', tag: 'Problem', title: 'Now the typo slips past the check',
        body: `<p>Same typo as before, but inside the variable: <code>"product"</code>.</p>
          <p>With a variable, Bloomreach can't check the name at compile time. The template <b>saves fine</b> and only fails <b>at render time</b>, for every recipient.</p>`,
        callouts: [{ type: 'watch', text: 'A variable name trades an early compile error for a late render error. Preview every language variant before you send.' }],
        changed: [['~', '<code>"products"</code> → <code>"product"</code>'], ['-', 'Error moves from compile time to render time']],
        profile: 'viewed: 1002',
        code: '{% set name = "product" %}\n{% set item = catalogs[name].item_by_id("1002") %}\n<p>You looked at {{ item.title }},\n{{ item.price }} EUR</p>',
        error: 'CatalogsAccessor object has no attribute product', found: '—', sees: 'nothing', catTone: 'bad', catSub: 'product?', catEdge: 'catalogs[name]', catEdgeColor: C.ERR, learned: 3,
      }),
      step({
        label: 'Gone item', tag: 'Problem', title: 'The product was removed from the catalog',
        body: `<p>Tom on the merchandising team removes product <code>1004</code> from the feed. A few days earlier, 200 visitors viewed it.</p>
          <p><code>item_by_id</code> for an ID that isn't there <b>doesn't raise an error</b>. Every field renders as nothing, and the email goes out as <b>"You looked at , EUR"</b>.</p>`,
        callouts: [{ type: 'watch', text: 'Preview with a profile whose item is gone. Your own profile usually points at a product that still exists.' }],
        changed: [['-', '"You looked at , EUR" for 200 recipients']],
        profile: 'viewed: 1004',
        code: '{% set item = catalogs.products.item_by_id("1004") %}\n<p>You looked at {{ item.title }},\n{{ item.price }} EUR</p>',
        out: 'You looked at , EUR', outTone: 'bad', found: '0 of 1', foundTone: 'bad', sees: 'blanks', seesTone: 'bad', catBadge: '1004 missing', catBadgeTone: 'bad', catTone: 'warn', learned: 3,
      }),
      step({
        label: 'Existence check', tag: 'Solution', title: 'Check the item before using it',
        body: `<p>A missing item is <b>falsy</b>. So <code>{% if item %}</code> is the existence check, and the <code>else</code> branch shows something useful instead.</p>`,
        callouts: [{ type: 'key', text: 'Look up first, check second, print third. Never print a catalog field you haven\'t checked.' }],
        changed: [['+', '<code>{% if item %} … {% else %} … {% endif %}</code>'], ['~', 'Blanks → "New in this week"']],
        profile: 'viewed: 1004',
        code: '{% set item = catalogs.products.item_by_id("1004") %}\n<p>{% if item %}You looked at {{ item.title }},\n{{ item.price }} EUR{% else %}New in this week:\nshop.example/new{% endif %}</p>',
        out: 'New in this week: shop.example/new', found: '0 of 1', foundTone: 'warn', sees: 'fallback', catBadge: '1004 missing', catBadgeTone: 'warn', learned: 4,
      }),
      step({
        label: 'Many items', tag: 'Problem', title: 'Three viewed products, one gap',
        body: `<p>Now you list everything Maya viewed: <code>1003</code>, <code>1004</code>, <code>1001</code>. <code>items_by_id</code> fetches them in one call and <b>keeps your order</b>.</p>
          <p>The missing <code>1004</code> isn't dropped. It comes back as an <b>empty slot</b>, and the loop prints an empty bullet.</p>
          <p>Fix: <code>| select | list</code> drops the empty slots.</p>`,
        callouts: [
          { type: 'good', text: 'With <code>| select | list</code> the same loop rendered <code>- Garden Chair - Blackout Curtain 140x245 Grey</code>.' },
          { type: 'watch', text: 'At most 100 IDs per call. With 101 the render fails: <code>Too many ids in items_by_id for catalog products</code>.' },
        ],
        changed: [['+', '<code>items_by_id([...])</code>'], ['-', 'Empty bullet for 1004']],
        profile: 'viewed: 1003, 1004, 1001',
        code: '{% set items = catalogs.products.items_by_id(["1003", "1004", "1001"]) %}\n<p>{% for i in items %}- {{ i.title }} {% endfor %}</p>',
        out: '- Garden Chair - - Blackout Curtain 140x245 Grey', outTone: 'bad', found: '2 of 3', foundTone: 'warn', sees: 'empty bullet', seesTone: 'warn', catBadge: '1004 missing', catBadgeTone: 'warn', catEdge: 'items_by_id', learned: 5,
      }),
      step({
        label: 'Empty list', tag: 'Problem', title: '"Top pick" when nothing is left',
        body: `<p>The header shows the first viewed product: <code>items[0]</code>. For a customer whose only viewed item is gone, the list is empty after <code>select</code>.</p>
          <p><code>[0]</code> on an empty list is a <b>render error</b>, so this customer gets <b>no email</b>. Guard it with <code>items | length > 0</code>.</p>`,
        callouts: [
          { type: 'good', text: 'With the guard, the same customer rendered <code>New in this week: shop.example/new</code>.' },
          { type: 'key', text: 'Bloomreach Jinja has no <code>try</code>. An <code>if</code> guard is the only way to avoid a render error.' },
        ],
        changed: [['+', '<code>items[0]</code> header'], ['-', 'Render error when the list is empty']],
        profile: 'viewed: 1004',
        code: '{% set items = catalogs.products.items_by_id(["1004"]) | select | list %}\n<p>Top pick: {{ items[0].title }}</p>',
        error: 'list object has no element 0', found: '0 of 1', foundTone: 'bad', sees: 'no email', catBadge: '1004 missing', catBadgeTone: 'bad', catEdge: 'items_by_id', learned: 5,
      }),
      step({
        label: 'Condition node', tag: 'Problem', title: 'The same lookup in a scenario condition',
        body: `<p>Last idea: in the scenario, only send the reminder if the product still exists. You paste the lookup into a <b>Condition</b> node's code editor.</p>
          <p>It fails at compile time with <code>Variables are possibly undefined: catalogs</code>. The Condition, Set attribute and Add event code editors <b>don't have <code>catalogs</code></b>.</p>
          <p>Fix: put the lookup in a <b>snippet</b> that prints <code>True</code> or <code>False</code>, and call the snippet from the condition.</p>`,
        callouts: [
          { type: 'watch', text: 'Each place that runs Jinja has its own variables. Something that works in an email can be undefined in a scenario node.' },
          { type: 'good', text: 'This was tested in a real scenario earlier, not in the email preview used for the rest of this lesson.' },
        ],
        changed: [['+', 'Snippet that returns True / False'], ['~', 'Condition calls the snippet']],
        tplTitle: 'Snippet called from the Condition',
        code: '{%- if catalogs.products.item_by_id(params.itemId) -%}\nTrue\n{%- else -%}\nFalse\n{%- endif -%}',
        out: 'itemId 1001 → True\nitemId 1004 → False', found: '1 of 2', foundTone: 'warn', sees: 'skipped if gone', seesTone: 'ok', catBadge: 'checked', catBadgeTone: 'ok', learned: 6,
      }),
      step({
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li><code>catalogs.&lt;name&gt;.item_by_id(id)</code> fetches one item. Read fields as <code>item.title</code>.</li>
            <li>A written-out unknown catalog name is a <b>compile error</b>. A wrong name in a variable is a <b>render error</b>.</li>
            <li><code>catalogs[name]</code> with a variable works, unlike <code>aggregates</code>.</li>
            <li>A missing item renders <b>blanks, not an error</b>. Check it with <code>{% if item %}</code>.</li>
            <li><code>items_by_id</code> keeps your order, returns empty slots for missing IDs, and takes at most 100 IDs.</li>
            <li>Guard <code>[0]</code> with <code>| length > 0</code>. In Condition nodes, use a snippet.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next up: Recommendations, which return catalog items you didn\'t pick yourself.' }],
        profile: 'viewed: 1001',
        code: '{% set item = catalogs.products.item_by_id("1004") %}\n<p>{% if item %}You looked at {{ item.title }},\n{{ item.price }} EUR{% else %}New in this week:\nshop.example/new{% endif %}</p>',
        out: 'New in this week: shop.example/new', found: 'checked', foundTone: 'ok', sees: 'no blanks', catBadge: 'guarded', catBadgeTone: 'ok', learned: 6,
      }),
    ],
  };
})();

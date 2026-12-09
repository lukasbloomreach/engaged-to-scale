// Sources: documentation.bloomreach.com/engagement/docs/integrate-recommendations-developer-reference (Jinja call,
// size default 10, fill_with_random, catalog_filter operators, constant-ID limitation, cached=False),
// /docs/personalization-using-jinja (recommendations() returns a list of catalog items),
// /docs/using-template-parameters (parameter type `recommendation`), /docs/weblayer-reference (weblayer syntax).
// Rendered on the real Bloomreach email preview on 2026-12-09: the compile error for an ID in a variable (step 2),
// the runtime error for an ID that doesn't exist (step 4), that the size/catalog_filter/fill_with_random/cached
// arguments compile, and the fallback branch (step 7, empty result simulated with []). The test project has no
// recommendation model, so no recommendation output was rendered: those cards are marked as docs examples.
(() => {
  const R = { TPL: '#7a5aa6', REC: '#b0567a', DATA: '#3f6f9a', OUT: '#3f8f5a', ERR: '#c2412d' };
  const ID = '5a7c4dfefb6009323d4c7311'; // the docs' example ID, a placeholder here

  const step = o => {
    const ok = !o.error;
    return {
      label: o.label, tag: o.tag, title: o.title, body: o.body, callouts: o.callouts, changed: o.changed, learned: o.learned,
      chips: [
        { label: 'Model', value: o.model || 'found', tone: o.modelTone || 'ok' },
        { label: 'Items', value: o.items, tone: o.itemsTone || '' },
        { label: 'Renders', value: o.compileError ? 'no (compile)' : ok ? 'yes' : 'no', tone: ok ? 'ok' : 'bad' },
        { label: 'Source', value: o.source || 'docs', tone: '' },
      ],
      nodes: {
        profile: { sub: o.profile || '0 purchases<br>12 views' },
        model: { sub: o.modelSub || 'Personalized for you<br>products catalog', tone: o.modelNodeTone || '', badge: o.badge, badgeTone: o.badgeTone },
        engine: { tone: ok ? '' : 'bad', badge: o.compileError ? 'compile error' : o.error ? 'render error' : 'rendered', badgeTone: ok ? 'ok' : 'bad' },
      },
      cards: [
        { id: 'tpl', x: 175, y: 335, w: 310, title: 'Email template', code: o.code },
        { id: 'out', x: 830, y: 345, w: 270, title: o.outTitle || (ok ? 'What Maya sees' : 'Bloomreach says'), code: o.error || o.out, lines: o.lines, tone: ok ? (o.outTone || 'ok') : 'bad' },
      ],
      edges: [
        { from: 'tpl', to: 'engine', color: R.TPL },
        { from: 'profile', to: 'model', color: R.DATA, label: 'history' },
        ...(o.compileError ? [] : [{ from: 'model', to: 'engine', color: o.error ? R.ERR : R.REC, label: o.edge || 'item list' }]),
        ...(o.compileError ? [] : [{ from: 'engine', to: 'out', color: ok ? R.OUT : R.ERR }]),
      ],
    };
  };

  LESSONS['recommendations'] = {
    title: 'Recommendations',
    summary: 'Put a "Picked for you" block in an email, then handle the cases the happy path hides: a variable ID, a deleted model, too few items and repeated blocks.',
    minutes: 9, level: 'Intermediate',
    learn: [
      'Calling recommendations() and reading item fields',
      'The ID must be a literal (or a recommendation parameter)',
      'A missing model breaks the whole email',
      'size, catalog_filter and fill_with_random',
      'A fallback block for empty results',
      'cached=False for different results in one email',
    ],
    legend: [[R.TPL, 'template'], [R.DATA, 'customer history'], [R.REC, 'recommended items'], [R.OUT, 'rendered output'], [R.ERR, 'error']],
    nodes: {
      profile: { x: 260, y: 90, kind: 'profile', icon: '👤', label: 'Maya' },
      model: { x: 740, y: 90, kind: 'model', icon: '🎯', label: 'Recommendation' },
      engine: { x: 500, y: 300, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja', sub: 'email render' },
    },
    steps: [
      step({
        label: 'The block', tag: 'Setup', title: 'Four products picked for Maya',
        body: `<p>shop.example's weekly email ends with four products "Picked for you". A <b>recommendation</b> set up in Bloomreach chooses them from the <code>products</code> catalog, based on what each customer did.</p>
          <p>In Jinja, <code>recommendations("&lt;ID&gt;", size=4)</code> returns a <b>list of catalog items</b>. Loop over it and read fields like <code>item.title</code>, the same as a catalog lookup.</p>`,
        callouts: [
          { type: 'good', text: 'Without <code>size</code> you get 10 items. The docs suggest at most 100.' },
          { type: 'good', text: 'The ID in these examples is the placeholder from the docs. Use the ID shown on your recommendation after you save it.' },
        ],
        code: `<ul>{% for item in recommendations("${ID}", size=4) %}\n<li><a href="{{ item.url }}">{{ item.title }}</a></li>\n{% endfor %}</ul>`,
        outTitle: 'Expected (docs)', outTone: '', lines: ['4 items from the catalog', 'each with its catalog fields', '<code>item.title</code>, <code>item.url</code>, …'],
        items: '4', itemsTone: 'ok', badge: '4 items', badgeTone: 'ok', learned: 1,
      }),
      step({
        label: 'ID in a var', tag: 'Problem', title: 'Keeping the ID in a variable',
        body: `<p>To tidy up, you move the ID into <code>{% set rec = … %}</code> at the top of the template.</p>
          <p>Bloomreach rejects it <b>at compile time</b>. The first argument of <code>recommendations()</code> must be a <b>constant string</b>.</p>`,
        callouts: [{ type: 'live', text: 'Error copied from the real email preview.' }],
        changed: [['+', '<code>{% set rec = "…" %}</code>'], ['-', 'Template no longer compiles']],
        compileError: true,
        code: `{% set rec = "${ID}" %}\n<ul>{% for item in recommendations(rec, size=4) %}\n<li>{{ item.title }}</li>\n{% endfor %}</ul>`,
        error: 'First recommendations argument definition ID must be a constant string or a param of type recommendation',
        model: '?', modelTone: 'bad', items: '—', source: 'rendered', modelNodeTone: 'ghost', learned: 2,
      }),
      step({
        label: 'Literal ID', tag: 'Solution', title: 'Write the ID where you call it',
        body: `<p>Put the ID straight into the call.</p>
          <p>The error names one other option: a <b>parameter of type <code>recommendation</code></b>. In templates with parameters (weblayers, for example) that gives marketers a dropdown of the project's recommendations, and your code receives the chosen ID.</p>`,
        callouts: [{ type: 'key', text: 'Treat the ID like a catalog name written out in full: it goes in the call itself, not in a variable.' }],
        changed: [['-', '<code>{% set rec %}</code>'], ['~', 'ID written into the call']],
        code: `<ul>{% for item in recommendations("${ID}", size=4) %}\n<li>{{ item.title }}</li>\n{% endfor %}</ul>`,
        outTitle: 'Expected (docs)', outTone: '', lines: ['4 items', 'compiles again'],
        items: '4', itemsTone: 'ok', badge: '4 items', badgeTone: 'ok', learned: 2,
      }),
      step({
        label: 'Deleted model', tag: 'Problem', title: 'Someone deletes the recommendation',
        body: `<p>During a clean-up, Tom deletes recommendations he thinks are unused. One of them is yours.</p>
          <p>The template still <b>compiles</b>, because the ID is a valid constant. It fails <b>at render time</b>, so the whole email fails, not just the block.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered with an ID that doesn\'t exist in the test project. The same error appears with <code>size</code>, <code>catalog_filter</code> and <code>fill_with_random</code> added.' },
          { type: 'watch', text: 'There\'s no <code>try</code> in Bloomreach Jinja, so you can\'t catch this. Check where a recommendation is used before you delete it.' },
        ],
        changed: [['-', 'Recommendation deleted'], ['-', 'Every recipient: render error']],
        code: `<ul>{% for item in recommendations("${ID}", size=4) %}\n<li>{{ item.title }}</li>\n{% endfor %}</ul>`,
        error: `Recommendation ${ID} does not exist.`,
        model: 'deleted', modelTone: 'bad', items: '—', source: 'rendered', modelNodeTone: 'bad', modelSub: 'deleted', edge: 'not found', learned: 3,
      }),
      step({
        label: 'Too few', tag: 'Problem', title: 'Under 100 EUR, and Maya is new',
        body: `<p>The model is back. Marketing wants only items under 100 EUR, so you add a runtime <code>catalog_filter</code>.</p>
          <p>Maya is new: no purchases, a few views. The docs say a recommendation <b>isn't guaranteed to return <code>size</code> items</b>. With a narrow filter it can return fewer, or none, and the block shows a gap.</p>`,
        callouts: [{ type: 'good', text: '<code>catalog_filter</code> takes constraint objects with <code>string</code>, <code>number</code>, <code>boolean</code>, <code>date</code> and <code>list</code> operators. It isn\'t supported for the Filter based template.' }],
        changed: [['+', '<code>catalog_filter</code>: price less than 100']],
        code: `{% set f = [{"property": "price", "constraint": {"type": "number",\n  "operator": "less than", "operands": [{"type": "constant", "value": 100}]}}] %}\n{% for item in recommendations("${ID}", size=4, catalog_filter=f) %}\n<li>{{ item.title }}</li>\n{% endfor %}`,
        outTitle: 'Possible (docs)', outTone: 'bad', lines: ['1 item, or none', '3 empty slots'],
        items: '0–1 of 4', itemsTone: 'bad', badge: 'too few', badgeTone: 'warn', profile: '0 purchases<br>3 views', learned: 4,
      }),
      step({
        label: 'Fill random', tag: 'Solution', title: 'Top up with fill_with_random',
        body: `<p><code>fill_with_random=true</code> fills the gap with <b>random catalog items that match the filter</b>, so Maya still sees four products under 100 EUR.</p>`,
        callouts: [{ type: 'watch', text: 'Not every engine tops up. <b>Similar attributes</b> and <b>Similar descriptions</b> return fewer items instead, so you still need the fallback in the next step.' }],
        changed: [['+', '<code>fill_with_random=true</code>']],
        code: `{# f = the filter from the last step #}\n{% for item in recommendations("${ID}", size=4,\n  catalog_filter=f, fill_with_random=true) %}\n<li>{{ item.title }}</li>\n{% endfor %}`,
        outTitle: 'Expected (docs)', outTone: '', lines: ['1 recommended item', '+ 3 random items under 100 EUR'],
        items: '4 of 4', itemsTone: 'ok', badge: '1 + 3 random', badgeTone: 'ok', profile: '0 purchases<br>3 views', learned: 4,
      }),
      step({
        label: 'Fallback', tag: 'Solution', title: 'A fallback when the list is empty',
        body: `<p>For the engines that don't top up, check the list before you print it. If it's empty, show bestsellers from the catalog instead.</p>
          <p>Here the empty result is <b>simulated with <code>[]</code></b>. In the real template that line is <code>recommendations(…) | list</code>.</p>`,
        callouts: [{ type: 'live', text: 'The fallback branch rendered on the real preview, with bestsellers 1002 and 1003 from the catalog.' }],
        changed: [['+', '<code>{% if recs | length > 0 %}</code>'], ['+', 'Bestseller fallback from the catalog']],
        code: '{% set recs = [] %}\n{% if recs | length > 0 %}<p>{% for item in recs %}{{ item.title }}; {% endfor %}</p>\n{% else %}{% set best = catalogs.products.items_by_id(["1002", "1003"]) | select | list %}\n<p>Bestsellers: {% for item in best %}{{ item.title }}; {% endfor %}</p>{% endif %}',
        out: 'Bestsellers: Bed & Mattress Set; Garden Chair;',
        items: '0 → 2 fallback', itemsTone: 'warn', source: 'rendered', badge: 'empty', badgeTone: 'warn', profile: '0 purchases<br>3 views', learned: 5,
      }),
      step({
        label: 'Same items', tag: 'Problem', title: 'Two blocks, the same four products',
        body: `<p>The email gets a second block lower down, "More ideas", calling the same recommendation with the same arguments.</p>
          <p>By default Bloomreach <b>caches</b> the call. The same ID and arguments return <b>the same items</b> to the same customer across the campaign, so both blocks match.</p>
          <p>Fix: add <code>cached=False</code> to the second call.</p>`,
        callouts: [
          { type: 'good', text: '<code>cached</code> exists only in Jinja. The REST API doesn\'t cache per customer at all.' },
          { type: 'good', text: 'In weblayer docs you\'ll also see <code>recommendations["&lt;ID&gt;"][:8]</code>: the same idea, with the item count set by the slice.' },
        ],
        changed: [['+', '<code>cached=False</code> on the second block'], ['~', 'Second block shows different items']],
        code: `{% for item in recommendations("${ID}", size=4,\n  fill_with_random=true, cached=False) %}\n<li>{{ item.title }}</li>\n{% endfor %}`,
        outTitle: 'Expected (docs)', outTone: '', lines: ['Block 1: 4 items (cached)', 'Block 2: a fresh call'],
        items: '4 + 4', itemsTone: 'ok', badge: '2 calls', badgeTone: 'ok', learned: 6,
      }),
      step({
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li><code>recommendations("&lt;ID&gt;", size=…)</code> returns catalog items. Read fields as <code>item.title</code>.</li>
            <li>The ID must be a <b>constant string</b> or a <code>recommendation</code> parameter. A variable is a compile error.</li>
            <li>A deleted model is a <b>render error</b> for every recipient, and you can't catch it.</li>
            <li><code>catalog_filter</code> narrows the results. <code>fill_with_random=true</code> tops up, except for Similar attributes and Similar descriptions.</li>
            <li>Check <code>| length</code> and show a <b>fallback</b> when the list is empty.</li>
            <li>The same call returns the same items. Use <code>cached=False</code> for a different set.</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'Plan for the short list. New customers and narrow filters are where recommendation blocks break.' }],
        code: `{% set recs = recommendations("${ID}", size=4,\n  fill_with_random=true) | list %}\n{% if recs | length > 0 %} … {% else %} bestsellers {% endif %}`,
        outTitle: 'Every case covered', outTone: 'ok', lines: ['4 items, topped up', 'or the bestseller fallback'],
        items: '4', itemsTone: 'ok', badge: 'guarded', badgeTone: 'ok', learned: 6,
      }),
    ],
  };
})();

// Sources: documentation.bloomreach.com/engagement/docs/catalogs (types, reserved attributes, searchable fields,
// Data Hub vs legacy, limits, 90-day auto-delete, no PII), /docs/data-structure (item_id, scheduled imports),
// /docs/web-tracking (product_id on events).
// Rendered on the real email preview on 2026-12-09: the item_by_id existence check for an ID that isn't in the
// catalog ("Item not in catalog") and the unknown catalog name error ("Catalog with name product doesn't exist").
// The catalog name `products` is the one in the test project; real names differ per project.
(() => {
  const DATA = '#3f6f9a', LOOK = '#3f8f5a', IMP = '#c98a1b', BAD = '#c2412d';

  LESSONS['catalogs'] = {
    title: 'Catalogs',
    summary: 'Maya leaves a lamp in her cart and the price drops. See why events should carry an item ID, not a copy of the product, and how catalogs stay fresh, searchable and within limits.',
    minutes: 9, level: 'Beginner',
    learn: [
      'A catalog is a lookup table keyed by item_id',
      'General vs product catalogs',
      'Events carry IDs, templates look up current data',
      'Keeping catalogs fresh',
      'Searchable attributes and when you can change them',
      'Limits, and what never goes in a catalog',
    ],
    legend: [[DATA, 'event data'], [IMP, 'import / API'], [LOOK, 'lookup by ID'], [BAD, 'problem']],
    nodes: {
      feed: { x: 130, y: 120, kind: 'device', icon: '🗂️', label: 'Shop system' },
      catalog: { x: 480, y: 120, kind: 'engine', icon: '📚', label: 'Catalog: products' },
      maya: { x: 830, y: 120, kind: 'profile', icon: '👤', label: "Maya's events" },
      email: { x: 830, y: 390, kind: 'engine', icon: '✉️', label: 'Cart email' },
    },
    steps: [
      {
        label: 'Lookup table', tag: 'Setup', title: 'A catalog is a lookup table',
        body: `<p><code>shop.example</code> sells 4,000 products. Their details live in a <b>catalog</b>: a table with one primary key, <code>item_id</code>, and whatever columns you need.</p>
          <p>There are two types:</p>
          <ul><li><b>General catalog</b>: only <code>item_id</code> is required. Good for stores, articles, translations.</li>
          <li><b>Product catalog</b>: a predefined structure so Bloomreach knows which column is the price, the stock level, the image. Used for recommendations and stock features.</li></ul>`,
        callouts: [{ type: 'key', text: 'Catalogs hold <b>things</b> (products, stores). Customers and events hold <b>people and what they did</b>.' }],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Lamp price', value: '129 EUR' }, { label: 'Email shows', value: '—' }, { label: 'Catalog age', value: 'today', tone: 'ok' }],
        nodes: { feed: { sub: 'product database' }, catalog: { sub: 'item_id · title · price<br>image · stock_level', badge: '4,000 items' } },
        edges: [{ from: 'feed', to: 'catalog', color: IMP, label: 'import' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'products (one row)', lines: ['item_id: LAMP-7', 'title: Desk lamp Arc', 'price: 129', 'stock_level: 14'] }],
        learned: 2,
      },
      {
        label: 'Copied data', tag: 'Problem', title: 'The cart event copies the product',
        body: `<p>Maya adds the Arc desk lamp to her cart. The <code>cart_update</code> event includes <code>title</code> and <code>price: 129</code>, which is fine for analytics: it records what she saw <b>at that moment</b>.</p>
          <p>The abandoned-cart email reads the price <b>from the event</b>. Two days later the lamp is on sale for 99 EUR, and the email still says <b>129 EUR</b>.</p>`,
        callouts: [{ type: 'watch', text: 'An event is a snapshot. Anything copied into it is frozen at tracking time: price, stock, title, image.' }],
        changed: [['-', 'Email shows 129 EUR, the shop shows 99 EUR']],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Lamp price', value: '99 EUR' }, { label: 'Email shows', value: '129 EUR', tone: 'bad' }, { label: 'Catalog age', value: 'today', tone: 'ok' }],
        nodes: { feed: { sub: 'sale: LAMP-7 → 99' }, catalog: { sub: 'LAMP-7 · price: 99', badge: 'updated', badgeTone: 'ok' }, maya: { sub: 'cart_update<br>LAMP-7 · price: 129', badge: '2 days ago' }, email: { sub: 'reads event.price', badge: '129 EUR', badgeTone: 'bad', tone: 'bad' } },
        edges: [{ from: 'maya', to: 'email', color: BAD, label: 'old price' }, { from: 'feed', to: 'catalog', color: IMP, label: 'import' }],
        learned: 2,
      },
      {
        label: 'Look up', tag: 'Solution', title: 'Keep the ID, look up the rest',
        body: `<p>The event only needs to say <b>which</b> product: <code>product_id: LAMP-7</code>. At send time the email looks up the <b>current</b> row in the catalog with <code>item_by_id</code>.</p>
          <p>If the ID isn't in the catalog (the product was removed, or the ID was tracked wrong), <code>item_by_id</code> returns nothing, so you can check for it and skip the block.</p>`,
        callouts: [{ type: 'live', text: 'Rendered in a test project, with an ID that isn\'t in the catalog: the check below printed <code>Item not in catalog</code>.' }],
        changed: [['+', '<code>catalogs.products.item_by_id(...)</code> at send time'], ['~', 'Email price 129 → 99']],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Lamp price', value: '99 EUR' }, { label: 'Email shows', value: '99 EUR', tone: 'ok' }, { label: 'Catalog age', value: 'today', tone: 'ok' }],
        nodes: { catalog: { sub: 'LAMP-7 · price: 99' }, maya: { sub: 'cart_update<br>product_id: LAMP-7' }, email: { sub: 'looks up LAMP-7', badge: '99 EUR', badgeTone: 'ok' } },
        edges: [{ from: 'maya', to: 'email', color: DATA, label: 'product_id' }, { from: 'catalog', to: 'email', color: LOOK, label: 'item_by_id', ctrl: [560, 400] }],
        cards: [{ x: 300, y: 380, w: 320, title: 'Cart email', code: '{% set item = catalogs.products.item_by_id("SKU-42") %}\n{% if item %}{{ item.title }}{% else %}Item not in catalog{% endif %}\n→ Item not in catalog' }],
        learned: 3,
      },
      {
        label: 'Name typo', tag: 'Problem', title: 'One letter off: nothing renders',
        body: `<p>A copy of the template says <code>catalogs["product"]</code> instead of <code>products</code>.</p>
          <p>That isn't a blank value. The catalog name is checked <b>before rendering</b>, so the whole email fails with a compile error.</p>`,
        callouts: [{ type: 'live', text: 'Rendered: <code>Catalog with name product doesn\'t exist</code>.' }, { type: 'good', text: 'Unlike <code>aggregates[...]</code>, a catalog name may come from a variable, which is handy for per-language catalogs.' }],
        changed: [['-', '<code>catalogs["product"]</code>: compile error']],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Lamp price', value: '99 EUR' }, { label: 'Email shows', value: 'nothing', tone: 'bad' }, { label: 'Catalog age', value: 'today', tone: 'ok' }],
        nodes: { catalog: { sub: 'name: products' }, maya: { sub: 'product_id: LAMP-7' }, email: { sub: 'compile error', badge: 'not sent', badgeTone: 'bad', tone: 'bad' } },
        edges: [{ from: 'email', to: 'catalog', color: BAD, label: '"product"?', dashed: true, dots: false, ctrl: [560, 400] }],
        cards: [{ x: 300, y: 380, w: 320, title: 'Bloomreach says', code: 'Catalog with name product doesn\'t exist', tone: 'bad' }],
        learned: 3,
      },
      {
        label: 'Stale', tag: 'Problem', title: 'The catalog stopped updating',
        body: `<p>A lookup is only as fresh as the catalog. The nightly import broke on Friday, and on Monday the email still recommends a lamp that <b>sold out</b> on Saturday.</p>
          <p>Catalogs are usually kept fresh with <b>scheduled imports</b> from your data source, or pushed through the <b>Catalog API</b>. Monitor the import like any other production job.</p>`,
        callouts: [{ type: 'watch', text: 'A catalog with no usage for 90 days (no access from the app and no import) is <b>deleted automatically</b>.' }],
        changed: [['-', 'Import failed: <code>stock_level</code> frozen at 14']],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Lamp stock', value: '0 in shop' }, { label: 'Email shows', value: 'in stock', tone: 'bad' }, { label: 'Catalog age', value: '3 days', tone: 'bad' }],
        nodes: { feed: { sub: 'LAMP-7 sold out', badge: 'import failed', badgeTone: 'bad', tone: 'bad' }, catalog: { sub: 'LAMP-7 · stock_level: 14', badge: '3 days old', badgeTone: 'warn', tone: 'warn' }, email: { sub: 'recommends LAMP-7', badge: 'sold out', badgeTone: 'bad' } },
        edges: [{ from: 'feed', to: 'catalog', color: BAD, label: 'import ✗', dashed: true, dots: false }, { from: 'catalog', to: 'email', color: LOOK, ctrl: [560, 400] }],
        learned: 4,
      },
      {
        label: 'Product catalog', tag: 'Solution', title: 'Map the product catalog',
        body: `<p>Bloomreach recognises <b>reserved attributes</b> in a product catalog: <code>item_id</code>, <code>product_id</code>, <code>title</code>, <code>price</code>, <code>stock_level</code>, <code>active</code>, <code>url</code>, <code>image</code> and more.</p>
          <p><code>item_id</code> is the <b>variant</b> (size, colour), <code>product_id</code> the base product. Choose the <b>main catalog</b> and map these attributes in <b>Data manager &gt; Mapping</b>, so recommendations and stock features know where to look.</p>`,
        callouts: [{ type: 'watch', text: 'Don\'t use <code>/</code> in <code>item_id</code> values. Edits through the Catalog API and the UI don\'t work for those items.' }],
        changed: [['+', 'Main catalog mapped'], ['~', 'Import fixed, stock back in sync']],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Lamp stock', value: '0' }, { label: 'Email shows', value: 'in-stock only', tone: 'ok' }, { label: 'Catalog age', value: 'today', tone: 'ok' }],
        nodes: { feed: { sub: 'nightly import' }, catalog: { sub: 'main product catalog', badge: 'mapped', badgeTone: 'ok' } },
        edges: [{ from: 'feed', to: 'catalog', color: IMP, label: 'import ✓' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'Reserved attributes', lines: ['item_id: LAMP-7-BLK', 'product_id: LAMP-7', 'price: 99 · stock_level: 0', 'active: true · url · image'] }],
        learned: 4,
      },
      {
        label: 'Searchable', tag: 'Problem', title: 'Filtering by brand: not searchable',
        body: `<p>Marketing wants recommendations limited to one brand. But <code>brand</code> was never marked <b>searchable</b>, and only searchable attributes can be used as <b>filters</b> in recommendations and campaigns.</p>
          <p>Whether you can fix that depends on the catalog:</p>
          <ul><li><b>Legacy catalogs</b>: schema and searchable attributes <b>can't be changed</b> after creation.</li>
          <li><b>Data Hub catalogs</b>: change them any time in the catalog's settings.</li></ul>`,
        callouts: [{ type: 'key', text: 'Decide searchable attributes when you create a legacy catalog. The limit is <b>40</b> per catalog.' }],
        changed: [['-', 'Filter on <code>brand</code> not available']],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Searchable', value: 'title, price', tone: 'warn' }, { label: 'Brand filter', value: 'blocked', tone: 'bad' }, { label: 'Catalog type', value: 'legacy', tone: 'warn' }],
        nodes: { catalog: { sub: 'searchable: title, price<br>brand: not searchable', badge: 'legacy', badgeTone: 'warn', tone: 'warn' }, email: { label: 'Recommendation', icon: '✨', sub: 'filter: brand = Lumo', badge: 'can\'t filter', badgeTone: 'bad', tone: 'bad' } },
        edges: [{ from: 'email', to: 'catalog', color: BAD, label: 'filter brand', dashed: true, dots: false, ctrl: [560, 400] }],
        learned: 5,
      },
      {
        label: 'Migration', tag: 'Problem', title: 'Moving to Data Hub creates a new catalog',
        body: `<p>To get an editable schema, the team moves the catalog to <b>Data Hub</b>. You can't convert an existing catalog: Data Hub creates a <b>new catalog</b>, and the old one stays as it is.</p>
          <p>Every template, recommendation and catalog trigger still points at the <b>old name</b>. Find and update them, or they keep reading the old, now unmaintained, data.</p>`,
        callouts: [{ type: 'watch', text: 'List every usage before you switch. Then stop the old import only after nothing reads the old catalog.' }],
        changed: [['+', 'New Data Hub catalog'], ['~', 'Templates and triggers updated to the new name']],
        chips: [{ label: 'Items', value: '4,000 × 2' }, { label: 'Searchable', value: 'editable', tone: 'ok' }, { label: 'Old references', value: 'to update', tone: 'warn' }, { label: 'Catalog type', value: 'Data Hub', tone: 'ok' }],
        nodes: { feed: { label: 'Data Hub', icon: '🔄', sub: 'item collection' }, catalog: { label: 'Catalog: products (old)', sub: 'no longer updated', tone: 'ghost' }, maya: { label: 'New catalog', icon: '📚', sub: 'searchable: brand', badge: 'new name', badgeTone: 'ok' }, email: { sub: 'still uses old name', badge: 'update', badgeTone: 'warn', tone: 'warn' } },
        edges: [{ from: 'feed', to: 'maya', color: IMP, label: 'destination', ctrl: [480, 0] }, { from: 'catalog', to: 'email', color: BAD, label: 'stale', dashed: true, ctrl: [560, 400] }],
        learned: 5,
      },
      {
        label: 'Ground rules', tag: 'Solution', title: 'Limits and what stays out',
        body: `<p>A few hard rules from the docs:</p>
          <ul><li>Up to <b>50 catalogs</b> per project (enforced for Data Hub catalogs).</li>
          <li>Up to <b>6,000,000 items</b> per project, and 1,000,000 per Data Hub catalog.</li>
          <li>Up to <b>260 attributes</b> per catalog or item.</li>
          <li>Catalogs <b>can't be downloaded or exported</b>.</li></ul>
          <p>And the most important one: <b>no personal data</b>. Emails and phone numbers belong on customer profiles, never in a catalog.</p>`,
        callouts: [{ type: 'key', text: 'Catalogs are shared lookup data that any template can read. Keep them about things, not people.' }],
        changed: [['+', 'Catalog stays under the limits, with no PII']],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Catalogs', value: '3 of 50', tone: 'ok' }, { label: 'PII', value: 'none', tone: 'ok' }, { label: 'Catalog age', value: 'today', tone: 'ok' }],
        nodes: { feed: { sub: 'scheduled import' }, catalog: { sub: 'products', badge: 'fresh', badgeTone: 'ok' }, maya: { sub: 'product_id: LAMP-7' }, email: { sub: 'looks up LAMP-7', badge: '99 EUR', badgeTone: 'ok' } },
        edges: [{ from: 'feed', to: 'catalog', color: IMP }, { from: 'maya', to: 'email', color: DATA }, { from: 'catalog', to: 'email', color: LOOK, ctrl: [560, 400] }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>A catalog is a <b>lookup table</b> with one key, <code>item_id</code>. General catalogs are free-form; product catalogs have reserved attributes.</li>
            <li>Events are snapshots. Track the <b>ID</b> and look up current data with <code>item_by_id</code> at send time.</li>
            <li>A wrong catalog name is a <b>compile error</b>; a missing item is just empty, so check for it.</li>
            <li>Keep catalogs fresh with scheduled imports or the API. Unused catalogs are deleted after 90 days.</li>
            <li>Only <b>searchable</b> attributes can filter. Legacy catalogs can't change this later; Data Hub catalogs can.</li>
            <li>Migrating creates a <b>new catalog name</b>. Never put personal data in a catalog.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Catalog lookups in templates get a full lesson in module 05, Jinja with Data.' }],
        chips: [{ label: 'Items', value: '4,000' }, { label: 'Lamp price', value: '99 EUR' }, { label: 'Email shows', value: '99 EUR', tone: 'ok' }, { label: 'Catalog age', value: 'today', tone: 'ok' }],
        nodes: { feed: { sub: 'scheduled import' }, catalog: { sub: 'products', badge: 'fresh', badgeTone: 'ok' }, maya: { sub: 'product_id: LAMP-7' }, email: { sub: 'looks up LAMP-7', badge: '99 EUR', badgeTone: 'ok' } },
        edges: [{ from: 'feed', to: 'catalog', color: IMP }, { from: 'maya', to: 'email', color: DATA }, { from: 'catalog', to: 'email', color: LOOK, ctrl: [560, 400] }],
        learned: 6,
      },
    ],
  };
})();

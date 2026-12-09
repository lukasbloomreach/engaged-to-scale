// Sources: documentation.bloomreach.com/engagement/docs/scenario-triggers (trigger list: API trigger, Now, On date,
// On date attribute, On event, Repeat; no catalog-change trigger), /docs/api-trigger (standard vs customer event filtered,
// lookback window, events only counted after go-live, filters locked once live, 100 req/s, enabled via CSM),
// /docs/automated-restock-email-alert (prebuilt watchdog-list use case), /docs/scenario-actions-and-operators
// (Add event, Customer limit with catalog Jinja, wait-node edits), /docs/preview-scenario-before-launch.
// Rendered on the real email preview on 2026-12-09: the restock email with and without the guard. In the preview
// api_trigger_params.item_id renders as a placeholder string, so the lookup finds nothing (that is the rendered result).
// "catalogs is undefined in Condition code editors" comes from the team's verified Jinja notes, not reproduced here.
(() => {
  const EVT = '#c98a1b', FLOW = '#3f6f9a', OK = '#3f8f5a', BAD = '#c2412d', WEB = '#7d8a3c', API = '#7a5aa6';

  const TPL = '{% set item = catalogs.products.item_by_id(api_trigger_params.item_id) %}\n{% if not item %}{% abort %}{% endif %}\n<p>Good news, {{ customer.first_name | default("there", true) }}: {{ item.title }} is back.</p>';

  LESSONS['case-back-in-stock'] = {
    title: 'Back in Stock',
    summary: 'Maya asks to be told when a sold-out lamp returns. Capture the subscription, find out why "when the catalog changes" isn\'t a trigger, compare a daily scan with an API trigger, and send exactly one email per subscription.',
    minutes: 13, level: 'Intermediate',
    verified: 'The restock email template was rendered on the real Bloomreach email preview on 2026-12-09',
    learn: [
      'Capture subscriptions as events, not attributes',
      'Why there is no "catalog changed" trigger',
      'Daily scan vs API trigger',
      'Expiry with the lookback window',
      'One email per subscription',
      'A restock smaller than the waitlist',
    ],
    legend: [[EVT, 'tracked event'], [API, 'API trigger'], [FLOW, 'scenario flow'], [OK, 'sent'], [WEB, 'onsite'], [BAD, 'problem']],
    nodes: {
      page: { x: 130, y: 100, kind: 'device', icon: '🛍️', label: 'Product page', sub: 'Arc lamp · sold out' },
      weblayer: { x: 130, y: 300, icon: '🪧', label: 'Notify-me form', sub: 'weblayer' },
      profile: { x: 420, y: 100, kind: 'profile', icon: '👤', label: 'Maya' },
      catalog: { x: 420, y: 300, icon: '📦', label: 'Catalog', sub: 'products' },
      erp: { x: 130, y: 300, icon: '🏭', label: 'Stock system', sub: 'warehouse' },
      trigger: { x: 720, y: 100, kind: 'engine', icon: '⚡', label: 'Trigger' },
      wait: { x: 420, y: 100, icon: '⏳', label: 'Wait', sub: '1 day' },
      cond: { x: 720, y: 290, icon: '🔀', label: 'Condition' },
      email: { x: 720, y: 455, icon: '✉️', label: 'Email', sub: 'back in stock' },
      limit: { x: 420, y: 300, icon: '🎟️', label: 'Customer limit' },
    },
    steps: [
      {
        label: 'The brief', tag: 'Setup', title: '"Tell me when it\'s back"',
        body: `<p>The <b>Arc lamp</b> on <code>shop.example</code> is sold out. Maya wants it anyway. The product page should offer <b>Notify me</b>, and the shop should email her once the lamp is back.</p>
          <p>As always, start with the requirements card.</p>`,
        chips: [{ label: 'Subscribers', value: '1' }, { label: 'Lamp stock', value: '0', tone: 'warn' }, { label: 'Emails sent', value: '0' }, { label: 'Flow', value: 'none yet', tone: 'warn' }],
        nodes: { page: {}, profile: { sub: 'registered: maya@example.com' } },
        edges: [{ from: 'page', to: 'profile', color: EVT, label: 'view_item' }],
        cards: [{ x: 680, y: 300, w: 320, title: 'Requirements', lines: [
          '<b>Must</b>: email when the item is back',
          '<b>Must</b>: only subscribers of that item',
          '<b>Must</b>: respect email consent',
          '<b>Should</b>: expire after 30 days',
          '<b>Should</b>: skip if already bought',
          '<b>Should</b>: handle more subscribers than units',
          '<b>Qualities</b>: one email per subscription',
        ] }],
        learned: 0,
      },
      {
        label: 'Numbers', tag: 'Setup', title: 'How big is this?',
        body: `<p>Fictional numbers for a busy month: the lamp collects <b>300 subscribers</b>. The warehouse restocks <b>40 units</b>, which sell out in a day, and restocks again a week later.</p>
          <p>The catalog has 5,000 items and is updated by a nightly import. About 15 items per week come back in stock.</p>`,
        callouts: [{ type: 'key', text: 'Two numbers drive the design: <b>subscribers per item</b> vs <b>units restocked</b>, and how <b>fast</b> the restock signal must turn into an email.' }],
        changed: [['+', 'Estimate: 300 subscribers, 40 units, 2 restocks']],
        chips: [{ label: 'Subscribers', value: '300' }, { label: 'Units', value: '40', tone: 'warn' }, { label: 'Restocks', value: '2 in 8 days', tone: 'warn' }, { label: 'Emails sent', value: '0' }],
        nodes: { page: { sub: '300 × Notify me' }, profile: { label: 'Subscribers', sub: '300 profiles', badge: '300' }, catalog: { sub: '5,000 items<br>nightly import' } },
        edges: [{ from: 'page', to: 'profile', color: EVT }, { from: 'catalog', to: 'profile', color: FLOW, dashed: true, dots: false, label: 'stock: 0' }],
        cards: [{ x: 760, y: 300, w: 260, title: 'The lamp', lines: ['subscribers: 300', 'restock #1: 40 units', 'restock #2: a week later', 'catalog update: nightly'] }],
        learned: 0,
      },
      {
        label: 'Capture', tag: 'Solution', title: 'Notify me = an event with the item ID',
        body: `<p>A <b>weblayer form</b> on the product page (Onsite module) tracks an event when Maya clicks <b>Notify me</b>. If she types an email, the form also <b>identifies</b> her.</p>
          <p>Use an <b>event</b>, not a customer attribute: every subscription keeps its own <code>item_id</code> and <b>timestamp</b>, so you can later ask "subscribed to this item in the last 30 days?" (Events vs Attributes).</p>`,
        callouts: [{ type: 'good', text: 'Define <code>back_in_stock_subscribe</code> with a fixed set of properties up front. Every later filter depends on <code>item_id</code> matching the catalog ID exactly.' }],
        changed: [['+', 'Event <code>back_in_stock_subscribe</code> with <code>item_id</code>']],
        chips: [{ label: 'Subscribers', value: '300', tone: 'ok' }, { label: 'Stored as', value: 'event', tone: 'ok' }, { label: 'Has item_id', value: 'yes', tone: 'ok' }, { label: 'Emails sent', value: '0' }],
        nodes: { page: {}, weblayer: { badge: 'clicked', badgeTone: 'ok' }, profile: { sub: 'registered: maya@example.com', badge: '+1 event', badgeTone: 'ok' } },
        edges: [
          { from: 'page', to: 'weblayer', color: WEB },
          { from: 'weblayer', to: 'profile', color: EVT, label: 'track' },
        ],
        cards: [{ x: 750, y: 300, w: 300, title: 'Tracked event', code: 'back_in_stock_subscribe\n{\n  "item_id": "lamp-01",\n  "location": "product_page"\n}' }],
        learned: 1,
      },
      {
        label: 'First draft', tag: 'Solution', title: 'The naive flow: wait and check, forever',
        body: `<p>First idea: an <b>On event</b> trigger on <code>back_in_stock_subscribe</code>, then a loop. <b>Wait</b> one day, check "is the lamp in stock in the catalog?", and if not, go back to the wait.</p>
          <p>Every subscriber sits in their own loop until the lamp returns.</p>`,
        changed: [['+', 'On event → Wait 1 day → Condition (stock &gt; 0?) → loop back']],
        chips: [{ label: 'Subscribers', value: '300' }, { label: 'In loops', value: '300', tone: 'warn' }, { label: 'Checks / day', value: '300', tone: 'warn' }, { label: 'Emails sent', value: '?' }],
        nodes: {
          trigger: { x: 130, y: 100, label: 'On event', sub: 'back_in_stock_subscribe' },
          wait: { badge: '300 waiting', badgeTone: 'warn' },
          cond: { x: 720, y: 100, sub: 'catalog stock &gt; 0?' },
          email: { x: 720, y: 330 },
        },
        edges: [
          { from: 'trigger', to: 'wait', color: FLOW },
          { from: 'wait', to: 'cond', color: FLOW },
          { from: 'cond', to: 'wait', color: FLOW, label: 'no: loop', ctrl: [570, 260] },
          { from: 'cond', to: 'email', color: OK, label: 'yes' },
        ],
        learned: 1,
      },
      {
        label: 'What breaks', tag: 'Problem', title: 'The catalog can\'t start or steer a scenario',
        body: `<p><b>There is no "catalog changed" trigger.</b> The documented triggers are API trigger, Now, On date, On date attribute, On event and Repeat. A nightly stock import doesn't start anything.</p>
          <p>The loop also has a blind spot: a <b>Condition node's code editor can't read <code>catalogs</code></b>. And edits are slow to land: customers already in a Wait keep the old wait time (Editing a Running Scenario).</p>`,
        callouts: [
          { type: 'watch', text: 'From the team\'s verified Jinja notes: <code>catalogs</code> in a Condition code editor is a compile error (<code>Variables are possibly undefined: catalogs</code>). The workaround is a snippet that does the lookup.' },
          { type: 'key', text: 'Let the system that knows about the restock say so, instead of polling for it from every profile.' },
        ],
        changed: [['-', 'No trigger fires on catalog updates'], ['-', '<code>catalogs</code> not available in Condition code'], ['-', '300 profiles parked in loops']],
        chips: [{ label: 'Catalog trigger', value: 'none', tone: 'bad' }, { label: 'Condition reads catalog', value: 'no', tone: 'bad' }, { label: 'In loops', value: '300', tone: 'bad' }, { label: 'Emails sent', value: '0', tone: 'bad' }],
        nodes: {
          trigger: { x: 130, y: 100, label: 'On event', sub: 'back_in_stock_subscribe' },
          wait: { badge: '300 waiting', badgeTone: 'bad' },
          cond: { x: 720, y: 100, sub: 'catalog stock &gt; 0?', badge: 'catalogs undefined', badgeTone: 'bad', tone: 'bad' },
          catalog: { sub: 'stock: 40 (imported)', badge: 'no trigger', badgeTone: 'bad' },
          email: { x: 720, y: 330, tone: 'ghost', badge: 'never reached' },
        },
        edges: [
          { from: 'trigger', to: 'wait', color: FLOW },
          { from: 'wait', to: 'cond', color: FLOW },
          { from: 'cond', to: 'wait', color: BAD, label: 'no: loop', ctrl: [570, 260] },
          { from: 'catalog', to: 'cond', color: BAD, dashed: true, dots: false, label: '✗' },
        ],
        learned: 2,
      },
      {
        label: 'Daily scan', tag: 'Solution', title: 'Option A: a watch list and a daily check',
        body: `<p>Bloomreach's prebuilt <b>Automated restock email alert</b> keeps a <b>watch list</b> attribute on the profile and checks it <b>daily</b> against the catalog. Products leave the list after an email, after a purchase, or after 30 days.</p>
          <p>It runs without any integration work. The cost: the email can be <b>up to a day late</b>, and the whole list is checked every day.</p>`,
        callouts: [{ type: 'good', text: 'The prebuilt use case also waits for at least 3 units, rechecks <code>emailing</code> consent before sending, and limits the alert to one email per 14 days.' }],
        changed: [['+', 'Profile attribute: watch list of item IDs'], ['+', 'Repeat trigger: daily check against the catalog']],
        chips: [{ label: 'Integration', value: 'none', tone: 'ok' }, { label: 'Delay', value: '≤ 1 day', tone: 'warn' }, { label: 'Expiry', value: '30 days', tone: 'ok' }, { label: 'Emails sent', value: 'next day' }],
        nodes: {
          profile: { sub: 'watch list: [lamp-01]', badge: '300 like this' },
          catalog: { sub: 'stock: 40', badge: 'checked daily', badgeTone: 'ok' },
          trigger: { label: 'Repeat', sub: 'daily' },
          email: { x: 720, y: 330, badge: 'next day', badgeTone: 'warn' },
        },
        edges: [
          { from: 'trigger', to: 'profile', color: FLOW, label: 'scan' },
          { from: 'catalog', to: 'trigger', color: FLOW, label: 'stock' },
          { from: 'trigger', to: 'email', color: OK },
        ],
        learned: 2,
      },
      {
        label: 'API trigger', tag: 'Solution', title: 'Option B: the stock system fires an API trigger',
        body: `<p>The warehouse knows the moment the lamp is back. It calls an <b>API trigger</b> with one parameter, <code>item_id</code>. The docs name back-in-stock as a use case for it.</p>
          <p>Use the <b>customer event filtered</b> mode: the trigger only picks customers with a <code>back_in_stock_subscribe</code> event whose <code>item_id</code> matches. Set the <b>lookback window to 30 days</b> and you get expiry for free.</p>`,
        callouts: [
          { type: 'watch', text: 'The filter only counts events tracked <b>after the scenario goes live</b>. Subscriptions from before launch are ignored, so launch it before you add the Notify-me button.' },
          { type: 'good', text: 'API triggers are enabled through your CSM. The event filtered mode allows up to 100 requests per second. Its filter conditions can\'t be edited once the scenario is live.' },
        ],
        changed: [['+', 'API trigger <code>item_restocked(item_id)</code>'], ['+', 'Customer event filter, lookback 30 days'], ['-', 'Watch list and daily scan']],
        chips: [{ label: 'Integration', value: '1 API call', tone: 'warn' }, { label: 'Delay', value: 'minutes', tone: 'ok' }, { label: 'Expiry', value: 'lookback 30 d', tone: 'ok' }, { label: 'Matched', value: '300', tone: 'ok' }],
        nodes: {
          erp: { badge: '40 units in', badgeTone: 'ok' },
          trigger: { label: 'API trigger', sub: 'item_restocked<br>filter: subscribe.item_id', badge: '300 matched', badgeTone: 'ok' },
          profile: { label: 'Subscribers', sub: 'back_in_stock_subscribe<br>item_id: lamp-01' },
          email: { x: 720, y: 330, badge: '300', badgeTone: 'ok' },
        },
        edges: [
          { from: 'erp', to: 'trigger', color: API, label: 'item_id: lamp-01', ctrl: [430, 330] },
          { from: 'profile', to: 'trigger', color: EVT, label: 'match' },
          { from: 'trigger', to: 'email', color: OK },
        ],
        cards: [{ x: 300, y: 450, w: 300, title: 'Trigger filter', lines: ['event: back_in_stock_subscribe', 'item_id = trigger item_id', 'lookback window: 30 days'] }],
        learned: 4,
      },
      {
        label: 'Duplicates', tag: 'Problem', title: 'The second restock emails everyone again',
        body: `<p>The 40 lamps sell out in a day. A week later the warehouse restocks and calls the trigger <b>again</b>.</p>
          <p>The same 300 subscribe events are still inside the 30-day lookback, so the <b>same 300 people match again</b>, including the 40 who already <b>bought</b> the lamp.</p>`,
        callouts: [{ type: 'watch', text: 'The trigger filter answers "who subscribed?", not "who is still waiting?". The flow has to remember what it already sent.' }],
        changed: [['-', 'Second email to all 300'], ['-', 'Buyers get "it\'s back!"']],
        chips: [{ label: 'Emails / sub', value: '2', tone: 'bad' }, { label: 'To buyers', value: '40', tone: 'bad' }, { label: 'Matched', value: '300 again', tone: 'bad' }, { label: 'Emails sent', value: '600', tone: 'bad' }],
        nodes: {
          erp: { badge: 'restock #2', badgeTone: 'warn' },
          trigger: { label: 'API trigger', sub: 'item_restocked', badge: '300 matched', badgeTone: 'bad', tone: 'bad' },
          profile: { label: 'Subscribers', sub: '40 already bought', badge: 'emailed before', badgeTone: 'bad' },
          email: { x: 720, y: 330, badge: '×2', badgeTone: 'bad', tone: 'bad' },
        },
        edges: [
          { from: 'erp', to: 'trigger', color: API, label: 'restock #2', ctrl: [430, 330] },
          { from: 'profile', to: 'trigger', color: EVT, label: 'match again' },
          { from: 'trigger', to: 'email', color: BAD },
        ],
        learned: 4,
      },
      {
        label: 'Once only', tag: 'Solution', title: 'Remember the send, guard the email',
        body: `<p>After the trigger, a <b>Condition</b>: email consent, <b>no purchase</b> of this item, and <b>no <code>back_in_stock_sent</code></b> event for this <code>item_id</code> in the last 30 days. Condition nodes can read <code>{{ api_trigger_params.item_id }}</code>.</p>
          <p>After the email, an <b>Add event</b> node tracks <code>back_in_stock_sent</code> with the <code>item_id</code>. The next restock finds it and skips her.</p>
          <p>In the email, look the item up in the catalog and <b>abort</b> if it isn't there.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: without the guard the preview gave <code>Good news, Maya: is back.</code> With the guard it reports <code>Rendering aborted</code>.' },
          { type: 'watch', text: 'In the preview, <code>api_trigger_params.item_id</code> renders as the text <code>preview for API trigger property item_id</code>, so the lookup finds no item. The preview can\'t show the happy path. Test it with a live trigger call on a test item.' },
        ],
        changed: [['+', 'Condition: consent, no purchase, no <code>back_in_stock_sent</code> for this item'], ['+', 'Add event <code>back_in_stock_sent</code>'], ['+', 'Email aborts if the item lookup fails']],
        chips: [{ label: 'Emails / sub', value: '1', tone: 'ok' }, { label: 'To buyers', value: '0', tone: 'ok' }, { label: 'Restock #2', value: 'skipped', tone: 'ok' }, { label: 'Emails sent', value: '300, not 600', tone: 'ok' }],
        nodes: {
          trigger: { label: 'API trigger', sub: 'item_restocked' },
          cond: { sub: 'consent ✓ · not bought<br>no back_in_stock_sent', badge: '0 pass on #2', badgeTone: 'ok' },
          email: { badge: 'once', badgeTone: 'ok' },
          catalog: { x: 420, y: 455, sub: 'item_by_id(item_id)' },
        },
        edges: [
          { from: 'trigger', to: 'cond', color: FLOW },
          { from: 'cond', to: 'email', color: OK, label: 'match' },
          { from: 'catalog', to: 'email', color: FLOW, label: 'item' },
        ],
        cards: [{ x: 250, y: 220, w: 320, title: 'Email (guarded)', code: TPL }],
        learned: 5,
      },
      {
        label: 'Few units', tag: 'Solution', title: '300 subscribers, 40 lamps',
        body: `<p>Emailing 300 people about 40 lamps means 260 disappointed clicks. If the shop wants "first come, first served", add a <b>Customer limit</b> node before the email.</p>
          <p>The limit can be a fixed number or a <b>Jinja reference</b>, including a catalog value such as the item's stock. Customers past the limit leave through the second, unsuccessful output, so you decide what they get instead.</p>`,
        callouts: [
          { type: 'watch', text: 'A limit node counts until it is reset. Set <b>Specify customer limit reset period</b>, or the second restock finds the limit already used up.' },
          { type: 'good', text: 'Whether to cap at all is a business decision. Write it on the requirements card, as a "should".' },
        ],
        changed: [['+', 'Customer limit = current stock'], ['+', 'Over-limit output handled separately']],
        chips: [{ label: 'Emails / sub', value: '1', tone: 'ok' }, { label: 'Units', value: '40' }, { label: 'Emailed now', value: '40', tone: 'ok' }, { label: 'Over limit', value: '260', tone: 'warn' }],
        nodes: {
          erp: { badge: '40 units', badgeTone: 'ok' },
          trigger: { label: 'API trigger', sub: 'item_restocked' },
          cond: { sub: 'consent ✓ · not bought<br>no back_in_stock_sent', badge: '300 pass' },
          limit: { sub: 'limit = stock (40)', badge: '40 / 260', badgeTone: 'warn' },
          email: { badge: '40', badgeTone: 'ok' },
        },
        edges: [
          { from: 'erp', to: 'trigger', color: API, ctrl: [430, 60] },
          { from: 'trigger', to: 'cond', color: FLOW },
          { from: 'cond', to: 'limit', color: FLOW },
          { from: 'limit', to: 'email', color: OK, label: 'within limit' },
        ],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Capture <b>Notify me</b> as an <b>event</b> with <code>item_id</code>, from a weblayer form that also identifies the visitor.</li>
            <li>There is <b>no catalog-change trigger</b>, and Condition code can't read <code>catalogs</code>. Don't poll from per-customer loops.</li>
            <li>No integration: the prebuilt <b>daily watch-list scan</b>. Real time: a <b>customer event filtered API trigger</b> from the stock system.</li>
            <li>The <b>lookback window</b> is your expiry. Only events after go-live count.</li>
            <li>One email per subscription: check and track <code>back_in_stock_sent</code>, skip buyers, and <code>{% abort %}</code> when the item lookup fails.</li>
            <li>Fewer units than subscribers? A <b>Customer limit</b> with a reset period.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next case study: GDPR Anonymisation, where the dangerous mistake isn\'t sending too much but deleting too much.' }],
        chips: [{ label: 'Emails / sub', value: '1', tone: 'ok' }, { label: 'Delay', value: 'minutes', tone: 'ok' }, { label: 'Expiry', value: '30 days', tone: 'ok' }, { label: 'To buyers', value: '0', tone: 'ok' }],
        nodes: {
          weblayer: { x: 130, y: 100, badge: 'subscribe', badgeTone: 'ok' },
          erp: { badge: 'restock', badgeTone: 'ok' },
          trigger: { label: 'API trigger', sub: 'event filtered<br>lookback 30 d' },
          cond: { sub: 'not sent · not bought', badge: 'pass', badgeTone: 'ok' },
          email: { badge: 'once', badgeTone: 'ok' },
        },
        edges: [
          { from: 'weblayer', to: 'trigger', color: EVT, label: 'subscribe event' },
          { from: 'erp', to: 'trigger', color: API, label: 'item_id' },
          { from: 'trigger', to: 'cond', color: FLOW },
          { from: 'cond', to: 'email', color: OK },
        ],
        learned: 6,
      },
    ],
  };
})();

// Sources: documentation.bloomreach.com/engagement/docs/cart-reactivation-email-campaign (scenario, conditions, A/B, floor() warning),
// /docs/email-template-abandoned-cart (catalog lookup pattern), /docs/abandoned-cart-banner (weblayer, last 7 days),
// /docs/omnichannel-abandoned-cart-flow, /docs/scenario-actions-and-operators (email needs the email attribute),
// /docs/gdpr-use-cases (abandoned cart and legitimate interest).
// Rendered on the real email preview on 2026-12-09: the naive block, the in-loop total (renders 0), the guarded block and
// the empty-cart abort. The catalog in those renders is a stand-in dict literal; the real catalogs.<name>.item_by_id()
// call is shown as a pattern with placeholder names only.
(() => {
  const EVT = '#c98a1b', FLOW = '#3f6f9a', OK = '#3f8f5a', BAD = '#c2412d', WEB = '#7d8a3c';

  const NAIVE = '{% for p in products %}\n{% set item = catalog[p.product_id] %}\n<p><img src="{{ item.image }}"> {{ item.title }} x{{ p.quantity }}: {{ item.price * p.quantity }} EUR</p>\n{% endfor %}';
  const GUARDED = '{% set lines = [] %}\n{% for p in products %}\n{% set item = catalog[p.product_id] %}\n{% if item and item.stock > 0 %}\n{% append item.price * p.quantity to lines %}\n<p><img src="{{ item.image | default("https://shop.example/i/none.png", true) }}"> {{ item.title }} x{{ p.quantity }}: {{ "%.2f" | format(item.price * p.quantity) }} EUR</p>\n{% endif %}\n{% endfor %}\n{% if lines | length == 0 %}{% abort %}{% endif %}\n<p>Total: {{ "%.2f" | format(lines | sum) }} EUR</p>';

  LESSONS['case-abandoned-cart'] = {
    flow: true, // scenario-style: animated edges run left to right
    title: 'Abandoned Cart',
    summary: 'Time to use everything at once: build the abandoned cart flow for shop.example from a brief, watch the first draft spam buyers, then fix it with conditions, consent, the catalog, a guarded Jinja block and a weblayer for anonymous carts.',
    minutes: 14, level: 'Intermediate',
    verified: 'Cart block templates rendered on the real Bloomreach email preview on 2026-12-09 (catalog replaced by a stand-in dict)',
    learn: [
      'Turning a brief into must / should / qualities',
      'One email per cart, not per cart_update',
      'Consent, frequency and a control group',
      'Current price and stock from the catalog',
      'Guarding the Jinja cart block',
      'Anonymous carts: weblayer now, email after identify',
    ],
    legend: [[EVT, 'tracked event'], [FLOW, 'scenario flow'], [OK, 'sent / shown'], [WEB, 'onsite'], [BAD, 'problem']],
    nodes: {
      site: { x: 120, y: 200, kind: 'device', icon: '🛒', label: 'shop.example' },
      trigger: { x: 270, y: 200, kind: 'engine', icon: '⚡', label: 'On event', sub: 'cart_update' },
      wait: { x: 440, y: 200, icon: '⏳', label: 'Wait', sub: '4 hours' },
      cond: { x: 610, y: 200, icon: '🔀', label: 'Conditions' },
      email: { x: 920, y: 200, icon: '✉️', label: 'Email', sub: 'cart reminder' },
      profile: { x: 130, y: 400, kind: 'profile', icon: '👤', label: 'Maya' },
      catalog: { x: 500, y: 400, icon: '📦', label: 'Catalog', sub: 'products' },
      ab: { x: 770, y: 200, icon: '⚖️', label: 'A/B split' },
      weblayer: { x: 440, y: 400, icon: '🪧', label: 'Weblayer', sub: 'cart banner' },
    },
    steps: [
      {
        label: 'The brief', tag: 'Setup', title: 'Maya leaves a lamp in her cart',
        body: `<p>Maya puts an <b>Arc lamp</b> in her cart on <code>shop.example</code> and closes the tab. Marketing wants an abandoned cart reminder.</p>
          <p>Before building anything, turn the request into a <b>requirements card</b>: what the flow must do, what it should do, and which qualities it can never lose.</p>`,
        callouts: [{ type: 'key', text: 'This lesson uses everything so far: identity, events, catalogs, consent, aggregates, Jinja, scenarios, channels and weblayers.' }],
        chips: [{ label: 'Carts today', value: '1' }, { label: 'Emails sent', value: '0' }, { label: 'Known as', value: 'Maya', tone: 'ok' }, { label: 'Flow', value: 'none yet', tone: 'warn' }],
        nodes: { site: { sub: 'Arc lamp in cart' }, profile: { sub: 'registered: maya@example.com', badge: 'cart_update' } },
        edges: [{ from: 'site', to: 'profile', color: EVT, label: 'cart_update' }],
        cards: [{ x: 680, y: 290, w: 320, title: 'Requirements', lines: [
          '<b>Must</b>: remind once per abandoned cart',
          '<b>Must</b>: never after a purchase or to an empty cart',
          '<b>Must</b>: respect email consent',
          '<b>Should</b>: current price and stock',
          '<b>Should</b>: reach anonymous carts too',
          '<b>Should</b>: prove uplift with a control group',
          '<b>Qualities</b>: no duplicates, no broken images',
        ] }],
        learned: 1,
      },
      {
        label: 'Numbers', tag: 'Setup', title: 'How big is this?',
        body: `<p>A normal day at shop.example (fictional numbers): <b>600 carts</b> are started and each changes about three times, so <b>1,800</b> <code>cart_update</code> events arrive.</p>
          <p>About 420 carts are abandoned. Almost half belong to <b>anonymous visitors</b> who have only a cookie (the Identity lesson), so there is no email address to write to.</p>`,
        callouts: [{ type: 'good', text: 'Every <code>cart_update</code> carries <code>action</code> (add/remove) and <code>product_list</code>, the <b>whole cart after the change</b>. The docs require both for this use case.' }],
        changed: [['+', 'Estimate: 1,800 events, 420 abandoned carts, ~190 anonymous']],
        chips: [{ label: 'cart_update / day', value: '1,800' }, { label: 'Abandoned', value: '420' }, { label: 'Anonymous', value: '~190', tone: 'warn' }, { label: 'Emails sent', value: '0' }],
        nodes: {
          site: { sub: '600 carts / day' },
          trigger: { badge: '1,800 / day', badgeTone: 'warn' },
          profile: { label: 'Visitors', sub: '~45% cookie only', badge: 'mixed', badgeTone: 'warn' },
        },
        edges: [{ from: 'site', to: 'trigger', color: EVT, label: 'cart_update' }, { from: 'site', to: 'profile', color: EVT }],
        cards: [{ x: 720, y: 330, w: 280, title: 'cart_update', code: '{\n  "action": "add",\n  "product_list": [\n    {"product_id": "lamp-01", "quantity": 1}\n  ]\n}' }],
        learned: 1,
      },
      {
        label: 'First draft', tag: 'Solution', title: 'The naive flow: trigger, wait, send',
        body: `<p>The quickest draft is three nodes: an <b>On event</b> trigger on <code>cart_update</code>, a <b>Wait</b> of 4 hours, then the <b>Email</b>.</p>
          <p>It looks complete. It is easy to read. It works in a quick test with one cart change.</p>`,
        changed: [['+', 'On event <code>cart_update</code> → Wait 4 h → Email']],
        chips: [{ label: 'Nodes', value: '3' }, { label: 'Entries / day', value: '1,800', tone: 'warn' }, { label: 'Checks', value: 'none', tone: 'warn' }, { label: 'Emails sent', value: '?' }],
        nodes: { site: { sub: '600 carts / day' }, trigger: {}, wait: {}, email: { badge: 'draft' } },
        edges: [
          { from: 'site', to: 'trigger', color: EVT, label: 'cart_update' },
          { from: 'trigger', to: 'wait', color: FLOW },
          { from: 'wait', to: 'email', color: FLOW },
        ],
        learned: 1,
      },
      {
        label: 'What breaks', tag: 'Problem', title: 'Three emails, one after she bought',
        body: `<p>An <b>On event</b> trigger lets the customer in <b>every time the event fires</b>. Maya changed her cart three times, so she got three reminders.</p>
          <p>She bought the lamp at 15:00. The reminder from the last change still arrived. Carts emptied to zero got a reminder too.</p>`,
        callouts: [{ type: 'watch', text: 'In a test with one cart change none of this shows. Test with several changes, a purchase, and an emptied cart.' }],
        changed: [['-', '3 emails per cart'], ['-', 'Reminder after purchase'], ['-', 'Reminder for an empty cart']],
        chips: [{ label: 'Emails / cart', value: '3', tone: 'bad' }, { label: 'After purchase', value: 'yes', tone: 'bad' }, { label: 'Empty carts', value: 'emailed', tone: 'bad' }, { label: 'Emails sent', value: '~1,800', tone: 'bad' }],
        nodes: {
          site: { sub: '600 carts / day' },
          trigger: { badge: '3 entries', badgeTone: 'bad', tone: 'bad' }, wait: { badge: '3 waiting', badgeTone: 'bad' },
          email: { badge: '×3 per cart', badgeTone: 'bad', tone: 'bad' },
        },
        edges: [
          { from: 'trigger', to: 'wait', color: BAD },
          { from: 'wait', to: 'email', color: BAD },
        ],
        cards: [{ x: 300, y: 410, w: 300, title: "Maya's inbox", tone: 'bad', lines: ['10:02 add lamp → email 14:02', '10:05 add vase → email 14:05', '10:09 remove vase → email 14:09', '15:00 purchase (emails keep coming)'] }],
        learned: 2,
      },
      {
        label: 'Conditions', tag: 'Solution', title: 'Only the last cart, still full, not bought',
        body: `<p>After the wait, one combined condition: <b>A and not B and C</b>.</p>
          <ul><li><b>A</b>: products are still in the cart (an aggregate on the last <code>cart_update.product_list</code>).</li>
          <li><b>B</b>: a purchase happened after the last <code>cart_update</code>.</li>
          <li><b>C</b>: this is the <b>very last</b> <code>cart_update</code>: <code>last cart_update.timestamp</code> equals <code>event.timestamp</code>.</li></ul>
          <p>The two earlier runs fail C and stop. Only the final change can send.</p>`,
        callouts: [
          { type: 'watch', text: 'Don\'t compare floored timestamps. The docs warn that <code>floor()</code> drops the decimals, so changes in the same second all pass and several emails are queued.' },
          { type: 'good', text: 'Save the "last <code>product_list</code>" aggregate. The email template reads the cart from it later.' },
        ],
        changed: [['+', 'Condition: products in cart AND no purchase since AND very last cart_update']],
        chips: [{ label: 'Emails / cart', value: '1', tone: 'ok' }, { label: 'After purchase', value: 'no', tone: 'ok' }, { label: 'Empty carts', value: 'skipped', tone: 'ok' }, { label: 'Emails sent', value: '~230' }],
        nodes: {
          trigger: { badge: '3 entries' }, wait: { badge: '3 waiting' },
          cond: { sub: 'A and not B and C', badge: '1 of 3 passes', badgeTone: 'ok' },
          email: { badge: '1 per cart', badgeTone: 'ok' },
        },
        edges: [
          { from: 'trigger', to: 'wait', color: FLOW },
          { from: 'wait', to: 'cond', color: FLOW },
          { from: 'cond', to: 'email', color: OK, label: 'match' },
        ],
        cards: [{ x: 300, y: 410, w: 300, title: 'Aggregates used', lines: ['last cart_update.product_list', 'last cart_update.timestamp', 'compared with event.timestamp'] }],
        learned: 2,
      },
      {
        label: 'Consent & A/B', tag: 'Solution', title: 'Consent twice, a cool-down, a control group',
        body: `<p>Before the wait: the customer <b>has an email and email consent</b>. After the wait: check consent <b>again</b>, because she may have unsubscribed in the meantime.</p>
          <p>Add an <b>A/B split</b> with a control group to measure revenue uplift. For the cool-down, check "<b>no A/B split in the last 7 days</b>" rather than "no email delivered", so the control group follows the same rules.</p>`,
        callouts: [
          { type: 'key', text: 'Consent logic is project specific (Consent module). Reuse the same condition in both places.' },
          { type: 'good', text: 'The docs suggest a cool-down of at least 7 days. Find the split\'s <code>campaign_id</code> in the scenario URL.' },
        ],
        changed: [['+', 'Consent check before and after the wait'], ['+', 'No A/B split in last 7 days'], ['+', 'A/B split with control group']],
        chips: [{ label: 'Emails / cart', value: '≤1 / 7 days', tone: 'ok' }, { label: 'Consent', value: 'checked ×2', tone: 'ok' }, { label: 'Control group', value: 'yes', tone: 'ok' }, { label: 'Emails sent', value: '~150' }],
        nodes: {
          trigger: { sub: 'cart_update<br>+ email + consent<br>+ no split in 7 d' }, wait: {},
          cond: { sub: 'consent still ✓<br>A and not B and C', badge: 'pass', badgeTone: 'ok' },
          ab: { sub: 'variant / control', badge: 'uplift', badgeTone: 'ok' },
          email: { badge: 'variant only', badgeTone: 'ok' },
        },
        edges: [
          { from: 'trigger', to: 'wait', color: FLOW },
          { from: 'wait', to: 'cond', color: FLOW },
          { from: 'cond', to: 'ab', color: FLOW },
          { from: 'ab', to: 'email', color: OK, label: 'variant' },
        ],
        learned: 3,
      },
      {
        label: 'Cart block', tag: 'Problem', title: 'The first cart block',
        body: `<p>The cart in <code>product_list</code> usually holds only <code>product_id</code> and <code>quantity</code>. Title, image and current price come from the <b>catalog</b> (Catalogs module).</p>
          <p>The first loop prints every line. The vase has <b>no image</b>, so it renders <code>&lt;img src=""&gt;</code>. The rug is <b>out of stock</b> but still shown. An emptied cart still sends the greeting with nothing under it.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: with an empty cart the naive template outputs only <code>Hi Maya, you left this in your cart:</code>, and the email still renders.' },
          { type: 'watch', text: 'A running total with <code>{% set total = total + … %}</code> inside the loop rendered <code>Total: 0 EUR</code>: a <code>set</code> inside <code>for</code> doesn\'t survive the loop.' },
        ],
        changed: [['-', 'Broken image'], ['-', 'Out-of-stock rug shown'], ['-', 'Total: 0 EUR']],
        chips: [{ label: 'Lines shown', value: '3 of 2 valid', tone: 'bad' }, { label: 'Images', value: '1 broken', tone: 'bad' }, { label: 'Total', value: '0 EUR', tone: 'bad' }, { label: 'Empty cart', value: 'sends', tone: 'bad' }],
        nodes: { email: { x: 500, y: 110, kind: 'engine', badge: 'naive block', badgeTone: 'bad', tone: 'bad' }, catalog: { sub: 'vase: image ""<br>rug: stock 0', badge: 'stand-in' } },
        edges: [{ from: 'tpl', to: 'email', color: FLOW }, { from: 'catalog', to: 'email', color: FLOW, label: 'item' }, { from: 'email', to: 'out', color: BAD }],
        cards: [
          { id: 'tpl', x: 190, y: 300, w: 300, title: 'Cart block (naive)', code: NAIVE },
          { id: 'out', x: 810, y: 300, w: 260, title: 'What Maya sees', tone: 'bad', code: 'Hi Maya, you left this in your cart:\nArc lamp x1: 89 EUR\nStone vase x2: 49 EUR\n  ↑ <img src="">\nWool rug x1: 140 EUR\n  ↑ stock 0' },
        ],
        learned: 4,
      },
      {
        label: 'Guards', tag: 'Solution', title: 'Guard every line, abort an empty cart',
        body: `<p>Show a line only if the item exists <b>and</b> is in stock. Fall back to a placeholder image with <code>default(…, true)</code>, which also catches empty strings. Collect line totals with <code>{% append %}</code> and <code>sum</code> them.</p>
          <p>If no line survives, <code>{% abort %}</code> stops rendering, so no half-empty email goes out.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: lamp and vase with <code>none.png</code>, rug skipped, <code>Total: 138.00 EUR</code>. With an empty cart the preview reports <code>Rendering aborted</code>.' },
          { type: 'good', text: 'In the real email, replace the stand-in with <code>{% set item = catalogs.&lt;catalog&gt;.item_by_id(p.product_id) %}</code> and read the cart from your aggregate. An unknown ID returns a falsy value, so <code>{% if item %}</code> is the existence check.' },
        ],
        changed: [['+', '<code>if item and item.stock &gt; 0</code>'], ['+', '<code>default(…, true)</code> image'], ['~', 'Total via <code>{% append %}</code> + <code>sum</code>'], ['+', '<code>{% abort %}</code> on empty cart']],
        chips: [{ label: 'Lines shown', value: '2 valid', tone: 'ok' }, { label: 'Images', value: 'fallback', tone: 'ok' }, { label: 'Total', value: '138.00 EUR', tone: 'ok' }, { label: 'Empty cart', value: 'aborted', tone: 'ok' }],
        nodes: { email: { x: 500, y: 110, kind: 'engine', badge: 'guarded', badgeTone: 'ok' }, catalog: { sub: 'price + stock', badge: 'stand-in' } },
        edges: [{ from: 'tpl', to: 'email', color: FLOW }, { from: 'catalog', to: 'email', color: FLOW, label: 'item' }, { from: 'email', to: 'out', color: OK }],
        cards: [
          { id: 'tpl', x: 190, y: 300, w: 310, title: 'Cart block (guarded)', code: GUARDED },
          { id: 'out', x: 810, y: 300, w: 260, title: 'What Maya sees', tone: 'ok', code: 'Hi Maya, you left this in your cart:\nArc lamp x1: 89.00 EUR\nStone vase x2: 49.00 EUR\nTotal: 138.00 EUR' },
        ],
        learned: 5,
      },
      {
        label: 'Anonymous', tag: 'Solution', title: 'No email address? Use the site',
        body: `<p>About 190 carts a day belong to profiles with <b>only a cookie</b>. The email action needs the <code>email</code> attribute, so they can't get the reminder.</p>
          <p>Reach them <b>onsite</b>: an abandoned cart <b>weblayer</b> shows the cart on their next visit (the docs' use case targets carts from the last 7 days).</p>
          <p>When the visitor later logs in, <b>identify</b> keeps the anonymous cart events on the same profile. From then on, the next <code>cart_update</code> can enter the email flow.</p>`,
        callouts: [
          { type: 'key', text: 'Weblayers have their own A/B split. The docs\' banner use case uses 80% variant and 20% control.' },
          { type: 'good', text: 'Contacting someone without an account usually rests on legitimate interest. The docs\' GDPR use cases ask for a documented balancing test and an opt-out link.' },
        ],
        changed: [['+', 'Cart banner weblayer for cookie-only profiles'], ['~', 'Identify later → events stay, email flow can start']],
        chips: [{ label: 'Anonymous carts', value: '~190', tone: 'warn' }, { label: 'Reached by', value: 'weblayer', tone: 'ok' }, { label: 'Email', value: 'after identify', tone: 'ok' }, { label: 'Control group', value: 'yes', tone: 'ok' }],
        nodes: {
          site: { sub: 'next visit' },
          profile: { label: 'Anonymous', sub: 'cookie: c-91b2<br>cart_update ×2', badge: 'no email', badgeTone: 'warn', tone: 'warn' },
          weblayer: { badge: 'shown', badgeTone: 'ok' },
          email: { tone: 'ghost', sub: 'needs email attribute', badge: 'skipped' },
        },
        edges: [
          { from: 'profile', to: 'site', color: EVT, label: 'returns', bend: -60 },
          { from: 'site', to: 'weblayer', color: WEB, label: 'banner' },
          { from: 'profile', to: 'email', color: BAD, dashed: true, dots: false, label: 'no address' },
        ],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Start from a <b>requirements card</b>, then size it: events per day, abandoned carts, share of anonymous visitors.</li>
            <li>An <b>On event</b> trigger enters on every event. Send only for the <b>very last</b> <code>cart_update</code>, a non-empty cart and no purchase since.</li>
            <li>Check <b>consent before and after the wait</b>. Use a cool-down on the A/B split, and keep a <b>control group</b>.</li>
            <li>Read title, image, price and stock from the <b>catalog</b>, not from the event.</li>
            <li>Guard the cart block: existence and stock checks, <code>default(…, true)</code>, <code>{% append %}</code> totals, <code>{% abort %}</code> on empty.</li>
            <li>Cookie-only carts get a <b>weblayer</b>. After identify, the same profile can get the email.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next case study: Back in Stock, where the trigger isn\'t a customer action at all.' }],
        chips: [{ label: 'Emails / cart', value: '≤1', tone: 'ok' }, { label: 'After purchase', value: 'never', tone: 'ok' }, { label: 'Template', value: 'guarded', tone: 'ok' }, { label: 'Anonymous', value: 'weblayer', tone: 'ok' }],
        nodes: {
          site: {}, trigger: {}, wait: {},
          cond: { sub: 'consent ✓<br>A and not B and C', badge: 'pass', badgeTone: 'ok' },
          email: { badge: 'guarded block', badgeTone: 'ok' },
        },
        edges: [
          { from: 'site', to: 'trigger', color: EVT, label: 'cart_update' },
          { from: 'trigger', to: 'wait', color: FLOW },
          { from: 'wait', to: 'cond', color: FLOW },
          { from: 'cond', to: 'email', color: OK },
        ],
        learned: 6,
      },
    ],
  };
})();

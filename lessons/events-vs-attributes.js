// Sources: documentation.bloomreach.com/engagement/docs/data-structure, /docs/customers (attribute types, limits),
// /docs/tracking (update(), track(), event limits), /docs/web-tracking (recommended purchase attributes).
// Rendered on the real email preview on 2026-12-09: `{{ event.total_price }}` with a purchase event
// ("Thanks for your order of 450 EUR") and without one ("Event property total_price"). Everything else is docs-sourced.
(() => {
  const EV = '#3f6f9a', ATT = '#c98a1b', OK = '#3f8f5a', BAD = '#c2412d';

  LESSONS['events-vs-attributes'] = {
    title: 'Events vs Customer Attributes',
    summary: 'Maya keeps shopping. Store her last purchase as an attribute and you lose her history; keep the events and you can answer any question later. Learn which data belongs where.',
    minutes: 9, level: 'Beginner',
    learn: [
      'Events are history, attributes are current state',
      'Why overwriting an attribute loses data',
      'What event properties carry',
      'event.* only exists when an event triggered',
      'When a customer attribute is the right choice',
      'Aggregates: the bridge between the two',
    ],
    legend: [[EV, 'event'], [ATT, 'attribute write'], [OK, 'read for a campaign'], [BAD, 'problem']],
    nodes: {
      shop: { x: 130, y: 120, kind: 'device', icon: '🛒', label: 'shop.example' },
      attrs: { x: 480, y: 120, kind: 'profile', icon: '👤', label: "Maya's attributes" },
      history: { x: 830, y: 120, kind: 'engine', icon: '📜', label: 'Event history' },
      agg: { x: 830, y: 390, kind: 'engine', icon: '∑', label: 'Aggregate' },
    },
    steps: [
      {
        label: 'First order', tag: 'Setup', title: 'Maya buys a lamp',
        body: `<p>Maya, known from the identity lesson, orders a desk lamp for 89 EUR on <code>shop.example</code>.</p>
          <p>The website tracks a <code>purchase</code> <b>event</b>: an action with a timestamp and properties like <code>total_price</code>. It lands in her <b>event history</b>, next to her page visits and product views.</p>`,
        callouts: [{ type: 'key', text: 'Bloomreach stores four kinds of data: <b>customers</b>, <b>events</b>, <b>catalogs</b> and <b>vouchers</b>. This lesson is about the first two.' }],
        chips: [{ label: 'Orders placed', value: '1' }, { label: 'Purchase events', value: '1', tone: 'ok' }, { label: 'Attribute says', value: '—' }, { label: 'Can answer', value: 'all', tone: 'ok' }],
        nodes: { shop: { sub: 'checkout' }, attrs: { sub: 'first_name: Maya<br>email: maya@example.com' }, history: { sub: 'purchase · 89 EUR', badge: '1 purchase' } },
        edges: [{ from: 'shop', to: 'history', color: EV, label: 'track(purchase)', bend: -60 }],
        cards: [{ x: 830, y: 370, w: 260, title: 'purchase event', lines: ['timestamp: 1 Mar', 'total_price: 89', 'purchase_status: success'] }],
        learned: 0,
      },
      {
        label: 'Shortcut', tag: 'Setup', title: 'A handy shortcut: last_purchase_date',
        body: `<p>Marketing wants a win-back email for anyone who hasn't bought in 60 days. A developer adds one line to the checkout: after every order, also write <code>last_purchase_date</code> and <code>last_order_total</code> onto the profile with <code>exponea.update()</code>.</p>
          <p>It works. The segment is a simple filter on one attribute, and the email can print the value.</p>`,
        callouts: [{ type: 'good', text: '<code>update()</code> creates an attribute the first time you send it. No setup needed, which is exactly why attributes multiply.' }],
        changed: [['+', 'Attribute <code>last_purchase_date: 1 Mar</code>'], ['+', 'Attribute <code>last_order_total: 89</code>']],
        chips: [{ label: 'Orders placed', value: '1' }, { label: 'Purchase events', value: '1', tone: 'ok' }, { label: 'Attribute says', value: '1 Mar, 89', tone: 'ok' }, { label: 'Can answer', value: 'all', tone: 'ok' }],
        nodes: { shop: { sub: 'checkout' }, attrs: { sub: 'last_purchase_date: 1 Mar<br>last_order_total: 89', badge: 'new', badgeTone: 'ok' }, history: { sub: 'purchase · 89 EUR', badge: '1 purchase' } },
        edges: [{ from: 'shop', to: 'history', color: EV, label: 'track(purchase)', bend: -60 }, { from: 'shop', to: 'attrs', color: ATT, label: 'update()' }],
        cards: [{ x: 300, y: 370, w: 280, title: 'checkout.js', code: "exponea.update({\n  last_purchase_date: '2026-03-01',\n  last_order_total: 89\n});" }],
        learned: 0,
      },
      {
        label: 'Overwritten', tag: 'Problem', title: 'Second order: the 89 EUR is gone',
        body: `<p>Two weeks later Maya buys a rug for 450 EUR. The checkout writes the attributes again, and <b>the new value replaces the old one</b>.</p>
          <p>Now marketing asks: "Who bought <b>twice</b> in 30 days?" and "What was her average order?" The attributes can't say. They only hold the <b>latest</b> value.</p>`,
        callouts: [{ type: 'key', text: '<b>An attribute is current state.</b> Every write replaces it. <b>Events are history</b>: a new purchase adds an event and the earlier ones stay.' }],
        changed: [['~', '<code>last_order_total</code>: 89 → 450'], ['-', 'The first order is invisible to anything reading attributes']],
        chips: [{ label: 'Orders placed', value: '2' }, { label: 'Purchase events', value: '2', tone: 'ok' }, { label: 'Attribute says', value: '1 order', tone: 'bad' }, { label: 'Can answer', value: 'only "latest"', tone: 'warn' }],
        nodes: { shop: { sub: 'checkout' }, attrs: { sub: 'last_purchase_date: 15 Mar<br>last_order_total: 450', badge: 'overwritten', badgeTone: 'bad', tone: 'warn' }, history: { sub: 'purchase · 89 EUR<br>purchase · 450 EUR', badge: '2 purchases', badgeTone: 'ok' } },
        edges: [{ from: 'shop', to: 'history', color: EV, label: 'track(purchase)', bend: -60 }, { from: 'shop', to: 'attrs', color: BAD, label: 'update() again' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'Questions from marketing', lines: ['Bought twice in 30 days? <b>?</b>', 'Average order value? <b>?</b>', 'Last order total? 450'] }],
        learned: 2,
      },
      {
        label: 'Late import', tag: 'Problem', title: 'An older store order arrives last',
        body: `<p>Maya also bought candles in a physical store on 10 March. The store system sends its orders in a nightly batch, so this one arrives <b>after</b> the 15 March web order.</p>
          <p>The batch writes <code>last_purchase_date: 10 Mar</code>. The attribute now says her last purchase was <b>older than it really was</b>. With attributes, <b>whoever writes last wins</b>, not whichever order is newest.</p>`,
        callouts: [{ type: 'watch', text: 'Every system that writes the same attribute needs the same logic. Two writers with different timing will fight over it, silently.' }],
        changed: [['~', '<code>last_purchase_date</code>: 15 Mar → 10 Mar (wrong)'], ['+', 'Event history has all 3 orders, each with its own timestamp']],
        chips: [{ label: 'Orders placed', value: '3' }, { label: 'Purchase events', value: '3', tone: 'ok' }, { label: 'Attribute says', value: '10 Mar', tone: 'bad' }, { label: 'Can answer', value: 'wrong date', tone: 'bad' }],
        nodes: { shop: { label: 'Store batch', icon: '🏬', sub: 'nightly import' }, attrs: { sub: 'last_purchase_date: 10 Mar<br>last_order_total: 25', badge: 'wrong', badgeTone: 'bad', tone: 'bad' }, history: { sub: '1 Mar · 89<br>10 Mar · 25 (store)<br>15 Mar · 450', badge: '3 purchases', badgeTone: 'ok' } },
        edges: [{ from: 'shop', to: 'history', color: EV, label: 'purchase, 10 Mar', bend: -60 }, { from: 'shop', to: 'attrs', color: BAD, label: 'overwrites' }],
        learned: 2,
      },
      {
        label: 'Events', tag: 'Solution', title: 'Keep the events and ask them',
        body: `<p>Drop the shortcut. Every order stays a <code>purchase</code> event with its own <b>timestamp</b>. The event history can answer every question, including ones nobody has asked yet:</p>
          <ul><li>purchases in the last 30 days: <b>2</b></li><li>last purchase: <b>15 Mar</b>, whatever order the data arrived in</li><li>average order: computed from <code>total_price</code></li></ul>
          <p>Segments, reports and scenario triggers all work directly on events.</p>`,
        callouts: [{ type: 'good', text: 'Limits from the docs: up to 255 attributes per event, and 500,000 events per customer profile. Normal profiles have far fewer, typically up to 10,000.' }],
        changed: [['-', '<code>last_purchase_date</code> and <code>last_order_total</code> writes'], ['+', 'Questions answered from <code>purchase</code> events']],
        chips: [{ label: 'Orders placed', value: '3' }, { label: 'Purchase events', value: '3', tone: 'ok' }, { label: 'Attribute says', value: 'not used' }, { label: 'Can answer', value: 'all', tone: 'ok' }],
        nodes: { shop: { sub: 'web + store' }, attrs: { sub: 'first_name: Maya<br>email: maya@example.com' }, history: { sub: '1 Mar · 89<br>10 Mar · 25 (store)<br>15 Mar · 450', badge: '3 purchases', badgeTone: 'ok' } },
        edges: [{ from: 'shop', to: 'history', color: EV, label: 'track(purchase)', bend: -60 }],
        cards: [{ x: 830, y: 380, w: 300, title: 'Segment: bought twice in 30 days', lines: ['purchase · count ≥ 2', 'in the last 30 days', 'Maya: <b>yes</b>'], tone: 'ok' }],
        learned: 3,
      },
      {
        label: 'Properties', tag: 'Solution', title: 'Event properties carry the context',
        body: `<p>An event isn't just "something happened". Its <b>properties</b> say what exactly: <code>total_price</code>, <code>purchase_status</code>, <code>product_list</code>, <code>payment_type</code>. These are the recommended <code>purchase</code> attributes in the docs.</p>
          <p>A scenario triggered by the purchase can use them directly. The order confirmation reads <code>event.total_price</code>, so it always matches <b>this</b> order.</p>`,
        callouts: [{ type: 'live', text: 'Rendered in a test project with a purchase as the trigger event: <code>Thanks for your order of {{ event.total_price }} EUR</code> → <code>Thanks for your order of 450 EUR</code>.' }],
        changed: [['+', 'Confirmation email reads <code>event.total_price</code>']],
        chips: [{ label: 'Orders placed', value: '3' }, { label: 'Purchase events', value: '3', tone: 'ok' }, { label: 'Email shows', value: '450 EUR', tone: 'ok' }, { label: 'Can answer', value: 'all', tone: 'ok' }],
        nodes: { shop: { sub: 'web + store' }, attrs: { sub: 'first_name: Maya' }, history: { sub: 'purchase · 450 EUR<br>total_price, product_list,<br>payment_type', badge: 'trigger', badgeTone: 'ok' } },
        edges: [{ from: 'history', to: 'mail', color: OK, label: 'event.*' }],
        cards: [{ id: 'mail', x: 830, y: 380, w: 300, title: 'Order confirmation (on-event)', code: 'Thanks for your order of {{ event.total_price }} EUR\n→ Thanks for your order of 450 EUR', tone: 'ok' }],
        learned: 3,
      },
      {
        label: 'No event', tag: 'Problem', title: 'The same template, sent as a newsletter',
        body: `<p>Someone copies the confirmation into a <b>scheduled</b> campaign. Nothing triggered it, so there is no <code>event</code>.</p>
          <p>Bloomreach doesn't error. Without a trigger event, <code>event.total_price</code> renders a <b>placeholder string</b>. And because that string isn't empty, <code>| default()</code> won't replace it.</p>`,
        callouts: [{ type: 'live', text: 'Rendered without a trigger event: <code>Thanks for your order of Event property total_price EUR</code>.' }, { type: 'watch', text: '<code>event.*</code> belongs in on-event scenarios. For "the last order" in a scheduled send, use an aggregate (coming up).' }],
        changed: [['-', 'Email shows "Event property total_price"']],
        chips: [{ label: 'Orders placed', value: '3' }, { label: 'Purchase events', value: '3', tone: 'ok' }, { label: 'Email shows', value: 'placeholder', tone: 'bad' }, { label: 'Trigger event', value: 'none', tone: 'bad' }],
        nodes: { shop: { sub: 'web + store' }, attrs: { sub: 'first_name: Maya' }, history: { sub: '3 purchases', tone: 'ghost' } },
        cards: [{ id: 'mail', x: 480, y: 380, w: 320, title: 'Newsletter (scheduled)', code: 'Thanks for your order of {{ event.total_price }} EUR\n→ Thanks for your order of Event property total_price EUR', tone: 'bad' }],
        edges: [{ from: 'attrs', to: 'mail', color: BAD, label: 'no event' }],
        learned: 4,
      },
      {
        label: 'Attributes', tag: 'Solution', title: 'When an attribute is the right place',
        body: `<p>Attributes are for <b>who Maya is now</b>, not what she did: <code>first_name</code>, <code>email</code>, <code>phone</code>, <code>language</code>. The docs call these static attributes: set through the SDK or imports, and <b>changing rarely</b>.</p>
          <p>Rule of thumb: if you'd ever want the <b>previous</b> value, or <b>how often</b> it happened, it's an event.</p>`,
        callouts: [
          { type: 'good', text: '<code>email</code> is used for email campaigns and <code>phone</code> (full international format, like <code>+421905123456</code>) for SMS.' },
          { type: 'watch', text: 'A profile holds 255 or 1,024 attributes, depending on the contract. Past the limit, tracking that adds <b>new</b> attributes is discarded.' },
        ],
        changed: [['+', 'Attributes only for current state']],
        chips: [{ label: 'Orders placed', value: '3' }, { label: 'Purchase events', value: '3', tone: 'ok' }, { label: 'Attribute says', value: 'who she is', tone: 'ok' }, { label: 'Can answer', value: 'all', tone: 'ok' }],
        nodes: { shop: { label: 'Account page', icon: '⚙️', sub: 'profile form' }, attrs: { sub: 'first_name: Maya<br>email: maya@example.com<br>language: en', badge: 'current state', badgeTone: 'ok' }, history: { sub: '3 purchases', badge: 'history', badgeTone: 'ok' } },
        edges: [{ from: 'shop', to: 'attrs', color: ATT, label: 'update()' }],
        cards: [{ x: 830, y: 380, w: 300, title: 'Where does it go?', lines: ['language → attribute', 'purchase → event', 'newsletter sign-up → event', 'phone → attribute'] }],
        learned: 5,
      },
      {
        label: 'Aggregates', tag: 'Solution', title: 'Need "last purchase date" on the profile? Compute it',
        body: `<p>Sometimes you do want a single value on the profile, for a filter or a template. Instead of writing it yourself, define an <b>aggregate</b>: "last <code>purchase</code> timestamp" or "count of purchases in 30 days".</p>
          <p>Aggregates are <b>calculated in real time from the customer's events</b> and show up on the profile next to the attributes. The 10 March import can't break it: the aggregate looks at every event's timestamp.</p>`,
        callouts: [{ type: 'good', text: 'Aggregates, running aggregates and expressions have their own lesson in module 03, Analytics.' }],
        changed: [['+', 'Aggregate: last purchase = 15 Mar'], ['+', 'Aggregate: purchases in 30 days = 2']],
        chips: [{ label: 'Orders placed', value: '3' }, { label: 'Purchase events', value: '3', tone: 'ok' }, { label: 'Aggregate says', value: '15 Mar', tone: 'ok' }, { label: 'Can answer', value: 'all', tone: 'ok' }],
        nodes: { shop: { sub: 'web + store' }, attrs: { sub: 'first_name: Maya<br>email: maya@example.com' }, history: { sub: '1 Mar · 89<br>10 Mar · 25 (store)<br>15 Mar · 450', badge: '3 purchases' }, agg: { sub: 'last purchase: 15 Mar<br>purchases 30d: 2', badge: 'real time', badgeTone: 'ok' } },
        edges: [{ from: 'history', to: 'agg', color: EV, label: 'computed from' }, { from: 'agg', to: 'attrs', color: OK, label: 'shown on profile', dashed: true, dots: false }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li><b>Events</b> are history: each action with its timestamp and properties. <b>Attributes</b> are current state.</li>
            <li>Writing an attribute <b>replaces</b> it. You lose the old value, and the last writer wins, not the newest data.</li>
            <li>Event <b>properties</b> carry the detail (<code>total_price</code>, <code>product_list</code>) for segments, reports and on-event emails.</li>
            <li><code>event.*</code> only works when an event triggered the send. Otherwise it renders a placeholder.</li>
            <li>Use attributes for things like <code>first_name</code>, <code>email</code>, <code>language</code>.</li>
            <li>Need a single "last/total/count" value? Use an <b>aggregate</b> computed from events.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next: catalogs, the third kind of data, and why events should point at products instead of copying them.' }],
        chips: [{ label: 'Orders placed', value: '3' }, { label: 'Purchase events', value: '3', tone: 'ok' }, { label: 'Aggregate says', value: '15 Mar', tone: 'ok' }, { label: 'Can answer', value: 'all', tone: 'ok' }],
        nodes: { shop: { sub: 'web + store' }, attrs: { sub: 'first_name: Maya<br>email: maya@example.com', badge: 'current state', badgeTone: 'ok' }, history: { sub: '3 purchases', badge: 'history', badgeTone: 'ok' }, agg: { sub: 'last purchase: 15 Mar', badge: 'computed', badgeTone: 'ok' } },
        edges: [{ from: 'shop', to: 'history', color: EV, bend: -60 }, { from: 'history', to: 'agg', color: EV }],
        learned: 6,
      },
    ],
  };
})();

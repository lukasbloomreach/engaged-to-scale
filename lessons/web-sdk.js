// Sources: documentation.bloomreach.com/engagement/docs/javascript-sdk-integration (snippet, start(), consent warning,
// compliance.opt_in), /docs/javascript-sdk-configuration (ping, track.visits defaults, new_experiments and consent),
// /docs/tracking (identify(), update(), anonymize(), track(), default properties, async tracking),
// /docs/web-tracking (when to identify, multiple identities, caching warning).
// Rendered on the real email preview on 2026-12-09: `{{ customer_ids.registered }}` prints the hard ID set by
// identify() (test profile shown as Maya). SDK behaviour itself is docs-sourced, not reproduced.
(() => {
  const TRK = '#c98a1b', IDN = '#3f8f5a', UPD = '#3f6f9a', BAD = '#c2412d';

  LESSONS['web-sdk'] = {
    title: 'Web SDK and identify()',
    summary: 'Wire shop.example to Bloomreach with the JavaScript SDK: install the snippet, see what it tracks on its own, then identify, update and anonymize Maya at the right moments.',
    minutes: 10, level: 'Beginner',
    learn: [
      'Installing the snippet and start()',
      'What the SDK tracks automatically',
      'track() for events, update() for attributes',
      'identify() at login and sign-up, with every ID',
      'anonymize() on logout',
      'Starting the SDK only after consent',
    ],
    legend: [[TRK, 'track()'], [IDN, 'identify()'], [UPD, 'update()'], [BAD, 'problem']],
    nodes: {
      browser: { x: 130, y: 120, kind: 'device', icon: '💻', label: "Maya's browser" },
      sdk: { x: 480, y: 120, kind: 'engine', icon: '📦', label: 'Web SDK', sub: 'exponea.*' },
      profile: { x: 830, y: 120, kind: 'profile', icon: '👤', label: 'Profile' },
      other: { x: 830, y: 390, kind: 'profile', icon: '👤', label: 'New profile' },
      cmp: { x: 130, y: 390, kind: 'device', icon: '🍪', label: 'Cookie banner' },
    },
    steps: [
      {
        label: 'Snippet', tag: 'Setup', title: 'Paste the snippet into <head>',
        body: `<p>The developer copies the integration snippet from <b>Settings &gt; Web integration</b> and pastes it into the <code>&lt;head&gt;</code> of <b>every page</b> of <code>shop.example</code>.</p>
          <p>The snippet holds the project token and calls <code>exponea.start()</code>. On Maya's first visit the SDK creates an <b>anonymous customer</b> identified by a generated <b>cookie</b>.</p>`,
        callouts: [{ type: 'good', text: 'Visit a few pages, then open the Web integration window. It should say <i>Your tracking code is working</i>.' }],
        chips: [{ label: 'Profiles', value: '1' }, { label: 'Events', value: '0' }, { label: 'Hard ID', value: 'none', tone: 'warn' }, { label: 'Status', value: 'anonymous', tone: 'warn' }],
        nodes: { browser: { sub: 'shop.example' }, sdk: { sub: 'exponea.start()', badge: 'loaded', badgeTone: 'ok' }, profile: { label: 'Anonymous', sub: 'cookie: c-7f3a' } },
        edges: [{ from: 'browser', to: 'sdk', color: TRK, label: 'snippet' }, { from: 'sdk', to: 'profile', color: TRK, label: 'cookie' }],
        cards: [{ x: 480, y: 380, w: 300, title: '<head>', code: '<script>\n  !function(e,n,t,i,r,a,c){…}(…, {\n    target: "https://api.exponea.com",\n    token: "<project token>"\n  });\n</script>' }],
        learned: 1,
      },
      {
        label: 'Automatic', tag: 'Problem', title: 'Sessions yes, page visits no',
        body: `<p>Maya browses three pages. The SDK tracks <b>sessions</b> on its own: <code>session_start</code>, <code>session_end</code> and <code>first_session</code>, because <code>ping.enabled</code> is <code>true</code> by default.</p>
          <p>But marketing finds <b>no <code>page_visit</code> events</b>. They're off by default: <code>track.visits</code> defaults to <code>false</code>.</p>`,
        callouts: [
          { type: 'watch', text: 'Turn on <code>track: { visits: true }</code> if you need <code>page_visit</code>.' },
          { type: 'good', text: 'Every tracked event also gets <code>os</code>, <code>browser</code>, <code>device</code> and <code>location</code> (the URL). Session and page-visit events also get the <code>path</code> and the previous URL.' },
        ],
        changed: [['+', '<code>session_start</code>, <code>first_session</code>'], ['-', 'No <code>page_visit</code>']],
        chips: [{ label: 'Profiles', value: '1' }, { label: 'Events', value: '2 (no page_visit)', tone: 'warn' }, { label: 'Hard ID', value: 'none', tone: 'warn' }, { label: 'Status', value: 'anonymous', tone: 'warn' }],
        nodes: { browser: { sub: '3 pages viewed' }, sdk: { sub: 'ping: on<br>track.visits: off', badge: 'defaults', badgeTone: 'warn' }, profile: { label: 'Anonymous', sub: 'cookie: c-7f3a', badge: '2 events' } },
        edges: [{ from: 'browser', to: 'sdk', color: TRK }, { from: 'sdk', to: 'profile', color: TRK, label: 'session_start' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'start() options', code: 'exponea.start({\n  ping: { enabled: true },   // default\n  track: { visits: true }    // default false\n});' }],
        learned: 2,
      },
      {
        label: 'track()', tag: 'Solution', title: 'Track what matters with track()',
        body: `<p>For actions the SDK can't guess, the shop calls <code>exponea.track(eventName, properties)</code>. Maya opens the Arc lamp, and the product page tracks <code>view_item</code>.</p>
          <p>Tracking is <b>asynchronous</b>. If the page navigates away right after (a form submit, a redirect), pass a <code>successCallback</code> and redirect only once it fires.</p>`,
        callouts: [{ type: 'good', text: 'Use ASCII for event and attribute names. Dots and <code>$</code> aren\'t allowed in keys.' }],
        changed: [['+', '<code>view_item</code> on product pages'], ['+', '<code>page_visit</code> on (<code>track.visits: true</code>)']],
        chips: [{ label: 'Profiles', value: '1' }, { label: 'Events', value: '6', tone: 'ok' }, { label: 'Hard ID', value: 'none', tone: 'warn' }, { label: 'Status', value: 'anonymous', tone: 'warn' }],
        nodes: { browser: { sub: 'product page: LAMP-7' }, sdk: { sub: 'track.visits: on' }, profile: { label: 'Anonymous', sub: 'cookie: c-7f3a', badge: '6 events' } },
        edges: [{ from: 'browser', to: 'sdk', color: TRK, label: 'view_item' }, { from: 'sdk', to: 'profile', color: TRK }],
        cards: [{ x: 480, y: 380, w: 300, title: 'product page', code: "exponea.track('view_item', {\n  product_id: 'LAMP-7',\n  title: 'Desk lamp Arc',\n  price: 99\n});" }],
        learned: 3,
      },
      {
        label: 'identify()', tag: 'Solution', title: 'She signs up: identify()',
        body: `<p>Maya creates an account. Right after the successful sign-up, the shop calls <code>exponea.identify()</code> with her <b>hard ID</b>, lowercased and trimmed.</p>
          <p>A plain string goes to the hard ID <code>registered</code>. Her six anonymous events <b>stay with her</b>; nothing is lost by identifying late.</p>
          <p>If the project's hard ID has another name, pass an object: <code>identify({ customer_id: '…' })</code>.</p>`,
        callouts: [
          { type: 'live', text: 'After identification, templates can read the ID: <code>{{ customer_ids.registered }}</code> rendered the test profile\'s email address.' },
          { type: 'good', text: 'Why lowercase matters (and what a duplicate profile looks like) is in the identity lesson.' },
        ],
        changed: [['+', 'Hard ID <code>registered: maya@example.com</code>'], ['~', 'Anonymous → Maya']],
        chips: [{ label: 'Profiles', value: '1' }, { label: 'Events', value: '6', tone: 'ok' }, { label: 'Hard ID', value: 'maya@…', tone: 'ok' }, { label: 'Status', value: 'identified', tone: 'ok' }],
        nodes: { browser: { sub: 'sign-up ✓' }, sdk: { sub: 'identify()' }, profile: { label: 'Maya', sub: 'cookie: c-7f3a<br>registered: maya@example.com', badge: '6 events', badgeTone: 'ok' } },
        edges: [{ from: 'browser', to: 'sdk', color: IDN, label: 'sign-up' }, { from: 'sdk', to: 'profile', color: IDN, label: 'identify' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'after sign-up', code: "var email = form.email.toLowerCase().trim();\nexponea.identify(email);  // → registered" }],
        learned: 4,
      },
      {
        label: 'Email attr', tag: 'Problem', title: 'Identified by email, but no email to send to',
        body: `<p>The welcome email doesn't reach Maya. Her profile has <code>registered: maya@example.com</code>, yet the email campaign finds <b>no address</b>.</p>
          <p>A <b>customer ID</b> and a <b>customer attribute</b> are different things. Email campaigns use the <code>email</code> <b>attribute</b>. Identifying with an email doesn't set it.</p>
          <p>Fix: also send it as an attribute, with <code>exponea.update()</code> or as the second argument of <code>identify()</code>.</p>`,
        callouts: [{ type: 'key', text: '<code>identify()</code> says <b>who</b> this is. <code>update()</code> writes <b>attributes</b> like <code>email</code>, <code>first_name</code>, <code>phone</code>, <code>language</code>.' }],
        changed: [['+', '<code>update({ email, first_name })</code>']],
        chips: [{ label: 'Profiles', value: '1' }, { label: 'Events', value: '6', tone: 'ok' }, { label: 'Hard ID', value: 'maya@…', tone: 'ok' }, { label: 'email attribute', value: 'set', tone: 'ok' }],
        nodes: { browser: { sub: 'account page' }, sdk: { sub: 'update()' }, profile: { label: 'Maya', sub: 'registered: maya@example.com<br>email: maya@example.com<br>first_name: Maya', badge: 'contactable', badgeTone: 'ok' } },
        edges: [{ from: 'browser', to: 'sdk', color: UPD }, { from: 'sdk', to: 'profile', color: UPD, label: 'update()' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'after sign-up', code: "exponea.update({\n  email: 'maya@example.com',\n  first_name: 'Maya'\n});" }],
        learned: 4,
      },
      {
        label: 'Second ID', tag: 'Problem', title: 'Adding a customer number creates a stranger',
        body: `<p>Later the shop also gets Maya's loyalty number. On the next login it calls <code>identify({ customer_id: 'C-1001' })</code> with <b>only</b> the new ID.</p>
          <p>The docs are explicit: passing only the new ID <b>creates a new customer</b>. Call <code>identify()</code> with <b>both</b> IDs, so Bloomreach knows they're the same person.</p>`,
        callouts: [{ type: 'watch', text: 'A custom ID like <code>customer_id</code> must exist in the project\'s identifiers first. Otherwise those calls are discarded.' }],
        changed: [['-', 'Second profile with only <code>customer_id</code>'], ['+', '<code>identify({ registered, customer_id })</code>']],
        chips: [{ label: 'Profiles', value: '2', tone: 'bad' }, { label: 'Events', value: '6 + 1', tone: 'warn' }, { label: 'Hard ID', value: 'split', tone: 'bad' }, { label: 'Status', value: 'duplicate', tone: 'bad' }],
        nodes: { browser: { sub: 'login' }, sdk: { sub: 'identify(customer_id)', tone: 'warn' }, profile: { label: 'Maya', sub: 'registered: maya@example.com', badge: '6 events' }, other: { label: 'Stranger', sub: 'customer_id: C-1001', badge: 'duplicate', badgeTone: 'bad', tone: 'bad' } },
        edges: [{ from: 'sdk', to: 'other', color: BAD, label: 'only customer_id' }],
        cards: [{ x: 400, y: 380, w: 300, title: 'fix: pass both', code: "exponea.identify({\n  registered: 'maya@example.com',\n  customer_id: 'C-1001'\n});", tone: 'ok' }],
        learned: 4,
      },
      {
        label: 'When', tag: 'Problem', title: 'identify() on every page, from a cached page',
        body: `<p>To be safe, a developer puts <code>identify()</code> into the page template so it runs on <b>every page view</b>. The docs advise against it: identify after a <b>successful login or registration</b>; more frequent identification can cause <b>merging problems</b>.</p>
          <p>Worse, that template is cached by the web server. A cached page with Maya's ID inside would hand <b>the same identify call to everyone</b> who gets that copy.</p>`,
        callouts: [{ type: 'watch', text: 'Never put the identify script into a part of the page your server caches.' }],
        changed: [['-', 'identify() in the cached page template'], ['+', 'identify() only after login and sign-up']],
        chips: [{ label: 'Profiles', value: 'at risk', tone: 'bad' }, { label: 'identify() calls', value: 'every page', tone: 'bad' }, { label: 'Hard ID', value: 'shared?', tone: 'bad' }, { label: 'Status', value: 'wrong merges', tone: 'bad' }],
        nodes: { browser: { label: 'Any visitor', icon: '🌐', sub: 'gets cached page' }, sdk: { sub: 'identify("maya@…")<br>baked into HTML', badge: 'cached', badgeTone: 'bad', tone: 'bad' }, profile: { label: 'Maya', sub: 'registered: maya@example.com', badge: 'others merged in?', badgeTone: 'bad', tone: 'bad' } },
        edges: [{ from: 'browser', to: 'sdk', color: BAD, label: 'cached HTML' }, { from: 'sdk', to: 'profile', color: BAD, label: 'identify' }],
        learned: 4,
      },
      {
        label: 'Logout', tag: 'Solution', title: 'She logs out: anonymize()',
        body: `<p>Maya checks out on a shared family laptop, then logs out. Without action, the next person's browsing is tracked to Maya's cookie.</p>
          <p><code>exponea.anonymize()</code> resets the SDK cookie and replaces it with a new one, so <b>new events go to a new profile</b>. Everything already tracked <b>stays on Maya's profile</b>.</p>`,
        callouts: [
          { type: 'watch', text: 'anonymize() doesn\'t move the browser push ID, so Maya can still get browser pushes. It also doesn\'t reload weblayers: call <code>exponea.reloadWebLayers()</code> after it.' },
          { type: 'watch', text: 'It can\'t reset the Google Analytics ID, which can merge the new cookie straight back if you use GA retargeting.' },
        ],
        changed: [['+', '<code>exponea.anonymize()</code> on logout'], ['+', 'New cookie → new anonymous profile']],
        chips: [{ label: 'Profiles', value: 'Maya + new', tone: 'ok' }, { label: "Maya's events", value: '9 (kept)', tone: 'ok' }, { label: 'Laptop cookie', value: 'new', tone: 'ok' }, { label: 'Status', value: 'anonymous', tone: 'ok' }],
        nodes: { browser: { label: 'Family laptop', sub: 'logout' }, sdk: { sub: 'anonymize()' }, profile: { label: 'Maya', sub: 'registered: maya@example.com', badge: '9 events', badgeTone: 'ok' }, other: { label: 'Anonymous', sub: 'cookie: c-2d81', badge: 'new' } },
        edges: [{ from: 'browser', to: 'sdk', color: IDN, label: 'logout' }, { from: 'sdk', to: 'other', color: TRK, label: 'new cookie' }],
        cards: [{ x: 400, y: 380, w: 280, title: 'on logout', code: 'exponea.anonymize();\nexponea.reloadWebLayers();' }],
        learned: 5,
      },
      {
        label: 'Consent', tag: 'Problem', title: 'The SDK started before the cookie banner',
        body: `<p>Last, the privacy review. The snippet runs <code>start()</code> on page load, <b>before</b> visitors answer the cookie banner. The docs say: <b>obtain and store consent before initializing</b> the SDK.</p>
          <p>Fix: call <code>start()</code> only after the banner says yes, and set <code>compliance.opt_in: true</code> in the snippet. Then <code>track</code> calls made before <code>start()</code> are dropped, and the visitor cookie is <b>reset</b> instead of reused.</p>`,
        callouts: [
          { type: 'watch', text: 'Keep <code>new_experiments</code> off until consent. Enabled earlier, it can create empty profiles holding only a cookie.' },
          { type: 'good', text: 'What the "yes" itself looks like in Bloomreach, as <code>consent</code> events, is the next lesson.' },
        ],
        changed: [['~', '<code>start()</code> runs after the banner'], ['+', '<code>compliance: { opt_in: true }</code>']],
        chips: [{ label: 'Profiles', value: 'only with consent', tone: 'ok' }, { label: 'Events', value: 'after yes', tone: 'ok' }, { label: 'Hard ID', value: 'maya@…', tone: 'ok' }, { label: 'Status', value: 'compliant', tone: 'ok' }],
        nodes: { cmp: { sub: 'Accept / Reject', badge: 'first', badgeTone: 'ok' }, browser: { sub: 'shop.example' }, sdk: { sub: 'start() after yes', badge: 'waits', badgeTone: 'warn' }, profile: { label: 'Maya', sub: 'registered: maya@example.com' } },
        edges: [{ from: 'cmp', to: 'sdk', color: IDN, label: 'accepted → start()' }, { from: 'sdk', to: 'profile', color: TRK }],
        cards: [{ x: 600, y: 390, w: 260, title: 'snippet config', code: 'compliance: { opt_in: true }' }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>The snippet goes in <code>&lt;head&gt;</code> of every page and calls <code>exponea.start()</code>. First visit = anonymous profile with a <b>cookie</b>.</li>
            <li>Sessions are tracked by default; <code>page_visit</code> needs <code>track.visits: true</code>.</li>
            <li><code>track()</code> records events (async: use <code>successCallback</code> before redirects). <code>update()</code> writes attributes like <code>email</code>.</li>
            <li><code>identify()</code> after login and sign-up only, lowercased, with <b>all</b> known IDs, never from a cached page.</li>
            <li><code>anonymize()</code> on logout gives the device a new cookie and keeps the old history in place.</li>
            <li>Start the SDK only <b>after consent</b>, with <code>compliance.opt_in</code>.</li>
          </ul>`,
        chips: [{ label: 'Profiles', value: 'Maya + anon', tone: 'ok' }, { label: 'Events', value: 'tracked', tone: 'ok' }, { label: 'Hard ID', value: 'maya@…', tone: 'ok' }, { label: 'Status', value: 'compliant', tone: 'ok' }],
        nodes: { cmp: { sub: 'consent first' }, browser: { sub: 'shop.example' }, sdk: { sub: 'track · identify<br>update · anonymize' }, profile: { label: 'Maya', sub: 'registered: maya@example.com<br>email: maya@example.com', badgeTone: 'ok', badge: 'identified' } },
        edges: [{ from: 'cmp', to: 'sdk', color: IDN }, { from: 'browser', to: 'sdk', color: TRK }, { from: 'sdk', to: 'profile', color: IDN }],
        learned: 6,
      },
    ],
  };
})();

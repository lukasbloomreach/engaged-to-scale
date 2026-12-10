// Sources (Bloomreach Engagement docs, checked 2026-12-09):
//   documentation.bloomreach.com/engagement/docs/webhooks (method, URL, payload format, Test tab, fail branch)
//   documentation.bloomreach.com/engagement/docs/webhook-authentication (HTTP auth, secret headers, OAuth 2.0, mTLS)
//   documentation.bloomreach.com/engagement/docs/creating-api-endpoint-for-webhooks (status codes, retry policy, timeout)
//   documentation.bloomreach.com/engagement/docs/using-webhook-responses (webhook.*, webhook(x), by_action_id, 64 KB)
//   documentation.bloomreach.com/engagement/docs/webhook-preset-1 (existing nodes aren't updated after a preset edit)
//   documentation.bloomreach.com/engagement/docs/flexible-operators (| json keeps values valid JSON)
// Rendered on the real email preview on 2026-12-09 (email context; the <html><p> wrapper is left out; the test
// profile's email is shown as maya@example.com):
//   {"note": "{{ note }}"}          -> {"note": "Gift for my "best" friend"}
//   {"note": {{ note | json }}}     -> {"note": "Gift for my \"best\" friend"}
//   {{ note | tojson }}             -> compile error "No filter named 'tojson'"
//   {"city": {{ city | json }}}     -> {"city": "Köln"}
//   {"tier": {{ customer.loyalty_tier }}}        -> {"tier": }
//   {"tier": {{ customer.loyalty_tier | json }}} -> {"tier": null}
//   full payload with default('basic', true) | json -> "tier": "basic"
// Not rendered: webhook.* response access (there is no webhook response outside a running scenario).
(() => {
  const REQ = '#4b8f95', JIN = '#7a5aa6', OK = '#3f8f5a', BAD = '#c2412d';

  LESSONS['webhooks'] = {
    title: 'Webhooks',
    summary: 'Send Maya\'s order to a loyalty platform from a scenario: build the JSON with Jinja, keep credentials out of the node, survive a failing API, read the response, and spot a preset that silently serves an old template.',
    minutes: 11, level: 'Intermediate',
    verified: 'Payload Jinja rendered on the real email preview on 2026-12-09; retries and auth from the official docs',
    learn: [
      'What a webhook node sends: method, URL, payload',
      'Build JSON values with | json (tojson doesn\'t exist)',
      'Guard missing values so the JSON stays valid',
      'Keep credentials in an authentication integration',
      'Retries, 4xx failures and the fail branch',
      'Reading the response, and the stale preset trap',
    ],
    legend: [[REQ, 'HTTP request'], [JIN, 'Jinja payload'], [OK, 'success'], [BAD, 'failure']],
    nodes: {
      maya: { x: 110, y: 130, kind: 'profile', icon: '👤', label: 'Maya' },
      hook: { x: 450, y: 130, kind: 'engine', icon: '🪝', label: 'Webhook node', sub: 'POST · JSON' },
      api: { x: 820, y: 130, kind: 'device', icon: '🌐', label: 'Loyalty API', sub: 'api.loyalty.example' },
      next: { x: 450, y: 400, kind: 'engine', icon: '✎', label: 'Set attribute', sub: 'uses the response' },
      fail: { x: 820, y: 400, kind: 'engine', icon: '↯', label: 'Fail branch' },
    },
    steps: [
      {
        label: 'The brief', tag: 'Setup', title: 'Tell the loyalty platform about Maya\'s order',
        body: `<p>shop.example uses an external loyalty platform. After every purchase, a scenario should send the customer's details to it, so points get booked.</p>
          <p>That's a <b>webhook node</b>: an action that sends an HTTP request. In the <b>Editor</b> tab you choose the method (GET, POST, PUT, PATCH or DELETE), the URL, and a payload in JSON, TEXT or XML. The payload is a <b>Jinja template</b>, rendered per customer.</p>`,
        callouts: [{ type: 'good', text: 'The <b>Test</b> tab previews the request with non-personalised data and can send a test request to check the setup.' }],
        chips: [{ label: 'Method', value: 'POST' }, { label: 'Payload', value: 'JSON + Jinja' }, { label: 'Valid JSON', value: '?', tone: 'warn' }, { label: 'API answer', value: '—' }],
        nodes: { maya: { sub: 'purchase tracked' }, hook: {}, api: {} },
        cards: [{ x: 450, y: 380, w: 320, title: 'Webhook node · Editor', lines: ['method: POST', 'URL: https://api.loyalty.example/v1/orders', 'payload format: JSON', 'payload: Jinja template'] }],
        edges: [{ from: 'maya', to: 'hook', color: REQ, label: 'purchase' }, { from: 'hook', to: 'api', color: REQ, label: 'POST' }],
        learned: 1,
      },
      {
        label: 'Quotes', tag: 'Problem', title: 'A gift note breaks the JSON',
        body: `<p>The first payload puts each value inside quotes by hand: <code>"note": "{{ note }}"</code>. It works in testing.</p>
          <p>Then Maya writes the gift note <i>Gift for my "best" friend</i>. Her quotes land inside the JSON string unescaped. The body is <b>no longer valid JSON</b>, and the API rejects the request.</p>`,
        callouts: [{ type: 'live', text: 'Rendered: <code>{"note": "{{ note }}"}</code> → <code>{"note": "Gift for my "best" friend"}</code>.' }],
        changed: [['-', 'Unescaped quotes → invalid JSON']],
        chips: [{ label: 'Method', value: 'POST' }, { label: 'Payload', value: 'hand-quoted' }, { label: 'Valid JSON', value: 'no', tone: 'bad' }, { label: 'API answer', value: 'rejected', tone: 'bad' }],
        nodes: { maya: { sub: 'note: Gift for my "best" friend' }, hook: { tone: 'bad', badge: 'invalid JSON', badgeTone: 'bad' }, api: { tone: 'bad', badge: 'rejected', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 230, y: 380, w: 300, title: 'Payload', code: '{"note": "{{ note }}"}' },
          { id: 'out', x: 700, y: 380, w: 320, title: 'Renders as', code: '{"note": "Gift for my "best" friend"}', tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'hook', color: JIN }, { from: 'hook', to: 'api', color: BAD }, { from: 'hook', to: 'out', color: BAD }],
        learned: 1,
      },
      {
        label: '| json', tag: 'Solution', title: 'Let | json do the quoting',
        body: `<p>Drop the hand-written quotes and pipe the value through <code>| json</code>. It adds the quotes and <b>escapes</b> whatever is inside. The docs use the same filter in the code editors, so strings get double quotes and booleans become <code>true</code>/<code>false</code>.</p>
          <p>Stock Jinja2 habits don't help here: <code>tojson</code> <b>doesn't exist</b> in Bloomreach.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>{{ note | json }}</code> → <code>"Gift for my \\"best\\" friend"</code>. <code>{{ note | tojson }}</code> → compile error <code>No filter named \'tojson\'</code>.' },
          { type: 'good', text: '<code>| json</code> also escapes non-ASCII: <code>Köln</code> renders as <code>"K\\u00f6ln"</code>. That\'s valid JSON and decodes back to Köln.' },
        ],
        changed: [['~', '<code>"{{ note }}"</code> → <code>{{ note | json }}</code>']],
        chips: [{ label: 'Method', value: 'POST' }, { label: 'Payload', value: '| json' }, { label: 'Valid JSON', value: 'yes', tone: 'ok' }, { label: 'API answer', value: '200', tone: 'ok' }],
        nodes: { maya: { sub: 'note: Gift for my "best" friend' }, hook: { badge: 'valid JSON', badgeTone: 'ok' }, api: { badge: '200', badgeTone: 'ok' } },
        cards: [
          { id: 'tpl', x: 230, y: 380, w: 300, title: 'Payload', code: '{"note": {{ note | json }}}' },
          { id: 'out', x: 700, y: 380, w: 320, title: 'Renders as', code: '{"note": "Gift for my \\"best\\" friend"}', tone: 'ok' },
        ],
        edges: [{ from: 'tpl', to: 'hook', color: JIN }, { from: 'hook', to: 'api', color: OK }, { from: 'hook', to: 'out', color: OK }],
        learned: 2,
      },
      {
        label: 'Missing value', tag: 'Problem', title: 'No loyalty tier yet',
        body: `<p>The platform also wants the customer's tier, and Maya hasn't got one yet. A missing customer attribute renders as <b>nothing</b>.</p>
          <p>Without a filter, that leaves <code>{"tier": }</code>, which isn't JSON at all. With <code>| json</code> it becomes <code>null</code>: valid JSON, but the loyalty API's spec says <code>tier</code> must be a string.</p>`,
        callouts: [{ type: 'live', text: 'Rendered with a profile without the attribute: <code>{"tier": {{ customer.loyalty_tier }}}</code> → <code>{"tier": }</code>, and with <code>| json</code> → <code>{"tier": null}</code>.' }],
        changed: [['-', 'Empty value → broken JSON or <code>null</code>']],
        chips: [{ label: 'Method', value: 'POST' }, { label: 'tier', value: 'missing', tone: 'warn' }, { label: 'Valid JSON', value: 'no / null', tone: 'bad' }, { label: 'API answer', value: '400', tone: 'bad' }],
        nodes: { maya: { sub: 'loyalty_tier: (missing)' }, hook: { tone: 'bad', badge: '{"tier": }', badgeTone: 'bad' }, api: { tone: 'bad', badge: '400', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 230, y: 380, w: 300, title: 'Payload', code: '{"tier": {{ customer.loyalty_tier }}}' },
          { id: 'out', x: 700, y: 380, w: 300, title: 'Renders as', code: '{"tier": }', tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'hook', color: JIN }, { from: 'hook', to: 'api', color: BAD }, { from: 'hook', to: 'out', color: BAD }],
        learned: 2,
      },
      {
        label: 'default()', tag: 'Solution', title: 'A fallback for every field',
        body: `<p>Give every customer field a fallback with <code>default(…, true)</code> before <code>| json</code>. The <code>true</code> also catches <b>empty strings</b>, not just missing values.</p>
          <p>Now the payload is valid JSON for every profile, complete or not.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered (the test profile\'s address shown as Maya\'s): the payload on the left → <code>{ "email": "maya@example.com", "first_name": "Maya", "tier": "basic" }</code>.' },
          { type: 'key', text: 'Check the body is valid JSON <b>after</b> Jinja renders. Test with a profile that is missing fields, not with your own.' },
        ],
        changed: [['+', '<code>| default(\'basic\', true) | json</code> on tier'], ['+', '<code>| default(\'\', true) | json</code> on first_name']],
        chips: [{ label: 'Method', value: 'POST' }, { label: 'tier', value: '"basic"', tone: 'ok' }, { label: 'Valid JSON', value: 'yes', tone: 'ok' }, { label: 'API answer', value: '200', tone: 'ok' }],
        nodes: { maya: { sub: 'loyalty_tier: (missing)' }, hook: { badge: 'valid JSON', badgeTone: 'ok' }, api: { badge: '200', badgeTone: 'ok' } },
        cards: [
          { id: 'tpl', x: 230, y: 370, w: 320, title: 'Payload', code: '{\n  "email": {{ customer.email | json }},\n  "first_name": {{ customer.first_name | default(\'\', true) | json }},\n  "tier": {{ customer.loyalty_tier | default(\'basic\', true) | json }}\n}' },
          { id: 'out', x: 780, y: 380, w: 260, title: 'Renders as', code: '{\n  "email": "maya@example.com",\n  "first_name": "Maya",\n  "tier": "basic"\n}', tone: 'ok' },
        ],
        edges: [{ from: 'tpl', to: 'hook', color: JIN }, { from: 'hook', to: 'api', color: OK }],
        learned: 3,
      },
      {
        label: 'Auth', tag: 'Solution', title: 'Keep the API key out of the node',
        body: `<p>The loyalty API needs a bearer token. Don't paste it into the node. Create an <b>authentication integration</b> under <b>Data &amp; Assets › Integrations › Add new integration</b> (tag "Authentication") and select it in the webhook.</p>
          <ul>
            <li><b>HTTP authentication</b>: Basic auth, or custom headers. Headers marked <code>secret</code> are never shown again after saving.</li>
            <li><b>OAuth 2.0</b>: only the <code>client_credentials</code> flow.</li>
            <li><b>mTLS</b>: client certificate in <code>.pem</code> format.</li>
          </ul>
          <p>Credentials are only sent to the <b>endpoint prefix</b> you define, for example <code>https://api.loyalty.example/v1</code>.</p>`,
        callouts: [{ type: 'good', text: 'Secret headers aren\'t exported with a webhook. After importing it into another instance, add them again.' }],
        changed: [['+', 'Authentication integration with a secret header'], ['-', 'Token removed from the node']],
        chips: [{ label: 'Auth', value: 'integration', tone: 'ok' }, { label: 'Token visible', value: 'no', tone: 'ok' }, { label: 'Allowed prefix', value: '/v1', tone: 'ok' }, { label: 'API answer', value: '200', tone: 'ok' }],
        nodes: { maya: {}, hook: { sub: 'auth: Loyalty API' }, api: { badge: '200', badgeTone: 'ok' } },
        cards: [{ id: 'auth', x: 200, y: 390, w: 320, title: 'Integration: Loyalty API', lines: ['type: HTTP authentication', 'endpoint prefix: https://api.loyalty.example/v1', 'header Authorization: •••••• (secret)'] }],
        edges: [{ from: 'auth', to: 'hook', color: REQ, label: 'credentials' }, { from: 'hook', to: 'api', color: OK }],
        learned: 4,
      },
      {
        label: 'API down', tag: 'Problem', title: 'Black Friday: the loyalty API struggles',
        body: `<p>Under load the API answers some requests with <code>500</code> and some with <code>429 Too Many Requests</code>. Others time out: Bloomreach waits <b>10 seconds</b> by default.</p>
          <p>Those are <b>recoverable</b>: Bloomreach retries them, up to <b>3 retries (4 attempts)</b>, with growing delays. A <code>4xx</code> (except 429) is not retried. It's tracked as a <code>campaign</code> event with status <code>failed</code>, and <code>400</code>, <code>404</code>, <code>410</code>, <code>412</code>, <code>413</code> and <code>418</code> stop the webhook from sending further requests.</p>`,
        callouts: [{ type: 'watch', text: 'With too many unrecoverable errors, Bloomreach starts aborting requests for customers it hasn\'t processed yet. Don\'t let your API answer 4xx for problems that affect only one customer.' }],
        changed: [['-', '500 / 429 / timeouts'], ['~', 'Retried up to 3 times']],
        chips: [{ label: 'Status', value: '500 / 429', tone: 'bad' }, { label: 'Retries', value: 'up to 3', tone: 'warn' }, { label: 'Timeout', value: '10 s' }, { label: '4xx retried', value: 'no (except 429)', tone: 'warn' }],
        nodes: { maya: {}, hook: { badge: 'retrying', badgeTone: 'warn' }, api: { tone: 'bad', badge: '500', badgeTone: 'bad' } },
        cards: [{ x: 640, y: 390, w: 320, title: 'Retry policy (docs)', lines: ['retried: 5xx, 429, timeout/connection issues', 'max 3 retries = 4 attempts', 'not retried: other 4xx → status failed'] }],
        edges: [{ from: 'hook', to: 'api', color: BAD, label: 'attempt 1…4', bend: 40 }, { from: 'api', to: 'hook', color: BAD, label: '500', bend: 40, back: true }],
        learned: 4,
      },
      {
        label: 'Fail branch', tag: 'Solution', title: 'Catch failures with the fail branch',
        body: `<p>Connect follow-up nodes to the webhook's <b>fail branch</b>. Customers who don't make it through the node go there, for example to an <code>Add event</code> node that records <code>loyalty_sync_failed</code> for a later re-send.</p>
          <p>The docs list three causes: <b>consent and policy restrictions</b>, <b>Jinja template errors</b> and <b>connection problems</b>. Failed attempts show under <b>Failed</b> in the Evaluation tab.</p>`,
        callouts: [{ type: 'key', text: 'Retries can deliver the same request twice. The docs recommend an <b>idempotent</b> API that rejects duplicates by a unique request ID, such as the order ID.' }],
        changed: [['+', 'Fail branch → <code>Add event</code> <code>loyalty_sync_failed</code>']],
        chips: [{ label: 'Status', value: 'failed after retries', tone: 'warn' }, { label: 'Fail branch', value: 'connected', tone: 'ok' }, { label: 'Lost silently', value: '0', tone: 'ok' }, { label: 'Duplicates', value: 'order ID', tone: 'ok' }],
        nodes: { maya: {}, hook: { badge: 'failed', badgeTone: 'warn' }, api: { tone: 'bad', badge: '500', badgeTone: 'bad' }, fail: { sub: 'Add event:<br>loyalty_sync_failed', badge: 'Maya', badgeTone: 'ok' } },
        edges: [{ from: 'hook', to: 'api', color: BAD }, { from: 'hook', to: 'fail', color: BAD, label: 'fail' }],
        learned: 5,
      },
      {
        label: 'Response', tag: 'Solution', title: 'Use the answer in the next node',
        body: `<p>When the call succeeds, the API returns Maya's member ID. Nodes <b>after</b> the webhook can read the response with Jinja: <code>{{ webhook.member_id }}</code> for a JSON field, or <code>{{ webhook.data }}</code> for a TEXT response.</p>
          <p>With several webhooks on the path, pick one by position, <code>webhook(0)</code> for the first, or by action ID with <code>webhook.by_action_id(x)</code>. Responses can be up to <b>64 KB</b>.</p>`,
        callouts: [{ type: 'good', text: 'This can\'t be rendered in an email preview: there is no webhook response outside a running scenario. Test it with a test customer in the scenario.' }],
        changed: [['+', 'Set attribute <code>loyalty_id</code> from <code>{{ webhook.member_id }}</code>']],
        chips: [{ label: 'Status', value: '200', tone: 'ok' }, { label: 'Response', value: 'JSON', tone: 'ok' }, { label: 'Max size', value: '64 KB' }, { label: 'Read with', value: 'webhook.*' }],
        nodes: { maya: { x: 820, y: 430, sub: 'loyalty_id: M-48213', badge: 'updated', badgeTone: 'ok' }, hook: { badge: '200', badgeTone: 'ok' }, api: {}, next: { sub: '{"loyalty_id": {{ webhook.member_id | json }}}' } },
        cards: [{ id: 'resp', x: 820, y: 280, w: 240, title: 'Response body', code: '{"member_id": "M-48213"}', tone: 'ok' }],
        edges: [{ from: 'hook', to: 'api', color: OK }, { from: 'api', to: 'resp', color: OK }, { from: 'hook', to: 'next', color: OK }, { from: 'next', to: 'maya', color: OK }],
        learned: 5,
      },
      {
        label: 'Stale preset', tag: 'Problem', title: 'The preset was fixed, the node wasn\'t',
        body: `<p>A second scenario sends text messages through an SMS provider, using a <b>webhook preset</b> (a reusable webhook from <b>Data &amp; Assets › Integrations</b>). A developer adds a <code>sender_ref</code> field to the preset. The provider still never receives it.</p>
          <p>From the docs: <b>after you update a preset, existing webhook nodes aren't updated</b>. Each node keeps the copy it got when it was created. The preset shows the new template, which makes it look like a Jinja bug. It isn't.</p>
          <p>Fix: <b>update each node manually</b>, or recreate it from the preset, then send a test customer through and check the payload.</p>`,
        callouts: [
          { type: 'watch', text: 'Treat every preset edit as a change you must roll out node by node. Find every scenario that uses the preset.' },
          { type: 'good', text: 'Updating Basic Authentication credentials also means updating the matching webhook preset by hand.' },
        ],
        changed: [['+', 'Preset: <code>sender_ref</code> added'], ['-', 'Existing nodes still send the old body']],
        chips: [{ label: 'Preset', value: 'v2' }, { label: 'Node template', value: 'v1 (copy)', tone: 'bad' }, { label: 'sender_ref sent', value: 'no', tone: 'bad' }, { label: 'Fix', value: 'update node', tone: 'warn' }],
        nodes: { hook: { label: 'SMS webhook node', sub: 'created from preset v1', tone: 'bad', badge: 'stale copy', badgeTone: 'bad' }, api: { label: 'SMS provider', sub: 'gets v1 body', tone: 'bad' } },
        cards: [
          { id: 'preset', x: 200, y: 400, w: 300, title: 'Preset (v2)', code: '"text": {{ txt | json }},\n"sender_ref": {{ ref | json }}' },
          { id: 'node', x: 640, y: 400, w: 300, title: 'Node\'s copy (v1)', code: '"text": {{ txt | json }}', tone: 'bad' },
        ],
        edges: [{ from: 'preset', to: 'hook', color: BAD, dashed: true, dots: false, label: 'not synced' }, { from: 'hook', to: 'api', color: REQ }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>A webhook node sends an HTTP request: method, URL and a <b>Jinja payload</b> in JSON, TEXT or XML.</li>
            <li>Build JSON values with <code>| json</code>. <code>tojson</code> doesn't exist.</li>
            <li>Add <code>default(…, true)</code> to every customer field, and check the JSON <b>after</b> rendering.</li>
            <li>Keep credentials in an <b>authentication integration</b>, limited to an endpoint prefix.</li>
            <li>5xx, 429 and timeouts are retried up to 3 times. Other 4xx fail. Catch failures with the <b>fail branch</b>.</li>
            <li>Read responses with <code>webhook.*</code>. Preset edits <b>don't reach existing nodes</b>.</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'A webhook that "fires but does nothing" is usually a body problem. Look at the rendered payload first, then the API\'s answer.' }],
        chips: [{ label: 'Payload', value: '| json + default', tone: 'ok' }, { label: 'Auth', value: 'integration', tone: 'ok' }, { label: 'Failures', value: 'fail branch', tone: 'ok' }, { label: 'Presets', value: 'nodes updated', tone: 'ok' }],
        nodes: { maya: { sub: 'loyalty_id: M-48213' }, hook: { badge: '200', badgeTone: 'ok' }, api: {}, next: {}, fail: { tone: 'ghost', sub: 'empty' } },
        edges: [{ from: 'maya', to: 'hook', color: REQ }, { from: 'hook', to: 'api', color: OK }, { from: 'hook', to: 'next', color: OK }],
        learned: 6,
      },
    ],
  };
})();

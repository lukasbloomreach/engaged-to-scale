// Sources: documentation.bloomreach.com/engagement/docs/consent-categories (category types, settings, Public API,
// general consent, legitimate interest), /docs/tracking-consent (required attributes, invalid events revoke,
// expiry, source values, async tracking), /docs/consent-management, /docs/double-opt-in, /docs/consent-page.
// Rendered on the real email preview on 2026-12-09: `{% if consents.sms %}` and `{{ consents }}` → compile error
// "Variables are possibly undefined: consents". Everything else is docs-sourced, not reproduced.
(() => {
  const CON = '#3f8f5a', ATT = '#c98a1b', SEND = '#3f6f9a', BAD = '#c2412d';

  LESSONS['consent'] = {
    title: 'Consent Categories',
    summary: 'Maya ticks "Send me the newsletter". Follow that tick from the form into Bloomreach as a consent event, see the ways it silently turns into a revoke, and where campaigns actually check it.',
    minutes: 10, level: 'Beginner',
    learn: [
      'Consent, general consent and legitimate interest',
      'The required attributes of a consent event',
      'Invalid consent events revoke consent',
      'Tracking consent before a redirect',
      'Double opt-in and the consent page',
      'Where the consent check actually happens',
    ],
    legend: [[CON, 'consent event'], [ATT, 'attribute write'], [SEND, 'campaign send'], [BAD, 'problem']],
    nodes: {
      form: { x: 130, y: 120, kind: 'device', icon: '📝', label: 'Sign-up form' },
      profile: { x: 480, y: 120, kind: 'profile', icon: '👤', label: 'Maya' },
      campaign: { x: 830, y: 120, kind: 'engine', icon: '✉️', label: 'Newsletter' },
      page: { x: 130, y: 390, kind: 'device', icon: '⚙️', label: 'Consent page' },
      doi: { x: 830, y: 390, kind: 'engine', icon: '🔁', label: 'Double opt-in' },
    },
    steps: [
      {
        label: 'Categories', tag: 'Setup', title: 'One category per kind of message',
        body: `<p><code>shop.example</code> sends a weekly newsletter and SMS offers. In <b>Project settings &gt; Privacy management &gt; Consents</b> it defines two <b>consent categories</b>: <code>newsletter</code> and <code>sms</code>.</p>
          <p>There are three category types:</p>
          <ul><li><b>Consent</b>: the customer actively agreed. You track or import it for every customer.</li>
          <li><b>Legitimate interest</b>: defined by a filter on behaviour, for example "has a purchase".</li>
          <li><b>General consent</b>: a system setting that ignores preferences. More on that at the end.</li></ul>`,
        callouts: [{ type: 'good', text: 'Separate categories let Maya leave the SMS offers but keep the newsletter, instead of all or nothing.' }],
        chips: [{ label: 'newsletter', value: 'none' }, { label: 'sms', value: 'none' }, { label: 'Proof stored', value: 'none' }, { label: 'Newsletter reaches', value: '—' }],
        nodes: { form: { sub: '☐ Send me the newsletter' }, profile: { sub: 'no consents yet' }, campaign: { sub: 'category: newsletter' } },
        cards: [{ x: 480, y: 380, w: 300, title: 'Privacy management > Consents', lines: ['newsletter · Consent', 'sms · Consent', 'customers · Legitimate interest'] }],
        edges: [{ from: 'campaign', to: 'profile', color: SEND, label: 'checks category', dashed: true, dots: false }],
        learned: 1,
      },
      {
        label: 'Attribute', tag: 'Problem', title: 'The tick saved as an attribute',
        body: `<p>Maya ticks the box. The developer writes it as an attribute: <code>exponea.update({ newsletter: true })</code>.</p>
          <p>The newsletter campaign is set to the <code>newsletter</code> <b>category</b>, and Maya has no consent in it, so <b>she never gets the newsletter</b>. Even if she did, an attribute is no evidence: no category, no time, no history of who agreed when.</p>`,
        callouts: [{ type: 'key', text: 'Consent is tracked as <b>events</b> named <code>consent</code>. They are your proof if a customer complains to a data protection authority.' }],
        changed: [['+', 'Attribute <code>newsletter: true</code>'], ['-', 'No consent in category <code>newsletter</code>']],
        chips: [{ label: 'newsletter', value: 'none', tone: 'bad' }, { label: 'sms', value: 'none' }, { label: 'Proof stored', value: 'none', tone: 'bad' }, { label: 'Newsletter reaches', value: 'not Maya', tone: 'bad' }],
        nodes: { form: { sub: '☑ Send me the newsletter' }, profile: { sub: 'newsletter: true (attribute)<br>consents: none', badge: 'no consent', badgeTone: 'bad', tone: 'warn' }, campaign: { sub: 'category: newsletter', badge: 'skips Maya', badgeTone: 'bad' } },
        edges: [{ from: 'form', to: 'profile', color: ATT, label: 'update()' }, { from: 'campaign', to: 'profile', color: BAD, label: 'no consent', dashed: true, dots: false }],
        learned: 1,
      },
      {
        label: 'consent event', tag: 'Solution', title: 'Track a consent event',
        body: `<p>Instead, the form tracks a <code>consent</code> event. A valid one has these required attributes:</p>
          <ul><li><code>action</code>: <code>accept</code> or <code>reject</code></li>
          <li><code>category</code>: the category ID from project settings, here <code>newsletter</code></li>
          <li><code>timestamp</code>: when she agreed (the consent is valid from then)</li>
          <li><code>valid_until</code>: <code>unlimited</code> or an expiry timestamp. Required for <code>accept</code>.</li></ul>
          <p>Maya's <b>Consents</b> tab now shows a green check for <code>newsletter</code>, and the newsletter reaches her.</p>`,
        callouts: [
          { type: 'good', text: 'Optional extras help audits: <code>message</code> (the exact text she agreed to), <code>email</code>. Bloomreach adds <code>source</code>, like <code>page</code>, <code>import</code> or <code>scenario</code>.' },
          { type: 'watch', text: 'When a <code>valid_until</code> timestamp passes, the consent becomes revoked. No reject event is tracked for it.' },
        ],
        changed: [['+', '<code>consent</code> event: accept · newsletter · unlimited']],
        chips: [{ label: 'newsletter', value: 'granted', tone: 'ok' }, { label: 'sms', value: 'none' }, { label: 'Proof stored', value: 'event', tone: 'ok' }, { label: 'Newsletter reaches', value: 'Maya', tone: 'ok' }],
        nodes: { form: { sub: '☑ Send me the newsletter' }, profile: { sub: 'newsletter ✓ granted', badge: 'consent', badgeTone: 'ok' }, campaign: { sub: 'category: newsletter', badge: 'sends', badgeTone: 'ok' } },
        edges: [{ from: 'form', to: 'profile', color: CON, label: 'consent' }, { from: 'campaign', to: 'profile', color: SEND, label: 'send' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'consent event (API)', code: '"event_type": "consent",\n"timestamp": 1772366400,\n"properties": {\n  "action": "accept",\n  "category": "newsletter",\n  "valid_until": "unlimited"\n}' }],
        learned: 2,
      },
      {
        label: 'Invalid', tag: 'Problem', title: '"granted" is not a valid action',
        body: `<p>Maya also agrees to SMS. The cookie banner tool says <code>granted</code>, and the developer passes that straight through as <code>action: "granted"</code>.</p>
          <p>Bloomreach only knows <code>accept</code> and <code>reject</code>. When it can't tell whether an event grants or revokes, it <b>revokes</b>, to stay on the safe side. The same happens if a required attribute is missing.</p>`,
        callouts: [
          { type: 'watch', text: 'An invalid consent event <b>revokes</b> consent, silently. If it happened by mistake, expire the invalid events to restore the previous status.' },
          { type: 'good', text: 'Consent properties are case-sensitive and must be lowercase: <code>accept</code>, not <code>Accept</code>.' },
        ],
        changed: [['-', '<code>action: "granted"</code> → sms revoked']],
        chips: [{ label: 'newsletter', value: 'granted', tone: 'ok' }, { label: 'sms', value: 'revoked', tone: 'bad' }, { label: 'Proof stored', value: 'event', tone: 'ok' }, { label: 'SMS reaches', value: 'not Maya', tone: 'bad' }],
        nodes: { form: { label: 'Cookie banner tool', icon: '🍪', sub: 'sms: granted' }, profile: { sub: 'newsletter ✓<br>sms ✗ revoked', badge: 'invalid event', badgeTone: 'bad', tone: 'bad' }, campaign: { label: 'SMS offers', icon: '📱', sub: 'category: sms', badge: 'skips Maya', badgeTone: 'bad' } },
        edges: [{ from: 'form', to: 'profile', color: BAD, label: 'action: granted' }],
        cards: [{ x: 480, y: 380, w: 300, title: 'mapping fix', code: "action: cmp.sms === 'granted'\n  ? 'accept' : 'reject'", tone: 'ok' }],
        learned: 3,
      },
      {
        label: 'Redirect', tag: 'Problem', title: 'The form redirects before the event leaves',
        body: `<p>Tom signs up on the same form. It tracks the event and <b>immediately</b> redirects to the thank-you page. Sometimes the event never arrives.</p>
          <p>SDK tracking is <b>asynchronous</b>. For consent you must be sure it landed, so redirect only in the <code>successCallback</code> of <code>exponea.track()</code>.</p>`,
        callouts: [{ type: 'key', text: 'For consent, "probably tracked" isn\'t good enough. Wait for the success callback before you navigate.' }],
        changed: [['~', 'Redirect moved into <code>successCallback</code>']],
        chips: [{ label: 'newsletter', value: 'granted', tone: 'ok' }, { label: 'Tom: newsletter', value: 'lost', tone: 'bad' }, { label: 'Proof stored', value: 'missing', tone: 'bad' }, { label: 'Newsletter reaches', value: 'Maya', tone: 'ok' }],
        nodes: { form: { sub: 'Tom submits' }, profile: { label: 'Tom', icon: '🧑', sub: 'no consent', badge: 'event lost', badgeTone: 'bad', tone: 'bad' }, page: { label: 'Thank-you page', icon: '🎉', sub: 'loaded too early' } },
        edges: [{ from: 'form', to: 'page', color: BAD, label: 'redirect' }, { from: 'form', to: 'profile', color: CON, label: 'consent?', dashed: true }],
        cards: [{ x: 560, y: 380, w: 320, title: 'form submit', code: "exponea.track('consent', props,\n  function () { location.href = '/thanks'; }\n);", tone: 'ok' }],
        learned: 4,
      },
      {
        label: 'Double opt-in', tag: 'Solution', title: 'Confirm the address: double opt-in',
        body: `<p>Anyone can type someone else's email into a sign-up form. The docs recommend <b>double opt-in</b> for new subscriptions:</p>
          <ul><li>The form tracks a <code>double_opt_in</code> event with <code>action: "new"</code>, the email, and a <code>consent_list</code>.</li>
          <li>A scenario sends a confirmation email (category: General consent, so it isn't blocked).</li>
          <li>When she confirms, the scenario tracks the <code>consent</code> events.</li></ul>`,
        callouts: [
          { type: 'watch', text: 'Spam-filter bots click links in emails. If the click alone grants consent, a bot can turn double opt-in into single opt-in. A confirmation page with a submit button is safer.' },
          { type: 'watch', text: 'On new categories, consent events from the <b>public API</b> (public token) are ignored or treated as invalid. Leave that off, so nobody holding the public token can change consents; use double opt-in or the private API.' },
        ],
        changed: [['+', '<code>double_opt_in</code> → email → confirm → <code>consent</code>']],
        chips: [{ label: 'newsletter', value: 'pending', tone: 'warn' }, { label: 'Confirmed by', value: 'inbox owner', tone: 'ok' }, { label: 'Proof stored', value: 'event + click', tone: 'ok' }, { label: 'Newsletter reaches', value: 'after confirm', tone: 'warn' }],
        nodes: { form: { sub: 'track double_opt_in' }, profile: { sub: 'newsletter: pending' }, doi: { sub: 'confirm email → consent', badge: 'scenario', badgeTone: 'ok' } },
        edges: [{ from: 'form', to: 'doi', color: CON, label: 'double_opt_in', ctrl: [480, 330] }, { from: 'doi', to: 'profile', color: CON, label: 'consent ✓', bend: -80 }],
        learned: 5,
      },
      {
        label: 'Consent page', tag: 'Solution', title: 'Let Maya manage it herself',
        body: `<p>Every email links to the <b>consent page</b> with <code>{{ consent.page }}</code>. It lists every category from the project settings, and each customer gets a unique link.</p>
          <p>Maya unticks SMS and keeps the newsletter. The page tracks a <code>consent</code> event with <code>source: page</code>, which can also trigger scenarios.</p>`,
        callouts: [
          { type: 'watch', text: 'The consent link only works in <b>live</b> campaigns, not in test emails.' },
          { type: 'watch', text: 'You can hide a category with Jinja, but <b>Unsubscribe from all</b> still unsubscribes it unless you change the page\'s JavaScript.' },
          { type: 'good', text: 'In multi-language projects the link already has <code>?lang=…</code>, so add your own parameters with <code>&amp;</code>, for example <code>&amp;mode=survey</code>.' },
        ],
        changed: [['+', 'Consent page link in the footer'], ['~', 'sms → revoked by Maya, newsletter kept']],
        chips: [{ label: 'newsletter', value: 'granted', tone: 'ok' }, { label: 'sms', value: 'revoked', tone: 'ok' }, { label: 'Proof stored', value: 'source: page', tone: 'ok' }, { label: 'Newsletter reaches', value: 'Maya', tone: 'ok' }],
        nodes: { page: { sub: '☑ newsletter<br>☐ sms', badge: 'her choice', badgeTone: 'ok' }, profile: { sub: 'newsletter ✓<br>sms ✗ (by Maya)' }, campaign: { sub: 'footer: {{ consent.page }}' } },
        edges: [{ from: 'campaign', to: 'page', color: SEND, label: 'link', ctrl: [480, 330] }, { from: 'page', to: 'profile', color: CON, label: 'consent' }],
        learned: 5,
      },
      {
        label: 'Jinja check', tag: 'Problem', title: 'Checking consent inside the template',
        body: `<p>A developer wants one email for everyone, with the SMS teaser shown only to customers with <code>sms</code> consent: <code>{% if consents.sms %}</code>.</p>
          <p>The email doesn't compile. There's <b>no <code>consents</code> object</b> in email Jinja.</p>
          <p>The check belongs in the <b>campaign settings</b>: pick the consent category, and only customers with that consent are sent to.</p>`,
        callouts: [{ type: 'live', text: 'Rendered in a test project: <code>{% if consents.sms %}…{% endif %}</code> → <code>Variables are possibly undefined: consents</code>.' }],
        changed: [['-', '<code>{% if consents.sms %}</code>: compile error'], ['+', 'Consent category set on the campaign']],
        chips: [{ label: 'newsletter', value: 'granted', tone: 'ok' }, { label: 'sms', value: 'revoked', tone: 'ok' }, { label: 'Template', value: 'compile error', tone: 'bad' }, { label: 'Newsletter reaches', value: 'nobody', tone: 'bad' }],
        nodes: { profile: { sub: 'newsletter ✓<br>sms ✗' }, campaign: { sub: '{% if consents.sms %}', badge: 'compile error', badgeTone: 'bad', tone: 'bad' } },
        cards: [{ x: 480, y: 380, w: 300, title: 'Bloomreach says', code: 'Variables are possibly undefined: consents', tone: 'bad' }],
        edges: [{ from: 'campaign', to: 'profile', color: BAD, label: 'consents?', dashed: true, dots: false }],
        learned: 6,
      },
      {
        label: 'General consent', tag: 'Problem', title: '"Just use General consent"',
        body: `<p>A big sale is coming and someone suggests sending it with the <b>General consent</b> category to reach everyone.</p>
          <p>General consent <b>ignores customers' preferences</b>, including people who opted out. Maya, who revoked SMS, would get SMS anyway. Use it only for transactional messages or important warnings, like the double opt-in confirmation.</p>`,
        callouts: [
          { type: 'key', text: 'Best practice from the docs: keep General consent <b>disabled</b> per channel, and enable it only where you\'re sure it\'s legal and appropriate.' },
          { type: 'good', text: 'Before you disable a channel, <b>Check dependencies</b> shows the campaigns and scenarios that use General consent.' },
        ],
        changed: [['-', 'Sale SMS with General consent'], ['+', 'Sale SMS with category <code>sms</code>']],
        chips: [{ label: 'newsletter', value: 'granted', tone: 'ok' }, { label: 'sms', value: 'revoked', tone: 'ok' }, { label: 'Category', value: 'General?', tone: 'bad' }, { label: 'SMS reaches', value: 'Maya anyway', tone: 'bad' }],
        nodes: { profile: { sub: 'sms ✗ revoked', tone: 'bad', badge: 'ignored', badgeTone: 'bad' }, campaign: { label: 'Sale SMS', icon: '📱', sub: 'category: General consent', tone: 'bad' } },
        edges: [{ from: 'campaign', to: 'profile', color: BAD, label: 'sends anyway' }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Define a <b>category</b> per kind of message. Types: consent, legitimate interest, general consent.</li>
            <li>Consent is a <code>consent</code> <b>event</b> with <code>action</code>, <code>category</code>, <code>timestamp</code> and, for accept, <code>valid_until</code>. An attribute is not consent.</li>
            <li>An <b>invalid</b> consent event (unknown action, missing attribute) <b>revokes</b>.</li>
            <li>Tracking is async: redirect in the <code>successCallback</code>.</li>
            <li>Use <b>double opt-in</b> for new sign-ups and the <b>consent page</b> for changes.</li>
            <li>The consent check happens in the <b>campaign's category</b>, not in Jinja. Keep General consent for transactional messages.</li>
          </ul>`,
        chips: [{ label: 'newsletter', value: 'granted', tone: 'ok' }, { label: 'sms', value: 'revoked', tone: 'ok' }, { label: 'Proof stored', value: 'events', tone: 'ok' }, { label: 'Newsletter reaches', value: 'Maya', tone: 'ok' }],
        nodes: { form: { sub: 'double_opt_in' }, profile: { sub: 'newsletter ✓<br>sms ✗', badge: 'auditable', badgeTone: 'ok' }, campaign: { sub: 'category: newsletter', badge: 'sends', badgeTone: 'ok' }, page: { sub: 'self-service' }, doi: { sub: 'confirm → consent' } },
        edges: [{ from: 'doi', to: 'profile', color: CON, bend: -80 }, { from: 'page', to: 'profile', color: CON }, { from: 'campaign', to: 'profile', color: SEND }],
        learned: 6,
      },
    ],
  };
})();

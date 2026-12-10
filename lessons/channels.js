// Sources (Bloomreach Engagement docs, checked 2026-12-09):
//   documentation.bloomreach.com/engagement/docs/scenario-actions-and-operators (email/phone attribute requirements)
//   documentation.bloomreach.com/engagement/docs/consent-categories (consent, general consent, legitimate interest)
//   documentation.bloomreach.com/engagement/docs/ab-tests (email node skips customers without email or consent)
//   documentation.bloomreach.com/engagement/docs/one-click-unsubscribe, /email-testing
//   documentation.bloomreach.com/engagement/docs/sms-campaigns (MSISDN format, 160/70 chars, sender profiles)
//   documentation.bloomreach.com/engagement/docs/keyword-auto-responses (STOP matching rules, blocking)
//   documentation.bloomreach.com/engagement/docs/mobile-push-notifications (notification_state, silent token failure, single quotes)
//   documentation.bloomreach.com/engagement/docs/frequency-policy
// Rendered on the real email preview on 2026-12-09 (email body; test profile shown as Maya; tracking URL shortened):
//   <p>Hallo {{ customer.first_name }}, schöne Grüße & bis bald</p> -> <p>Hallo Maya, sch&#246;ne Gr&#252;&#223;e &amp; bis bald</p>
//   <a href="https://shop.example/welcome">Shop now</a> -> href rewritten to a .../click tracking URL
//   {% if customer.loyalty_tier %}…{% endif %} (no tier) -> runtime error "Rendering aborted: Rendered email content was empty"
//   {% if not customer.loyalty_tier %}{% abort %}{% endif %}… -> runtime error "Rendering aborted"
//   Hi {{ customer.first_name | default('there', true) }}, your code is WELCOME10. Reply STOP to opt out. -> Hi Maya, …
// Not rendered: SMS and push nodes themselves (their renderer differs from email).
(() => {
  const MSG = '#4b8f95', CONS = '#3f6f9a', OK = '#3f8f5a', BAD = '#c2412d';

  LESSONS['channels'] = {
    title: 'Email, SMS and Push',
    summary: 'Send Maya a welcome on three channels and meet what each one needs: a contact attribute, the right consent category, the email post-processing, SMS opt-out keywords and a push token that actually registers.',
    minutes: 12, level: 'Beginner',
    verified: 'Email Jinja and post-processing rendered on the real email preview on 2026-12-09',
    learn: [
      'Each channel needs a contact attribute and a consent category',
      'General consent is only for transactional messages',
      'How Bloomreach changes your email HTML',
      'Empty and aborted renders, and testing safely',
      'SMS opt-out keywords and how they match',
      'Push tokens, and why push fails silently',
    ],
    legend: [[MSG, 'message'], [CONS, 'consent / reply'], [OK, 'delivered'], [BAD, 'problem']],
    nodes: {
      maya: { x: 880, y: 260, kind: 'profile', icon: '👤', label: 'Maya' },
      tom: { x: 880, y: 430, kind: 'profile', icon: '🧑', label: 'Tom', sub: 'newsletter: rejected' },
      email: { x: 500, y: 90, icon: '✉️', label: 'Email node' },
      sms: { x: 500, y: 260, icon: '💬', label: 'SMS node' },
      push: { x: 500, y: 430, icon: '📱', label: 'Push node' },
    },
    steps: [
      {
        label: 'Channels', tag: 'Setup', title: 'One welcome, three channels',
        body: `<p>Maya just signed up at shop.example and installed the app. The welcome scenario should reach her by <b>email</b>, <b>SMS</b> and <b>push</b>.</p>
          <p>Each channel needs something on her profile first: <code>email</code> must have a value for email, <code>phone</code> must have a value for SMS, and push needs a <b>push token</b> that the mobile SDK registers.</p>`,
        callouts: [{ type: 'key', text: 'Every campaign also picks a <b>consent category</b>. It decides who may receive it, per channel and per purpose.' }],
        chips: [{ label: 'Email', value: 'has value', tone: 'ok' }, { label: 'Phone', value: '+44…', tone: 'ok' }, { label: 'Push token', value: '?', tone: 'warn' }, { label: 'Consent', value: 'not chosen', tone: 'warn' }],
        nodes: { maya: { sub: 'email ✓ · phone ✓<br>app installed' }, email: { sub: 'needs: email' }, sms: { sub: 'needs: phone' }, push: { sub: 'needs: push token' } },
        cards: [{ x: 170, y: 260, w: 300, title: 'Phone format for SMS', lines: ['+441234556789 ✓', '00441234556789 ✓', '441234556789 ✗ (no prefix)'] }],
        edges: [{ from: 'email', to: 'maya', color: MSG }, { from: 'sms', to: 'maya', color: MSG }, { from: 'push', to: 'maya', color: MSG }],
        learned: 0,
      },
      {
        label: 'General consent', tag: 'Problem', title: '"Just use General consent so everyone gets it"',
        body: `<p>To reach "everyone", someone sets the welcome email to <b>General consent</b>. Tom, who rejected the newsletter last year, gets it too.</p>
          <p>General consent <b>ignores customers' consent preferences</b>, including people who opted out. The docs say to use it only for <b>transactional emails or important warnings</b>, and to keep permission to use it very limited.</p>`,
        callouts: [{ type: 'watch', text: 'One-click unsubscribe isn\'t added to emails sent under General consent, so Tom doesn\'t even get the Unsubscribe button in his inbox.' }],
        changed: [['-', 'Tom gets a marketing email he opted out of']],
        chips: [{ label: 'Consent', value: 'General', tone: 'bad' }, { label: 'Opted-out reached', value: 'Tom', tone: 'bad' }, { label: 'Unsubscribe button', value: 'no', tone: 'bad' }, { label: 'Legal basis', value: 'none', tone: 'bad' }],
        nodes: { maya: { sub: 'newsletter: accepted' }, tom: { tone: 'bad', badge: 'should not get it', badgeTone: 'bad' }, email: { x: 300, sub: 'consent: General', tone: 'bad' } },
        edges: [{ from: 'email', to: 'maya', color: MSG }, { from: 'email', to: 'tom', color: BAD }],
        learned: 2,
      },
      {
        label: 'Category', tag: 'Solution', title: 'Pick the newsletter category, and filter early',
        body: `<p>Set the email node's consent category to <code>newsletter</code>. The email node then skips customers without an <code>email</code> value or without that consent, so Tom is left out.</p>
          <p>The docs also recommend a <b>condition node near the start</b> (email has value, consent given). That keeps A/B test groups clean and avoids pointless suppressions.</p>`,
        callouts: [{ type: 'good', text: 'Several categories ("Newsletter", "Push notifications", …) let customers opt out of one kind of message and keep the rest.' }],
        changed: [['~', 'General → <code>newsletter</code>'], ['+', 'Tom skipped']],
        chips: [{ label: 'Consent', value: 'newsletter', tone: 'ok' }, { label: 'Opted-out reached', value: 'none', tone: 'ok' }, { label: 'Unsubscribe button', value: 'yes', tone: 'ok' }, { label: 'Sent to', value: 'Maya', tone: 'ok' }],
        nodes: { maya: { sub: 'newsletter: accepted', badge: 'gets it', badgeTone: 'ok' }, tom: { tone: 'ghost', badge: 'skipped' }, email: { x: 300, sub: 'consent: newsletter' } },
        edges: [{ from: 'email', to: 'maya', color: OK }],
        learned: 2,
      },
      {
        label: 'Rendered HTML', tag: 'Problem', title: 'The sent HTML isn\'t what you wrote',
        body: `<p>Maya's German welcome email says "schöne Grüße & bis bald" and links to the shop. A QA check compares the sent HTML with the template and fails.</p>
          <p>That's expected. Bloomreach <b>post-processes</b> email HTML: non-ASCII characters become <b>numeric entities</b>, <code>&amp;</code> becomes <code>&amp;amp;</code>, and <b>every <code>&lt;a href&gt;</code> is rewritten</b> to a click-tracking URL.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>schöne Grüße &amp; bis bald</code> → <code>sch&amp;#246;ne Gr&amp;#252;&amp;#223;e &amp;amp; bis bald</code>, and <code>href="https://shop.example/welcome"</code> → a <code>…/click</code> tracking URL.' },
          { type: 'watch', text: 'Building URLs or comparing strings on the rendered output? Account for the entities and the rewritten links.' },
        ],
        changed: [['~', 'ö ü ß → <code>&amp;#246;</code> <code>&amp;#252;</code> <code>&amp;#223;</code>'], ['~', 'Links → click tracking']],
        chips: [{ label: 'Renders', value: 'yes', tone: 'ok' }, { label: 'Umlauts', value: 'entities', tone: 'warn' }, { label: '& sign', value: '&amp;', tone: 'warn' }, { label: 'Links', value: 'tracked', tone: 'ok' }],
        nodes: { maya: { sub: 'language: de' }, email: { badge: 'rendered', badgeTone: 'ok' } },
        cards: [
          { id: 'tpl', x: 180, y: 110, w: 300, title: 'Template', code: '<p>Hallo {{ customer.first_name }}, schöne Grüße & bis bald</p>\n<a href="https://shop.example/welcome">Shop now</a>' },
          { id: 'out', x: 760, y: 410, w: 300, title: 'Sent HTML', code: '<p>Hallo Maya, sch&#246;ne Gr&#252;&#223;e &amp; bis bald</p>\n<a href="https://…/click">Shop now</a>', tone: 'ok' },
        ],
        edges: [{ from: 'tpl', to: 'email', color: MSG }, { from: 'email', to: 'out', color: OK }, { from: 'email', to: 'maya', color: OK }],
        learned: 3,
      },
      {
        label: 'Empty email', tag: 'Problem', title: 'An email with nothing in it',
        body: `<p>A second email is meant for loyalty members only. Its whole body sits inside <code>{% if customer.loyalty_tier %}</code>.</p>
          <p>Maya has no tier yet. The body renders as nothing, and Bloomreach <b>aborts the render</b>: "Rendering aborted: Rendered email content was empty".</p>`,
        callouts: [{ type: 'live', text: 'Rendered with a profile without <code>loyalty_tier</code>: runtime error <code>Rendering aborted: Rendered email content was empty</code>.' }],
        changed: [['-', 'Render aborted for everyone without a tier']],
        chips: [{ label: 'Renders', value: 'no', tone: 'bad' }, { label: 'Error', value: 'content empty', tone: 'bad' }, { label: 'Affected', value: 'no tier', tone: 'bad' }, { label: 'Intended', value: 'no', tone: 'bad' }],
        nodes: { maya: { sub: 'loyalty_tier: (missing)' }, email: { tone: 'bad', badge: 'aborted', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 180, y: 110, w: 300, title: 'Template', code: '{% if customer.loyalty_tier %}\n<p>Your tier: {{ customer.loyalty_tier }}</p>\n{% endif %}' },
          { id: 'out', x: 760, y: 410, w: 300, title: 'Bloomreach says', code: 'Rendering aborted: Rendered email content was empty', tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'email', color: MSG }, { from: 'email', to: 'out', color: BAD }],
        learned: 3,
      },
      {
        label: 'Abort + test', tag: 'Solution', title: 'Abort on purpose, and test before you send',
        body: `<p>Better: filter out customers without a tier with a condition node before the email. If you want the template itself to refuse, say so with <code>{% abort %}</code>. That reads as a decision, not a bug.</p>
          <p>Then test. The preview's <b>Overview</b> tab renders for a chosen customer, so pick one <b>without</b> the attribute. <b>Send test email</b> goes to up to 20 addresses and uses the open language, A/B variant and preview customer.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>{% if not customer.loyalty_tier %}{% abort %}{% endif %}</code> → <code>Rendering aborted</code>.' },
          { type: 'good', text: 'Previews and test emails don\'t create campaign events. The one-click Unsubscribe button doesn\'t appear in test emails either.' },
        ],
        changed: [['+', '<code>{% abort %}</code> for customers without a tier'], ['+', 'Preview with an incomplete profile']],
        chips: [{ label: 'Renders', value: 'tier only', tone: 'ok' }, { label: 'Error', value: 'deliberate', tone: 'ok' }, { label: 'Test sends', value: 'up to 20' }, { label: 'Campaign events', value: 'none from tests', tone: 'ok' }],
        nodes: { maya: { sub: 'loyalty_tier: (missing)', badge: 'skipped', badgeTone: 'ok' }, email: { badge: 'abort on purpose' } },
        cards: [
          { id: 'tpl', x: 180, y: 110, w: 300, title: 'Template', code: '{% if not customer.loyalty_tier %}{% abort %}{% endif %}\n<p>Your tier: {{ customer.loyalty_tier }}</p>' },
          { id: 'out', x: 760, y: 410, w: 260, title: 'Without a tier', code: 'Rendering aborted', tone: 'ok' },
        ],
        edges: [{ from: 'tpl', to: 'email', color: MSG }, { from: 'email', to: 'out', color: OK }],
        learned: 4,
      },
      {
        label: 'Please stop', tag: 'Problem', title: 'Maya texts "Please stop"',
        body: `<p>The welcome SMS goes out from a sender profile with a dedicated number. A week later Maya replies <b>"Please stop"</b>.</p>
          <p>Keyword auto-responses only trigger when the keyword is <b>at the start</b> of the message. "STOP now" matches, "Please stop" <b>doesn't</b>. Her number isn't blocked and no consent rejection is tracked.</p>`,
        callouts: [
          { type: 'live', text: 'The SMS text rendered on the email preview (the SMS node renders on its own): <code>Hi {{ customer.first_name | default(\'there\', true) }}, …</code> → <code>Hi Maya, your code is WELCOME10. Reply STOP to opt out.</code>' },
          { type: 'good', text: 'One SMS holds 160 characters, or 70 once there\'s an emoji or other special character. Personalisation is added after the count you see in the editor.' },
        ],
        changed: [['-', '"Please stop" not recognised']],
        chips: [{ label: 'Reply', value: 'Please stop' }, { label: 'Keyword match', value: 'no', tone: 'bad' }, { label: 'Number blocked', value: 'no', tone: 'bad' }, { label: 'Consent', value: 'still accepted', tone: 'bad' }],
        nodes: { maya: { sub: 'sms: accepted', tone: 'bad' }, sms: { sub: 'sender: dedicated number', badge: 'no match', badgeTone: 'bad' } },
        cards: [{ id: 'msg', x: 170, y: 260, w: 300, title: 'Conversation', lines: ['→ Hi Maya, your code is WELCOME10. Reply STOP to opt out.', '← <b>Please stop</b>'] }],
        edges: [{ from: 'sms', to: 'maya', color: MSG, bend: 40 }, { from: 'maya', to: 'sms', color: BAD, label: '"Please stop"', bend: 40, back: true }],
        learned: 4,
      },
      {
        label: 'Keywords', tag: 'Solution', title: 'Configure opt-out keywords properly',
        body: `<p>In the keyword auto-responses (two-way messaging must be on), add the phrases people really send: <code>STOP</code>, <code>UNSUBSCRIBE</code>, <code>PLEASE STOP</code>, <code>STOPP</code> for German customers. Pick the <b>revoke consent</b> action and the SMS consent category.</p>
          <p>Matching ignores case, accents and extra spaces, but the keyword must be a whole word at the start. When it matches, the number is <b>blocked straight away</b>, a <code>consent</code> event with <code>action = reject</code> is tracked, and the auto-response is sent.</p>`,
        callouts: [
          { type: 'watch', text: 'Customers can\'t reply to <b>alphanumeric senders</b>. Incoming messages need a dedicated short or long code.' },
          { type: 'good', text: 'The block applies to every profile with that phone number, including future ones, until the customer opts back in.' },
        ],
        changed: [['+', '<code>PLEASE STOP</code> and more as revoke keywords'], ['~', 'Maya: sms consent → rejected, number blocked']],
        chips: [{ label: 'Reply', value: 'Please stop' }, { label: 'Keyword match', value: 'yes', tone: 'ok' }, { label: 'Number blocked', value: 'yes', tone: 'ok' }, { label: 'Consent', value: 'reject tracked', tone: 'ok' }],
        nodes: { maya: { sub: 'sms: rejected', badge: 'opted out', badgeTone: 'ok' }, sms: { sub: 'number blocked', badge: 'auto-reply sent', badgeTone: 'ok' } },
        cards: [{ x: 170, y: 260, w: 300, title: 'consent event', lines: ['action: reject', 'category: sms', 'source: sms_reply', 'message: Please stop'] }],
        edges: [{ from: 'maya', to: 'sms', color: CONS, label: '"Please stop"', bend: 40, back: true }, { from: 'sms', to: 'maya', color: OK, label: 'confirmation', bend: 40 }],
        learned: 5,
      },
      {
        label: 'No token', tag: 'Problem', title: 'Push never arrives, and nothing says why',
        body: `<p>The push node runs, but Maya gets nothing. Her profile has <b>no push token</b>.</p>
          <p>The app's SDK tracks the token in a <code>notification_state</code> event. If that event isn't on the allowed list, the Data Manager blocks undefined events, or the app's API key can't track <code>notification_state</code>, <b>token registration fails silently</b>.</p>`,
        callouts: [{ type: 'good', text: 'That event-based tracking is for SDK versions from 26 September 2025. Older SDKs store one token per platform as a customer attribute, so a second device overwrites the first.' }],
        changed: [['-', 'No token on Maya\'s profile → no push']],
        chips: [{ label: 'Push token', value: 'missing', tone: 'bad' }, { label: 'notification_state', value: 'not tracked', tone: 'bad' }, { label: 'Error shown', value: 'none', tone: 'warn' }, { label: 'Pushes received', value: '0', tone: 'bad' }],
        nodes: { maya: { sub: 'push token: (none)', tone: 'bad' }, push: { tone: 'bad', badge: 'nothing to send to', badgeTone: 'bad' } },
        cards: [{ id: 'app', x: 170, y: 430, w: 280, title: 'Maya\'s phone app', lines: ['SDK: token received from FCM/APNs', 'notification_state → <b>rejected</b>'] }],
        edges: [{ from: 'app', to: 'maya', color: BAD, dashed: true, dots: false, label: 'blocked', ctrl: [560, 330] }, { from: 'push', to: 'maya', color: BAD, dashed: true, dots: false }],
        learned: 5,
      },
      {
        label: 'Token fix', tag: 'Solution', title: 'Let the token through, then cap the volume',
        body: `<p>Fix the three settings: allow <code>notification_state</code> under <b>Data &amp; Assets › Events › Event Types</b>, allow undefined events in the Data Manager or define it, and give the app's API key permission to track it. Once the app tracks the token again, it lands on Maya's profile and push works.</p>
          <p>Now Maya can get email, SMS and push in one journey. One <b>frequency policy</b> covers email, SMS, push and webhooks together, so a single limit keeps the total in check.</p>`,
        callouts: [
          { type: 'watch', text: 'In push notification Jinja, use <b>single quotes</b> only. Double quotes currently cause an error.' },
          { type: 'good', text: 'Push tokens count as personal data. Mark the token attribute as private personal data in the Data Manager.' },
        ],
        changed: [['+', '<code>notification_state</code> allowed'], ['+', 'Token on Maya\'s profile'], ['+', 'One frequency policy for all channels']],
        chips: [{ label: 'Push token', value: 'registered', tone: 'ok' }, { label: 'notification_state', value: 'tracked', tone: 'ok' }, { label: 'Policy', value: 'all channels', tone: 'ok' }, { label: 'Pushes received', value: '1', tone: 'ok' }],
        nodes: { maya: { sub: 'push token ✓', badge: 'reachable', badgeTone: 'ok' }, push: { badge: 'delivered', badgeTone: 'ok' } },
        cards: [{ id: 'app', x: 170, y: 430, w: 280, title: 'Maya\'s phone app', lines: ['SDK: token received from FCM/APNs', 'notification_state → <b>tracked</b>'] }],
        edges: [{ from: 'app', to: 'maya', color: OK, label: 'token', ctrl: [560, 330] }, { from: 'push', to: 'maya', color: OK }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Email needs <code>email</code>, SMS needs <code>phone</code> in <code>+</code>/<code>00</code> format, push needs a <b>registered token</b>.</li>
            <li>Pick a real <b>consent category</b> on every node. General consent is for transactional messages only.</li>
            <li>Sent email HTML has <b>entities</b>, <code>&amp;amp;</code> and <b>rewritten links</b>.</li>
            <li>An empty body aborts the render. Use a condition or <code>{% abort %}</code>, and preview with incomplete profiles.</li>
            <li>SMS opt-out keywords match only <b>at the start</b>. Add the phrases people really send.</li>
            <li>Push fails <b>silently</b> if <code>notification_state</code> can't be tracked. One frequency policy can cap all channels.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next: Webhooks, the channel for everything Bloomreach doesn\'t send itself.' }],
        chips: [{ label: 'Email', value: 'newsletter', tone: 'ok' }, { label: 'SMS', value: 'opt-out works', tone: 'ok' }, { label: 'Push', value: 'token ✓', tone: 'ok' }, { label: 'Policy', value: 'all channels', tone: 'ok' }],
        nodes: { maya: { sub: 'email ✓ · sms: rejected<br>push token ✓' }, email: { x: 300, badge: 'sent', badgeTone: 'ok' }, sms: { x: 300, tone: 'ghost', badge: 'blocked (opt-out)' }, push: { x: 300, badge: 'delivered', badgeTone: 'ok' } },
        edges: [{ from: 'email', to: 'maya', color: OK }, { from: 'push', to: 'maya', color: OK }],
        learned: 6,
      },
    ],
  };
})();

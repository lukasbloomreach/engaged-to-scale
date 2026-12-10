// Sources: documentation.bloomreach.com/engagement/docs/individual-rights (one-month deadline, archive requests, anonymize vs
// delete, Project Admin role, "can't be undone"), /docs/managing-pii (flagging PII, IDs are PII by default),
// /reference/anonymize-a-customer-2 and /reference/anonymize-customers-in-bulk-2 (only Private properties + all external IDs
// removed, new cookie, GDPR > Anonymize customer permission, max 1000 per bulk call, bulk_id), /changelog/1305 (bulk_id),
// /docs/anonymize-customer-data-in-loomi-bigquery (anonymization event, daily BigQuery anonymization, deletions not mirrored),
// /docs/scenario-actions-and-operators (no anonymize action; Webhook, Add event, Customer limit),
// /docs/preview-scenario-before-launch (estimated dry run, On event can't be previewed), /docs/data-minimization (data expiration).
// Docs-only lesson: no Jinja shown, nothing reproduced live. The review checklist is generalised from past project work;
// story and numbers are fictional.
(() => {
  const REQ = '#c98a1b', FLOW = '#3f6f9a', OK = '#3f8f5a', BAD = '#c2412d', API = '#7a5aa6';

  LESSONS['case-gdpr'] = {
    flow: true, // scenario-style: animated edges run left to right
    title: 'GDPR Anonymisation',
    summary: 'Tom asks to be forgotten, and legal wants old profiles cleaned up. Learn what anonymization removes and keeps, why unflagged PII survives it, and how a wrong filter in a retention scenario erases far more than intended, with no undo.',
    minutes: 14, level: 'Advanced',
    learn: [
      'Anonymize vs delete',
      'Only PII-flagged data is removed',
      'Anonymizing one customer: UI and API',
      'Why event-absence filters over-select',
      'Test the audience and dry-run before going live',
      'Event expiration as a retention policy',
    ],
    legend: [[REQ, 'request / data'], [API, 'anonymize API'], [FLOW, 'scenario flow'], [OK, 'done safely'], [BAD, 'problem']],
    nodes: {
      inbox: { x: 130, y: 100, kind: 'device', icon: '📧', label: 'Privacy inbox', sub: 'privacy@shop.example' },
      tom: { x: 420, y: 100, kind: 'profile', icon: '👤', label: 'Tom' },
      dm: { x: 130, y: 100, icon: '🗂️', label: 'Data manager', sub: 'PII flags' },
      api: { x: 420, y: 300, kind: 'engine', icon: '🔌', label: 'Anonymize API' },
      bq: { x: 720, y: 300, icon: '🗄️', label: 'Loomi BigQuery' },
      trigger: { x: 110, y: 100, kind: 'engine', icon: '⚡', label: 'Repeat', sub: 'monthly' },
      cond: { x: 330, y: 100, icon: '🔀', label: 'Condition' },
      webhook: { x: 550, y: 100, icon: '🪝', label: 'Webhook', sub: 'POST …/anonymize' },
      audience: { x: 770, y: 100, kind: 'profile', icon: '👥', label: 'Matched profiles' },
      filter: { x: 130, y: 300, icon: '🔎', label: 'Customer filter' },
    },
    steps: [
      {
        label: 'The brief', tag: 'Setup', title: 'Tom asks to be forgotten',
        body: `<p>Tom, a former customer of <code>shop.example</code>, emails the privacy inbox: <b>"Please erase my data."</b></p>
          <p>At the same time, legal asks for a <b>retention rule</b>: profiles inactive for three years should be anonymized automatically.</p>
          <p>Both are <b>irreversible</b>. So the requirements card has an unusual quality: nothing runs before you've seen exactly who it will touch.</p>`,
        callouts: [{ type: 'key', text: 'Respond to erasure requests within <b>one month</b>, and archive every request (email, phone, in person) as evidence.' }],
        chips: [{ label: 'Requests', value: '1' }, { label: 'Deadline', value: '1 month', tone: 'warn' }, { label: 'Reversible', value: 'no', tone: 'bad' }, { label: 'Profiles touched', value: '0' }],
        nodes: { inbox: { badge: '1 request' }, tom: { sub: 'registered: tom@example.com<br>first_name, birthday, zip_code', badge: 'erase me', badgeTone: 'warn' } },
        edges: [{ from: 'inbox', to: 'tom', color: REQ, label: 'erasure request' }],
        cards: [{ x: 680, y: 320, w: 320, title: 'Requirements', lines: [
          '<b>Must</b>: erase Tom\'s PII within a month',
          '<b>Must</b>: archive the request as evidence',
          '<b>Must</b>: keep anonymous revenue reporting',
          '<b>Should</b>: auto-anonymize 3-year inactive profiles',
          '<b>Qualities</b>: touch only the intended profiles',
          '<b>Qualities</b>: count and review before any run',
        ] }],
        learned: 0,
      },
      {
        label: 'Numbers', tag: 'Setup', title: 'How big is this?',
        body: `<p>Fictional numbers: shop.example gets about <b>40 erasure requests a month</b>. The project holds <b>1.8 million profiles</b>.</p>
          <p>The analyst estimates that about <b>210,000</b> profiles have had no purchase and no session for three years. Write that number down. It becomes the <b>test</b> for every filter you build.</p>`,
        callouts: [{ type: 'key', text: 'Before building an irreversible flow, write down the count you expect. A filter that returns something very different is wrong until proven otherwise.' }],
        changed: [['+', 'Expected audience: ~210,000 of 1.8M']],
        chips: [{ label: 'Requests / month', value: '40' }, { label: 'Profiles', value: '1.8M' }, { label: 'Expected inactive', value: '~210k', tone: 'warn' }, { label: 'Profiles touched', value: '0' }],
        nodes: { inbox: { badge: '40 / month' }, tom: { sub: 'one of the 40' }, audience: { label: 'All profiles', sub: '1.8M', badge: '~210k inactive', badgeTone: 'warn' } },
        edges: [{ from: 'inbox', to: 'tom', color: REQ }],
        cards: [{ x: 760, y: 300, w: 260, title: 'Estimate', lines: ['erasure requests: ~40 / month', 'profiles: 1.8M', 'inactive 3 years: ~210k', 'source: analyst, by hand'] }],
        learned: 0,
      },
      {
        label: 'Anonymize', tag: 'Solution', title: 'Anonymize, don\'t delete',
        body: `<p>Bloomreach offers two ways to erase. <b>Delete</b> removes all attributes <b>and events</b>: if Tom bought something on a Monday, that Monday's revenue drops.</p>
          <p><b>Anonymize</b> removes the attributes flagged as PII and replaces his IDs with random ones. His events stay as <b>anonymous data</b>, so reports still add up. The docs recommend it.</p>
          <p>In the app: open Tom's profile, click <b>…</b> → <b>Anonymize customer</b>. Only a <b>Project Admin</b> (or higher) sees that option.</p>`,
        callouts: [{ type: 'watch', text: 'The confirmation says it plainly: the customer loses all IDs and private information in properties and events. <b>It can\'t be undone.</b>' }],
        changed: [['+', 'Anonymize from the profile (Project Admin)'], ['-', 'Delete: removes events, changes revenue']],
        chips: [{ label: 'Method', value: 'anonymize', tone: 'ok' }, { label: 'Events kept', value: 'anonymous', tone: 'ok' }, { label: 'Revenue', value: 'unchanged', tone: 'ok' }, { label: 'Profiles touched', value: '1' }],
        nodes: { tom: { label: 'Anonymous', sub: 'cookie: (random)<br>events: kept', badge: 'anonymized', badgeTone: 'ok' } },
        edges: [
          { from: 'tom', to: 'del', color: BAD, dashed: true, dots: false, label: 'not this' },
          { from: 'tom', to: 'anon', color: OK, label: 'this' },
        ],
        cards: [
          { id: 'del', x: 180, y: 330, w: 280, title: 'Delete', tone: 'bad', lines: ['all attributes removed', 'all events removed', 'past revenue drops'] },
          { id: 'anon', x: 760, y: 330, w: 280, title: 'Anonymize', tone: 'ok', lines: ['PII-flagged attributes removed', 'IDs replaced with random ones', 'events stay, anonymous'] },
        ],
        learned: 1,
      },
      {
        label: 'Unflagged PII', tag: 'Problem', title: 'Tom\'s birthday is still there',
        body: `<p>After anonymizing, someone opens the profile. <code>birthday</code> and <code>zip_code</code> are <b>still on it</b>, and his purchases still carry <code>shipping_street</code>.</p>
          <p>Anonymization only removes properties <b>flagged as Private</b> in the Data manager. Nobody had flagged these three. And because his email is gone, you can no longer look the profile up by it.</p>`,
        callouts: [
          { type: 'key', text: 'All customer IDs, hard and soft, are treated as PII by default. Everything else is only PII if <b>you</b> flag it.' },
          { type: 'watch', text: 'The docs\' own warning: anonymization is enough only if you are completely sure all PII is flagged. Otherwise you risk a GDPR breach.' },
        ],
        changed: [['-', '<code>birthday</code>, <code>zip_code</code> survived'], ['-', '<code>purchase.shipping_street</code> survived']],
        chips: [{ label: 'IDs', value: 'removed', tone: 'ok' }, { label: 'PII left', value: '3 fields', tone: 'bad' }, { label: 'Find him again', value: 'hard', tone: 'bad' }, { label: 'Profiles touched', value: '1' }],
        nodes: {
          tom: { label: 'Anonymous?', sub: 'birthday: 1988-04-02<br>zip_code: 10115<br>purchase.shipping_street', badge: 'PII left', badgeTone: 'bad', tone: 'bad' },
          dm: { sub: 'email 🔒 · phone 🔒<br>birthday · zip_code', badge: 'not flagged', badgeTone: 'bad' },
        },
        edges: [{ from: 'dm', to: 'tom', color: BAD, label: 'only 🔒 removed', dashed: true, dots: false }],
        learned: 2,
      },
      {
        label: 'Flag, then API', tag: 'Solution', title: 'Flag every PII field, then anonymize by API',
        body: `<p>First, audit the <b>Data manager</b>: click the lock icon on every PII customer property <b>and</b> every PII event attribute (expand each event). Name, street and ZIP, email, phone, date of birth and social profile links are on the docs' list.</p>
          <p>Then handle the 40 requests a month through the <b>anonymize API</b>, with an API key that has <b>GDPR → Anonymize customer</b>. That permission covers the API only, not the button in the app.</p>`,
        callouts: [
          { type: 'good', text: 'Each anonymization tracks an <code>anonymization</code> event. Loomi BigQuery picks it up and nulls the private properties at least once a day. Deletions, by contrast, aren\'t mirrored to BigQuery.' },
          { type: 'good', text: 'The bulk endpoint takes up to 1,000 customers per request and returns a <code>bulk_id</code>. Give that ID to Support if a run needs investigating.' },
        ],
        changed: [['+', 'Lock icon on birthday, zip_code, shipping_street'], ['+', 'Requests handled via <code>POST …/customers/anonymize</code>']],
        chips: [{ label: 'PII flagged', value: 'complete', tone: 'ok' }, { label: 'Method', value: 'API', tone: 'ok' }, { label: 'BigQuery', value: 'within a day', tone: 'ok' }, { label: 'Profiles touched', value: '40 / month' }],
        nodes: {
          dm: { sub: 'birthday 🔒 · zip_code 🔒<br>shipping_street 🔒', badge: 'audited', badgeTone: 'ok' },
          tom: { label: 'Anonymous', sub: 'IDs random<br>no PII left', badge: 'clean', badgeTone: 'ok' },
          api: { sub: 'GDPR › Anonymize customer', badge: '40 / month' },
          bq: { sub: 'private fields → NULL', badge: 'daily', badgeTone: 'ok' },
        },
        edges: [
          { from: 'api', to: 'tom', color: API, label: 'anonymize' },
          { from: 'tom', to: 'bq', color: OK, label: 'anonymization event', ctrl: [640, 200] },
          { from: 'dm', to: 'tom', color: OK, label: 'all 🔒' },
        ],
        cards: [{ x: 160, y: 330, w: 260, title: 'POST …/customers/anonymize', code: '{\n  "customer_ids": {\n    "registered": "tom@example.com"\n  }\n}' }],
        learned: 3,
      },
      {
        label: 'Retention draft', tag: 'Solution', title: 'The naive retention scenario',
        body: `<p>Now the retention rule. Scenarios have <b>no anonymize action</b>, so the draft calls the API from a <b>Webhook</b> node.</p>
          <p>A <b>Repeat</b> trigger runs monthly. The Condition says: <b>no purchase in 3 years OR no email opened in 3 years</b>. Every match goes to the webhook.</p>
          <p>It reads like the brief. Nobody counts the audience, because "it's only the inactive ones".</p>`,
        changed: [['+', 'Repeat monthly → Condition (no purchase 3y OR no open 3y) → Webhook']],
        chips: [{ label: 'Expected', value: '~210k' }, { label: 'Counted', value: 'no', tone: 'warn' }, { label: 'Dry run', value: 'no', tone: 'warn' }, { label: 'Reversible', value: 'no', tone: 'bad' }],
        nodes: {
          trigger: {},
          cond: { sub: 'no purchase 3y<br><b>OR</b> no open 3y' },
          webhook: { badge: 'live' },
        },
        edges: [
          { from: 'trigger', to: 'cond', color: FLOW },
          { from: 'cond', to: 'webhook', color: FLOW, label: 'match' },
        ],
        learned: 3,
      },
      {
        label: 'What breaks', tag: 'Problem', title: 'It erased far more than intended',
        body: `<p>The first run matches <b>740,000</b> profiles instead of 210,000, and they are anonymized before anyone looks.</p>
          <ul><li><b>OR instead of AND</b>: active buyers who never open emails match "no open in 3 years".</li>
          <li><b>Event absence matches empty profiles</b>: newsletter sign-ups imported last week have no purchase events at all, so "no purchase in 3 years" is true for them.</li>
          <li>Account holders who only buy in store look inactive too.</li></ul>
          <p>There is no undo. This is the classic pattern: <b>a scenario that anonymized far more profiles than intended because a filter was wrong</b>.</p>`,
        callouts: [{ type: 'watch', text: '"Has no event X" is true for every profile that never had event X, including the newest ones. Pair every absence check with a guard on <b>when the profile was created or imported</b>.' }],
        changed: [['-', '740k anonymized, ~530k by mistake'], ['-', 'Active buyers and fresh sign-ups lost']],
        chips: [{ label: 'Expected', value: '~210k' }, { label: 'Anonymized', value: '740k', tone: 'bad' }, { label: 'By mistake', value: '~530k', tone: 'bad' }, { label: 'Undo', value: 'impossible', tone: 'bad' }],
        nodes: {
          trigger: {},
          cond: { sub: 'no purchase 3y<br><b>OR</b> no open 3y', badge: 'OR', badgeTone: 'bad', tone: 'bad' },
          webhook: { badge: '740k calls', badgeTone: 'bad', tone: 'bad' },
          audience: { sub: 'buyers who never open<br>imported last week<br>in-store accounts', badge: '740k', badgeTone: 'bad', tone: 'bad' },
        },
        edges: [
          { from: 'trigger', to: 'cond', color: FLOW },
          { from: 'cond', to: 'webhook', color: BAD, label: 'match' },
          { from: 'webhook', to: 'audience', color: BAD, label: 'anonymize' },
        ],
        learned: 4,
      },
      {
        label: 'Test audience', tag: 'Solution', title: 'Build the audience first, and count it',
        body: `<p>Before any scenario, build the exact filter as a <b>customer filter or segmentation</b>, and compare its count with the 210,000 you wrote down.</p>
          <p>Fix the logic: <b>AND</b>, not OR. Exclude account holders. Exclude profiles <b>created or imported recently</b>; that date is usually a customer property, not an event. Then open a sample of matched profiles and check they really are inactive.</p>`,
        callouts: [
          { type: 'key', text: 'The count is the test. 212,400 against an estimate of 210,000 is a pass; 740,000 means stop.' },
          { type: 'good', text: 'Also check that any event the flow relies on actually exists in the event schema. A trigger on an event that is never tracked silently does nothing.' },
        ],
        changed: [['~', 'OR → AND'], ['+', 'Exclude account holders'], ['+', 'Exclude profiles created / imported &lt; 3 years ago'], ['+', 'Count + sample review']],
        chips: [{ label: 'Expected', value: '~210k' }, { label: 'Counted', value: '212,400', tone: 'ok' }, { label: 'Sample check', value: '20 / 20 ok', tone: 'ok' }, { label: 'Profiles touched', value: '0', tone: 'ok' }],
        nodes: {
          filter: { sub: 'no purchase 3y <b>AND</b> no session 3y<br>not account holder<br>created &gt; 3y ago', badge: 'count', badgeTone: 'ok' },
          audience: { x: 420, y: 300, sub: 'sample: 20 profiles', badge: '212,400', badgeTone: 'ok' },
        },
        edges: [{ from: 'filter', to: 'audience', color: OK, label: 'count' }],
        cards: [{ x: 750, y: 260, w: 300, title: 'Review checklist', lines: [
          'AND vs OR, read aloud',
          'Absence checks guarded by created date',
          'Account holders excluded',
          'Trigger event exists in the schema',
          'Every PII field flagged',
          'Count ≈ written estimate',
        ] }],
        learned: 5,
      },
      {
        label: 'Dry run', tag: 'Solution', title: 'Dry run, then a capped first run',
        body: `<p>Rebuild the scenario with the tested condition, but end it in an <b>Add event</b> node, <code>anonymization_candidate</code>, instead of the webhook. Run it once and count the events. Same number as the filter? Then the scenario logic is right too.</p>
          <p>Only then swap in the <b>Webhook</b>, behind a <b>Customer limit</b> for the first live run. Check the anonymized sample before you raise the limit.</p>`,
        callouts: [
          { type: 'good', text: 'The scenario <b>Preview</b> tab is an estimated dry run and may not be 100% accurate. It can\'t preview <b>On event</b> triggers; the docs suggest testing with <b>Now</b> and switching the trigger back before launch.' },
          { type: 'key', text: 'Irreversible flows get two gates: a count you compare with an estimate, and a small first run you inspect.' },
        ],
        changed: [['+', 'Add event <code>anonymization_candidate</code> (dry run)'], ['+', 'Customer limit on the first live run'], ['~', 'Webhook added only after review']],
        chips: [{ label: 'Dry-run count', value: '212,400', tone: 'ok' }, { label: 'Matches filter', value: 'yes', tone: 'ok' }, { label: 'First live run', value: 'capped', tone: 'ok' }, { label: 'Profiles touched', value: '0 so far', tone: 'ok' }],
        nodes: {
          trigger: { label: 'Repeat', sub: 'monthly' },
          cond: { sub: 'tested filter (AND)', badge: 'reviewed', badgeTone: 'ok' },
          webhook: { label: 'Add event', icon: '🏷️', sub: 'anonymization_candidate', badge: 'dry run', badgeTone: 'ok' },
          audience: { label: 'Candidates', sub: 'events counted', badge: '212,400', badgeTone: 'ok' },
          api: { x: 770, y: 320, sub: 'after review<br>behind a customer limit', tone: 'ghost', badge: 'next' },
        },
        edges: [
          { from: 'trigger', to: 'cond', color: FLOW },
          { from: 'cond', to: 'webhook', color: FLOW, label: 'match' },
          { from: 'webhook', to: 'audience', color: OK, label: 'count' },
          { from: 'audience', to: 'api', color: API, dashed: true, dots: false, label: 'then' },
        ],
        learned: 5,
      },
      {
        label: 'Expiration', tag: 'Solution', title: 'Retention for events: data expiration',
        body: `<p>Anonymizing profiles is one half of retention. The other half is events: in the <b>Data manager</b>, open <b>…</b> → <b>Data expiration</b> and set a period <b>per event type</b>. Events past it are deleted automatically.</p>
          <p>The docs' starting points: 3 months for recommendations and predictions, 13 months for seasonal analysis, and <b>no expiration</b> for consent and evidence of data protection requests.</p>`,
        callouts: [
          { type: 'watch', text: 'Expiration deletes data too. On an existing project, agree the periods with your CSM before changing them, and check which aggregates and segments read those events.' },
          { type: 'key', text: 'Keep data only as long as you can justify it, and write the justification down.' },
        ],
        changed: [['+', 'Expiration per event type'], ['~', 'Consent events: no expiration']],
        chips: [{ label: 'page_visit', value: '13 months' }, { label: 'view_item', value: '3 months' }, { label: 'consent', value: 'keep', tone: 'ok' }, { label: 'Owner', value: 'legal + CSM', tone: 'ok' }],
        nodes: {
          dm: { sub: '… › Data expiration', badge: 'per event type', badgeTone: 'ok' },
          audience: { label: 'Events', sub: 'past expiration', badge: 'deleted', badgeTone: 'warn' },
        },
        edges: [{ from: 'dm', to: 'audience', color: FLOW, label: 'expire' }],
        cards: [{ x: 200, y: 300, w: 280, title: 'Expiration plan (example)', lines: ['view_item: 3 months', 'page_visit: 13 months', 'purchase: per legal', 'consent: no expiration'] }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li><b>Anonymize</b> rather than delete: PII and IDs go, anonymous events stay, revenue reports don't change. Neither can be undone.</li>
            <li>Only <b>Private-flagged</b> properties and event attributes are removed. Audit the Data manager first.</li>
            <li>Single requests: <b>Anonymize customer</b> (Project Admin) or the API with <b>GDPR → Anonymize customer</b>. Bulk: up to 1,000 per call.</li>
            <li>"No event X" also matches brand-new and imported profiles. Guard absence checks, and read AND vs OR aloud.</li>
            <li><b>Count the audience</b> against a written estimate, dry-run with Add event, then a <b>capped</b> first live run.</li>
            <li>Retention for events is <b>data expiration</b> per event type; keep consent indefinitely.</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'For anything irreversible, the count you checked beforehand is your only safety net.' }],
        chips: [{ label: 'Requests', value: 'via API', tone: 'ok' }, { label: 'PII flagged', value: 'complete', tone: 'ok' }, { label: 'Audience', value: 'counted', tone: 'ok' }, { label: 'Reversible', value: 'no', tone: 'warn' }],
        nodes: {
          filter: { sub: 'tested filter', badge: '212,400', badgeTone: 'ok' },
          dm: { sub: 'PII flagged · expiration set', badge: 'audited', badgeTone: 'ok' },
          api: { sub: 'single + bulk', badge: 'capped', badgeTone: 'ok' },
          bq: { sub: 'private fields → NULL', badge: 'daily', badgeTone: 'ok' },
        },
        edges: [
          { from: 'filter', to: 'api', color: OK, label: 'reviewed' },
          { from: 'api', to: 'bq', color: API },
          { from: 'dm', to: 'api', color: FLOW },
        ],
        learned: 6,
      },
    ],
  };
})();

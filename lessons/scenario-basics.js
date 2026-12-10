// Sources (Bloomreach Engagement docs, checked 2026-12-09):
//   documentation.bloomreach.com/engagement/docs/scenario-triggers
//   documentation.bloomreach.com/engagement/docs/scenario-actions-and-operators (wait, condition, A/B split)
//   documentation.bloomreach.com/engagement/docs/flexible-operators (Jinja condition renders True/False)
//   documentation.bloomreach.com/engagement/docs/custom-wait-time (hours round down, zero/negative = no wait)
//   documentation.bloomreach.com/engagement/docs/troubleshoot-scenarios, /scenario-best-practices
//   documentation.bloomreach.com/engagement/docs/frequency-policy, /ab-tests
// Rendered on the real email preview on 2026-12-09 (email context; a condition node only reads the text result):
//   {% set tier = "gold" %}{{ tier }} == "gold"                              -> gold == "gold"
//   {% set tier = "gold" %}{% if tier == "gold" %}True{% else %}False{% endif %} -> True
//   {% set hours = 1.8 %}{{ hours }} -> 1.8 ; {{ hours | round(method="ceil") | int }} -> 2
//   {{ range(0,180,30) | random }} -> 120 (one random draw)
(() => {
  const FLOW = '#c0613f', JIN = '#7a5aa6', OK = '#3f8f5a', BAD = '#c2412d';

  LESSONS['scenario-basics'] = {
    title: 'Triggers, Waits and Conditions',
    summary: 'Build a welcome journey for Maya node by node: pick the trigger, gate it, wait, branch, and meet the traps in conditions, re-entry and A/B splits.',
    minutes: 11, level: 'Beginner',
    verified: 'Jinja rendered on the real email preview on 2026-12-09; node behaviour from the official docs',
    learn: [
      'Which trigger to pick, and which events never trigger',
      'Put a plain condition right after the trigger',
      'Fixed and dynamic waits, and how hours round',
      'A Jinja condition must render the text True',
      'On event re-entry and frequency policies',
      'Where A/B splits go and which triggers they support',
    ],
    legend: [[FLOW, 'customer flow'], [JIN, 'Jinja'], [OK, 'sent'], [BAD, 'problem']],
    nodes: {
      maya: { x: 90, y: 420, kind: 'profile', icon: '👤', label: 'Maya' },
      trigger: { x: 90, y: 230, kind: 'device', icon: '⚡', label: 'On event', sub: 'registration' },
      cond: { x: 255, y: 230, kind: 'engine', icon: '◇', label: 'Can we email?', sub: 'email has value<br>consent: newsletter' },
      email: { x: 420, y: 230, icon: '✉️', label: 'Welcome email' },
      wait: { x: 585, y: 230, kind: 'engine', icon: '⏳', label: 'Wait', sub: '2 days (fixed)' },
      cond2: { x: 750, y: 230, kind: 'engine', icon: '◇', label: 'No purchase yet?' },
      vip: { x: 915, y: 230, kind: 'engine', icon: '◇', label: 'Gold tier?', sub: 'Jinja condition' },
      email2: { x: 920, y: 420, icon: '✉️', label: 'Voucher email', sub: '10% off' },
      ab: { x: 915, y: 230, kind: 'engine', icon: '⑂', label: 'A/B split', sub: '50 : 50' },
    },
    steps: [
      {
        label: 'Triggers', tag: 'Setup', title: 'Maya signs up. What starts the journey?',
        body: `<p>shop.example wants a welcome journey: an email right after sign-up, then a voucher two days later if the customer hasn't bought anything.</p>
          <p>Every scenario starts with a <b>trigger</b>. It decides <b>who enters and when</b>. A sign-up is a single moment for one customer, so the right one is <code>On event</code> on the <code>registration</code> event: it streams <b>one customer every time the event is tracked</b>.</p>`,
        callouts: [
          { type: 'key', text: '<code>Now</code> and <code>On date</code> stream a whole audience once, then go inactive. To run them again you use <b>Reset trigger</b>.' },
          { type: 'good', text: 'You can\'t use Jinja in an <code>On event</code> trigger, and you can\'t define it with derived attributes such as running aggregates or event segmentations. Filter with a condition node right after it instead.' },
        ],
        chips: [{ label: 'Trigger', value: 'On event' }, { label: 'Entered', value: '1 (Maya)' }, { label: 'Emails sent', value: '0' }, { label: 'Gate', value: 'none yet', tone: 'warn' }],
        nodes: { maya: { sub: 'registration tracked', badge: 'new sign-up' }, trigger: { badge: 'listening', badgeTone: 'ok' } },
        edges: [{ from: 'maya', to: 'trigger', color: FLOW, label: 'registration' }],
        cards: [{ x: 600, y: 330, w: 320, title: 'Trigger types', lines: ['<b>Now</b>: everyone, once', '<b>On date</b>: once, at a set time', '<b>Repeat</b>: daily, weekly, monthly', '<b>On event</b>: every time the event is tracked', '<b>On date attribute</b>: birthdays, renewals', '<b>API trigger</b>: a signal from outside'] }],
        learned: 0,
      },
      {
        label: 'Gate first', tag: 'Solution', title: 'A plain condition right after the trigger',
        body: `<p>Before anything else, add a <b>condition node</b> without Jinja: <code>email has value</code> and newsletter consent given. Customers who match leave through the green output, everyone else through the red one.</p>
          <p>The docs recommend <b>at least one non-personalised condition directly after the trigger</b>, so only relevant customers enter the flow. Maya matches and gets her welcome email.</p>`,
        callouts: [
          { type: 'watch', text: 'Some events never trigger a scenario: <code>merge</code> events, consent changes made by hand in the UI, campaign events with status <code>enqueued</code>, <code>enqueue_failed</code>, <code>sent</code>, <code>failed</code> or <code>suppressed</code>, and events from an <code>Add event</code> node unless <b>Allow scenario triggering</b> is on.' },
          { type: 'good', text: 'Name condition nodes as yes/no questions ("Can we email?"). It makes the green and red branches easy to read.' },
        ],
        changed: [['+', 'Condition <code>Can we email?</code>'], ['+', 'Welcome email on the green branch']],
        chips: [{ label: 'Trigger', value: 'On event' }, { label: 'Entered', value: '1 (Maya)' }, { label: 'Emails sent', value: '1', tone: 'ok' }, { label: 'Gate', value: 'email + consent', tone: 'ok' }],
        nodes: { maya: { x: 150, sub: 'email + consent' }, trigger: { x: 150 }, cond: { x: 490, badge: 'match', badgeTone: 'ok' }, email: { x: 830, badge: '1 sent', badgeTone: 'ok' } },
        edges: [{ from: 'maya', to: 'trigger', color: FLOW }, { from: 'trigger', to: 'cond', color: FLOW }, { from: 'cond', to: 'email', color: OK, label: 'match' }],
        learned: 2,
      },
      {
        label: 'Wait 2 days', tag: 'Solution', title: 'Wait, then check again',
        body: `<p>Next comes a <b>wait node</b> with a fixed period of 2 days. A day is 24 hours and a week is 7 days. A month follows the calendar: a 1-month wait from 16 February ends on 16 March.</p>
          <p>After the wait, a second condition asks <b>"No purchase yet?"</b>. Customer data changes while people wait, so the docs say to <b>repeat essential conditions after every wait node</b>.</p>`,
        callouts: [
          { type: 'watch', text: 'Don\'t put a wait node directly after the trigger, and don\'t chain wait nodes. With a big audience, a lot of customers pile up in one place.' },
          { type: 'good', text: 'Waits longer than 7 days raise the risk of losing customers: if the scenario stops or a technical error happens, everyone in the wait node is dropped. For long gaps the docs suggest a <code>Repeat</code> trigger with a condition instead.' },
        ],
        changed: [['+', 'Wait 2 days'], ['+', 'Condition <code>No purchase yet?</code>'], ['+', 'Voucher email']],
        chips: [{ label: 'Trigger', value: 'On event' }, { label: 'Waiting', value: '1 (Maya)', tone: 'warn' }, { label: 'Emails sent', value: '1', tone: 'ok' }, { label: 'Voucher', value: 'after 2 days' }],
        nodes: { cond: { x: 100 }, email: { x: 330, badge: '1 sent', badgeTone: 'ok' }, wait: { x: 560, badge: 'Maya waiting', badgeTone: 'warn' }, cond2: { x: 800, sub: 'purchase in last 2 days?' }, email2: { tone: 'ghost', sub: 'not yet' } },
        edges: [{ from: 'cond', to: 'email', color: OK }, { from: 'email', to: 'wait', color: FLOW, label: '2 days' }, { from: 'wait', to: 'cond2', color: FLOW, dashed: true, dots: false }],
        learned: 3,
      },
      {
        label: 'Text trap', tag: 'Problem', title: 'A Jinja condition that never matches',
        body: `<p>Marketing wants gold-tier customers to get a bigger voucher, so a <b>Jinja condition</b> goes in front of the voucher email. It's written the way you'd write it in Python.</p>
          <p>But a Jinja condition is a <b>template</b>. It prints text, and only the text <code>True</code> counts as a match. <code>{{ tier }}</code> prints the value, then the rest is <b>literal text</b>. The node sees <code>gold == "gold"</code>, which isn't <code>True</code>, so <b>everyone goes down the red branch</b>.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered on the email preview: <code>{% set tier = "gold" %}{{ tier }} == "gold"</code> → <code>gold == "gold"</code>.' },
          { type: 'good', text: 'Per the docs, a condition rendering <code>True</code> matches, while <code>False</code> or anything else, such as <code>123</code>, counts as false.' },
        ],
        changed: [['+', 'Jinja condition <code>Gold tier?</code>'], ['-', 'Every customer goes to "don\'t match"']],
        chips: [{ label: 'Renders', value: 'gold == "gold"', tone: 'bad' }, { label: 'Matches', value: '0 %', tone: 'bad' }, { label: 'Gold vouchers', value: '0', tone: 'bad' }, { label: 'Error shown', value: 'none', tone: 'warn' }],
        nodes: { wait: {}, vip: { tone: 'bad', badge: 'never True', badgeTone: 'bad' }, email2: { label: 'Gold voucher', sub: '20% off', tone: 'ghost', badge: '0 sent', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 260, y: 420, w: 300, title: 'Condition (code editor)', code: '{% set tier = "gold" %}\n{{ tier }} == "gold"' },
          { id: 'out', x: 610, y: 430, w: 260, title: 'Renders as', code: 'gold == "gold"', tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'vip', color: JIN }, { from: 'wait', to: 'vip', color: FLOW }, { from: 'tpl', to: 'out', color: BAD, bend: -40 }],
        learned: 3,
      },
      {
        label: 'If → True', tag: 'Solution', title: 'Make the condition print True or False',
        body: `<p>Do the comparison <b>inside</b> a Jinja tag and print the words yourself: <code>{% if … %}True{% else %}False{% endif %}</code>. This is the pattern the docs show for the condition code editor.</p>
          <p>Now gold customers render <code>True</code> and go down the green branch.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>{% set tier = "gold" %}{% if tier == "gold" %}True{% else %}False{% endif %}</code> → <code>True</code>.' },
          { type: 'watch', text: 'You can\'t preview customers through a Jinja condition node. The Test tab shows <b>N/A</b>, so check the expression on its own first.' },
          { type: 'good', text: 'Jinja conditions cost performance. Above 100,000 customers in one run, Bloomreach shows a performance warning.' },
        ],
        changed: [['~', '<code>{{ tier }} == "gold"</code> → <code>{% if tier == "gold" %}True…</code>']],
        chips: [{ label: 'Renders', value: 'True', tone: 'ok' }, { label: 'Matches', value: 'gold only', tone: 'ok' }, { label: 'Gold vouchers', value: 'sending', tone: 'ok' }, { label: 'Test tab', value: 'N/A', tone: 'warn' }],
        nodes: { wait: {}, vip: { badge: 'True', badgeTone: 'ok' }, email2: { label: 'Gold voucher', sub: '20% off', badge: 'sent', badgeTone: 'ok' } },
        cards: [
          { id: 'tpl', x: 260, y: 420, w: 320, title: 'Condition (code editor)', code: '{% set tier = "gold" %}\n{% if tier == "gold" %}True{% else %}False{% endif %}' },
          { id: 'out', x: 610, y: 430, w: 220, title: 'Renders as', code: 'True', tone: 'ok' },
        ],
        edges: [{ from: 'tpl', to: 'vip', color: JIN }, { from: 'wait', to: 'vip', color: FLOW }, { from: 'vip', to: 'email2', color: OK, label: 'match' }],
        learned: 4,
      },
      {
        label: 'Twice in', tag: 'Problem', title: 'Maya gets two welcome emails',
        body: `<p>The sign-up form has a slow button. Maya clicks it twice and <code>registration</code> is tracked <b>twice</b>.</p>
          <p><code>On event</code> streams a customer <b>every time</b> the event is tracked. So Maya enters the scenario twice, gets two welcome emails, and sits in the wait node twice.</p>`,
        callouts: [{ type: 'key', text: 'An <code>On event</code> scenario has no built-in "only once per customer". You decide how often someone may get a message.' }],
        changed: [['-', 'Duplicate entry → 2 welcome emails'], ['-', '2 copies of Maya in the wait node']],
        chips: [{ label: 'registration events', value: '2', tone: 'warn' }, { label: 'Entered', value: '2× Maya', tone: 'bad' }, { label: 'Welcome emails', value: '2', tone: 'bad' }, { label: 'Policy', value: 'Unlimited', tone: 'bad' }],
        nodes: { maya: { x: 150, sub: '2× registration', badge: 'double click', badgeTone: 'warn' }, trigger: { x: 150, badge: '2 entries', badgeTone: 'bad' }, cond: { x: 490, badge: '2× match' }, email: { x: 830, tone: 'bad', badge: '2 sent', badgeTone: 'bad' } },
        edges: [
          { from: 'maya', to: 'trigger', color: FLOW, label: '12:01:07', bend: 40 },
          { from: 'maya', to: 'trigger', color: BAD, label: '12:01:08', bend: -40 },
          { from: 'trigger', to: 'cond', color: FLOW }, { from: 'cond', to: 'email', color: BAD },
        ],
        learned: 4,
      },
      {
        label: 'Policy', tag: 'Solution', title: 'Set a frequency policy on the action',
        body: `<p>Give the email node a <b>frequency policy</b>, for example a "Welcome" policy that allows <b>1 message per 7 days</b>. Campaigns that share a policy share its limits, so the second welcome email is blocked.</p>
          <p>The docs say to <b>always set a frequency policy</b> on action nodes for real customers, and not to use <code>Unlimited</code>, even for transactional messages. Policies count backwards from now: "1 day" means the last 24 hours, not today.</p>`,
        callouts: [
          { type: 'watch', text: 'If you choose email recipients manually in the node, the campaign <b>ignores frequency policies</b>.' },
          { type: 'good', text: 'One policy covers email, SMS, push and webhooks together. Create separate policies if you want to limit channels separately.' },
        ],
        changed: [['+', 'Frequency policy <code>Welcome: 1 per 7 days</code>'], ['-', 'Second welcome email blocked']],
        chips: [{ label: 'registration events', value: '2', tone: 'warn' }, { label: 'Entered', value: '2× Maya', tone: 'warn' }, { label: 'Welcome emails', value: '1', tone: 'ok' }, { label: 'Policy', value: '1 per 7 days', tone: 'ok' }],
        nodes: { maya: { x: 150, sub: '2× registration' }, trigger: { x: 150, badge: '2 entries', badgeTone: 'warn' }, cond: { x: 490 }, email: { x: 830, y: 150, badge: '1 sent, 1 blocked', badgeTone: 'ok', sub: 'policy: Welcome' } },
        cards: [{ x: 700, y: 390, w: 320, title: 'Frequency policy: Welcome', lines: ['segment: all customers', 'rule: 1 message per 7 days', '1st welcome → sent', '2nd welcome → blocked'] }],
        edges: [{ from: 'maya', to: 'trigger', color: FLOW, bend: 40 }, { from: 'maya', to: 'trigger', color: FLOW, bend: -40 }, { from: 'trigger', to: 'cond', color: FLOW }, { from: 'cond', to: 'email', color: OK }],
        learned: 5,
      },
      {
        label: 'Dynamic wait', tag: 'Problem', title: 'A dynamic wait that is an hour short',
        body: `<p>For shoppers who left a cart, the team wants the voucher <b>1.8 hours</b> after the last visit. They switch the wait node to a <b>dynamic time period</b> in hours, calculated with Jinja per customer.</p>
          <p>The template prints <code>1.8</code>. But Bloomreach <b>rounds hours down</b> to a whole number, so the wait is only <b>1 hour</b>.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>{% set hours = 1.8 %}{{ hours }}</code> → <code>1.8</code>. The rounding down happens in the wait node (docs).' },
          { type: 'good', text: 'A wait of zero or less doesn\'t wait at all: the next node runs straight away.' },
        ],
        changed: [['~', 'Wait: fixed 2 days → dynamic, hours'], ['-', '1.8 h becomes 1 h']],
        chips: [{ label: 'Template prints', value: '1.8' }, { label: 'Node waits', value: '1 h', tone: 'bad' }, { label: 'Voucher', value: '48 min early', tone: 'bad' }, { label: 'Rounding', value: 'down', tone: 'warn' }],
        nodes: { wait: { sub: 'dynamic, hours', tone: 'bad', badge: 'waits 1 h', badgeTone: 'bad' }, cond2: {}, email2: { tone: 'warn', badge: 'too early', badgeTone: 'warn' } },
        cards: [
          { id: 'tpl', x: 330, y: 430, w: 300, title: 'Wait node (dynamic)', code: '{% set hours = 1.8 %}\n{{ hours }}' },
          { id: 'out', x: 680, y: 430, w: 220, title: 'Renders as', code: '1.8 → waits 1 h', tone: 'bad' },
        ],
        edges: [{ from: 'tpl', to: 'wait', color: JIN }, { from: 'wait', to: 'cond2', color: FLOW }, { from: 'cond2', to: 'email2', color: FLOW }],
        learned: 5,
      },
      {
        label: 'Round up', tag: 'Solution', title: 'Round up yourself',
        body: `<p>Use the <code>round</code> filter with <code>method="ceil"</code>. It returns <code>2.0</code>, so add <code>| int</code> for a clean <code>2</code>.</p>
          <p>For throttling big sends, the docs suggest a random wait in <b>steps</b>, like <code>{{ range(0,180,30) | random }}</code>. Each distinct value is its own stream, so 30-minute steps cost far less than 180 one-minute values.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>{{ hours | round(method="ceil") | int }}</code> → <code>2</code>, and <code>{{ range(0,180,30) | random }}</code> → <code>120</code> (one random draw).' },
          { type: 'watch', text: 'Dynamic waits above 200,000 customers in one run trigger a performance warning. Filter before the wait.' },
        ],
        changed: [['+', '<code>| round(method="ceil") | int</code>'], ['~', 'Wait 1 h → 2 h']],
        chips: [{ label: 'Template prints', value: '2' }, { label: 'Node waits', value: '2 h', tone: 'ok' }, { label: 'Voucher', value: 'on time', tone: 'ok' }, { label: 'Rounding', value: 'ceil', tone: 'ok' }],
        nodes: { wait: { sub: 'dynamic, hours', badge: 'waits 2 h', badgeTone: 'ok' }, cond2: {}, email2: { badge: 'on time', badgeTone: 'ok' } },
        cards: [
          { id: 'tpl', x: 330, y: 430, w: 320, title: 'Wait node (dynamic)', code: '{% set hours = 1.8 %}\n{{ hours | round(method="ceil") | int }}' },
          { id: 'out', x: 680, y: 430, w: 200, title: 'Renders as', code: '2', tone: 'ok' },
        ],
        edges: [{ from: 'tpl', to: 'wait', color: JIN }, { from: 'wait', to: 'cond2', color: FLOW }, { from: 'cond2', to: 'email2', color: OK }],
        learned: 5,
      },
      {
        label: 'A/B split', tag: 'Solution', title: 'Test the voucher with an A/B split',
        body: `<p>Is 10% off better than free shipping? Put an <b>A/B split</b> node right before the two voucher emails, at 50 : 50.</p>
          <ul>
            <li>Place it <b>as close to the actions as possible</b>. Filtering after the split skews the result.</li>
            <li>With an <code>On event</code> trigger, use a <b>custom (manual) distribution</b>. Automatic winner selection works only with <code>Now</code> and scheduled triggers.</li>
            <li>A customer who passes the same split again gets the <b>same variant</b>.</li>
          </ul>`,
        callouts: [
          { type: 'good', text: 'The docs recommend starting with 50 : 50 and not changing the ratio while the test runs. More on that in the next lesson.' },
        ],
        changed: [['+', 'A/B split 50 : 50 before the voucher emails'], ['~', 'Distribution: custom (On event)']],
        chips: [{ label: 'Trigger', value: 'On event' }, { label: 'Distribution', value: 'custom 50:50', tone: 'ok' }, { label: 'Auto winner', value: 'not available', tone: 'warn' }, { label: 'Variant', value: 'sticky', tone: 'ok' }],
        nodes: { wait: { x: 150, sub: '2 days (fixed)' }, cond2: { x: 470, badge: 'match', badgeTone: 'ok' }, ab: { x: 790, badge: 'Maya → B' } },
        cards: [{ id: 'var', x: 790, y: 420, w: 240, title: 'Variants', lines: ['A: 10% off', 'B: free shipping'] }],
        edges: [{ from: 'wait', to: 'cond2', color: FLOW }, { from: 'cond2', to: 'ab', color: OK }, { from: 'ab', to: 'var', color: FLOW }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li><code>On event</code> streams a customer <b>every time</b> the event is tracked. <code>Now</code> and <code>On date</code> run once and need a reset.</li>
            <li>Some events never trigger, such as <code>merge</code>, UI consent changes, and campaign events with <code>sent</code> and similar statuses.</li>
            <li>Put a <b>plain condition</b> right after the trigger, and <b>repeat conditions after waits</b>.</li>
            <li>Dynamic waits in hours <b>round down</b>. Use <code>round(method="ceil")</code>.</li>
            <li>A Jinja condition must print <code>True</code>. Use <code>{% if %}True{% else %}False{% endif %}</code>.</li>
            <li>Set a <b>frequency policy</b> on every action. Place A/B splits next to the actions; On event needs a custom distribution.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next: what happens to customers already inside this scenario when you edit it while it runs.' }],
        chips: [{ label: 'Trigger', value: 'On event' }, { label: 'Gate', value: 'email + consent', tone: 'ok' }, { label: 'Policy', value: '1 per 7 days', tone: 'ok' }, { label: 'A/B', value: '50:50 custom', tone: 'ok' }],
        nodes: { trigger: {}, cond: { sub: '' }, email: { badge: 'sent', badgeTone: 'ok' }, wait: {}, cond2: {}, ab: {} },
        edges: [{ from: 'trigger', to: 'cond', color: FLOW }, { from: 'cond', to: 'email', color: OK }, { from: 'email', to: 'wait', color: FLOW }, { from: 'wait', to: 'cond2', color: FLOW }, { from: 'cond2', to: 'ab', color: OK }],
        learned: 6,
      },
    ],
  };
})();

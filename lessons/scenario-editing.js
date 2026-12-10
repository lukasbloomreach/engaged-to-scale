// Sources (Bloomreach Engagement docs, checked 2026-12-09):
//   documentation.bloomreach.com/engagement/docs/start-and-stop-scenarios (edit running scenarios, stop options)
//   documentation.bloomreach.com/engagement/docs/scenario-actions-and-operators#wait-node (waiting customers keep the old wait;
//     Set attribute value types)
//   documentation.bloomreach.com/engagement/docs/ab-tests (don't change a running ratio, visited variants, fallback to control)
//   documentation.bloomreach.com/engagement/docs/scenario-overview (statuses, version history)
//   documentation.bloomreach.com/engagement/docs/scenario-triggers (Now/On date inactive after use, Reset trigger)
//   documentation.bloomreach.com/engagement/docs/save-and-clone-scenarios (Save as new), /troubleshoot-scenarios (waits > 7 days)
//   documentation.bloomreach.com/engagement/docs/flexible-operators (Set attribute code editor, | json)
// Rendered on the real email preview on 2026-12-09 (test profile without loyalty_tier):
//   {"welcome_tier": {{ customer.loyalty_tier | json }}}                    -> {"welcome_tier": null}
//   {"welcome_tier": {{ customer.loyalty_tier | default('', true) | json }}} -> {"welcome_tier": ""}
// Left out: what happens to customers sitting in a node you delete, and to edited connections. The current docs don't say.
(() => {
  const FLOW = '#c0613f', OLD = '#8a7a5c', NEW = '#3f6f9a', OK = '#3f8f5a', BAD = '#c2412d';

  LESSONS['scenario-editing'] = {
    title: 'Editing a Running Scenario',
    summary: 'The welcome journey is live with 1,200 customers waiting. Change the wait, the emails, the A/B split and the attributes, then stop and re-run it, and see who gets which version.',
    minutes: 10, level: 'Intermediate',
    verified: 'Set attribute Jinja rendered on the real email preview on 2026-12-09; edit and stop behaviour from the official docs',
    learn: [
      'Waiting customers keep the old wait time',
      'Customers on a node finish the old version, new arrivals get the new one',
      'Never change a running A/B split',
      'Set attribute: write "" instead of null',
      'Stop immediately vs Finish and stop',
      'Re-running Now triggers, Save as new, version history',
    ],
    legend: [[FLOW, 'customer flow'], [OLD, 'old version'], [NEW, 'new version'], [BAD, 'problem']],
    nodes: {
      trigger: { x: 90, y: 230, kind: 'device', icon: '⚡', label: 'On event', sub: 'registration' },
      email: { x: 255, y: 230, icon: '✉️', label: 'Welcome email' },
      wait: { x: 420, y: 230, kind: 'engine', icon: '⏳', label: 'Wait', sub: '2 days' },
      cond2: { x: 585, y: 230, kind: 'engine', icon: '◇', label: 'No purchase yet?' },
      ab: { x: 755, y: 230, kind: 'engine', icon: '⑂', label: 'A/B split', sub: '50 : 50' },
      email2: { x: 915, y: 230, icon: '✉️', label: 'Voucher email' },
      setattr: { x: 520, y: 420, kind: 'engine', icon: '✎', label: 'Set attribute', sub: 'welcome_tier' },
      announce: { x: 500, y: 250, icon: '✉️', label: 'Announcement', sub: 'spring email' },
      now: { x: 200, y: 250, kind: 'device', icon: '▶', label: 'Now', sub: 'spring announcement' },
    },
    steps: [
      {
        label: 'Live', tag: 'Setup', title: 'The welcome journey is live',
        body: `<p>The welcome scenario from the last lesson has run for two weeks. About 600 people sign up each day, so at any moment roughly <b>1,200 customers</b> sit in the 2-day wait node.</p>
          <p>Marketing now wants changes. Before you touch anything, know the one rule from the docs: <b>customers already on a node finish the scenario with the old version. Everyone who arrives later follows the latest version.</b></p>`,
        callouts: [{ type: 'key', text: 'For most nodes the "already on a node" group is tiny. <b>Wait nodes</b> are the exception: that\'s where customers spend days.' }],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Waiting', value: '1,200' }, { label: 'Version', value: 'v1' }, { label: 'Lost customers', value: '0', tone: 'ok' }],
        nodes: { trigger: { x: 100, badge: '~600 / day' }, email: { x: 300, badge: 'sent', badgeTone: 'ok' }, wait: { x: 500, badge: '1,200 waiting', badgeTone: 'warn' }, cond2: { x: 700 }, ab: { x: 900, sub: 'A: 10% · B: free ship' } },
        edges: [{ from: 'trigger', to: 'email', color: FLOW }, { from: 'email', to: 'wait', color: FLOW }, { from: 'wait', to: 'cond2', color: FLOW }, { from: 'cond2', to: 'ab', color: FLOW }],
        learned: 0,
      },
      {
        label: 'Shorter wait', tag: 'Problem', title: '"Make it 1 day instead of 2"',
        body: `<p>Marketing wants the voucher one day earlier. You change the wait from 2 days to 1 day and save.</p>
          <p>The 1,200 customers already waiting <b>keep the 2-day wait</b>. Only customers who reach the node after the save wait 1 day. You <b>can't release waiting customers sooner</b> by shortening the wait.</p>`,
        callouts: [{ type: 'watch', text: 'For a day or two the voucher send volume looks odd: the old 2-day group and the new 1-day group arrive on the same day.' }],
        changed: [['~', 'Wait 2 days → 1 day'], ['-', '1,200 waiting still get 2 days']],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Waiting', value: '1,200 old + new' }, { label: 'Version', value: 'v2' }, { label: 'Released early', value: '0', tone: 'warn' }],
        nodes: { email: { x: 180 }, wait: { x: 500, sub: '1 day (new)', badge: '1,200 on old 2 days', badgeTone: 'warn' }, cond2: { x: 820 } },
        cards: [{ x: 420, y: 420, w: 320, title: 'Who waits how long', lines: ['already waiting (1,200): <b>2 days</b>', 'arrive after the save: <b>1 day</b>', 'shorter wait ≠ early release'] }],
        edges: [{ from: 'email', to: 'wait', color: NEW, label: 'new: 1 day' }, { from: 'wait', to: 'cond2', color: OLD, label: 'old: 2 days' }],
        learned: 1,
      },
      {
        label: 'New email', tag: 'Solution', title: 'Edit the voucher email',
        body: `<p>Next, a new subject line for the voucher email. Here the rule works in your favour. Nobody "sits" in an email node, so everyone who <b>reaches it after the save</b>, including the 1,200 who are still waiting, gets the new subject.</p>
          <p>That's the general pattern: a change reaches everyone who arrives at that node later, <b>from anywhere in the flow</b>.</p>`,
        callouts: [{ type: 'good', text: 'Every save creates a version in <b>Scenario history</b> (three-dots menu). You can compare versions, with changes highlighted, and switch back or copy an old one.' }],
        changed: [['~', 'Voucher subject: "Your 10% code" → "Still thinking? 10% off"']],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Waiting', value: '1,200' }, { label: 'Version', value: 'v3' }, { label: 'New subject for', value: 'all later arrivals', tone: 'ok' }],
        nodes: { wait: { badge: '1,200 waiting', badgeTone: 'warn' }, cond2: {}, ab: {}, email2: { sub: 'subject: v3', badge: 'new version', badgeTone: 'ok' } },
        edges: [{ from: 'wait', to: 'cond2', color: FLOW }, { from: 'cond2', to: 'ab', color: FLOW }, { from: 'ab', to: 'email2', color: NEW, label: 'gets v3' }],
        learned: 2,
      },
      {
        label: 'Ratio', tag: 'Problem', title: '"Variant B is winning, send it to 80%"',
        body: `<p>After a week, free shipping (B) looks better. Someone changes the A/B split from 50 : 50 to 20 : 80.</p>
          <p>The docs are clear: <b>don't change the ratio of a running A/B test</b>. Customers already assigned keep their variant, so heavy buyers stay concentrated in one group and the evaluation is skewed.</p>`,
        callouts: [
          { type: 'watch', text: 'You can\'t edit a variant that a customer has already visited. If you disable or remove a variant, customers already in it fall back to the <b>Control Group</b>.' },
        ],
        changed: [['~', 'Split 50 : 50 → 20 : 80'], ['-', 'Old and new assignments mixed in one test']],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Ratio', value: '20 : 80', tone: 'bad' }, { label: 'Evaluation', value: 'skewed', tone: 'bad' }, { label: 'Assigned before', value: 'keep variant', tone: 'warn' }],
        nodes: { cond2: { x: 180 }, ab: { x: 500, sub: '20 : 80 (changed)', tone: 'bad', badge: 'mixed test', badgeTone: 'bad' }, email2: { x: 820, label: 'Variant A', sub: '10% off' } },
        cards: [{ x: 500, y: 410, w: 300, title: 'Variant B (free shipping)', lines: ['week 1: 50% of entrants', 'week 2: 80% of entrants', 'same customers stay in B'] }],
        edges: [{ from: 'cond2', to: 'ab', color: FLOW }, { from: 'ab', to: 'email2', color: BAD, label: '20%' }],
        learned: 2,
      },
      {
        label: 'New split', tag: 'Solution', title: 'Start a new split, evaluate it separately',
        body: `<p>To change the ratio, the docs say to <b>set up a new campaign</b>: a new A/B split node. Then you <b>evaluate only the new one</b>.</p>
          <p>Here the team decides B has won. They connect the condition straight to the free-shipping email and leave the old split's results as they were.</p>`,
        callouts: [{ type: 'key', text: 'Treat a running A/B split as read-only. Any change in ratio or variants starts a new test.' }],
        changed: [['-', 'Old split no longer fed'], ['+', 'Condition → free-shipping email']],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Ratio', value: 'old test closed', tone: 'ok' }, { label: 'Evaluation', value: 'clean', tone: 'ok' }, { label: 'Version', value: 'v4' }],
        nodes: { cond2: { x: 180 }, ab: { x: 500, y: 410, tone: 'ghost', sub: 'old test, frozen' }, email2: { x: 820, label: 'Free shipping', sub: 'winner (B)', badge: 'all new arrivals', badgeTone: 'ok' } },
        edges: [{ from: 'cond2', to: 'email2', color: NEW, label: 'new path' }],
        learned: 3,
      },
      {
        label: 'Null write', tag: 'Problem', title: 'A new Set attribute node writes null',
        body: `<p>The team adds a <b>Set attribute</b> node that copies the loyalty tier into <code>welcome_tier</code>, using the code editor and the <code>| json</code> filter the docs recommend.</p>
          <p>Many new sign-ups have no <code>loyalty_tier</code> yet. For them the template renders <code>null</code>. The docs list the attribute value types as <b>string, number, boolean, list and JSON</b>. <code>null</code> isn't one of them, and what it does to the profile isn't documented.</p>`,
        callouts: [{ type: 'live', text: 'Rendered on the email preview with a profile without the attribute: <code>{"welcome_tier": {{ customer.loyalty_tier | json }}}</code> → <code>{"welcome_tier": null}</code>.' }],
        changed: [['+', 'Set attribute <code>welcome_tier</code> (new node, applies to new arrivals)'], ['-', '<code>null</code> for profiles without a tier']],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Renders', value: 'null', tone: 'bad' }, { label: 'Value type', value: 'undocumented', tone: 'bad' }, { label: 'Version', value: 'v5' }],
        nodes: { email: {}, setattr: { tone: 'bad', badge: 'null', badgeTone: 'bad' } },
        cards: [
          { id: 'tpl', x: 200, y: 430, w: 280, title: 'Set attribute (code editor)', code: '{"welcome_tier": {{ customer.loyalty_tier | json }}}' },
          { id: 'out', x: 820, y: 420, w: 260, title: 'Renders as', code: '{"welcome_tier": null}', tone: 'bad' },
        ],
        edges: [{ from: 'email', to: 'setattr', color: FLOW }, { from: 'tpl', to: 'setattr', color: BAD }],
        learned: 3,
      },
      {
        label: 'Blank', tag: 'Solution', title: 'Write an empty string instead',
        body: `<p>Add <code>default('', true)</code> before <code>| json</code>. A missing <b>or empty</b> tier now becomes <code>""</code>, a plain string, so every profile gets the same type of value.</p>
          <p>Keep <code>| json</code>: it adds the quotes and escaping that keep the JSON valid.</p>`,
        callouts: [
          { type: 'live', text: 'Rendered: <code>{"welcome_tier": {{ customer.loyalty_tier | default(\'\', true) | json }}}</code> → <code>{"welcome_tier": ""}</code>.' },
          { type: 'good', text: 'Many Set attribute updates in one run trigger a performance warning above 1 million updates. Filter before the node.' },
        ],
        changed: [['+', '<code>| default(\'\', true)</code>'], ['~', '<code>null</code> → <code>""</code>']],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Renders', value: '""', tone: 'ok' }, { label: 'Value type', value: 'string', tone: 'ok' }, { label: 'Version', value: 'v6' }],
        nodes: { email: {}, setattr: { badge: '""', badgeTone: 'ok' } },
        cards: [
          { id: 'tpl', x: 200, y: 430, w: 280, title: 'Set attribute (code editor)', code: '{"welcome_tier": {{ customer.loyalty_tier | default(\'\', true) | json }}}' },
          { id: 'out', x: 820, y: 420, w: 240, title: 'Renders as', code: '{"welcome_tier": ""}', tone: 'ok' },
        ],
        edges: [{ from: 'email', to: 'setattr', color: FLOW }, { from: 'tpl', to: 'setattr', color: NEW }],
        learned: 4,
      },
      {
        label: 'Stop', tag: 'Problem', title: 'Pausing for a weekend? Stop immediately drops everyone waiting',
        body: `<p>A pricing bug means no vouchers this weekend. Someone clicks <b>Stop</b> and picks <b>Stop immediately</b>, the most common choice.</p>
          <p>All customers in wait nodes or moving between nodes are <b>aborted</b>. The 1,200 waiting customers are gone. The Stop window has three choices and none of them is "pause".</p>`,
        callouts: [{ type: 'watch', text: 'This is also why the docs warn against waits longer than 7 days: a stop or a technical error drops everyone in the wait node.' }],
        changed: [['-', '1,200 waiting customers aborted']],
        chips: [{ label: 'Status', value: 'Stopped', tone: 'bad' }, { label: 'Waiting', value: '0', tone: 'bad' }, { label: 'Lost customers', value: '1,200', tone: 'bad' }, { label: 'Pause option', value: 'none', tone: 'warn' }],
        nodes: { email: { x: 180, tone: 'ghost' }, wait: { x: 500, tone: 'bad', badge: '1,200 dropped', badgeTone: 'bad' }, cond2: { x: 820, tone: 'ghost' } },
        cards: [{ x: 420, y: 420, w: 320, title: 'Stop scenario', lines: ['Cancel', 'Finish and stop', '<b>Stop immediately</b> ← chosen'] }],
        edges: [{ from: 'wait', to: 'cond2', color: BAD, dashed: true, dots: false, label: 'aborted' }],
        learned: 4,
      },
      {
        label: 'Finish', tag: 'Solution', title: 'Finish and stop, or don\'t stop at all',
        body: `<p><b>Finish and stop</b> lets everyone already inside complete their path, including customers in wait nodes. The status shows <b>Finishing</b> until the last one is through.</p>
          <p>For a short voucher freeze, stopping is the wrong tool. A condition in front of the voucher email ("Is the voucher freeze over?") keeps everyone in the flow.</p>`,
        callouts: [{ type: 'key', text: 'Before you stop, check the wait nodes in the <b>Evaluation</b> tab. That number is what "Stop immediately" throws away.' }],
        changed: [['~', 'Stop immediately → Finish and stop'], ['+', '1,200 waiting customers complete their path']],
        chips: [{ label: 'Status', value: 'Finishing', tone: 'warn' }, { label: 'Waiting', value: '1,200 → 0' }, { label: 'Lost customers', value: '0', tone: 'ok' }, { label: 'Option', value: 'Finish and stop', tone: 'ok' }],
        nodes: { email: { tone: 'ghost' }, wait: { badge: 'finishing', badgeTone: 'warn' }, cond2: {}, email2: { label: 'Free shipping', sub: 'still sent', badge: 'completing', badgeTone: 'ok' } },
        edges: [{ from: 'wait', to: 'cond2', color: OK }, { from: 'cond2', to: 'email2', color: OK, bend: 60 }],
        learned: 5,
      },
      {
        label: 'Re-run', tag: 'Solution', title: 'Re-running a one-off Now scenario',
        body: `<p>A separate scenario sent the spring announcement with a <code>Now</code> trigger. It finished, and the team wants to send it to the new sign-ups too, so they click Start again.</p>
          <p>Nothing happens. <code>Now</code> and <code>On date</code> triggers <b>become inactive after use</b>. To run one again, use <b>Reset trigger</b> on the node.</p>
          <p>For bigger changes, use <b>Save as new</b>: a copy with a new campaign ID, so you can test without touching the original.</p>`,
        callouts: [
          { type: 'good', text: 'Seen in a test project: starting a finished <code>Now</code> scenario again enrolled nobody, while a copy made with Save as new did.' },
          { type: 'watch', text: 'The docs don\'t describe what happens to customers sitting in a node that you delete. Don\'t delete a node that has customers waiting in it: make the change on a copy instead.' },
        ],
        changed: [['+', 'Reset trigger on <code>Now</code>'], ['+', 'Save as new for risky edits']],
        chips: [{ label: 'Now trigger', value: 'inactive → reset', tone: 'ok' }, { label: 'Entered on restart', value: '0 → all', tone: 'ok' }, { label: 'Copy', value: 'Save as new', tone: 'ok' }, { label: 'History', value: 'v1…v6' }],
        nodes: { now: { badge: 'reset', badgeTone: 'ok' }, announce: { badge: 'sending', badgeTone: 'ok' } },
        cards: [{ x: 790, y: 250, w: 300, title: 'Scenario history', lines: ['v6 · Set attribute blank fix', 'v5 · Set attribute added', 'v4 · split removed', 'v1 · launch'] }],
        edges: [{ from: 'now', to: 'announce', color: NEW, label: 'after reset' }],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Customers <b>on a node</b> finish with the old version. Everyone who arrives later gets the new one.</li>
            <li>Shortening a wait doesn't release anyone. Waiting customers <b>keep their original wait</b>.</li>
            <li>Never change a running A/B split. Start a <b>new split</b> and evaluate it on its own.</li>
            <li>In Set attribute JSON, use <code>default('', true) | json</code> so missing values become <code>""</code>, not <code>null</code>.</li>
            <li><b>Stop immediately</b> drops everyone waiting. <b>Finish and stop</b> lets them complete.</li>
            <li>Used <code>Now</code> triggers need <b>Reset trigger</b>. Test risky edits on a <b>Save as new</b> copy; Scenario history can roll back.</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'Before editing a live scenario, look at where customers are sitting right now. That tells you who the change will and won\'t reach.' }],
        chips: [{ label: 'Status', value: 'Active', tone: 'ok' }, { label: 'Waiting', value: '1,200', tone: 'ok' }, { label: 'Lost customers', value: '0', tone: 'ok' }, { label: 'Version', value: 'v6' }],
        nodes: { trigger: {}, email: {}, wait: { sub: '1 day', badge: 'waiting', badgeTone: 'warn' }, cond2: {}, email2: { label: 'Free shipping', badge: 'sent', badgeTone: 'ok' } },
        edges: [{ from: 'trigger', to: 'email', color: FLOW }, { from: 'email', to: 'wait', color: FLOW }, { from: 'wait', to: 'cond2', color: FLOW }, { from: 'cond2', to: 'email2', color: OK }],
        learned: 6,
      },
    ],
  };
})();

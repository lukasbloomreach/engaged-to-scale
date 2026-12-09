// Sources: documentation.bloomreach.com/loomi-connect/docs/ad-hoc-analytics-queries-tools
// (execute_analytics_eql, customers matching / not exists, parse errors as success: false),
// the Loomi Connect execute_analytics_eql tool reference (clause order rules), and a regex quirk
// observed in a real project query (alternation silently matched 0). Not re-run for this lesson;
// result numbers are the fictional shop's. Docs only, so no "verified" pill.
(() => {
  const Q = '#3f6f9a', OK = '#3f8f5a', BAD = '#c2412d', PARSE = '#7a5aa6';

  function qStep(o) {
    const bad = o.tone === 'bad', warn = o.tone === 'warn';
    return {
      label: o.label, tag: o.tag, title: o.title, body: o.body, callouts: o.callouts, changed: o.changed, learned: o.learned, chips: o.chips,
      nodes: {
        ask: { sub: o.ask },
        parser: { tone: bad ? 'bad' : '', badge: bad ? 'error' : 'parsed', badgeTone: bad ? 'bad' : 'ok' },
        result: { sub: o.result, tone: bad ? 'ghost' : warn ? 'warn' : '', badge: o.badge, badgeTone: bad || warn ? 'bad' : 'ok' },
      },
      cards: [
        { id: 'q', x: 250, y: 370, w: 320, title: o.tag === 'Problem' ? 'Query (broken)' : 'Query', code: o.code, tone: bad || warn ? 'bad' : 'ok' },
        { id: 'out', x: 780, y: 370, w: 300, title: o.outTitle, lines: o.out, tone: bad || warn ? 'bad' : 'ok' },
      ],
      edges: [
        { from: 'ask', to: 'parser', color: Q },
        { from: 'q', to: 'parser', color: PARSE },
        bad ? { from: 'parser', to: 'out', color: BAD, label: 'success: false' } : { from: 'parser', to: 'result', color: warn ? BAD : OK, label: o.edge || 'rows' },
      ],
    };
  }

  LESSONS['eql'] = {
    title: 'EQL and Its Quirks',
    summary: 'Ask shop.example\'s data questions in EQL through Loomi Connect, and learn the clause-order rules and silent zeros that trip up almost every first query.',
    minutes: 10, level: 'Intermediate',
    learn: [
      'EQL runs select reports and funnels',
      'Clause order inside by: grouping, format, with null',
      'where takes only and; customers matching takes full logic',
      'Funnels: end, and in last before within',
      'Timestamp breakdowns and UTC',
      'Silent zeros from regex',
    ],
    legend: [[Q, 'question'], [PARSE, 'query'], [OK, 'result'], [BAD, 'error / wrong result']],
    nodes: {
      ask: { x: 150, y: 120, kind: 'device', icon: '💬', label: 'Question' },
      parser: { x: 500, y: 120, kind: 'engine', icon: '⚙️', label: 'EQL' },
      result: { x: 850, y: 120, kind: 'profile', icon: '📊', label: 'Result' },
    },
    steps: [
      qStep({
        label: 'First query', tag: 'Setup', title: 'One line instead of a report',
        body: `<p>Maya's shop has connected Loomi Connect. Its <code>execute_analytics_eql</code> tool runs <b>EQL</b>, a text syntax for analytics.</p>
          <p><code>select count customers by customer.country</code> is the same as building that report in the UI. A query must be a <b><code>select</code> report or a <code>funnel</code></b>. Nothing is saved in the project.</p>`,
        callouts: [{ type: 'good', text: 'Parse errors don\'t throw. They come back as <code>success: false</code> with the parser\'s message in <code>error</code>.' }],
        ask: 'Customers per country?', code: 'select count customers\n  by customer.country',
        result: 'DE · AT · CH', badge: '3 rows', outTitle: 'Rows', out: ['DE 4,120', 'AT 1,380', 'CH 960'],
        chips: [{ label: 'Parses', value: 'yes', tone: 'ok' }, { label: 'Type', value: 'report' }, { label: 'Rows', value: '3', tone: 'ok' }, { label: 'Trap', value: '—' }],
        learned: 1,
      }),
      qStep({
        label: 'Top 10', tag: 'Problem', title: 'Top 10 countries by revenue',
        body: `<p>Next: revenue by country, top 10 only. Adding <code>top 10</code> after the attribute looks natural.</p>
          <p>It's a <b>parse error</b>. EQL wants the keyword <code>grouping</code> in front of <code>top N</code>.</p>`,
        tone: 'bad', ask: 'Top 10 countries by revenue', code: 'select sum event purchase.revenue\n  by event purchase.country top 10',
        result: 'nothing', badge: 'no rows', outTitle: 'Response', out: ['success: false', 'parse error'],
        changed: [['-', '<code>top 10</code> without <code>grouping</code>']],
        chips: [{ label: 'Parses', value: 'no', tone: 'bad' }, { label: 'Type', value: '—' }, { label: 'Rows', value: '0', tone: 'bad' }, { label: 'Trap', value: 'missing grouping', tone: 'bad' }],
        learned: 1,
      }),
      qStep({
        label: 'grouping', tag: 'Solution', title: 'grouping top 10, in the right place',
        body: `<p>Write <code>grouping top 10</code> after the attribute. Inside a <code>by</code> clause the order is fixed: <b>attribute, then <code>grouping</code>, then <code>format</code>, then <code>with null</code></b>. <code>format</code> before <code>grouping</code> is a parse error.</p>
          <p>The metric's event type must match the breakdown's: <code>purchase</code> revenue by <code>purchase</code> country.</p>`,
        callouts: [
          { type: 'key', text: 'Always add <code>grouping top N</code> or a narrow date filter. Unbounded breakdowns can return thousands of rows.' },
          { type: 'good', text: 'More dimensions are more <code>by</code> clauses, never commas: <code>by row X by column Y</code> is a cross-tab.' },
        ],
        ask: 'Top 10 countries by revenue', code: 'select sum event purchase.revenue\n  by event purchase.country\n  grouping top 10',
        result: 'DE · AT · CH …', badge: '10 rows', outTitle: 'Rows', out: ['DE €412,300', 'AT €98,700', 'CH €77,400', '…'],
        changed: [['+', '<code>grouping top 10</code>']],
        chips: [{ label: 'Parses', value: 'yes', tone: 'ok' }, { label: 'Type', value: 'report' }, { label: 'Rows', value: '10', tone: 'ok' }, { label: 'Trap', value: 'fixed', tone: 'ok' }],
        learned: 2,
      }),
      qStep({
        label: 'where … or', tag: 'Problem', title: 'Buyers from Germany or Austria',
        body: `<p>Which customers bought with a German or Austrian billing country? The filter goes in a <code>where</code> on the purchase event, joined with <code>or</code>.</p>
          <p>Backend error. <b><code>where</code> only accepts conditions joined with <code>and</code></b>. <code>or</code>, <code>not</code> and a second <code>where</code> all fail.</p>`,
        tone: 'bad', ask: 'Customers who bought in DE or AT', code: 'select count customers by customer.country\n  customers matching exists[event purchase\n  where .country = "DE" or .country = "AT"]',
        result: 'nothing', badge: 'no rows', outTitle: 'Response', out: ['success: false', 'backend error: or inside where'],
        changed: [['-', '<code>or</code> inside <code>where</code>']],
        chips: [{ label: 'Parses', value: 'no', tone: 'bad' }, { label: 'Type', value: '—' }, { label: 'Rows', value: '0', tone: 'bad' }, { label: 'Trap', value: 'or in where', tone: 'bad' }],
        learned: 2,
      }),
      qStep({
        label: 'matching', tag: 'Solution', title: 'Move the logic up to customers matching',
        body: `<p><code>customers matching</code> supports <b>full boolean logic</b>: <code>and</code>, <code>or</code>, <code>not</code>, <code>xor</code>. Use two <code>exists[…]</code> blocks and join them there.</p>
          <p><code>customers matching</code> must come <b>after</b> the <code>by</code> clause. Inside <code>where</code>, use the <code>.property</code> shorthand.</p>`,
        callouts: [
          { type: 'good', text: '<code>is in</code> also works, but only with <b>at least two string literals</b>: <code>is in ["DE", "AT"]</code>, not <code>is in [1, 2]</code> or <code>is in ["DE"]</code>.' },
          { type: 'watch', text: 'Absence: <code>not exists[event X]</code> works in <code>customers matching</code>. Inside <code>where</code>, write <code>count[…] = 0</code> instead.' },
        ],
        ask: 'Customers who bought in DE or AT', code: 'select count customers by customer.country\n  customers matching\n  exists[event purchase where .country = "DE"]\n  or exists[event purchase where .country = "AT"]',
        result: 'DE · AT', badge: '2 rows', outTitle: 'Rows', out: ['DE 3,310', 'AT 1,020'],
        changed: [['~', '<code>or</code> moved from <code>where</code> to <code>customers matching</code>']],
        chips: [{ label: 'Parses', value: 'yes', tone: 'ok' }, { label: 'Type', value: 'report' }, { label: 'Rows', value: '2', tone: 'ok' }, { label: 'Logic', value: 'and/or/not', tone: 'ok' }],
        learned: 3,
      }),
      qStep({
        label: 'Funnel', tag: 'Problem', title: 'Session to purchase within 7 days',
        body: `<p>Conversion: how many sessions led to a purchase within 7 days, over the last 90 days?</p>
          <p>Two mistakes, both parse errors: the funnel has <b>no trailing <code>end</code></b>, and <code>within</code> comes <b>before</b> <code>in last</code>.</p>`,
        tone: 'bad', ask: 'Session → purchase in 7 days', code: 'funnel session_start followed by purchase\n  within 7 days in last 90 days',
        result: 'nothing', badge: 'no rows', outTitle: 'Response', out: ['success: false', 'parse error'],
        changed: [['-', 'No <code>end</code>'], ['-', '<code>within</code> before <code>in last</code>']],
        chips: [{ label: 'Parses', value: 'no', tone: 'bad' }, { label: 'Type', value: 'funnel' }, { label: 'Steps', value: '0', tone: 'bad' }, { label: 'Trap', value: 'end + order', tone: 'bad' }],
        learned: 3,
      }),
      qStep({
        label: 'end', tag: 'Solution', title: 'in last, then within, then end',
        body: `<p>Top-level funnels end with <code>end</code>, and <b><code>in last</code> must come before <code>within</code></b>.</p>
          <p>To filter customers by a funnel, don't add <code>customers matching</code> to a top-level funnel (parse error). Use the inline form in a <code>select</code>: <code>customers matching funnel(session_start followed by purchase)</code>, which takes <b>no</b> <code>end</code>.</p>`,
        ask: 'Session → purchase in 7 days', code: 'funnel session_start followed by purchase\n  in last 90 days within 7 days end',
        result: '12,400 → 1,860', badge: '15%', outTitle: 'Funnel', out: ['session_start 12,400', 'purchase 1,860 (15%)'], edge: 'steps',
        changed: [['+', 'Trailing <code>end</code>'], ['~', '<code>in last</code> before <code>within</code>']],
        chips: [{ label: 'Parses', value: 'yes', tone: 'ok' }, { label: 'Type', value: 'funnel' }, { label: 'Steps', value: '2', tone: 'ok' }, { label: 'Conversion', value: '15%', tone: 'ok' }],
        learned: 4,
      }),
      qStep({
        label: '.timestamp', tag: 'Problem', title: 'Purchases per day: all zeros',
        body: `<p>Purchases per day. <code>by event purchase.timestamp</code> parses fine, returns <code>success: true</code>, and <b>zero rows</b>.</p>
          <p>The dotted form looks up a <b>property literally named <code>timestamp</code></b>, which doesn't exist. No error tells you.</p>`,
        tone: 'warn', ask: 'Purchases per day', code: 'select count event purchase\n  by event purchase.timestamp\n  format year month day',
        result: 'empty', badge: '0 rows', outTitle: 'Rows', out: ['success: true', '(no rows)'], edge: '0 rows',
        changed: [['-', '<code>.timestamp</code> reads a property that doesn\'t exist']],
        chips: [{ label: 'Parses', value: 'yes', tone: 'ok' }, { label: 'Type', value: 'report' }, { label: 'Rows', value: '0', tone: 'bad' }, { label: 'Trap', value: 'silent zero', tone: 'bad' }],
        learned: 4,
      }),
      qStep({
        label: 'timestamp', tag: 'Solution', title: 'Drop the dot',
        body: `<p>Write <code>by event purchase timestamp format year month day</code>, with a space, not a dot. The breakdown stays scoped to <code>purchase</code>.</p>
          <p><code>by row any event timestamp …</code> mixes <b>all</b> event types; use it only if you mean that.</p>`,
        callouts: [{ type: 'watch', text: 'ISO datetimes without a timezone, like <code>since 2026-08-14T09:30</code>, are read as <b>UTC</b>, whatever the project\'s reporting timezone. Add <code>Z</code> to make it explicit, or use <code>in last 3 hours</code>.' }],
        ask: 'Purchases per day', code: 'select count event purchase\n  by event purchase timestamp\n  format year month day',
        result: 'one row per day', badge: 'rows', outTitle: 'Rows', out: ['2026-12-07 412', '2026-12-08 389', '…'],
        changed: [['~', '<code>purchase.timestamp</code> → <code>purchase timestamp</code>']],
        chips: [{ label: 'Parses', value: 'yes', tone: 'ok' }, { label: 'Type', value: 'report' }, { label: 'Rows', value: 'per day', tone: 'ok' }, { label: 'Timezone', value: 'UTC unless Z', tone: 'warn' }],
        learned: 5,
      }),
      qStep({
        label: 'Regex', tag: 'Problem', title: 'Zero broken phone numbers?',
        body: `<p>Last check: phone numbers with a doubled country code. A regex with <b>alternation</b> returns <b>0</b>, and it looks like good news.</p>
          <p>In a real project the same shape (alternation, or an optional <code>\\+?</code>) silently matched 0, while <b>one plain pattern per case</b> found thousands. <code>does not match regex</code> is a parse error; write <code>not (… matches regex "…")</code>.</p>`,
        callouts: [
          { type: 'key', text: 'Treat a 0 from a regex with <code>|</code>, <code>?</code> or groups as unverified. Re-check with a plain pattern or <code>starts with</code> before you report it.' },
        ],
        tone: 'warn', ask: 'Doubled +49 prefix?', code: 'select count customers by customer.country\n  customers matching\n  customer.phone matches regex "^\\+49\\+?49"',
        result: '0 (suspicious)', badge: '0', outTitle: 'Plain re-check', out: ['customer.phone starts with "+4949"', '→ 1,240 customers'], edge: '0 rows',
        changed: [['-', 'Regex with <code>\\+?</code> returned 0'], ['+', 'Plain <code>starts with</code> check: 1,240']],
        chips: [{ label: 'Parses', value: 'yes', tone: 'ok' }, { label: 'Regex result', value: '0', tone: 'bad' }, { label: 'Plain check', value: '1,240', tone: 'warn' }, { label: 'Trap', value: 'silent zero', tone: 'bad' }],
        learned: 6,
      }),
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>EQL runs <b><code>select</code> reports and <code>funnel</code>s</b>. Parse errors come back as <code>success: false</code>.</li>
            <li>In a <code>by</code> clause: attribute, <code>grouping top N</code>, <code>format</code>, <code>with null</code>. <code>customers matching</code> goes after <code>by</code>.</li>
            <li><code>where</code> takes only <code>and</code>. Put <code>or</code> / <code>not</code> / <code>not exists</code> in <code>customers matching</code>.</li>
            <li>Funnels: <code>in last</code> before <code>within</code>, then <code>end</code>. Inline <code>funnel(…)</code> has no <code>end</code>.</li>
            <li>Break down by <code>event X timestamp</code>, not <code>X.timestamp</code>. Datetimes without <code>Z</code> are UTC.</li>
            <li>A <b>zero</b> from a fancy regex is unverified until a plain pattern agrees.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Quote hyphenated properties: <code>."user-agent"</code>. Unquoted, the hyphen is read as subtraction.' }],
        chips: [{ label: 'Queries', value: '5 fixed', tone: 'ok' }, { label: 'Parse errors', value: '0', tone: 'ok' }, { label: 'Silent zeros', value: 'checked', tone: 'ok' }, { label: 'Timezone', value: 'Z', tone: 'ok' }],
        nodes: { ask: { sub: '5 questions' }, parser: { badge: 'parsed', badgeTone: 'ok' }, result: { sub: 'reports + funnel', badge: 'verified', badgeTone: 'ok' } },
        edges: [{ from: 'ask', to: 'parser', color: Q }, { from: 'parser', to: 'result', color: OK }],
        learned: 6,
      },
    ],
  };
})();

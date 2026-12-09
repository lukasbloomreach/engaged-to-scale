// Sources: documentation.bloomreach.com/engagement/docs/filters ("Date and time processing":
// from_timestamp, to_timestamp; round, int, float, format).
// Every template card ('tpl') and its output/error ('out') was rendered on the real Bloomreach email
// preview on 2026-12-09 and is quoted verbatim, as are the snippets marked "rendered" in callouts.
// The event.total_price types (450 as a number, "2800.00" as a string) come from two real purchase
// events in the test project.
(() => {
  const step = o => {
    const s = jinjaStep(o);
    s.chips = o.chips;
    return s;
  };
  const chips = (shown, type, tz, trap) => [
    { label: 'Maya sees', value: shown[0], tone: shown[1] },
    { label: 'Value type', value: type[0], tone: type[1] },
    { label: 'Timezone', value: tz[0], tone: tz[1] },
    { label: 'Trap', value: trap[0], tone: trap[1] },
  ];

  LESSONS['jinja-dates-numbers'] = {
    title: 'Dates and Numbers',
    summary: 'Turn Maya\'s order timestamp into a readable date and delivery estimate, and her order total into a price you can compare, round and format.',
    minutes: 10, level: 'Beginner',
    verified: 'Every template rendered on the real Bloomreach email preview on 2026-12-09',
    learn: [
      'Timestamps are seconds since 1970 (UTC)',
      'Formatting dates with from_timestamp',
      'No timezone on from_timestamp; to_timestamp has one',
      'Numbers stored as strings: | int and | float',
      'Date maths in seconds',
      'round returns a float; thousands separators',
    ],
    legend: [[J.TPL, 'template'], [J.DATA, 'order data'], [J.OUT, 'rendered output'], [J.ERR, 'error']],
    nodes: {
      data: { x: 500, y: 95, kind: 'profile', icon: '🛒', label: "Maya's order" },
      engine: { x: 500, y: 300, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja', sub: 'sandboxed fork' },
    },
    steps: [
      step({
        label: 'Raw number', tag: 'Setup', title: 'The order date is a number',
        body: `<p>Maya ordered a lamp from <code>shop.example</code>. Her confirmation email should say when she ordered and when it arrives.</p>
          <p>Dates in Bloomreach are <b>Unix timestamps</b>: seconds since 1 January 1970, in UTC. Printed as is, it means nothing to Maya.</p>`,
        callouts: [{ type: 'good', text: '<code>{{ time }}</code> is "now" in the same format, with decimals. Rendered: <code>1796815655.9792385</code>. There\'s no <code>now()</code> or <code>datetime</code>.' }],
        data: 'ordered_at: 1796143500', code: '{% set ordered_at = 1796143500 %}\n{{ ordered_at }}', out: '1796143500', outTone: 'bad',
        chips: chips(['1796143500', 'bad'], ['number', ''], ['UTC', ''], ['unreadable', 'warn']), learned: 1,
      }),
      step({
        label: 'Default', tag: 'Problem', title: 'from_timestamp without a format',
        body: `<p>The <code>from_timestamp</code> filter turns the number into a date. Without a format it prints the full date, time and UTC offset.</p>
          <p>Correct, but <b>not something you put in an email</b>.</p>`,
        callouts: [{ type: 'good', text: 'Without a format the result is a date object: <code>.year</code>, <code>.hour</code> and <code>.weekday()</code> work on it.' }],
        changed: [['+', '<code>| from_timestamp</code>']],
        data: 'ordered_at: 1796143500', code: '{% set ordered_at = 1796143500 %}\n{{ ordered_at | from_timestamp }}', out: '2026-12-01 16:45:00+00:00', outTone: 'bad',
        chips: chips(['…16:45:00+00:00', 'warn'], ['date', ''], ['UTC', ''], ['raw format', 'warn']), learned: 1,
      }),
      step({
        label: 'Format', tag: 'Solution', title: 'Give it a format string',
        body: `<p>Pass a format string with Python-style codes: <code>%d</code> day, <code>%m</code> month, <code>%Y</code> year, <code>%H:%M</code> time.</p>
          <p>There are two presets too: <code>"EU"</code> → <code>01-12-2026, 16:45</code> and <code>"US"</code> → <code>12/01/2026, 04:45 PM</code>.</p>`,
        callouts: [{ type: 'watch', text: 'Day and month names are English only: <code>"%A, %d %B %Y"</code> → <code>Tuesday, 01 December 2026</code> (rendered). For other languages, map the number to a name yourself.' }],
        changed: [['~', '<code>from_timestamp("%d.%m.%Y %H:%M")</code>']],
        data: 'ordered_at: 1796143500', code: '{% set ordered_at = 1796143500 %}\n{{ ordered_at | from_timestamp("%d.%m.%Y %H:%M") }}', out: '01.12.2026 16:45',
        chips: chips(['01.12.2026 16:45', 'ok'], ['text', ''], ['UTC', 'warn'], ['which zone?', 'warn']), learned: 2,
      }),
      step({
        label: 'Timezone', tag: 'Problem', title: 'Maya ordered at 17:45, not 16:45',
        body: `<p>Maya lives in Berlin. She ordered at 17:45 her time, but the email says <b>16:45</b>, because the output is UTC.</p>
          <p>You try passing a timezone. <b><code>from_timestamp</code> has no timezone argument</b>, positional or <code>timezone=</code>. Both are render errors.</p>`,
        callouts: [
          { type: 'good', text: 'The opposite direction does take one. <code>to_timestamp(fmt, timezone="Europe/Berlin")</code> parses a local time: <code>"2026-12-01 10:00"</code> gives <code>1796119200.0</code> as UTC and <code>1796115600.0</code> as Berlin time (rendered).' },
          { type: 'key', text: 'Show dates without a time, or say the time is UTC. A fixed "+1 hour" breaks when daylight saving time changes.' },
        ],
        changed: [['+', '<code>"Europe/Berlin"</code> argument'], ['-', 'Render error']],
        data: 'ordered_at: 1796143500', code: '{% set ordered_at = 1796143500 %}\n{{ ordered_at | from_timestamp("%H:%M", "Europe/Berlin") }}',
        error: 'jinja_filter_from_timestamp() takes from 1 to 2 positional arguments but 3 were given',
        chips: chips(['error', 'bad'], ['—', ''], ['not supported', 'bad'], ['no tz arg', 'bad']), learned: 3,
      }),
      step({
        label: 'String epoch', tag: 'Problem', title: 'An imported date renders as nothing',
        body: `<p>Some orders come from an import, where <code>ordered_at</code> arrived as text: <code>"1796143500"</code>.</p>
          <p><code>from_timestamp</code> on a <b>string</b> gives an <b>empty result</b>. No error, just a blank where the date should be.</p>`,
        callouts: [{ type: 'watch', text: 'The brackets in the template are only there to make the blank visible. In a real email you\'d see "Ordered on ." and nothing else.' }],
        changed: [['~', '<code>ordered_at</code> is now a string'], ['-', 'Date renders empty']],
        data: 'ordered_at: "1796143500"', code: '{% set ordered_at = "1796143500" %}\n[{{ ordered_at | from_timestamp("%d.%m.%Y") }}]', out: '[]', outTone: 'bad',
        chips: chips(['(blank)', 'bad'], ['string', 'bad'], ['UTC', ''], ['silent blank', 'bad']), learned: 3,
      }),
      step({
        label: '| int', tag: 'Solution', title: 'Convert to a number first',
        body: `<p>Add <code>| int</code> before <code>from_timestamp</code>. Now it's a number again, and the date comes back.</p>
          <p>When you aren't sure how a value was stored, <b>convert it before you use it</b>. <code>| int</code> on a value that is already a number does no harm.</p>`,
        changed: [['+', '<code>| int</code>']],
        data: 'ordered_at: "1796143500"', code: '{% set ordered_at = "1796143500" %}\n[{{ ordered_at | int | from_timestamp("%d.%m.%Y") }}]', out: '[01.12.2026]',
        chips: chips(['01.12.2026', 'ok'], ['string → int', 'ok'], ['UTC', ''], ['solved', 'ok']), learned: 4,
      }),
      step({
        label: 'Delivery', tag: 'Solution', title: '"Arrives by" is plain arithmetic',
        body: `<p>Delivery takes 3 days. Timestamps are seconds, so add <b>86400 seconds per day</b>, then format.</p>
          <p>The same works the other way: <code>((time - ordered_at) / 86400) | int</code> gives the days since the order.</p>`,
        callouts: [{ type: 'watch', text: 'Wrap the sum in brackets. Without them the filter runs on <code>86400</code> first, and <code>ordered_at + 86400 | from_timestamp("%d.%m.")</code> fails with <code>Numeric operator + is allowed on numbers only.</code> (rendered).' }],
        changed: [['+', '<code>ordered_at + 86400 * 3</code>']],
        data: 'ordered_at: 1796143500', code: '{% set ordered_at = 1796143500 %}\nArrives by {{ (ordered_at + 86400 * 3)\n  | from_timestamp("%A, %d.%m.") }}', out: 'Arrives by Friday, 04.12.',
        chips: chips(['Friday, 04.12.', 'ok'], ['number', ''], ['UTC', ''], ['none', 'ok']), learned: 5,
      }),
      step({
        label: 'Price string', tag: 'Problem', title: '"Free shipping over 50 EUR" crashes',
        body: `<p>Orders over 50 EUR ship free. The order total is <code>"59.90"</code>, and <code>price &gt; 50</code> is a <b>render error</b>: you can't compare text with a number.</p>
          <p>Whether an event property is text or a number depends on <b>how it was tracked</b>.</p>`,
        callouts: [
          { type: 'live', text: 'In the test project, one <code>purchase</code> event had <code>total_price</code> as the number <code>450</code>, another as the string <code>"2800.00"</code>. Same property, two types.' },
          { type: 'watch', text: 'It isn\'t consistent: maths on the string works. <code>"59.90" * 2</code> → <code>119.8</code> (rendered). Only the comparison fails.' },
        ],
        changed: [['+', '<code>{% if price &gt; 50 %}</code>'], ['-', 'Render error']],
        data: 'total_price: "59.90"', code: '{% set price = "59.90" %}\n{% if price > 50 %}Free shipping{% endif %}',
        error: "'>' not supported between instances of 'str' and 'int'",
        chips: chips(['error', 'bad'], ['string', 'bad'], ['—', ''], ['str vs int', 'bad']), learned: 5,
      }),
      step({
        label: '| float, round', tag: 'Solution', title: 'Convert with | float, round to points',
        body: `<p><code>price | float</code> turns the text into a number, and the comparison works.</p>
          <p>Maya also gets 1 point per euro. <code>round</code> returns a <b>float</b>, so <code>60.0</code>. Add <code>| int</code> to get <code>60</code>.</p>`,
        callouts: [{ type: 'watch', text: 'Thousands separators break conversion: <code>"1,234" | int</code> → <code>0</code>. Use <code>replace(",", "")</code> first: <code>1234</code> (both rendered).' }],
        changed: [['+', '<code>| float</code>'], ['+', '<code>| round | int</code>']],
        data: 'total_price: "59.90"', code: '{% set price = "59.90" %}\n{% if price | float > 50 %}Free shipping{% endif %}<br>\nPoints: {{ price | float | round }}<br>\nPoints: {{ price | float | round | int }}',
        out: 'Free shipping\nPoints: 60.0\nPoints: 60',
        chips: chips(['Free shipping', 'ok'], ['float → int', 'ok'], ['—', ''], ['60.0 vs 60', 'warn']), learned: 5,
      }),
      step({
        label: 'Thousands', tag: 'Solution', title: '1,234.50 needs a macro',
        body: `<p>For large amounts you want a thousands separator. <code>"%,.2f"</code> isn't supported (see "Why Your Email Says Hi ,"), and there's no number-format filter.</p>
          <p>This macro formats with two decimals, splits the whole part into groups of three with <code>{% append %}</code>, and joins them with commas.</p>`,
        callouts: [{ type: 'watch', text: 'Positive numbers only. Add a branch for the minus sign if you need negatives.' }],
        changed: [['+', 'Macro <code>th()</code>']],
        data: 'amounts', code: '{% macro th(v) %}{% set s = "%.2f" | format(v) %}{% set i = s[:-3] %}{% set g = [] %}{% for k in range(i | length, 0, -3) %}{% append i[(k - 3 if k > 3 else 0):k] to g %}{% endfor %}{{ g | reverse | join(",") }}.{{ s[-2:] }}{% endmacro %}\n{{ th(1234567.891) }}<br>\n{{ th(1234.5) }}<br>\n{{ th(59.9) }}',
        out: '1,234,567.89\n1,234.50\n59.90',
        chips: chips(['1,234.50', 'ok'], ['number', ''], ['—', ''], ['positive only', 'warn']), learned: 6,
      }),
      step({
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Dates are <b>seconds since 1970, UTC</b>. <code>time</code> is now.</li>
            <li><code>from_timestamp("%d.%m.%Y")</code>, or the <code>"EU"</code> / <code>"US"</code> presets. Names are English only.</li>
            <li><code>from_timestamp</code> has <b>no timezone</b> argument. <code>to_timestamp(…, timezone=…)</code> does.</li>
            <li>Strings in, convert first: <code>| int</code> for timestamps, <code>| float</code> for prices. Strip commas.</li>
            <li>Date maths: <code>(ts + 86400 * days)</code>, brackets before the filter.</li>
            <li><code>round</code> gives a float: <code>| round | int</code>. Thousands need a macro.</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'Never trust the type of a stored value. Convert it, then format it.' }],
        data: 'ordered_at: "1796143500"<br>total_price: "59.90"',
        code: '{% set ordered_at = "1796143500" | int %}\n{% set price = "59.90" %}\nOrdered {{ ordered_at | from_timestamp("%d.%m.%Y") }}<br>\nArrives by {{ (ordered_at + 86400 * 3)\n  | from_timestamp("%A, %d.%m.") }}<br>\n{% if price | float >= 50 %}Free shipping{% endif %}<br>\nPoints: {{ price | float | round | int }}',
        out: 'Ordered 01.12.2026\nArrives by Friday, 04.12.\nFree shipping\nPoints: 60',
        chips: chips(['all correct', 'ok'], ['converted', 'ok'], ['UTC, date only', 'ok'], ['none', 'ok']), learned: 6,
      }),
    ],
  };
})();

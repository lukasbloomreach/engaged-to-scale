// Every template and output in this lesson was rendered through the real email preview endpoint
// on 2026-12-09. Error messages are copied verbatim.
const J = { TPL: '#7a5aa6', DATA: '#3f6f9a', OUT: '#3f8f5a', ERR: '#c2412d' };

function jinjaStep(o) {
  const ok = !o.error;
  return {
    label: o.label, tag: o.tag, title: o.title, body: o.body, callouts: o.callouts, changed: o.changed, learned: o.learned,
    chips: [
      { label: 'Compiles', value: o.compileError ? 'no' : 'yes', tone: o.compileError ? 'bad' : 'ok' },
      { label: 'Renders', value: ok ? 'yes' : 'no', tone: ok ? 'ok' : 'bad' },
      { label: 'Output', value: o.chipOut, tone: o.outTone || (ok ? 'ok' : 'bad') },
      { label: 'Affected', value: o.affected, tone: o.affectedTone || '' },
    ],
    nodes: {
      data: { sub: o.data || 'first_name: Maya' },
      engine: { tone: ok ? '' : 'bad', badge: o.compileError ? 'compile error' : o.error ? 'render error' : 'rendered', badgeTone: ok ? 'ok' : 'bad' },
    },
    cards: [
      { id: 'tpl', x: 165, y: 300, w: 290, title: 'Email template', code: o.code },
      { id: 'out', x: 860, y: 300, w: 240, title: ok ? 'What Maya sees' : 'Bloomreach says', code: o.error || o.out, tone: ok ? (o.outTone === 'bad' ? 'bad' : 'ok') : 'bad' },
    ],
    edges: [
      { from: 'tpl', to: 'engine', color: J.TPL },
      { from: 'data', to: 'engine', color: J.DATA, label: 'customer.*' },
      ...(o.compileError ? [] : [{ from: 'engine', to: 'out', color: ok ? J.OUT : J.ERR }]),
    ],
  };
}

LESSONS['jinja-sandbox'] = {
  title: 'Why Your Email Says "Hi ,"',
  summary: 'Build a welcome email step by step and meet the traps of Bloomreach Jinja: silent blanks, empty strings, and the sandbox rules that stock Jinja2 doesn\'t have.',
  minutes: 11, level: 'Beginner',
  verified: 'Every template rendered on the real Bloomreach email preview on 2026-12-09',
  learn: [
    'Missing attributes render as nothing, silently',
    'default() and the empty-string trap',
    'Why + fails on strings',
    'Compile errors vs render errors',
    'Container keys must be literals',
    'Number formatting without commas',
  ],
  legend: [[J.TPL, 'template'], [J.DATA, 'profile data'], [J.OUT, 'rendered output'], [J.ERR, 'error']],
  nodes: {
    data: { x: 500, y: 95, kind: 'profile', icon: '👤', label: 'Customer profile' },
    engine: { x: 500, y: 300, kind: 'engine', icon: '⚙️', label: 'Bloomreach Jinja', sub: 'sandboxed fork' },
  },
  steps: [
    jinjaStep({
      label: 'The brief', tag: 'Setup', title: 'A welcome email for every new sign-up',
      body: `<p>You're writing the welcome email for new sign-ups, like Maya from the last lesson. It starts with her name.</p>
        <p>The template reads <code>customer.first_name</code> from the profile. Bloomreach renders it once per recipient, at send time.</p>`,
      callouts: [{ type: 'key', text: 'Bloomreach Jinja looks like Jinja2, but it is a <b>sandboxed fork</b>. Several things that work in stock Jinja2 fail here, and some fail silently.' }],
      code: 'Hi {{ customer.first_name }},', out: 'Hi Maya,', chipOut: 'Hi Maya,', affected: '—', learned: 0,
    }),
    jinjaStep({
      label: 'Missing name', tag: 'Problem', title: 'No first name? No error either',
      body: `<p>A third of your sign-ups only gave an email address. Their profiles have no <code>first_name</code>.</p>
        <p>Bloomreach doesn't complain. A missing customer attribute renders as <b>nothing</b>, and the email goes out as <b>"Hi ,"</b>.</p>`,
      callouts: [{ type: 'watch', text: 'Previewing with your own profile, which has a name, hides this. Always preview with a profile that is missing the attribute.' }],
      changed: [['-', '"Hi ," for every profile without first_name']],
      data: 'first_name: (missing)', code: 'Hi {{ customer.first_name }},', out: 'Hi ,', outTone: 'bad', chipOut: 'Hi ,', affected: 'no first_name', affectedTone: 'bad', learned: 1,
    }),
    jinjaStep({
      label: 'default()', tag: 'Solution', title: 'Add a fallback with default()',
      body: `<p>The <code>default</code> filter gives a fallback when the attribute is missing.</p>`,
      changed: [['+', '<code>| default("there")</code>'], ['~', '"Hi ," → "Hi there,"']],
      data: 'first_name: (missing)', code: 'Hi {{ customer.first_name | default("there") }},', out: 'Hi there,', chipOut: 'Hi there,', affected: '—', learned: 1,
    }),
    jinjaStep({
      label: 'Empty string', tag: 'Problem', title: '…but it\'s back for some customers',
      body: `<p>Some profiles do have <code>first_name</code>, but it's an <b>empty string</b>: an import with an empty column, or a scenario that wrote <code>""</code>.</p>
        <p><code>default()</code> only replaces <b>missing</b> values. An empty string isn't missing, so it renders as is.</p>
        <p>Fix: pass <code>true</code> as the second argument. Then <code>default</code> also replaces empty and falsy values.</p>`,
      callouts: [{ type: 'good', text: '<code>{{ "" | default("there") }}</code> → <code>Hi ,</code> and <code>{{ "" | default("there", true) }}</code> → <code>Hi there,</code>. Both verified.' }],
      changed: [['+', '<code>default("there", true)</code>']],
      data: 'first_name: ""', code: 'Hi {{ customer.first_name | default("there", true) }},', out: 'Hi there,', chipOut: 'Hi there,', affected: '—', learned: 2,
    }),
    jinjaStep({
      label: 'String +', tag: 'Problem', title: 'Building a link with +',
      body: `<p>Next you add a link to the product she viewed. In stock Jinja2 you'd join strings with <code>+</code>.</p>
        <p>In Bloomreach, <code>+</code> is <b>numbers only</b>. The template saves fine, then fails when it renders.</p>`,
      callouts: [{ type: 'watch', text: 'The opposite trap: <code>{{ "10" + 5 }}</code> renders <code>15</code>, because numeric strings are turned into numbers.' }],
      code: '{% set sku = "SKU-42" %}\n{{ "https://shop.example/p/" + sku }}', error: 'Numeric operator + is allowed on numbers only.', chipOut: 'error', affected: 'every recipient', affectedTone: 'bad', learned: 3,
    }),
    jinjaStep({
      label: '~ or join', tag: 'Solution', title: 'Join strings with ~ or join',
      body: `<p>Use the <code>~</code> operator, or build a list and <code>join</code> it. Both render the same link.</p>
        <p><code>{{ ["https://shop.example/p/", sku] | join }}</code></p>`,
      changed: [['~', '<code>+</code> → <code>~</code>']],
      code: '{% set sku = "SKU-42" %}\n{{ "https://shop.example/p/" ~ sku }}', out: 'https://shop.example/p/SKU-42', chipOut: 'link ok', affected: '—', learned: 3,
    }),
    jinjaStep({
      label: 'Typo', tag: 'Problem', title: 'A typo stops the whole template',
      body: `<p>You write <code>first_name</code> instead of <code>customer.first_name</code>. Now the template <b>doesn't compile at all</b>, so nobody gets anything rendered.</p>
        <p>Adding <code>| default(...)</code> doesn't help. An unknown top-level variable is rejected before rendering starts.</p>`,
      callouts: [
        { type: 'key', text: '<b>Compile errors</b> (unknown variable, bad syntax) stop the whole template. <b>Render errors</b> (like <code>+</code> on strings) only show up when it runs with real data.' },
        { type: 'good', text: 'A <code>{# DEBUG: {{ x }} #}</code> comment renders nothing, so it can\'t be used to inspect a value. Use a hidden <code>&lt;span&gt;</code> while testing.' },
      ],
      compileError: true, code: 'Hi {{ first_name | default("there") }},', error: 'Variables are possibly undefined: first_name', chipOut: 'nothing', affected: 'everyone', affectedTone: 'bad', learned: 4,
    }),
    jinjaStep({
      label: 'Aggregate key', tag: 'Problem', title: 'Aggregate IDs can\'t live in a variable',
      body: `<p>To keep things tidy you put an aggregate ID in a variable at the top of the template.</p>
        <p>Bloomreach rejects it. Data containers like <code>aggregates</code> and <code>reports</code> only accept a <b>literal string</b> inside the brackets.</p>
        <p>Fix: write the ID directly, <code>aggregates["6620d0e3…"]</code>.</p>`,
      callouts: [{ type: 'good', text: '<code>catalogs[var]</code> is the exception: a catalog name in a variable works.' }],
      compileError: true, code: '{% set A = "6620d0e3d0c4d70e2d2d9b11" %}\n{{ aggregates[A] }}', error: 'Container aggregates can only be accessed with constant string keys', chipOut: 'nothing', affected: 'everyone', affectedTone: 'bad', learned: 5,
    }),
    jinjaStep({
      label: 'Price format', tag: 'Problem', title: 'Formatting 1,234.50',
      body: `<p>Last, a voucher worth 1234.5 EUR. Python's thousands separator <code>%,.2f</code> isn't supported:</p>
        <p><code>"%.2f" | format(1234.5)</code> works and gives <code>1234.50</code>. For a thousands separator you need a small macro (in the Dates and Numbers lesson).</p>`,
      callouts: [{ type: 'watch', text: 'Going the other way, <code>"1,234" | int</code> gives <code>0</code>, not 1234. Remove separators before converting.' }],
      code: '{{ "%,.2f" | format(1234.5) }} EUR', error: "unsupported format character ',' (0x2c) at index 1", chipOut: 'error', affected: 'every recipient', affectedTone: 'bad', learned: 6,
    }),
    jinjaStep({
      label: 'Recap', tag: 'Recap', title: 'Recap',
      body: `<ul class="recap">
          <li>A missing <code>customer.*</code> attribute renders as <b>nothing</b>, with no error. Preview with incomplete profiles.</li>
          <li><code>default(x)</code> covers missing values. <code>default(x, true)</code> also covers <b>empty strings</b>.</li>
          <li><code>+</code> is numbers only. Use <code>~</code> or <code>| join</code>.</li>
          <li>Unknown top-level variables are <b>compile errors</b> and stop everything.</li>
          <li><code>aggregates[...]</code> and <code>reports[...]</code> need <b>literal</b> keys.</li>
          <li><code>%,.2f</code> isn't supported. Use <code>%.2f</code> or a macro.</li>
        </ul>`,
      callouts: [{ type: 'key', text: 'Don\'t trust stock Jinja2 habits. Render in Bloomreach with a real, incomplete profile before you ship.' }],
      code: '{% set sku = "SKU-42" %}\nHi {{ customer.first_name | default("there", true) }},\n{{ "https://shop.example/p/" ~ sku }}\n{{ "%.2f" | format(1234.5) }} EUR', out: 'Hi there,\nhttps://shop.example/p/SKU-42\n1234.50 EUR', chipOut: 'all good', affected: '—', learned: 6,
    }),
  ],
};

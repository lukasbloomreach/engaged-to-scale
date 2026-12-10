// Sources: documentation.bloomreach.com/engagement/docs/using-template-parameters ([[ ]] syntax, types, defaults,
// JSON params with name/tooltip/category/orderIndex/isJsonParam), /docs/advanced-weblayers-use ({% set %} + [[ ]] in CSS),
// /docs/weblayer-reference (banner event properties, showWebLayer: only Audience and Display apply),
// /docs/personalization (showWebLayer(id, params, noHiding, callback); params readable as {{ params.x }}),
// /docs/weblayer-design (Test tab previews for a specific customer).
// The self.* object and the return { remove } contract come from Bloomreach's standard weblayer template.
// Not rendered: the email preview can't run weblayers. Steps 4 and 6 come from earlier hands-on work in the weblayer
// editor (reused parameter names, Design canvas showing raw Jinja), described in general terms.
(() => {
  const W = { PARAM: '#c98a1b', RENDER: '#7a5aa6', SHOW: '#3f8f5a', TRACK: '#3f6f9a', BAD: '#c2412d' };

  const htmlParam = "[[ {name: 'headline', category: 'Content',\n   orderIndex: '10000', isJsonParam: true}\n   : string | Free shipping over 50 EUR ]]";

  LESSONS['weblayers'] = {
    title: 'Weblayers and [[ ]] Parameters',
    summary: 'Build a free-shipping bar for shop.example and learn how weblayer parameters, previews, the JavaScript lifecycle and tracking differ from email templates.',
    minutes: 10, level: 'Intermediate',
    learn: [
      '[[ ]] parameters vs params. in emails',
      'Parameters in CSS and JavaScript',
      'Reused parameter names keep old values',
      'Design canvas vs the Test tab',
      'self, inPreview and the remove() contract',
      'banner events and showWebLayer() hiding',
    ],
    legend: [[W.PARAM, 'parameter value'], [W.RENDER, 'render'], [W.SHOW, 'shown on page'], [W.TRACK, 'tracked event'], [W.BAD, 'problem']],
    nodes: {
      editor: { x: 150, y: 95, kind: 'device', icon: '🎛️', label: 'Weblayer editor' },
      server: { x: 500, y: 95, kind: 'engine', icon: '⚙️', label: 'Bloomreach', sub: 'fills [[ ]], renders Jinja' },
      page: { x: 850, y: 95, kind: 'device', icon: '🖥️', label: 'shop.example' },
      events: { x: 850, y: 400, kind: 'profile', icon: '📊', label: 'banner events' },
      other: { x: 520, y: 410, kind: 'device', icon: '🪧', label: 'Hero weblayer' },
    },
    steps: [
      {
        label: 'The bar', tag: 'Setup', title: 'A free-shipping bar with an editable headline',
        body: `<p>shop.example wants a bar at the top of every page: "Free shipping over 50 EUR". Marketing should be able to change the text without touching code.</p>
          <p>A weblayer template is <b>HTML, CSS and JavaScript</b>. You mark editable values with <b><code>[[ ]]</code> parameters</b>, right where the value goes. Each one becomes a field in the editor, with the default after the <code>|</code>.</p>`,
        callouts: [{ type: 'good', text: 'Types include <code>string</code>, <code>text</code>, <code>number</code>, <code>color</code>, <code>enum(…)</code>, <code>boolean</code>, <code>image</code> and <code>recommendation</code>. The JSON form adds <code>tooltip</code>, <code>category</code> and <code>orderIndex</code> to group and sort the fields.' }],
        chips: [{ label: 'Editor fields', value: '1', tone: 'ok' }, { label: 'Bar shows', value: 'yes', tone: 'ok' }, { label: 'Tracking', value: 'not yet', tone: 'warn' }, { label: 'Source', value: 'docs' }],
        nodes: { editor: { sub: 'headline' }, server: {}, page: { sub: 'Free shipping over 50 EUR' } },
        cards: [
          { id: 'html', x: 200, y: 340, w: 310, title: 'HTML', code: `<div class="ship-bar">\n  ${htmlParam}\n</div>` },
          { id: 'panel', x: 600, y: 360, w: 240, title: 'Editor › Content', lines: ['headline: Free shipping over 50 EUR'] },
        ],
        edges: [
          { from: 'html', to: 'panel', color: W.PARAM, label: 'becomes a field' },
          { from: 'editor', to: 'server', color: W.PARAM, label: 'headline' },
          { from: 'server', to: 'page', color: W.SHOW, label: 'HTML + CSS + JS' },
        ],
        learned: 0,
      },
      {
        label: 'params.', tag: 'Problem', title: 'The email habit: {{ params.headline }}',
        body: `<p>Tom on the web team builds HTML blocks for emails, where parameters are read as <code>params.headline</code>. He writes the bar the same way.</p>
          <p>The editor shows <b>no field</b>. Editor fields come only from <code>[[ ]]</code> declarations. In a weblayer, <code>params.*</code> holds values that site code passes in when it calls <code>showWebLayer(id, { … })</code>.</p>`,
        callouts: [{ type: 'key', text: '<b>Emails and HTML blocks: <code>params.name</code>. Weblayers: <code>[[ … ]]</code></b>, declared where the value appears.' }],
        changed: [['~', '<code>[[ headline ]]</code> → <code>{{ params.headline }}</code>'], ['-', 'No headline field in the editor']],
        chips: [{ label: 'Editor fields', value: '0', tone: 'bad' }, { label: 'Bar shows', value: 'no headline', tone: 'bad' }, { label: 'Tracking', value: 'not yet', tone: 'warn' }, { label: 'Source', value: 'docs' }],
        nodes: { editor: { sub: '(no fields)', tone: 'bad' }, server: {}, page: { sub: 'headline missing', tone: 'warn' } },
        cards: [
          { id: 'html', x: 200, y: 340, w: 310, title: 'HTML', code: '<div class="ship-bar">\n  {{ params.headline }}\n</div>', tone: 'bad' },
          { id: 'panel', x: 600, y: 360, w: 240, title: 'Editor › Content', lines: ['(empty)'], tone: 'bad' },
        ],
        edges: [{ from: 'server', to: 'page', color: W.BAD, label: 'no value' }],
        learned: 1,
      },
      {
        label: 'CSS & JS', tag: 'Solution', title: 'Parameters in CSS and JavaScript too',
        body: `<p>Back to <code>[[ ]]</code>. The colour and the delay should be editable as well.</p>
          <p>In <b>CSS</b>, put the parameter in a Jinja <code>{% set %}</code> at the top and use <code>{{ }}</code> in the rules. In <b>JavaScript</b>, the value is pasted in as text, so wrap it in quotes and convert it: <code>parseInt(…, 10)</code>.</p>`,
        callouts: [{ type: 'good', text: 'Weblayer HTML, CSS and JavaScript all go through Jinja, so you can personalise them too.' }],
        changed: [['+', 'CSS <code>barBackground</code> (color)'], ['+', 'JS <code>showAfter</code> (number)']],
        chips: [{ label: 'Editor fields', value: '3', tone: 'ok' }, { label: 'Bar shows', value: 'yes', tone: 'ok' }, { label: 'Tracking', value: 'not yet', tone: 'warn' }, { label: 'Source', value: 'docs' }],
        nodes: { editor: { sub: 'headline · barBackground<br>showAfter' }, server: {}, page: { sub: 'green bar, after 0 ms' } },
        cards: [
          { id: 'css', x: 200, y: 278, w: 320, title: 'CSS', code: "{% set barBackground = \"[[ {name: 'barBackground',\n  category: 'Background', orderIndex: '19000',\n  isJsonParam: true} : color | #1f6f4a ]]\" %}\n.ship-bar { background: {{ barBackground }}; }" },
          { id: 'js', x: 200, y: 452, w: 320, title: 'JavaScript', code: "var PARAM_showAfter = parseInt(\"[[ {name: 'showAfter',\n  category: 'Triggering', isJsonParam: true}\n  : number | 0 ]]\", 10);" },
        ],
        edges: [
          { from: 'editor', to: 'server', color: W.PARAM, label: '3 values' },
          { from: 'server', to: 'page', color: W.SHOW },
        ],
        learned: 2,
      },
      {
        label: 'Old colour', tag: 'Problem', title: 'The bar is cyan, not green',
        body: `<p>Tom started from the blank template, then pasted your code over it. Your CSS calls its colour <code>backgroundColor</code>, like the blank template does.</p>
          <p>The bar comes out <b>cyan</b>. A weblayer keeps the <b>stored value</b> of every parameter whose <b>name already exists</b>, and ignores the new default in your code.</p>`,
        callouts: [{ type: 'watch', text: 'Seen in practice: the blank template\'s own <code>backgroundColor</code> (<code>#00b7db</code>) survived a paste of new code. Names like <code>showAfter</code> and <code>trigger</code> exist there too.' }],
        changed: [['~', '<code>barBackground</code> → <code>backgroundColor</code>'], ['-', 'Old value #00b7db wins over #1f6f4a']],
        chips: [{ label: 'Editor fields', value: '3', tone: 'ok' }, { label: 'Bar shows', value: 'cyan', tone: 'bad' }, { label: 'Tracking', value: 'not yet', tone: 'warn' }, { label: 'Colour', value: '#00b7db', tone: 'bad' }],
        nodes: { editor: { sub: 'backgroundColor: #00b7db', badge: 'stored', badgeTone: 'bad' }, server: {}, page: { sub: 'cyan bar', tone: 'bad' } },
        cards: [{ id: 'css', x: 200, y: 340, w: 320, title: 'CSS (pasted)', code: "{% set backgroundColor = \"[[ {name: 'backgroundColor',\n  category: 'Background', orderIndex: '19000',\n  isJsonParam: true} : color | #1f6f4a ]]\" %}", tone: 'bad' }],
        edges: [
          { from: 'editor', to: 'server', color: W.BAD, label: 'old #00b7db' },
          { from: 'server', to: 'page', color: W.BAD },
        ],
        learned: 3,
      },
      {
        label: 'New name', tag: 'Solution', title: 'Give the parameter its own name',
        body: `<p>Rename it to something the template doesn't already have, such as <code>barBackground</code>. A new name has no stored value, so your default <code>#1f6f4a</code> applies.</p>`,
        callouts: [{ type: 'good', text: 'After a rename, the old parameter can still show in the panel. Tell whoever edits the weblayer which field is the live one.' }],
        changed: [['~', '<code>backgroundColor</code> → <code>barBackground</code>'], ['+', 'Default #1f6f4a applies']],
        chips: [{ label: 'Editor fields', value: '3', tone: 'ok' }, { label: 'Bar shows', value: 'green', tone: 'ok' }, { label: 'Tracking', value: 'not yet', tone: 'warn' }, { label: 'Colour', value: '#1f6f4a', tone: 'ok' }],
        nodes: { editor: { sub: 'barBackground: #1f6f4a', badge: 'new name', badgeTone: 'ok' }, server: {}, page: { sub: 'green bar' } },
        cards: [{ id: 'css', x: 200, y: 340, w: 320, title: 'CSS', code: "{% set barBackground = \"[[ {name: 'barBackground',\n  category: 'Background', orderIndex: '19000',\n  isJsonParam: true} : color | #1f6f4a ]]\" %}", tone: 'ok' }],
        edges: [
          { from: 'editor', to: 'server', color: W.PARAM, label: '#1f6f4a' },
          { from: 'server', to: 'page', color: W.SHOW },
        ],
        learned: 3,
      },
      {
        label: 'Raw Jinja', tag: 'Problem', title: 'The preview shows {{ customer.first_name }}',
        body: `<p>Next, the bar greets logged-in customers by name. In the editor's <b>Design</b> canvas, the bar shows the Jinja itself, braces and all.</p>
          <p>That isn't broken. The Design canvas <b>doesn't run Jinja</b>. Open the <b>Test</b> tab and preview for a specific customer, such as Maya, to see the rendered text.</p>`,
        callouts: [
          { type: 'watch', text: 'Don\'t save test code into a weblayer that is already live. Discard the changes instead.' },
          { type: 'good', text: 'An email preview won\'t tell you how weblayer Jinja behaves. Test it in the weblayer\'s own Test tab.' },
        ],
        changed: [['+', '<code>{{ customer.first_name | default("there", true) }}</code>'], ['~', 'Check in Test, not Design']],
        chips: [{ label: 'Editor fields', value: '3', tone: 'ok' }, { label: 'Design canvas', value: 'raw Jinja', tone: 'warn' }, { label: 'Test tab', value: 'rendered', tone: 'ok' }, { label: 'Source', value: 'practice' }],
        nodes: { editor: { label: 'Design canvas', sub: 'shows {{ … }} as text', tone: 'warn' }, server: { badge: 'Test tab', badgeTone: 'ok' }, page: { sub: 'Hi Maya, free shipping…' } },
        cards: [{ id: 'html', x: 200, y: 340, w: 310, title: 'HTML', code: 'Hi {{ customer.first_name | default("there", true) }},\n[[ headline ]]' }],
        edges: [
          { from: 'html', to: 'editor', color: W.BAD, label: 'not rendered', dashed: true, dots: false },
          { from: 'html', to: 'server', color: W.RENDER, label: 'Test → Maya' },
          { from: 'server', to: 'page', color: W.SHOW },
        ],
        learned: 4,
      },
      {
        label: 'Lifecycle', tag: 'Solution', title: 'What the JavaScript has to do',
        body: `<p>The JavaScript runs with <code>this</code> set to a runtime object. The standard template saves it as <code>self</code>:</p>
          <ul><li><code>self.html</code>, <code>self.style</code>: the rendered HTML and CSS</li>
          <li><code>self.sdk</code>: the SDK, for tracking</li>
          <li><code>self.data</code>: banner and variant IDs and names</li>
          <li><code>self.inPreview</code>: <code>true</code> in the editor preview</li></ul>
          <p>The code must <b>return <code>{ remove }</code></b>. Bloomreach calls it to take the bar down.</p>`,
        callouts: [{ type: 'key', text: 'Set delays to 0 when <code>self.inPreview</code> is true, or the preview looks empty for as long as <code>showAfter</code> lasts.' }],
        changed: [['+', '<code>if (self.inPreview) PARAM_showAfter = 0;</code>'], ['+', '<code>return { remove: removeBanner };</code>']],
        chips: [{ label: 'Editor fields', value: '3', tone: 'ok' }, { label: 'Bar shows', value: 'yes', tone: 'ok' }, { label: 'remove()', value: 'returned', tone: 'ok' }, { label: 'Tracking', value: 'not yet', tone: 'warn' }],
        nodes: { editor: { sub: 'preview: inPreview = true' }, server: {}, page: { sub: 'bar attached', badge: 'remove() ready', badgeTone: 'ok' } },
        cards: [{ id: 'js', x: 200, y: 350, w: 320, title: 'JavaScript (outline)', code: 'var self = this;\nif (self.inPreview) { PARAM_showAfter = 0; }\nregisterStartTrigger();  // entry / exit / scroll\n// → createBanner() → attachBannerToDom()\nreturn { remove: removeBanner };' }],
        edges: [
          { from: 'js', to: 'server', color: W.RENDER },
          { from: 'server', to: 'page', color: W.SHOW, label: 'createBanner()' },
        ],
        learned: 5,
      },
      {
        label: 'Tracking', tag: 'Solution', title: 'Track show, click and close',
        body: `<p>Weblayers track a <code>banner</code> event from their own JavaScript, through <code>self.sdk.track('banner', …)</code>.</p>
          <p>Fill it from <code>self.data</code> so reports can tell weblayers and variants apart: <code>action</code> (<code>show</code>, <code>click</code>, <code>close</code>), <code>banner_id</code>, <code>banner_name</code>, <code>banner_type</code>, <code>variant_id</code>, <code>variant_name</code> and <code>interaction</code>.</p>`,
        callouts: [{ type: 'watch', text: 'Display settings like <b>Once</b> and <b>Until interaction</b> rely on these events: they are how Bloomreach knows who has already seen or closed the bar.' }],
        changed: [['+', '<code>trackEvent("show", false)</code>'], ['+', 'click and close events']],
        chips: [{ label: 'Shows', value: '1,240', tone: 'ok' }, { label: 'Clicks', value: '86', tone: 'ok' }, { label: 'Closes', value: '310' }, { label: 'Tracking', value: 'on', tone: 'ok' }],
        nodes: { editor: {}, server: {}, page: { sub: 'bar on every page' }, events: { sub: 'show · click · close', badge: '1,636 events', badgeTone: 'ok' } },
        cards: [{ id: 'js', x: 200, y: 360, w: 320, title: 'JavaScript', code: "self.sdk.track('banner', {\n  action: 'show',\n  banner_id: self.data.banner_id,\n  banner_name: self.data.banner_name,\n  variant_id: self.data.variant_id,\n  interaction: false\n});" }],
        edges: [
          { from: 'server', to: 'page', color: W.SHOW },
          { from: 'page', to: 'events', color: W.TRACK, label: 'banner' },
        ],
        learned: 5,
      },
      {
        label: 'Vanishing bar', tag: 'Problem', title: 'The bar disappears a second after it shows',
        body: `<p>The shop's developers add a hero banner that their own code opens with <code>exponea.showWebLayer(heroId)</code>, once the SDK is ready.</p>
          <p>From then on the free-shipping bar <b>vanishes about a second after it appears</b>. By default, <code>showWebLayer()</code> <b>hides the weblayers already on the page</b>, through their <code>remove()</code>.</p>
          <p>Fix: pass <code>true</code> as the third argument, <code>noHiding</code>.</p>`,
        callouts: [
          { type: 'good', text: 'With <code>showWebLayer()</code>, only the weblayer\'s <b>Audience</b> and <b>Display</b> settings apply. Schedule, "Show on" and target devices are ignored.' },
          { type: 'watch', text: 'Debugging "it disappears": log inside <code>remove()</code>, then search the site\'s code for <code>showWebLayer</code>.' },
        ],
        changed: [['-', 'Bar removed when the hero shows'], ['+', '<code>showWebLayer(heroId, {}, true)</code>']],
        chips: [{ label: 'Shows', value: '1,240', tone: 'ok' }, { label: 'Bar visible', value: '~1 s', tone: 'bad' }, { label: 'Other layers', value: 'hidden', tone: 'bad' }, { label: 'Fix', value: 'noHiding' }],
        nodes: { editor: {}, server: {}, page: { sub: 'bar gone', tone: 'bad' }, other: { sub: 'showWebLayer(heroId)', badge: 'hides others', badgeTone: 'bad' }, events: { sub: 'show, then nothing' } },
        cards: [{ id: 'js', x: 200, y: 360, w: 300, title: 'Site code', code: '// before: hides the bar\nexponea.showWebLayer(heroId);\n\n// after: keeps it\nexponea.showWebLayer(heroId, {}, true);' }],
        edges: [
          { from: 'js', to: 'other', color: W.SHOW },
          { from: 'other', to: 'page', color: W.BAD, label: 'remove() bar' },
        ],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Weblayer editor fields come from <code>[[ name : type | default ]]</code>. <code>params.*</code> is for emails, or for values passed to <code>showWebLayer()</code>.</li>
            <li>In CSS use <code>{% set x = "[[ … ]]" %}</code> then <code>{{ x }}</code>. In JavaScript, quote the value and convert it.</li>
            <li>A parameter name that already exists keeps its <b>stored value</b>. Use new names.</li>
            <li>The Design canvas shows raw Jinja. Check personalisation in the <b>Test</b> tab.</li>
            <li>Use <code>self.*</code>, zero the delays when <code>self.inPreview</code>, and <b>return <code>{ remove }</code></b>.</li>
            <li>Track <code>banner</code> events. <code>showWebLayer()</code> hides other weblayers unless <code>noHiding</code> is <code>true</code>.</li>
          </ul>`,
        callouts: [{ type: 'good', text: 'Next: Experiments on single-page apps, where the page changes without a reload.' }],
        chips: [{ label: 'Editor fields', value: '3', tone: 'ok' }, { label: 'Bar shows', value: 'green', tone: 'ok' }, { label: 'Tracking', value: 'on', tone: 'ok' }, { label: 'Other layers', value: 'kept', tone: 'ok' }],
        nodes: { editor: { sub: 'headline · barBackground<br>showAfter' }, server: {}, page: { sub: 'bar + hero' }, other: { sub: 'noHiding: true', badge: 'ok', badgeTone: 'ok' }, events: { sub: 'show · click · close' } },
        edges: [
          { from: 'editor', to: 'server', color: W.PARAM },
          { from: 'server', to: 'page', color: W.SHOW },
          { from: 'page', to: 'events', color: W.TRACK, label: 'banner' },
          { from: 'other', to: 'page', color: W.SHOW, label: 'both visible' },
        ],
        learned: 6,
      },
    ],
  };
})();

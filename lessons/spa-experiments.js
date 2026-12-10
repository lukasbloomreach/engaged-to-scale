// Sources: documentation.bloomreach.com/engagement/docs/experiments-for-developers (selectors, Run script options,
// remove(), webxpClient.reset() in sync and async non-flickering mode, Tag Manager + spa_reloading.tags),
// /docs/how-experiments-work-behind-the-scenes (basic SDK skips missing elements; non-flickering MutationObserver
// applies changes before the user sees them; revert queue), /docs/configuration (spa_reloading.* defaults;
// spa_reloading.experiments only affects old flickering experiments; new_experiments.mode/timeout/hide_class;
// service_worker_path required for sync), /docs/enhanced-web-targetting-triggering (dataLayer trigger, re-evaluation,
// revert), /docs/personalization (reloadWebLayers for special cases).
// Hydration advice (step 4) is general React behaviour plus field experience, not a documented product claim.
// Nothing here was rendered: these are SDK and browser behaviours, so no "verified" pill.
(() => {
  const S = { NAV: '#c98a1b', SDK: '#7a5aa6', MOD: '#3f8f5a', DL: '#3f6f9a', BAD: '#c2412d' };

  LESSONS['spa-experiments'] = {
    title: 'Experiments on Single-Page Apps',
    summary: 'Run an experiment on a React shop where pages change without reloading, and see which integration mode, router hook and trigger keep it working.',
    minutes: 10, level: 'Advanced',
    learn: [
      'Experiments change the rendered DOM',
      'Flickering vs non-flickering mode',
      'Hydration can break in both directions',
      'webxpClient.reset() on route changes',
      'dataLayer triggers when the URL doesn\'t change',
      'Weblayers reload by themselves',
    ],
    legend: [[S.NAV, 'navigation'], [S.SDK, 'SDK loads experiments'], [S.MOD, 'modification applied'], [S.DL, 'dataLayer push'], [S.BAD, 'problem']],
    nodes: {
      router: { x: 150, y: 95, kind: 'device', icon: '🧭', label: 'Router' },
      sdk: { x: 500, y: 95, kind: 'engine', icon: '⚙️', label: 'Bloomreach SDK' },
      dom: { x: 850, y: 95, kind: 'device', icon: '🧱', label: 'Page (DOM)' },
      react: { x: 850, y: 400, kind: 'react', icon: '⚛️', label: 'React' },
      dl: { x: 150, y: 400, kind: 'datalayer', icon: '📥', label: 'dataLayer' },
    },
    steps: [
      {
        label: 'The test', tag: 'Setup', title: 'A new button text on product pages',
        body: `<p>shop.example runs on React and changes pages without reloading. The team wants to test "Add to basket" against <b>"Add to basket · free delivery"</b> on product pages (URL contains <code>/p/</code>).</p>
          <p>An experiment doesn't touch the React code. It finds elements in the <b>rendered page</b> with a <b>CSS selector</b> and changes them.</p>`,
        callouts: [
          { type: 'good', text: 'You don\'t need to tag the whole app. A unique ID is only worth adding on the few elements you test, so the selector can\'t match anything else.' },
          { type: 'key', text: '"Experiments don\'t work on single-page apps" isn\'t true. The problems are specific, and each has a fix in this lesson.' },
        ],
        chips: [{ label: 'Variant shown', value: '—' }, { label: 'Mode', value: 'not set', tone: 'warn' }, { label: 'Route changes', value: '—' }, { label: 'Source', value: 'docs' }],
        nodes: { router: { sub: '/p/lamp-42' }, sdk: { sub: 'experiment: button text' }, dom: { sub: '#add-to-basket' } },
        cards: [{ id: 'mod', x: 490, y: 370, w: 280, title: 'Modification', lines: ['Selector: <code>#add-to-basket</code>', 'Change text → "Add to basket · free delivery"', 'Page filter: URL contains <code>/p/</code>'] }],
        edges: [{ from: 'sdk', to: 'dom', color: S.MOD, label: 'selector' }],
        learned: 1,
      },
      {
        label: 'Flicker mode', tag: 'Problem', title: 'Basic integration misses the button',
        body: `<p>The shop only has the basic SDK snippet. In this mode the SDK looks for each element <b>once</b>. If the element isn't there yet, it <b>skips the modification</b>.</p>
          <p>React renders the button a moment later, and re-renders it when the page updates. Nothing applies the change again, so many visitors in the variant <b>see the original text</b>.</p>`,
        callouts: [{ type: 'watch', text: 'Don\'t use the basic (flickering) mode on a single-page app.' }],
        changed: [['-', 'Modification skipped: button not rendered yet']],
        chips: [{ label: 'Variant shown', value: 'sometimes', tone: 'bad' }, { label: 'Mode', value: 'basic', tone: 'bad' }, { label: 'Route changes', value: '—' }, { label: 'Source', value: 'docs' }],
        nodes: { router: { sub: '/p/lamp-42' }, sdk: { sub: 'checks once', badge: 'skipped', badgeTone: 'bad' }, dom: { sub: 'original text', tone: 'bad' }, react: { sub: 'renders button later' } },
        edges: [
          { from: 'sdk', to: 'dom', color: S.BAD, label: 'not found', dashed: true, dots: false },
          { from: 'react', to: 'dom', color: S.NAV, label: 'renders button' },
        ],
        learned: 1,
      },
      {
        label: 'Non-flickering', tag: 'Solution', title: 'Switch to non-flickering mode',
        body: `<p>With <code>new_experiments</code> set, a modifications script watches the <b>whole document</b> with a MutationObserver. When React adds or replaces the button, the change is applied <b>before the visitor sees it</b>, as long as the selector still matches.</p>
          <ul><li><code>async</code> (the default) hides the page with the <code>xnpe_async_hide</code> class while experiments load.</li>
          <li><code>sync</code> blocks rendering instead and needs the Bloomreach <b>service worker</b> (<code>service_worker_path</code>, default <code>/service-worker.js</code>).</li></ul>`,
        callouts: [{ type: 'good', text: '<code>new_experiments.timeout</code> caps how long the page is hidden or blocked: 4000 ms by default.' }],
        changed: [['+', '<code>new_experiments: { mode: "async" }</code>'], ['~', 'Changes re-applied when React re-renders']],
        chips: [{ label: 'Variant shown', value: 'every time', tone: 'ok' }, { label: 'Mode', value: 'non-flickering', tone: 'ok' }, { label: 'Route changes', value: '—' }, { label: 'Hidden up to', value: '4000 ms' }],
        nodes: { router: { sub: '/p/lamp-42' }, sdk: { sub: 'MutationObserver', badge: 'watching', badgeTone: 'ok' }, dom: { sub: 'Add to basket · free delivery', tone: '' }, react: { sub: 're-renders button' } },
        cards: [{ id: 'cfg', x: 490, y: 370, w: 280, title: 'SDK configuration', code: 'new_experiments: {\n  mode: "async",   // or "sync"\n  timeout: 4000\n}' }],
        edges: [
          { from: 'react', to: 'dom', color: S.NAV, label: 're-render' },
          { from: 'sdk', to: 'dom', color: S.MOD, label: 'apply again' },
        ],
        learned: 2,
      },
      {
        label: 'Hydration', tag: 'Problem', title: 'The experiment breaks the page',
        body: `<p>A second idea: move the price block above the title. The page is rendered on the server, then React <b>hydrates</b> it, expecting exactly the markup it sent.</p>
          <p>The experiment moves the block <b>before hydration finishes</b>. React finds markup it didn't expect, and the product page misbehaves.</p>
          <p>It breaks both ways: hydration can undo your change (non-flickering mode usually re-applies it), or your change can break hydration (nothing re-applies that).</p>`,
        callouts: [
          { type: 'key', text: 'Prefer <b>small changes on leaf elements</b>: text, attributes, styles. Avoid removing, moving or replacing elements React will hydrate.' },
          { type: 'watch', text: 'Test both directions on the real build: does React overwrite the change, and does the change break hydration?' },
        ],
        changed: [['+', 'Move modification on the price block'], ['-', 'Hydration mismatch']],
        chips: [{ label: 'Variant shown', value: 'broken page', tone: 'bad' }, { label: 'Mode', value: 'non-flickering', tone: 'ok' }, { label: 'Change type', value: 'move', tone: 'bad' }, { label: 'Source', value: 'practice' }],
        nodes: { router: { sub: '/p/lamp-42' }, sdk: { sub: 'moves .price' }, dom: { sub: 'server markup changed', tone: 'bad' }, react: { sub: 'hydrating…', badge: 'mismatch', badgeTone: 'bad', tone: 'bad' } },
        edges: [
          { from: 'sdk', to: 'dom', color: S.BAD, label: 'move .price' },
          { from: 'react', to: 'dom', color: S.BAD, label: 'hydrate' },
        ],
        learned: 3,
      },
      {
        label: 'Route change', tag: 'Problem', title: 'Maya arrives from the homepage',
        body: `<p>Back to the button test. Maya lands on the homepage, then clicks a lamp. The router changes the URL to <code>/p/lamp-42</code> <b>without a page load</b>.</p>
          <p>The experiment's page filter needs <code>/p/</code>, but nothing checks it again. The SDK option <code>spa_reloading.experiments</code> only applies to the <b>old flickering</b> experiments, not to non-flickering mode. Maya sees the original button.</p>`,
        callouts: [{ type: 'watch', text: 'Visitors who land directly on a product page see the variant. People who navigate there don\'t. Your test results end up skewed.' }],
        changed: [['-', 'Experiment not loaded after client-side navigation']],
        chips: [{ label: 'Variant shown', value: 'landing only', tone: 'bad' }, { label: 'Mode', value: 'non-flickering', tone: 'ok' }, { label: 'Route changes', value: 'ignored', tone: 'bad' }, { label: 'Source', value: 'docs' }],
        nodes: { router: { sub: '/ → /p/lamp-42', badge: 'pushState', badgeTone: 'warn' }, sdk: { sub: 'still has / experiments', tone: 'warn' }, dom: { sub: 'original text', tone: 'bad' } },
        edges: [
          { from: 'router', to: 'dom', color: S.NAV, label: 'new page, no reload', ctrl: [500, 230] },
          { from: 'router', to: 'sdk', color: S.BAD, label: 'no reload', dashed: true, dots: false },
        ],
        learned: 3,
      },
      {
        label: 'reset()', tag: 'Solution', title: 'Call webxpClient.reset() on every route change',
        body: `<p><code>webxpClient.reset()</code> reloads experiments for the current URL. It works in both <code>sync</code> and <code>async</code> mode.</p>
          <p>Call it from the router, or from a Tag Manager tag. Tags reload on URL change when <code>spa_reloading.tags</code> is on, which is the default.</p>`,
        callouts: [{ type: 'key', text: 'Non-flickering mode applies the changes. <code>reset()</code> decides <b>which</b> experiments apply after the URL changes. You need both.' }],
        changed: [['+', '<code>webxpClient.reset()</code> in the router'], ['~', 'Page filters checked on every navigation']],
        chips: [{ label: 'Variant shown', value: 'every time', tone: 'ok' }, { label: 'Mode', value: 'non-flickering', tone: 'ok' }, { label: 'Route changes', value: 'reset()', tone: 'ok' }, { label: 'Source', value: 'docs' }],
        nodes: { router: { sub: '/ → /p/lamp-42' }, sdk: { sub: 'reloads for /p/', badge: 'reset()', badgeTone: 'ok' }, dom: { sub: 'Add to basket · free delivery' } },
        cards: [{ id: 'code', x: 490, y: 370, w: 300, title: 'React Router', code: 'const location = useLocation();\nuseEffect(() => {\n  window.webxpClient?.reset();\n}, [location.pathname]);' }],
        edges: [
          { from: 'router', to: 'sdk', color: S.SDK, label: 'reset()' },
          { from: 'sdk', to: 'dom', color: S.MOD },
        ],
        learned: 4,
      },
      {
        label: 'Same URL', tag: 'Problem', title: 'The page changes, the URL doesn\'t',
        body: `<p>Next test: a "Only 3 left" note, but only when the <b>selected size</b> is low on stock. Picking a size updates the page in place. The URL stays <code>/p/lamp-42</code>.</p>
          <p>No URL change means no <code>reset()</code>. The experiment's condition was checked once, for the size that loaded first.</p>`,
        changed: [['-', 'Condition not checked after a size change']],
        chips: [{ label: 'Variant shown', value: 'wrong size', tone: 'bad' }, { label: 'Mode', value: 'non-flickering', tone: 'ok' }, { label: 'Size changes', value: 'ignored', tone: 'bad' }, { label: 'Source', value: 'docs' }],
        nodes: { router: { sub: '/p/lamp-42 (same)' }, sdk: { sub: 'checked for size M' }, dom: { sub: 'size L selected', tone: 'bad' }, react: { sub: 'swaps size in place' } },
        edges: [
          { from: 'react', to: 'dom', color: S.NAV, label: 'size L' },
          { from: 'router', to: 'sdk', color: S.BAD, label: 'no URL change', dashed: true, dots: false },
        ],
        learned: 4,
      },
      {
        label: 'dataLayer', tag: 'Solution', title: 'Trigger the experiment from the dataLayer',
        body: `<p>Set the experiment's trigger to a <b>dataLayer event</b>, and push it whenever the size changes.</p>
          <p>On every push, the experiment's <b>targeting is checked again</b>. If it no longer matches, its <b>changes are reverted</b>.</p>`,
        callouts: [
          { type: 'good', text: 'To run code again on every push, use a <b>Run script</b> modification with "Whenever a triggering event occurs (repeatedly)" or "Repeatedly for each matched element". Both need the experiment\'s Display set to <b>Always</b>.' },
          { type: 'watch', text: 'A Run script modification must <code>return { remove() { … } }</code>. Bloomreach calls it to undo the script, for example on SPA page changes.' },
        ],
        changed: [['+', 'Trigger: dataLayer event <code>engagement.activate</code>'], ['+', 'Push on every size change']],
        chips: [{ label: 'Variant shown', value: 'right size', tone: 'ok' }, { label: 'Mode', value: 'non-flickering', tone: 'ok' }, { label: 'Size changes', value: 'dataLayer', tone: 'ok' }, { label: 'Source', value: 'docs' }],
        nodes: { router: { sub: '/p/lamp-42 (same)' }, sdk: { x: 660, sub: 'targeting re-checked', badge: 'triggered', badgeTone: 'ok' }, dom: { x: 890, sub: 'Only 3 left (size L)' }, react: { x: 110, sub: 'size change → push' }, dl: { x: 640, y: 400, sub: 'engagement.activate', badge: 'push', badgeTone: 'ok' } },
        cards: [{ id: 'push', x: 370, y: 400, w: 230, title: 'On size change', code: 'dataLayer.push({\n  "event": "engagement.activate"\n});' }],
        edges: [
          { from: 'react', to: 'push', color: S.NAV },
          { from: 'push', to: 'dl', color: S.DL },
          { from: 'dl', to: 'sdk', color: S.DL, label: 'trigger' },
          { from: 'sdk', to: 'dom', color: S.MOD },
        ],
        learned: 5,
      },
      {
        label: 'Weblayers', tag: 'Problem', title: '"Add reloadWebLayers() to the router too"',
        body: `<p>A generated how-to tells the developers to call <code>exponea.reloadWebLayers()</code> on every route change, "for weblayers".</p>
          <p>Not needed. With <code>spa_reloading.banners</code> on (the default), the SDK <b>reloads weblayers on URL change by itself</b>. <code>reloadWebLayers()</code> is for the special case where you turned that off and control reloading yourself.</p>`,
        callouts: [
          { type: 'watch', text: 'When the shop swaps content <b>after</b> the URL changes (a listing that loads its next page with AJAX), an inline weblayer can be inserted into the old content and then wiped by the swap. Fix it inside the weblayer, with its own observer that re-inserts it.' },
          { type: 'key', text: 'Check advice about SDK functions against the docs before it goes to a client. Confident wrong advice is common on this topic.' },
        ],
        changed: [['-', '<code>reloadWebLayers()</code> in the router'], ['~', 'Rely on <code>spa_reloading.banners</code>']],
        chips: [{ label: 'Variant shown', value: 'every time', tone: 'ok' }, { label: 'Weblayers', value: 'auto reload', tone: 'ok' }, { label: 'Router calls', value: 'reset() only', tone: 'ok' }, { label: 'Source', value: 'docs' }],
        nodes: { router: { sub: '/p/lamp-42 → /p/sofa-7' }, sdk: { sub: 'spa_reloading.banners', badge: 'auto', badgeTone: 'ok' }, dom: { sub: 'weblayers for /p/sofa-7' } },
        cards: [{ id: 'cfg', x: 490, y: 370, w: 280, title: 'SDK defaults', lines: ['<code>spa_reloading.banners: true</code>', '<code>spa_reloading.tags: true</code>', '<code>spa_reloading.on_url_change: true</code>'] }],
        edges: [
          { from: 'router', to: 'sdk', color: S.NAV, label: 'URL change' },
          { from: 'sdk', to: 'dom', color: S.MOD, label: 'weblayers' },
        ],
        learned: 6,
      },
      {
        label: 'Recap', tag: 'Recap', title: 'Recap',
        body: `<ul class="recap">
            <li>Experiments change the <b>rendered page</b> through CSS selectors. No app-wide tagging.</li>
            <li>Use <b>non-flickering</b> mode (<code>new_experiments</code>) on single-page apps. Its observer re-applies changes after re-renders.</li>
            <li>Keep changes small and on leaf elements, so hydration and your change don't fight.</li>
            <li>Call <code>webxpClient.reset()</code> on route changes, so page filters are checked again.</li>
            <li>For changes <b>without a URL change</b>, use a dataLayer trigger and push on every change.</li>
            <li>Weblayers reload on URL change by default. No router call needed.</li>
          </ul>`,
        callouts: [{ type: 'key', text: 'Two separate jobs: non-flickering mode <b>applies</b> changes, <code>reset()</code> and dataLayer triggers decide <b>which</b> experiments apply.' }],
        chips: [{ label: 'Variant shown', value: 'every time', tone: 'ok' }, { label: 'Mode', value: 'non-flickering', tone: 'ok' }, { label: 'Route changes', value: 'reset()', tone: 'ok' }, { label: 'Size changes', value: 'dataLayer', tone: 'ok' }],
        nodes: { router: { sub: 'reset() on navigation' }, sdk: { sub: 'MutationObserver' }, dom: { sub: 'variant applied' }, react: { sub: 'leaf-level changes' }, dl: { sub: 'engagement.activate' } },
        edges: [
          { from: 'router', to: 'sdk', color: S.SDK, label: 'reset()' },
          { from: 'dl', to: 'sdk', color: S.DL, label: 'trigger', bend: -60 },
          { from: 'sdk', to: 'dom', color: S.MOD },
          { from: 'react', to: 'dom', color: S.NAV },
        ],
        learned: 6,
      },
    ],
  };
})();

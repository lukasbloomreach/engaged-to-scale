// Facts: documentation.bloomreach.com/engagement/docs/customer-identification and /docs/merging.
// Steps 1-6 were reproduced live in a test project on 2026-12-09.
const REQ = '#c98a1b', IDN = '#3f8f5a', MERGE = '#7a5aa6', BAD = '#c2412d';

LESSONS['identity'] = {
  title: 'Who Is Maya? Identity and Merging',
  summary: 'Follow one shopper across two devices to see how cookies, hard IDs and merging build a single customer profile, and where it goes wrong.',
  minutes: 9, level: 'Beginner',
  verified: 'Steps 1–6 reproduced in a test project on 2026-12-09',
  learn: [
    'Soft IDs (cookies) vs hard IDs',
    'How identifying a visitor keeps their anonymous history',
    'When and how two profiles merge',
    'Why hard IDs must be lowercased',
    'Shared devices and the "stolen" cookie',
    'What happens without a hard ID',
  ],
  legend: [[REQ, 'tracked event'], [IDN, 'identify (hard ID)'], [MERGE, 'merge'], [BAD, 'problem']],
  nodes: {
    laptop: { x: 130, y: 150, kind: 'device', icon: '💻', label: 'Laptop' },
    phone: { x: 130, y: 400, kind: 'device', icon: '📱', label: 'Phone' },
    p1: { x: 500, y: 150, kind: 'profile', icon: '👤', label: 'Profile #1' },
    p2: { x: 500, y: 400, kind: 'profile', icon: '👤', label: 'Profile #2' },
    p3: { x: 840, y: 400, kind: 'profile', icon: '👤', label: 'Profile #3' },
    tom: { x: 840, y: 150, kind: 'profile', icon: '🧑', label: "Tom's profile" },
  },
  steps: [
    {
      label: 'Anonymous', tag: 'Setup', title: 'Maya visits, anonymously',
      body: `<p>Maya opens the shop on her laptop. She browses and adds a lamp to her cart. She hasn't logged in.</p>
        <p>Bloomreach still creates a <b>customer profile</b> straight away. The only thing it knows is a <code>cookie</code>, which is a <b>soft ID</b>. Every event she makes lands on this profile.</p>`,
      callouts: [{ type: 'key', text: 'Every visitor gets a profile from the first page view, before you know who they are.' }],
      chips: [{ label: 'Profiles', value: '1' }, { label: "Maya's events", value: '3' }, { label: 'Hard ID', value: 'none', tone: 'warn' }, { label: 'Known as', value: 'anonymous', tone: 'warn' }],
      nodes: { laptop: { sub: 'cookie c-7f3a' }, p1: { sub: 'cookie: c-7f3a', badge: '3 events' } },
      edges: [{ from: 'laptop', to: 'p1', color: REQ, label: '3 events' }],
      learned: 0,
    },
    {
      label: 'Sign-up', tag: 'Solution', title: 'She signs up',
      body: `<p>Maya creates an account. The website <b>identifies</b> her with a <b>hard ID</b>, here called <code>registered</code>, set to her email address.</p>
        <p>The hard ID is added to the <b>same profile</b>. Her three anonymous events stay attached, so you already know what she looked at before she signed up.</p>`,
      callouts: [
        { type: 'good', text: 'The hard ID name depends on the project. <code>registered</code> is common, but some projects use <code>email</code> or an internal customer ID.' },
      ],
      changed: [['+', 'Hard ID <code>registered = maya@example.com</code>'], ['~', 'Anonymous events now belong to a known customer']],
      chips: [{ label: 'Profiles', value: '1' }, { label: "Maya's events", value: '3' }, { label: 'Hard ID', value: 'maya@…', tone: 'ok' }, { label: 'Known as', value: 'Maya', tone: 'ok' }],
      nodes: { laptop: { sub: 'cookie c-7f3a' }, p1: { label: 'Maya', sub: 'cookie: c-7f3a<br>registered: maya@example.com', badge: '3 events', badgeTone: 'ok' } },
      edges: [{ from: 'laptop', to: 'p1', color: IDN, label: 'identify(registered)' }],
      learned: 2,
    },
    {
      label: 'Second device', tag: 'Problem', title: 'Next day, on her phone',
      body: `<p>Maya opens the shop on her phone. A new browser means a new cookie, and a new cookie means a <b>new anonymous profile</b>.</p>
        <p>Bloomreach can't tell that this is Maya. Her history is now split across two profiles. A scenario that checks "viewed a lamp in the last 7 days" only sees half of it.</p>`,
      callouts: [{ type: 'good', text: 'Cookies are per browser and per device. Incognito windows get their own cookie too.' }],
      changed: [['+', 'Profile #2 with <code>cookie: c-91b2</code>'], ['-', 'Phone activity not linked to Maya']],
      chips: [{ label: 'Profiles', value: '2', tone: 'warn' }, { label: "Maya's events", value: '3 + 2', tone: 'warn' }, { label: 'Hard ID', value: 'maya@…', tone: 'ok' }, { label: 'Known as', value: 'Maya + ?', tone: 'warn' }],
      nodes: {
        laptop: { sub: 'cookie c-7f3a' }, phone: { sub: 'cookie c-91b2' },
        p1: { label: 'Maya', sub: 'cookie: c-7f3a<br>registered: maya@example.com', badge: '3 events' },
        p2: { label: 'Anonymous', sub: 'cookie: c-91b2<br>tier: gold', badge: '2 events', badgeTone: 'warn', tone: 'warn' },
      },
      edges: [{ from: 'phone', to: 'p2', color: REQ, label: '2 events' }],
      learned: 2,
    },
    {
      label: 'Merge', tag: 'Solution', title: 'She logs in on the phone: merge',
      body: `<p>Maya logs in on her phone. Now one request carries <code>cookie c-91b2</code> <b>and</b> <code>registered maya@example.com</code>, which point at two different profiles.</p>
        <p>Two profiles can't share an ID, so Bloomreach <b>merges</b> them:</p>
        <ul>
          <li>Events move to the profile that was <b>created first</b> (the destination).</li>
          <li>Properties are copied over. If both have the same property, <b>the newer value wins</b>.</li>
          <li>A <code>merge</code> event is tracked with the source and destination internal IDs.</li>
        </ul>`,
      callouts: [
        { type: 'live', text: 'In the test project Maya had <code>tier: basic</code>, the phone profile had a newer <code>tier: gold</code>. After the login: one profile, <code>tier: gold</code>.' },
        { type: 'good', text: 'A profile can hold up to 64 soft IDs of one type. Past that, the cookie unused for the longest time is dropped.' },
      ],
      changed: [['+', '<code>merge</code> event'], ['~', '2 profiles → 1'], ['~', '<code>tier</code>: basic → gold (newer wins)']],
      chips: [{ label: 'Profiles', value: '1', tone: 'ok' }, { label: "Maya's events", value: '5 + merge', tone: 'ok' }, { label: 'Hard ID', value: 'maya@…', tone: 'ok' }, { label: 'Known as', value: 'Maya', tone: 'ok' }],
      nodes: {
        laptop: { sub: 'cookie c-7f3a' }, phone: { sub: 'cookie c-91b2' },
        p1: { label: 'Maya', sub: 'cookies: c-7f3a, c-91b2<br>registered: maya@example.com<br>tier: gold', badge: '5 events + merge', badgeTone: 'ok' },
        p2: { label: 'merged away', sub: 'events moved to Maya', tone: 'ghost' },
      },
      edges: [
        { from: 'phone', to: 'p2', color: IDN, label: 'identify(registered)', dur: 2.2 },
        { from: 'p2', to: 'p1', color: MERGE, label: 'merge', bend: 120 },
      ],
      cards: [{ x: 830, y: 330, w: 270, title: 'merge event', lines: ['source_internal_ids: [#1, #2]', 'destination_internal_id: #1', 'final_external_ids: 2 cookies + registered'] }],
      learned: 3,
    },
    {
      label: 'Case', tag: 'Problem', title: 'Maya@Example.com',
      body: `<p>Marketing imports a newsletter list. Maya is in it as <code>Maya@Example.com</code>.</p>
        <p><b>Hard IDs are case-sensitive.</b> Bloomreach doesn't see this as Maya, so it creates a third profile. Maya can now get the same email twice, and her consent can sit on the wrong profile.</p>`,
      callouts: [
        { type: 'watch', text: 'Lowercase (and trim) hard IDs everywhere they come in: the SDK, the API, and imports. Imports have built-in <b>Trim</b> and <b>Lowercase</b> transformations for this.' },
        { type: 'live', text: 'Reproduced: <code>ETS-Maya@example.com</code> created its own profile next to <code>ets-maya@example.com</code>.' },
      ],
      changed: [['+', 'Profile #3, <code>registered: Maya@Example.com</code>'], ['-', 'Duplicate sends, split consent']],
      chips: [{ label: 'Profiles', value: '2', tone: 'bad' }, { label: "Maya's events", value: '5 + 1', tone: 'warn' }, { label: 'Hard ID', value: '2 variants', tone: 'bad' }, { label: 'Risk', value: 'double send', tone: 'bad' }],
      nodes: {
        laptop: { sub: 'cookie c-7f3a' }, phone: { sub: 'cookie c-91b2' },
        p1: { label: 'Maya', sub: 'registered: maya@example.com', badge: '5 events' },
        p3: { label: 'Maya?', sub: 'registered: Maya@Example.com', badge: 'duplicate', badgeTone: 'bad', tone: 'bad' },
      },
      cards: [{ id: 'csv', x: 840, y: 150, w: 230, title: 'newsletter.csv', lines: ['email', 'Maya@Example.com', 'tom@example.com'] }],
      edges: [{ from: 'csv', to: 'p3', color: BAD, label: 'import' }],
      learned: 4,
    },
    {
      label: 'Shared laptop', tag: 'Problem', title: 'Tom borrows the laptop',
      body: `<p>Maya's flatmate Tom logs into <b>his own</b> account on Maya's laptop. The request carries Maya's cookie <code>c-7f3a</code> with Tom's hard ID.</p>
        <p>Profiles with <b>different hard IDs of the same type never merge</b>. Instead the cookie is <b>"stolen"</b>: it stays only on the newer profile. Maya's past events <b>don't move</b>, so her history is safe.</p>`,
      callouts: [
        { type: 'watch', text: 'From now on, anonymous browsing on that laptop is tracked to Tom until Maya logs in again.' },
        { type: 'live', text: 'Reproduced: after Tom\'s login, a cookie search for <code>ets-c-laptop</code> finds only Tom. Maya kept all her events.' },
      ],
      changed: [['~', 'Cookie <code>c-7f3a</code> moves Maya → Tom'], ['+', 'Maya keeps her events']],
      chips: [{ label: 'Profiles', value: 'Maya, Tom', tone: 'ok' }, { label: "Maya's events", value: '5 (kept)', tone: 'ok' }, { label: 'Laptop cookie', value: '→ Tom', tone: 'warn' }, { label: 'Merge', value: 'blocked', tone: 'ok' }],
      nodes: {
        laptop: { sub: 'cookie c-7f3a' }, phone: { sub: 'cookie c-91b2' },
        p1: { label: 'Maya', sub: 'cookie: c-91b2<br>registered: maya@example.com', badge: '5 events' },
        tom: { x: 840, y: 400, label: 'Tom', sub: 'cookie: c-7f3a<br>registered: tom@example.com', badge: 'new' },
      },
      edges: [
        { from: 'laptop', to: 'tom', color: IDN, label: 'identify(tom@…)', ctrl: [450, 520] },
        { from: 'p1', to: 'tom', color: BAD, label: 'cookie moves', dashed: true, dots: false },
      ],
      learned: 5,
    },
    {
      label: 'No hard ID', tag: 'Problem', title: 'What if the project has no hard ID?',
      body: `<p>Imagine the same story in a project where email is only a <b>soft ID</b> and there is no hard ID at all.</p>
        <p>When Tom uses Maya's laptop, nothing tells Bloomreach that he is a different person. His email is just added as <b>another soft ID on Maya's profile</b>. You end up with one profile where there should be two.</p>`,
      callouts: [
        { type: 'key', text: 'Hard IDs are what stop wrong merges. Use email or a customer ID as the hard ID.' },
        { type: 'watch', text: 'ID setup is very hard to change later. IDs can\'t be deleted or renamed, and a soft ID can\'t become a hard ID. Get this right at project start; changes go through the CSM.' },
      ],
      changed: [['-', 'Tom and Maya share one profile'], ['-', "Maya's emails reach Tom's history"]],
      chips: [{ label: 'Profiles', value: '1 (should be 2)', tone: 'bad' }, { label: 'Hard ID', value: 'none', tone: 'bad' }, { label: 'Emails on profile', value: '2', tone: 'bad' }, { label: 'Source', value: 'docs' }],
      nodes: {
        laptop: { sub: 'cookie c-7f3a' },
        p1: { label: 'Maya + Tom', sub: 'cookie: c-7f3a<br>email: maya@…, tom@…', badge: 'wrong merge', badgeTone: 'bad', tone: 'bad' },
      },
      edges: [{ from: 'laptop', to: 'p1', color: BAD, label: "Tom's login" }],
      learned: 6,
    },
    {
      label: 'Recap', tag: 'Recap', title: 'Recap',
      body: `<ul class="recap">
          <li>Every visitor gets a profile, first identified by a <b>cookie</b> (soft ID).</li>
          <li><b>Identifying</b> with a hard ID keeps the anonymous history on the same profile.</li>
          <li>When one request links two profiles, they <b>merge</b>: events go to the older profile, the <b>newer property value wins</b>, and a <code>merge</code> event is tracked.</li>
          <li>Hard IDs are <b>case-sensitive</b>, so lowercase and trim them everywhere.</li>
          <li>Different hard IDs never merge. A shared device <b>moves the cookie</b>, not the history.</li>
          <li>No hard ID means wrong merges. Decide IDs at project start.</li>
        </ul>`,
      callouts: [{ type: 'good', text: 'Coming up in Jinja Basics: what happens when the template reads a profile attribute that isn\'t there.' }],
      chips: [{ label: 'Profiles', value: 'Maya, Tom', tone: 'ok' }, { label: "Maya's events", value: '5', tone: 'ok' }, { label: 'Hard ID', value: 'lowercased', tone: 'ok' }, { label: 'Known as', value: 'Maya', tone: 'ok' }],
      nodes: {
        laptop: { sub: 'cookie c-7f3a' }, phone: { sub: 'cookie c-91b2' },
        p1: { label: 'Maya', sub: 'registered: maya@example.com', badge: '5 events', badgeTone: 'ok' },
        tom: { x: 840, y: 400, label: 'Tom', sub: 'registered: tom@example.com' },
      },
      edges: [{ from: 'phone', to: 'p1', color: REQ }, { from: 'laptop', to: 'tom', color: REQ, ctrl: [450, 520] }],
      learned: 6,
    },
  ],
};

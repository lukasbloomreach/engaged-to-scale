// Course outline. A lesson with an `id` must be registered in window.LESSONS (see lessons/*.js).
// Entries without an id are listed as "coming soon".
window.LESSONS = {};
window.MODULES = [
  { n: '01', title: 'Data Model', color: '#4f8a6b', lessons: [
    { id: 'identity', title: 'Who Is Maya? Identity and Merging' },
    { id: 'events-vs-attributes', title: 'Events vs Customer Attributes' },
    { id: 'catalogs', title: 'Catalogs' },
  ] },
  { n: '02', title: 'Tracking & Consent', color: '#3f7ca8', lessons: [
    { id: 'web-sdk', title: 'Web SDK and identify()' },
    { id: 'consent', title: 'Consent Categories' },
  ] },
  { n: '03', title: 'Analytics', color: '#c8932b', lessons: [
    { id: 'aggregates', title: 'Aggregates, Running Aggregates, Expressions' },
    { id: 'segmentations', title: 'Segmentations' },
    { id: 'eql', title: 'EQL and Its Quirks' },
  ] },
  { n: '04', title: 'Jinja Basics', color: '#8a5fb0', lessons: [
    { id: 'jinja-sandbox', title: 'Why Your Email Says "Hi ,"' },
    { id: 'jinja-loops', title: 'Loops, Scoping and {% append %}' },
    { id: 'jinja-dates-numbers', title: 'Dates and Numbers' },
  ] },
  { n: '05', title: 'Jinja with Data', color: '#b0567a', lessons: [
    { id: 'catalog-lookups', title: 'Catalog Lookups' },
    { id: 'recommendations', title: 'Recommendations' },
    { id: 'snippets', title: 'Snippets and Parameters' },
  ] },
  { n: '06', title: 'Scenarios', color: '#c0613f', lessons: [
    { id: 'scenario-basics', title: 'Triggers, Waits and Conditions' },
    { id: 'scenario-editing', title: 'Editing a Running Scenario' },
  ] },
  { n: '07', title: 'Channels', color: '#4b8f95', lessons: [
    { id: 'channels', title: 'Email, SMS and Push' },
    { id: 'webhooks', title: 'Webhooks' },
  ] },
  { n: '08', title: 'Onsite', color: '#7d8a3c', lessons: [
    { id: 'weblayers', title: 'Weblayers and [[ ]] Parameters' },
    { id: 'spa-experiments', title: 'Experiments on Single-Page Apps' },
  ] },
  { n: '09', title: 'Case Studies', color: '#8a7a5c', lessons: [
    { id: 'case-abandoned-cart', title: 'Abandoned Cart' },
    { id: 'case-back-in-stock', title: 'Back in Stock' },
    { id: 'case-gdpr', title: 'GDPR Anonymisation' },
  ] },
];

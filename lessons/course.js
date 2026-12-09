// Course outline. A lesson with an `id` must be registered in window.LESSONS (see lessons/*.js).
// Entries without an id are listed as "coming soon".
window.LESSONS = {};
window.MODULES = [
  { n: '01', title: 'Data Model', color: '#4f8a6b', lessons: [
    { id: 'identity', title: 'Who Is Maya? Identity and Merging' },
    { title: 'Events vs Customer Attributes' },
    { title: 'Catalogs' },
  ] },
  { n: '02', title: 'Tracking & Consent', color: '#3f7ca8', lessons: [
    { title: 'Web SDK and identify()' },
    { title: 'Consent Categories' },
  ] },
  { n: '03', title: 'Analytics', color: '#c8932b', lessons: [
    { title: 'Aggregates, Running Aggregates, Expressions' },
    { title: 'Segmentations' },
    { title: 'EQL and Its Quirks' },
  ] },
  { n: '04', title: 'Jinja Basics', color: '#8a5fb0', lessons: [
    { id: 'jinja-sandbox', title: 'Why Your Email Says "Hi ,"' },
    { title: 'Loops, Scoping and {% append %}' },
    { title: 'Dates and Numbers' },
  ] },
  { n: '05', title: 'Jinja with Data', color: '#b0567a', lessons: [
    { title: 'Catalog Lookups' },
    { title: 'Recommendations' },
    { title: 'Snippets and Parameters' },
  ] },
  { n: '06', title: 'Scenarios', color: '#c0613f', lessons: [
    { title: 'Triggers, Waits and Conditions' },
    { title: 'Editing a Running Scenario' },
  ] },
  { n: '07', title: 'Channels', color: '#4b8f95', lessons: [
    { title: 'Email, SMS and Push' },
    { title: 'Webhooks' },
  ] },
  { n: '08', title: 'Onsite', color: '#7d8a3c', lessons: [
    { title: 'Weblayers and [[ ]] Parameters' },
    { title: 'Experiments on Single-Page Apps' },
  ] },
  { n: '09', title: 'Case Studies', color: '#8a7a5c', lessons: [
    { title: 'Abandoned Cart' },
    { title: 'Back in Stock' },
    { title: 'GDPR Anonymisation' },
  ] },
];

// Self-test for the phone-number feature. Run with: npm test
// Loads sample pages from test/fixtures in a hidden window, reads them with the real page-lib.js
// (the same code a run uses), then checks the numbers and labels engine/phones.js produces.
// Nothing is visited online and nothing is written outside a temporary folder.

const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');
const P = require('../engine/phones');
const X = require('../engine/extras');

app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'zfr-test-')));
const LIB = fs.readFileSync(path.join(__dirname, '..', 'engine', 'page-lib.js'), 'utf8');

let passed = 0;
let failed = 0;
function check(name, ok, detail) {
  if (ok) passed++;
  else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || detail === undefined ? '' : '\n      got: ' + JSON.stringify(detail)}`);
}
const find = (list, number) => list.find((c) => c.number === number);

async function read(win, file) {
  await win.loadFile(path.join(__dirname, 'fixtures', file));
  return win.webContents.executeJavaScript(`${LIB}\n;window.__prospect.audit()`);
}

async function main() {
  const win = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true } });

  // ---------- US practice: team cards, schema, fax, agency footer ----------
  const us = await read(win, 'us-team.html');
  const place = { phone: '+18165311000', phoneText: '(816) 531-1000' };
  const c = P.collect([us], place, 'US', 'Plaza Family Dental');
  console.log('\nUS sample ->', P.format(c), '\n');

  check('Google number comes first, labelled as the main number', c[0] && c[0].number === '(816) 531-1000' && c[0].label.startsWith(P.GOOGLE_LABEL), c[0]);
  check('Google number is marked as also on the website', c[0] && c[0].sources.includes('website'), c[0] && c[0].sources);
  check('Number on a team card gets the doctor\'s name', (find(c, '(816) 555-0199') || {}).label === 'Dr. Sarah Lee', find(c, '(816) 555-0199'));
  check('Tap-to-call link on a team card gets that person\'s name', (find(c, '(816) 555-0142') || {}).label === 'Jane Cole', find(c, '(816) 555-0142'));
  check('Schema contact point is labelled with its type', (find(c, '(816) 555-0177') || {}).label === 'Billing', find(c, '(816) 555-0177'));
  check('"Text us" number is labelled Text', (find(c, '(816) 555-0188') || {}).label === 'Text', find(c, '(816) 555-0188'));
  check('Emergency number is labelled', (find(c, '(816) 555-0111') || {}).label === 'Emergency / after hours', find(c, '(816) 555-0111'));
  check('Fax next to the phone number is labelled Fax', (find(c, '(816) 555-0100') || {}).kind === 'fax', find(c, '(816) 555-0100'));
  check('Web agency\'s number in the footer credit is left out', !find(c, '(913) 555-0123'), c.map((x) => x.number));
  check('Dates and big numbers are not mistaken for phones', c.every((x) => !/2023|1,250/.test(x.number)), c.map((x) => x.number));
  check('Fax is listed last', c[c.length - 1] && c[c.length - 1].kind === 'fax', c.map((x) => x.kind));
  check('Each number appears once', new Set(c.map((x) => x.e164)).size === c.length, c.map((x) => x.e164));

  const forCheck = P.forCheck(c);
  check('Phone check leaves out the fax number', !forCheck.some((x) => x.digits.endsWith('8165550100')), forCheck);
  check('Phone check still says "match" with the fax on the page', X.judgePhone([{ phones: forCheck }], place.phone, place.phoneText).state === 'match',
    X.judgePhone([{ phones: forCheck }], place.phone, place.phoneText));

  // ---------- UK practice: two branches, a mobile, junk numbers ----------
  const uk = await read(win, 'uk-branches.html');
  const u = P.collect([uk], { phone: '+441132785544', phoneText: '0113 278 5544' }, 'GB', 'Brightside Dental');
  console.log('\nUK sample ->', P.format(u), '\n');
  check('UK numbers in the text are found (were missed before)', !!find(u, '0113 262 1290'), u.map((x) => x.number));
  check('Branch number is labelled with the branch', (find(u, '0113 262 1290') || {}).label === 'Chapel Allerton Office', find(u, '0113 262 1290'));
  check('Google number keeps its branch name too', /Headingley Office/.test((find(u, '0113 278 5544') || {}).label || ''), find(u, '0113 278 5544'));
  check('UK mobile is found and flagged as a mobile', /Mobile|mobile/.test((find(u, '07400 123456') || {}).label || '') && (find(u, '07400 123456') || {}).mobile, find(u, '07400 123456'));
  check('Reference and company numbers are ignored', u.length === 3, u.map((x) => x.number));
  check('UK phone check now matches the Google number', X.judgePhone([{ phones: P.forCheck(u) }], '+441132785544', '0113 278 5544').state === 'match');

  // ---------- No website: Google number only ----------
  const g = P.collect([], { phone: '+18165311000' }, 'US', 'Plaza Family Dental');
  check('Business with no website still gets its Google number', g.length === 1 && g[0].label === P.GOOGLE_LABEL, g);

  // ---------- Sheet text round trip ----------
  const text = P.format(c);
  const back = P.parseCell(text);
  check('Sheet text reads back with the same numbers and labels', back.length === c.length && back.every((b, i) => b.number === c[i].number && b.label === c[i].label), back);
  check('Labels never contain ";" or ":" (they would break the sheet text)', c.concat(u).every((x) => !/[;:]/.test(x.label)));
  check('Empty list writes an empty cell', P.format([]) === '' && P.parseCell('').length === 0);

  // ---------- Names: never guess ----------
  check('Two names next to one number: no name is guessed', P.labelFor({ before: 'Call Sarah Lee or Tom Hart at ', card: '', heading: '' }, '').kind !== 'person');
  check('Business name is not mistaken for a person', P.labelFor({ before: 'Plaza Family: ', card: '', heading: '' }, 'Plaza Family').kind !== 'person');
  // Seen on real sites in the live test: menu and address words read as people.
  for (const before of ['Driving Direction ', 'Call Us Walk-Ins Welcome ', '4500 Wornall Rd St Kansas City MO ', 'Book Online Today ', 'Patient Portal ']) {
    check(`"${before.trim()}" is not taken for a person`, P.labelFor({ before, card: '', heading: '', line: before }, '').kind !== 'person', P.labelFor({ before, card: '', heading: '' }, ''));
  }
  check('A name with a job title beside it is a person', P.labelFor({ before: 'Mark Ruiz, Office Manager: ', card: '', heading: '' }, '').label === 'Mark Ruiz');
  check('A plain name with no evidence is not guessed', P.labelFor({ before: 'Mark Ruiz ', card: '', heading: '' }, '').kind !== 'person');
  check('Weekday and street words are not names', P.namesIn('Monday Friday 8am, Main Street Suite 4').length === 0, P.namesIn('Monday Friday 8am, Main Street Suite 4'));

  console.log(`\n${passed} passed, ${failed} failed`);
  app.exit(failed ? 1 : 0);
}

app.whenReady().then(main).catch((e) => {
  console.error(e);
  app.exit(1);
});

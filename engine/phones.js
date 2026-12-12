// Every phone number a business publishes, and whose number each one is.
// Sources: the Google Maps listing (Google shows one number) and the website (tap-to-call links,
// numbers in the text, and schema). page-lib.js collects raw candidates with the words around them;
// this file checks each one for the search country, labels it, merges duplicates and formats it.
// Pure functions, no browser access.

const { parsePhoneNumberFromString, getCountryCallingCode } = require('libphonenumber-js/max');

const MAX_NUMBERS = 10;
const GOOGLE_LABEL = 'Main (Google listing)';

// What a number is for, from the words just before it ("Fax: ...", "Text us at ..."). The keyword
// closest to the number wins, so in "Phone: 555 1000 | Fax: 555 1001" each number gets its own label.
const ROLES = [
  [/\bfax\b|\bf\s*:|facsimile/gi, 'Fax'],
  [/\b(text|sms|whats ?app)\b/gi, 'Text'],
  [/emergenc\w*|after[- ]hours|24\/7|24 hours|out of hours/gi, 'Emergency / after hours'],
  [/toll[- ]free|freephone/gi, 'Toll-free'],
  [/\b(mobile|cell(phone)?)\b/gi, 'Mobile'],
  [/appointments?|schedul\w*|booking|book (now|online)|new patients?/gi, 'Appointments'],
  [/billing|accounts?|payments?/gi, 'Billing'],
  [/\bsales\b/gi, 'Sales'],
  [/front desk|reception/gi, 'Front desk'],
  [/\b(office|main|phone|tel|telephone|call( us)?|ph)\b/gi, 'Office'],
];

// A person's name: "Sarah Lee", "Sarah J. Lee", optionally "Dr." before or "DDS" after.
const NAME = /\b(Dr\.?\s+)?([A-Z][a-z]+(?:\s+[A-Z]\.)?\s+[A-Z][A-Za-z'-]+)(,?\s+(?:DDS|DMD|D\.D\.S\.|D\.M\.D\.|DC|D\.C\.|MD|M\.D\.|DVM|OD|DPM|Esq\.?))?/g;
const NOT_NAME = /\b(Dental|Dentistry|Care|Team|Family|Clinic|Center|Centre|Group|Services?|Office|Offices|Smiles?|Plumbing|Law|Associates|Our|Meet|The|And|Read|More|Learn|Contact|Book|Schedule|Your|About|Welcome|Call|Today|Now|Request|New|Patients?|Reviews?|Street|St|Avenue|Ave|Suite|Road|Rd|Drive|Dr|Lane|Ln|Blvd|Boulevard|Floor|Us|Walk|Ins|Driving|Direction|Directions|Home|Heating|Cooling|Roofing|Electric|Company|Inc|LLC|Ltd|Phone|Fax|Email|Text|Hours|Open|Closed|North|South|East|West|Main|Location|Locations|Directions|Map|Get|Click|Here|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Emergency|Appointments?|Billing|Sales|Front|Desk|Mobile|Toll|Free|Office|Manager|Hygienist|Assistant|Coordinator|Administrator|United|States|Kingdom|Website|Privacy|Policy|Terms)\b/;
// Job titles that show a name next to a number really is a person.
const JOB_TITLE = /\b(owner|co-?owner|founder|president|ceo|director|manager|coordinator|administrator|receptionist|hygienist|assistant|dentist|orthodontist|doctor|physician|chiropractor|veterinarian|attorney|lawyer|paralegal|partner|associate|principal|technician|estimator|agent|broker|realtor|consultant|advisor|specialist|supervisor|lead|head of|nurse|therapist|surgeon)\b/i;
const LOCATION_WORDS =/\b(office|location|clinic|branch|campus|center|centre|practice|studio|store|shop)\b/i;

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const safeLabel = (s) => clean(s).replace(/[:;]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);

/** Parses one raw number for a country. Links and schema were put there on purpose, so "possible" is enough; text must be valid. */
function parse(raw, country, strict) {
  const n = parsePhoneNumberFromString(String(raw || ''), country || 'US');
  if (!n) return null;
  if (strict ? !n.isValid() : !(n.isValid() || n.isPossible())) return null;
  return n;
}

function roleFrom(text) {
  let best = null;
  for (const [re, label] of ROLES) {
    re.lastIndex = 0;
    for (const m of String(text || '').matchAll(re)) if (!best || m.index >= best.at) best = { at: m.index, label };
  }
  return best ? best.label : '';
}

/**
 * Distinct person names in a piece of text. Skips place names in addresses ("Kansas City MO",
 * "Leeds LS6"): a name followed by a state code, postcode or ZIP is a place, not a person.
 */
function namesIn(text) {
  const found = new Map();
  const s = String(text || '');
  NAME.lastIndex = 0;
  for (let m = NAME.exec(s); m; m = NAME.exec(s)) {
    const name = m[2];
    const words = name.split(/\s+/);
    const after = s.slice(m.index + m[0].length, m.index + m[0].length + 12);
    const place = /^,?\s+([A-Z]{2,3}\b|\d)/.test(after) || /^\s+(Office|Location|Clinic|Branch|Practice|Centre|Center|Campus|Studio|Store|Shop|Surgery)\b/i.test(after);
    if (NOT_NAME.test(name) || !/[a-z]/.test(words[words.length - 1]) || place) {
      // Try again from the second word, so "Call Sarah Lee" still finds "Sarah Lee".
      NAME.lastIndex = m.index + (m[1] || '').length + words[0].length + 1;
      continue;
    }
    const doctor = !!(m[1] || m[3]);
    const key = name.toLowerCase();
    const cur = found.get(key);
    found.set(key, { name: (doctor || (cur && cur.doctor) ? 'Dr. ' : '') + name, doctor: doctor || !!(cur && cur.doctor) });
  }
  return [...found.values()];
}

/**
 * Whose number one candidate is. Only names a person when exactly one name sits right next to the
 * number (just before it, or alone on its contact card): a wrong name is worse than none.
 */
function labelFor(c, businessName) {
  const biz = clean(businessName).toLowerCase();
  const notBiz = (n) => !biz || !biz.includes(n.name.replace(/^Dr\.\s+/, '').toLowerCase());
  const role = c.schemaRole ? safeLabel(c.schemaRole.replace(/\b\w/g, (x) => x.toUpperCase())) : roleFrom(String(c.before || '').slice(-40)) || roleFrom(c.label);

  // Two capitalised words are not proof of a person ("Driving Direction", "Us Walk-Ins"), so a name
  // only counts with evidence: schema says Person, "Dr."/a credential, a job title beside it, or it
  // heads a team/staff card.
  let person = '';
  if (c.schemaPerson) person = c.schemaPerson;
  else {
    const nearText = String(c.before || '').slice(-80) + ' ' + (c.label || '');
    const near = namesIn(nearText).filter(notBiz);
    const proven = (n, text) => n.doctor || JOB_TITLE.test(text) || c.cardKind === 'team';
    if (near.length === 1 && proven(near[0], nearText + ' ' + (c.card || ''))) person = near[0].name;
    else if (!near.length && c.card) {
      const onCard = namesIn(c.heading + ' ' + c.card).filter(notBiz);
      if (onCard.length === 1 && proven(onCard[0], c.card)) person = onCard[0].name;
    }
  }

  let location = '';
  if (!person) {
    if (c.schemaBranch && biz && c.schemaBranch.toLowerCase() !== biz) location = c.schemaBranch;
    else if (c.heading && LOCATION_WORDS.test(c.heading) && !/^(our |the )?(office|location|contact)s?( us| info| details)?$/i.test(c.heading)) location = c.heading;
  }

  if (role === 'Fax') return { label: safeLabel([person || location, 'Fax'].filter(Boolean).join(' ')), kind: 'fax' };
  if (person) return { label: safeLabel([person, role && role !== 'Office' ? role : ''].filter(Boolean).join(' · ')), kind: 'person' };
  if (location) return { label: safeLabel([location, role && role !== 'Office' ? role : ''].filter(Boolean).join(' · ')), kind: 'location' };
  if (role) return { label: role, kind: 'role' };
  return { label: 'Website', kind: 'website' };
}

const RANK = { main: 0, person: 1, location: 2, role: 3, website: 4, fax: 5 };

/**
 * pages: audit() results; place: the Maps listing ({ phone, phoneText }); country: 'US', 'GB'...
 * Returns [{ number, e164, label, kind, sources: ['google'|'website'], mobile }], best first, at most MAX_NUMBERS.
 */
function collect(pages, place, country, businessName) {
  const byNumber = new Map();
  const add = (n, lab, source, tel) => {
    const key = n.number + (n.ext ? 'x' + n.ext : '');
    let e = byNumber.get(key);
    if (!e) {
      e = { e164: key, number: '', kinds: new Set(), labels: [], sources: new Set(), mobile: n.getType && n.getType() === 'MOBILE', tel: false, count: 0 };
      // Local format when it shares the search country's calling code (+44 also covers Jersey and Guernsey, +1 Canada).
      let home = '';
      try { home = getCountryCallingCode(country || 'US'); } catch (err) {}
      e.number = n.countryCallingCode === home ? n.formatNational() : n.formatInternational();
      byNumber.set(key, e);
    }
    e.sources.add(source);
    e.kinds.add(lab.kind);
    if (!e.labels.some((l) => l.label === lab.label)) e.labels.push(lab);
    if (tel) e.tel = true;
    e.count++;
  };

  const g = place && place.phone ? parse(place.phone, country, false) : null;
  if (g) add(g, { label: GOOGLE_LABEL, kind: 'main' }, 'google', false);

  for (const p of pages || []) {
    for (const c of p.phoneCandidates || []) {
      if (c.credit) continue; // the web agency's number in a "website by" line
      const n = parse(c.raw, country, c.source === 'text');
      if (!n) continue;
      add(n, labelFor(c, businessName), 'website', c.source === 'tel');
    }
  }

  const out = [...byNumber.values()].map((e) => {
    // One label per number: the most specific one, plus the Google tag when Google has it too.
    const labels = e.labels.slice().sort((a, b) => RANK[a.kind] - RANK[b.kind]);
    const specific = labels.find((l) => l.kind !== 'main' && l.kind !== 'website' && l.kind !== 'role') || labels.find((l) => l.kind === 'role');
    const isFax = e.kinds.has('fax') && labels.every((l) => l.kind === 'fax' || l.kind === 'website');
    let label;
    let kind;
    if (e.sources.has('google')) {
      label = specific && specific.kind !== 'fax' && specific.label !== 'Office' ? `${GOOGLE_LABEL} · ${specific.label}` : GOOGLE_LABEL;
      kind = 'main';
    } else if (isFax) {
      label = labels.find((l) => l.kind === 'fax').label;
      kind = 'fax';
    } else {
      const best = labels.find((l) => l.kind !== 'fax') || labels[0];
      label = best.label;
      kind = best.kind;
    }
    if (e.mobile && !/mobile/i.test(label)) label += ' (mobile)';
    return { number: e.number, e164: e.e164, label, kind, sources: [...e.sources], mobile: !!e.mobile, tel: e.tel, count: e.count };
  });
  out.sort((a, b) => RANK[a.kind] - RANK[b.kind] || b.count - a.count);
  return out.slice(0, MAX_NUMBERS);
}

/** Website numbers for the "Phone vs Google" check, without fax lines: the shape extras.judgePhone reads. */
function forCheck(contacts) {
  return (contacts || [])
    .filter((c) => c.sources.includes('website') && c.kind !== 'fax')
    .map((c) => ({ digits: c.e164.replace(/x.*$/, '').replace(/\D/g, ''), display: c.number, tel: c.tel, count: c.count }));
}

/** For the sheet: "Main (Google listing): (816) 531-1000; Dr. Sarah Lee: (816) 555-0199; Fax: (816) 555-0100". */
function format(contacts) {
  return (contacts || []).map((c) => `${c.label}: ${c.number}`).join('; ');
}

/** Reads the sheet text back into [{ label, number }]. */
function parseCell(s) {
  return String(s || '').split(/;\s+/).map((part) => {
    const i = part.lastIndexOf(': ');
    return i > 0 ? { label: part.slice(0, i).trim(), number: part.slice(i + 2).trim() } : { label: '', number: part.trim() };
  }).filter((x) => x.number);
}

module.exports = { collect, forCheck, format, parseCell, labelFor, namesIn, roleFrom, GOOGLE_LABEL, MAX_NUMBERS };

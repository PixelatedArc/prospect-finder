# ZFR Cold Reachout Agent

by **Hasan Zafar** · Webflow & Framer Developer

*Formerly called Prospect Finder. See [Upgrading from Prospect Finder](#upgrading-from-prospect-finder).*

A Windows desktop app that finds local businesses with weak websites and helps you reach them.

You type a niche and a city (for example *dentist* in *Kansas City MO*). The app searches Google Maps, skips the top results, opens the next 5 to 10 business websites and checks each one:

- a separate page for each service
- FAQ content
- real business schema (the code that tells Google and AI assistants what the business is)
- whether the site works on a phone
- tap-to-call on phones
- whether the phone number on the site matches the Google listing

It also collects **every phone number the business publishes** (on Google and on its website) and, where the site makes it clear, **whose number each one is**: a named person, a branch, or a line such as Appointments, Billing, Text or Fax.

Results go to your Google Sheet, one tab per day, with a serial number for every business. From there the app writes a personal email for each weak site, tracks replies in Gmail, prepares one follow-up, and builds a full audit report for anyone who asks.

Nothing is stored on the PC except one small settings file. Everything else lives in your Google Sheet.

**Contents**

- [Install on a new PC](#install-on-a-new-pc-no-coding-needed)
- [Connect it to your Google Sheet and Gmail](#connect-it-to-your-google-sheet-and-gmail)
- [Updating to a new version](#updating-to-a-new-version) (and [upgrading from Prospect Finder](#upgrading-from-prospect-finder))
- [How the process works](#how-the-process-works)
- [Running a search](#running-a-search)
- [What each check means](#what-each-check-means)
- [Priority: who to email first](#priority-who-to-email-first)
- [What goes into your Google Sheet](#what-goes-into-your-google-sheet)
- [Emailing the weak sites](#emailing-the-weak-sites)
- [Replies, follow-ups and the scorecard](#replies-follow-ups-and-the-scorecard)
- [Audit report on demand](#audit-report-on-demand)
- [Email settings and templates](#email-settings-and-templates)
- [Built-in limits and safeguards](#built-in-limits-and-safeguards)
- [Countries and anti-spam law](#countries-and-anti-spam-law) (and [calling the phone numbers](#calling-the-phone-numbers))
- [Privacy: what is kept on the PC](#privacy-what-is-kept-on-the-pc)
- [Troubleshooting](#troubleshooting)
- [For developers](#for-developers-run-or-build-from-source)

---

## Install on a new PC (no coding needed)

1. Go to this repository's **Releases** page (right-hand side on GitHub) and download **ZFR-Cold-Reachout-Agent-Windows.zip** from the latest release.
2. Right-click the zip, choose **Extract All**, and pick a permanent place such as `Documents\ZFR Cold Reachout Agent`. Do not run it from inside the zip.
3. Open the extracted folder and double-click **Create Desktop Shortcut.bat**. A **ZFR Cold Reachout Agent** icon appears on your desktop. (The script also clears Windows' "downloaded from the internet" flag on the app files so they open normally.)
4. Open the app from that icon.

If Windows shows "Windows protected your PC", click **More info**, then **Run anyway**. The app is not code-signed, which is why Windows asks.

If you move the folder later, run **Create Desktop Shortcut.bat** again.

**Requirements:** Windows 10 or 11 and an internet connection. Google Chrome and Node.js are *not* needed (the app has its own browser).

Only one copy of the app runs at a time; opening it again brings the existing window to the front.

## Connect it to your Google Sheet and Gmail

The app talks to your sheet and Gmail through a small script (the "connector") that lives inside your own Google Sheet. Emails go out from whichever Google account deploys it.

### If you already use the app on another PC

1. On the PC that is already connected, open **Google Sheet and Gmail connection** and press **Copy connection code**.
2. Send that code to yourself (it is private: it is the key to your sheet and Gmail connection).
3. On the new PC, paste it into the same box and press **Connect**.

That is all. Both PCs now use the same sheet and the same Gmail.

### First time ever (about 2 minutes)

1. In a browser signed in **only** as the Google account you send outreach from (a private window is easiest), go to **sheets.new** and name the sheet (for example *AI visibility outreach*). The app creates all the tabs itself.
2. In the sheet: **Extensions > Apps Script**. Delete any code there.
3. In the app, press **Copy the connector code**, paste it into Apps Script, and press **Save**. Always copy it from the app: the button puts your private key into the code.
4. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Press **Deploy** and allow access (choose **Advanced > Go to project** if Google warns that it is unverified: it is your own script).
5. Copy the **Web app URL** (it starts with `https://script.google.com/macros/s/` and ends with `/exec`), paste it into the app and press **Connect**.

The badge at the top right changes to **Google Sheet: connected**. Clicking the badge at any time opens the connection panel.

Then fill in **Email settings and template**: your name and a real postal address (required by anti-spam law), and your offers. Replies show "[YOUR OFFER GOES HERE]" until you tick **Use these offers in replies**.

**How the connection is protected:** the app makes a random private key the first time it starts. The connector only answers requests that carry that key, so nobody who finds the web app link can use it. The connection code is simply `web app URL#key=your-key`.

## Updating to a new version

1. Download the new **ZFR-Cold-Reachout-Agent-Windows.zip** from Releases.
2. Close the app, then replace the old **App** folder with the new one. Your settings are kept (they live in `%APPDATA%\ZFR Cold Reachout Agent`, not in the app folder).
3. If the release notes say the connector changed: in the app press **Copy the connector code**, paste it over the code in Apps Script, then **Deploy > Manage deployments > pencil (Edit) > Version: New version > Deploy**. The web app link stays the same, so the app needs no change.

### Upgrading from Prospect Finder

This app used to be called **Prospect Finder**. From version 1.1.0 it is named **ZFR Cold Reachout Agent**, with a new icon and the ZFR brand in the window header.

1. Download **ZFR-Cold-Reachout-Agent-Windows.zip** from the latest release and extract it as above.
2. Double-click **Create Desktop Shortcut.bat**. It adds the new icon and removes the old **Prospect Finder** shortcut.
3. Open the app. On its first start it copies your old settings from `%APPDATA%\Prospect Finder` (sheet connection, name, address, templates and offers), so there is nothing to set up again. The old folder is left as it was.
4. Once the new app works, delete the old Prospect Finder folder.

The connector in your Google Sheet does not need to change, and your sheet, tabs and serial numbers stay the same.

### Older connector

If the app ever says *"Your sheet has an older connector"*, do step 3. The current connector is version 8 (it reads the Phone Numbers column back for the Audit report; older connectors still save the column). Older date tabs are upgraded automatically (a `#` column and any new columns are added).

---

## How the process works

1. **Find:** run a niche and city. Weak sites (failing 2 or 3 of the 3 AI checks) get a priority: High, Medium or Low.
2. **Email:** each weak site gets a personal email built from what was found: their Google rating, up to three problems (phone and mobile first), a competitor from the same search that is already doing it right, and an offer of a free breakdown. Create Gmail drafts, or send from the app.
3. **Replies:** every time the app opens it checks Gmail. Real replies (also from a colleague) are marked and a reply with the full breakdown is drafted for you. "No thanks" and bounces go to Do Not Contact. Out-of-office replies are ignored.
4. **Follow up once:** after 4 days without an answer, one short follow-up in the same thread.
5. **Record the outcome:** in the sheet, set a business's Status dropdown to *call booked*, *won* or *lost*. The app never overwrites those.
6. **Audit report:** type a serial number, email or website into the Audit report box to get the full breakdown plus your two offers.
7. **Scorecard:** reply rate, calls and wins per niche and city. Keep the searches that get replies; drop the ones that do not.

The same steps are shown inside the app under **How the whole process works**.

---

## Running a search

The top card of the app:

| Field | What it does |
|---|---|
| **Niche / service** | What to search for. Suggestions: dentist, plumber, HVAC, roofer, chiropractor, electrician, personal injury lawyer, med spa, veterinarian, auto repair, landscaper, pest control. Any other niche also works. |
| **Country** | United States, United Kingdom, Canada, Australia, New Zealand or Ireland. Outside the US a short note shows that country's cold-email rules. The website checks are written for English-language sites. |
| **City** | Start typing: every city and town in that country is suggested, largest first (arrow keys and Enter to pick). Any place you type yourself also works. US, Canada and Australia use "Columbus OH" style; the others use "Leeds, England" style, and the country name is added to the search automatically. |
| **Sites to check** | 5 to 10 (default 8). Only websites that were actually checked count toward this number. |
| **Skip top results** | 0 to 5 (default 3). The top Google Maps results are usually already strong, so they are skipped. |
| **Show the browser while it works** | On by default. Untick to let the browser run hidden. If Google asks for an "I'm not a robot" check, the browser window is shown anyway. |

The app remembers your last niche, country, city and options.

Press **Run**. A separate browser window opens on the right and:

1. searches Google Maps for "*niche* in *city*", accepts Google's cookie screen if it appears, scrolls the results, and ignores **Sponsored** listings and duplicates;
2. skips the top results you chose;
3. opens each next listing and reads its website and phone number;
4. checks the website (see below), visiting a few pages: the homepage (and the real homepage if Maps links to a sub-page), the services page, one service page, the FAQ page, the contact or about page, and one team, staff or locations page (where named and per-branch phone numbers usually are);
5. opens the homepage again the way a phone would, to check mobile layout and tap-to-call.

It looks at up to 25 listings past the skipped ones to find enough websites. About 8 sites take roughly 5 minutes. Leave the browser window alone while it runs.

**Businesses that are left out or not scored**

- **No website:** listings without a website, or whose only link is Facebook, Instagram, Yelp, Linktree, a booking site (Zocdoc, Calendly, Vagaro, Booksy, Square...), a directory or Google's own pages. They appear as "no website" and are not scored.
- **Already in your sheet:** any business whose website is on any date tab is skipped, so nobody is checked twice.
- **Your skip list:** businesses whose name contains a word from **Never check businesses whose name contains** (in the connection panel). It starts with big chains such as Aspen Dental, Heartland Dental, Roto-Rooter, Mr. Rooter, Mr. Electric, ServiceMaster, Servpro, Terminix, Orkin, Midas, Jiffy Lube, Firestone, Pep Boys and Morgan & Morgan. Edit the comma-separated list as you like.
- **Could not check:** sites that did not load, had an SSL certificate error, or blocked the visit ("blocked, check manually").

**Stop:** press **Stop** (or close the browser window) to end a run after the current page. Nothing from a stopped run is written to the sheet.

**Results table:** each business appears as soon as it is checked, with its rating and reviews, the three checks, the WEAK / ok result, Priority (hover to see why), phone and mobile problems, schema detail, agency credit, owner name and email, every phone number with whose it is, and other issues. Click a website to open it in your normal browser. When the run finishes, the `#` column shows each business's serial number and the score shows "Weak sites: X of Y". **Open Google Sheet** jumps to that day's tab.

If the sheet is not connected (or writing failed), **Copy rows (paste into the sheet)** copies the results so you can paste them into column A yourself before closing the app.

The **Activity log** panel at the bottom records every step of every run, email and Gmail check.

---

## What each check means

### The three AI checks (decide WEAK or ok)

A site that fails **2 or 3** of these is marked **WEAK (2/3)** or **WEAK (3/3)**; otherwise **ok (0/3)** or **ok (1/3)**.

- **Service pages:** passes when the site links to at least 3 individual service pages (from the menu, a services hub page, or links that use that trade's service words) *and* the service page opened has real content (120+ words).
- **FAQ:** passes when the site has FAQPage schema, an FAQ page with 3 or more questions, or an FAQ section with 3 or more questions (2 when it has an FAQ heading).
- **Schema:** passes only when the schema declares the business itself (Dentist, Plumber, LocalBusiness and so on, in JSON-LD or microdata). The automatic schema website builders add (Organization, WebSite, BreadcrumbList) counts as "no". The **Schema Detail** column explains what was found, for example `Dentist: name, address, phone, hours + 4 services, FAQPage. Strong.` It notes when the type is not the one that trade should use, which core fields are missing, and grades the schema **Strong**, **OK** or **Thin**.

### The phone-side checks

- **Mobile:** the homepage is opened as a 390 px wide phone with touch. If the page is wider than a phone screen it fails, either as "no mobile layout, phones show the shrunken desktop page" or "wider than a phone screen". A site that fits but has a lot of very small text is "yes, but some text is very small".
- **Tap to Call:** looks for a call link (`tel:` or `callto:`). Results: *yes*, *yes, but only inside the menu*, *yes, but not on the first screen*, or *no*. A call button that stays pinned while scrolling counts as on the first screen.
- **Phone vs Google:** compares the numbers on the site with the Google listing. Results: *match*, *different* (shows both numbers), *unclear* (several numbers, none is Google's), *not on site* (no number as text) or *no phone on the Google listing*. Fax numbers and the web agency's number are left out of this check. Numbers are read the way the chosen country writes them, so UK, Irish, Australian and New Zealand numbers are understood as well as US and Canadian ones.

### What else is collected

- **Agency Credit:** the "website by..." credit or agency link in the footer, or *none* plus the platform (Wix, Squarespace, GoDaddy, WordPress, Webflow...).
- **Owner Email:** the best email address that belongs to the business, marked *(personal)* or *(generic)*. Personal-looking addresses are preferred over info@ or office@. If there is none: *not found (form only)* or *not found*.
- **Owner Name:** the owner, founder or lead doctor, only when the site makes it clear (a wrong name in a greeting is worse than none). Doctors are greeted as "Dr. Lastname", others by first name.
- **Other Issue:** a website-builder site with no agency, a thin homepage (under 250 words), an old footer copyright year, no H1 heading, no HTTPS.
- **Google Rating:** stars and number of reviews, for example `4.8 (288)`.

### Phone numbers, and whose number each one is

The **Phone Numbers** column lists every number the business publishes, for example:

`Main (Google listing): (816) 531-1000; Dr. Sarah Lee: (816) 555-0199; Jane Cole: (816) 555-0142; Billing: (816) 555-0177; Text: (816) 555-0188; Fax: (816) 555-0100`

- **Where they come from:** the Google Maps listing (Google shows one number, labelled *Main (Google listing)*) and the website: tap-to-call links, numbers written on the page, and the site's schema code. Pages read: the same ones as the checks, plus one team, staff or locations page.
- **Whose number it is:**
  - **A person**, only with real evidence: the site's schema says so, the name has "Dr." or a credential (DDS, MD, Esq...), a job title sits beside it (manager, hygienist, attorney...), or it heads a team or staff card. Two capitalised words alone are never taken as a name, because a wrong name is worse than none.
  - **A branch**, from the heading of a location card ("Overland Park Office").
  - **A line**, from the words just before the number: Office, Front desk, Appointments, Billing, Sales, Emergency / after hours, Text, Toll-free, Mobile, Fax.
  - Otherwise just *Website*. When Google's number is also on the site with a more specific label, both show: *Main (Google listing) · Headingley Office*.
- **Mobiles** are marked *(mobile)* where the country's numbering shows it (UK, Ireland, Australia, New Zealand; US and Canadian numbers cannot be told apart).
- **Left out:** the web agency's number in a "website by" line, dates, reference and company numbers (every number is checked against the chosen country's numbering rules).
- The same number written several ways is listed once. Order: Google's number, people, branches, other lines, fax last. At most 10 per business.
- Businesses with **no website** still get their Google number, so you can call them.
- **Cannot be read:** numbers inside images and "click to reveal" numbers. Some sites show a call-tracking number that changes per visitor; the Phone vs Google check flags those as *different*.

---

## Priority: who to email first

Every WEAK site gets a score and a label: **High** (65+), **Medium** (45 to 64) or **Low**. It adds up:

| Signal | Points |
|---|---|
| Google reviews: 200+ / 75+ / 25+ / fewer | 30 / 22 / 12 / 4 |
| Rating 4.5 or higher | +5 |
| Fails 3 of 3 checks / 2 of 3 | 25 / 18 |
| Personal email / generic email / none | 20 / 10 / 0 |
| No agency looks after the site | +10 |
| Owner name known | +10 |
| Phone number differs from Google | +8 |
| Not built for phones (or, if it is, no tap-to-call) | +8 (or +4) |

Emails are listed best prospects first, so your daily limit is spent on them.

---

## What goes into your Google Sheet

### Date tabs

Each run is written to a tab named with that day's date (for example `Nov 16, 2026`); a new day gets a new tab. Batches on the same day are separated by a blank row. The first row of each batch carries the search ("Dentist, Kansas City MO") and the weak-site score.

Columns: **#** (serial number, unique across the whole sheet), Niche, Business Name, Website, FAQ, Service Page, Schema, Other Issue, Schema Detail, Weak? (fails of 3), Agency Credit, Owner Email, Weak Sites Score, Owner Name, Google Rating, Priority, Status, Status Date, Mobile, Tap to Call, Phone vs Google, Phone Numbers, Audit Summary (the full breakdown for weak sites).

**Status** is a dropdown: *drafted*, *sent*, *follow-up drafted*, *follow-up sent*, *replied*, *call booked*, *won*, *lost*, *not interested*, *bounced*. The app updates it as things happen (with the date in Status Date). *call booked*, *won* and *lost* are yours to set; the app never overwrites them, and nobody marked that way gets a follow-up.

### Other tabs the app creates

- **Email Log:** every draft and send, with the business, address, subject, status, search, sent date, follow-up date, reply date and the start of their reply. This is how the app makes sure nobody is emailed twice.
- **Do Not Contact:** one email address or one whole domain per row. Anyone listed is always skipped. "No thanks" replies and bounced addresses are added automatically; add others by hand.
- **Scorecard:** placed first in the sheet and rebuilt on every Gmail check. Shows emails sent and replies in the last 7 days, then for all searches together and for each search: sites checked, weak, emailed, replied, reply rate, calls booked, won, and not interested / bounced.

---

## Emailing the weak sites

After a run, **Next step: email the weak sites** lists a ready-written email for every WEAK site that publishes an address. Weak sites with no email are named so you can use their contact form or phone instead.

- Each email shows the address and whether it is personal or generic, the Priority tag (hover for the reasons) and, for loaded rows, which day it came from.
- Click **read / edit** to change the subject or message. Untick a business to leave it out.
- Some rows are greyed out: *do not contact*, *already emailed*, or *draft waiting in Gmail Drafts*.
- **Create Gmail drafts** puts them in Gmail > Drafts for you to read and send yourself. Best choice while you are getting started.
- **Send now** asks you to confirm (showing about how long it will take and any country rules), then sends from your Gmail one at a time with a pause of 1.5 to 4 minutes between emails. Keep the window open; **Stop sending** stops before the next one.
- Sending is blocked if a message still contains a `{{placeholder}}`, or if your name and postal address are not filled in.
- The counter shows "Sent today: X of your limit" and which Gmail address sends.
- Changing your name, address, subject or message rebuilds the list, as long as nothing in it has been drafted or sent yet.

### Drafts you are not ready to send

They stay in Gmail > Drafts as long as you like. Send them from Gmail whenever you are ready; the app notices on its next check, marks them *sent* and starts the 4-day follow-up clock from that day. They are never drafted twice. If you delete a draft in Gmail instead, the app frees that business so it can be emailed again later.

### Email weak sites from earlier runs

Load the WEAK rows back from your sheet and email them later. **Which days:** most recent day, today, yesterday, this week (Monday to today), last week (Monday to Sunday), last 7 / 14 / 30 days, this month, all days, one specific day, or custom From and To dates. Businesses already emailed or with a draft waiting are hidden unless you untick **Hide businesses already emailed or with a draft waiting**. Loaded emails use each row's own niche and city, and name the strongest competitor from that same search.

---

## Replies, follow-ups and the scorecard

Every time the app opens (and when you press **Check Gmail for replies**) it looks through your Gmail (the last 90 days) for each business you emailed:

- **A draft you sent from Gmail** is marked *sent*. **A draft you deleted** frees that business again. Drafts still waiting are counted.
- **A real reply** (from their address, or from anyone else answering in the same thread, such as an office manager) is marked *replied*. The app shows the first lines of what they wrote and puts a reply in Gmail > Drafts, in their thread, addressed to whoever answered, with their full website breakdown and your two offers. Read it, adjust it, and send it the same day. (It is only drafted when your name is filled in under Email settings. Replies are never sent automatically.)
- **"No thanks"** (not interested, unsubscribe, remove me, stop emailing...) is marked *not interested* and added to Do Not Contact.
- **A bounce** is marked *bounced* and added to Do Not Contact.
- **Out-of-office and other automatic replies** are not counted as an answer, so the follow-up still happens.

**Follow-ups due** lists everyone emailed at least 4 days ago with no answer and no follow-up yet. Each has a short follow-up you can edit; **Create follow-up drafts** or **Send now** puts it in the same Gmail thread. One follow-up per business, then never again. Follow-ups count toward your daily limit.

Each check looks at up to 80 open conversations (about 3.5 minutes at most). If there are more, it says so; press the button again to check the rest.

The scorecard numbers (sites checked, weak, emailed, replied, reply rate, calls booked, won) appear in the app; **Open scorecard** opens the Scorecard tab.

---

## Audit report on demand

Someone asked for the breakdown? In the **Audit report** box type their serial number from the `#` column, or paste their email address, website or part of the business name, and press **Load report** (or Enter). If several businesses match, pick one from the list (up to 10 are shown).

The report is written from what the app found on their site:

- **At a glance:** phone matches Google, works on phones, tap-to-call, schema, FAQ, a page for each service.
- **What to fix, most urgent first:** phone problems and mobile first, then schema, FAQ and service pages. Each one has *What I found*, *Why it matters* and *What to do*.
- **Other things I noticed:** HTTPS, old copyright, thin homepage, missing H1, website builder.
- **What is already working:** including a strong Google rating.

Under the title, **Phone numbers** lists every number on record for them (needs connector version 8), so you can call while the report is open.

Two tabs: **Reply email (report + your two offers)** and **Report only**. Edit anything in the box, then **Copy**, or **Create Gmail draft reply** to put it in your Drafts as a reply in their thread. That button only works once they have replied to your email (otherwise there is no thread to reply in; use Copy instead).

---

## Email settings and templates

Open **Email settings and template**. Everything saves as soon as you change it.

- **Your name** (shown as the sender) and **your postal address** (required by law in every email).
- **Most emails to send per day:** 5, 10 (default), 15, 20, 30 or 40.
- **Subject** and **Message** of the first email. Placeholders filled in for each business:

| Placeholder | Becomes |
|---|---|
| `{{greeting}}` | the owner's name when the site shows it, otherwise "there" |
| `{{business}}` | the business name, shortened ("Smile Co - Austin TX" becomes "Smile Co") |
| `{{website}}` | their domain |
| `{{niche}}`, `{{city}}` | the search |
| `{{customers}}` | patients, homeowners, clients, pet owners, drivers... depending on the trade |
| `{{opener}}` | their Google rating as a compliment when it is good (4.3+ stars, 15+ reviews), otherwise a plain opening line |
| `{{findings}}` | up to 3 problems in plain words, phone and mobile first |
| `{{missing}}` | how many AI checks failed ("two" or "three") |
| `{{proof}}` | a competitor from the same search whose site passes every check; left out when there is none |
| `{{sender}}`, `{{address}}` | your name and postal address |

The default subject is `{{business}} on ChatGPT`. FAQ and service-page findings are worded "I couldn't find...", because the app only sees the pages it can reach. Keep the last line that lets people say no.

- **Your two offers** (go into the reply and the audit report email): **Option 1, fix their current website** (name, what is included, price, delivery time, and an optional booking link such as Calendly) and **Option 2, a new AI-ready website you build and look after** (name, what is included, price). They start with placeholder 2026 US prices (*AI Visibility Fix*, $950, 7 days; *AI-ready website*, $2,500 to build then $149 a month). Until you tick **Use these offers in replies**, replies show "[YOUR OFFER GOES HERE]" instead, so a placeholder price can never reach a client. With a booking link, the offer ends with it; without one, it asks for a good time for a 15-minute call.
- **Reply when someone answers** (drafted for you, never sent automatically): `{{summary}}` is the full breakdown, `{{offer}}` is your two offers, plus `{{greeting}}`, `{{business}}`, `{{website}}`, `{{sender}}`.
- **Follow-up after 4 days without an answer:** `{{greeting}}`, `{{business}}`, `{{website}}`, `{{sender}}`.
- **Restore the original templates** puts back the default subject, message, reply and follow-up.

Emails are written in the words of the trade (for example "dental implants" and "whether you take their insurance" for dentists, "water heater repair" for plumbers). Dentists, chiropractors, vets, med spas, lawyers, plumbers, HVAC, roofers, electricians, pest control, landscapers and auto shops have their own wording; other niches get general wording.

---

## Built-in limits and safeguards

- 10 emails a day by default, never more than 40, counted in your sheet so the limit holds across all your PCs; follow-ups included. The app also stops when Google's own sending quota is used up.
- 1.5 to 4 minutes between sends.
- Nobody gets a first email twice or more than one follow-up; Do Not Contact (an address or a whole domain) is always respected.
- Only WEAK sites that publish an email address get an email, and only after you press a button.
- Emails only go to addresses that belong to the business: its own domain, a closely related one, or a Gmail/Outlook-type mailbox. An address on another company's domain (often the web agency) and placeholder or system addresses like test@, crud@, webmaster@ or noreply@ are never used.
- Placeholder prices never reach a client until you confirm your offers.
- Plain text only: no tracking pixels, no attachments.
- Text from websites and replies can never become a formula in your sheet.
- Websites are visited like a normal visitor, a few pages each; "I'm not a robot" checks are left for you to complete and are never bypassed.

Google's terms do not allow automated use of Maps, so keep to a few runs a day.

### Staying out of spam (also inside the app under "Sending limits and how to stay out of spam")

- A free @gmail.com account can send to about 100 recipients a day through a connector like this one (Google Workspace about 1,500). Going over locks sending for up to 24 hours.
- Keep spam reports under 0.3% (ideally under 0.1%). With 10 emails a day one report is already over that, so relevance matters more than volume.
- Start slow: 5 to 10 a day in week 1, 15 to 20 in week 2, then at most 30 to 40 per mailbox.
- Use a separate outreach domain on Google Workspace with SPF, DKIM and DMARC, and use it normally for 2 to 3 weeks first.
- Send on weekdays in business hours, reply fast, keep the first email short and link-free, prefer personal addresses over info@.
- If more than 1 in 20 addresses bounce, pause and check the addresses.

## Countries and anti-spam law

This is general guidance, not legal advice.

- **US (CAN-SPAM):** say honestly who you are, no misleading subject lines, a real postal address, an opt-out honored within 10 business days (here: Do Not Contact).
- **UK (PECR) and Ireland (ePrivacy):** cold email to companies (Ltd, LLP, PLC) is allowed with your identity and an opt-out. Sole traders and partnerships need consent first, so skip one-person businesses.
- **Canada (CASL):** consent is normally needed first. The usual exception: the business publishes the address on its own site, your message is about their business, and the site does not refuse unsolicited email.
- **Australia (Spam Act) and New Zealand (UEMA):** similar to Canada.

Outside the US, create drafts and check each site before sending. The app shows these notes on the search form, in the email list and in the send confirmation.

### Calling the phone numbers

Also inside the app under "Sending limits and how to stay out of spam". General guidance, not legal advice.

- **US:** calling a business line by hand is generally fine. Do not text, or use an autodialer or recorded message, without consent (TCPA), and skip personal mobiles on the National Do Not Call Registry.
- **UK and Ireland:** check business numbers against the CTPS and personal or sole-trader numbers against the TPS before cold calling (in Ireland, the National Directory Database opt-out list).
- **Canada, Australia, New Zealand:** check the national Do Not Call lists first.
- Call in business hours, say who you are straight away, and stop if they say no. Never call fax or after-hours emergency lines for sales.

## Privacy: what is kept on the PC

- **Only one file:** `%APPDATA%\ZFR Cold Reachout Agent\settings.json`. It holds your sheet connection and private key, your last search, your skip list, your name and address, your daily limit, your templates and your offers. Only values you changed are saved, so improved defaults arrive with updates.
- **No results on the PC:** every run goes straight to your Google Sheet. If the sheet is not connected, results exist only on screen until you use **Copy rows**.
- **No browsing data:** the browser keeps its session in memory only, its cookies and cache are erased after every run, and anything left from earlier sessions is removed when the app starts.
- The browser window blocks pop-ups, downloads and permission requests (camera, location...), and its sound is muted. The main app window cannot navigate away from the app.
- Keep the connection code private: anyone with it can use your sheet and Gmail connection.

## Troubleshooting

| Message or problem | What to do |
|---|---|
| "Google did not accept the request" | In the Apps Script deployment, **Who has access** must be **Anyone**. |
| "Wrong connection key" | Copy the connector code from the app again and redeploy, or paste the full connection code from your other PC. |
| "That does not look like a web app link" | Paste the **Web app URL** (`https://script.google.com/macros/s/.../exec`), not the editor or sheet link. |
| "Your sheet has an older connector" | Copy the connector code, paste it over the old one, then Deploy > Manage deployments > Edit > Version: New version. |
| Deploy says "You do not have permission" | You are signed into a second Google account, or the sheet belongs to another account. Use a private window with only the outreach account. |
| "Could not read the Google Maps results" | Check the spelling of the niche and city, or try again in a minute. |
| Google asks "I'm not a robot" | Tick it in the browser window; the run continues by itself. |
| "Daily limit of N emails reached" | Continue tomorrow, or raise the limit (at most 40). |
| "There is no email from them in your Gmail yet" | The audit report can only be drafted as a reply once they have written to you. Use **Copy** instead. |
| "Only the most recent emails were checked this time" | Press **Check Gmail for replies** again. |
| Windows protected your PC | **More info > Run anyway**. |

---

## For developers: run or build from source

Needs [Node.js](https://nodejs.org) 20 or newer (LTS) on Windows.

```powershell
git clone https://github.com/PixelatedArc/prospect-finder.git
cd prospect-finder
npm install
npm start          # run the app
npm run build      # build it into dist\win-unpacked
npm test           # self-test of the phone-number feature (sample pages in test\fixtures)
```

To make a release zip: copy `dist\win-unpacked` into a folder named `App` and add `create-shortcuts.ps1` (from `release-extras\App`) inside it. Put `Create Desktop Shortcut.bat` and `READ ME.txt` (from `release-extras`) next to the `App` folder, zip the whole folder as `ZFR-Cold-Reachout-Agent-Windows.zip`, and attach it to a new GitHub release.

The repository keeps its original name (`prospect-finder`); only the app was renamed.

If the app quits straight away when started from VS Code's terminal, run `Remove-Item Env:ELECTRON_RUN_AS_NODE` first.

### Development switches (environment variables)

| Variable | What it does |
|---|---|
| `PROSPECT_AUTORUN` + `PROSPECT_OUT` | Runs one search without the window (`PROSPECT_AUTORUN` is JSON such as `{"niche":"dentist","city":"Columbus OH","count":5}`) and writes the result, events and built emails to the `PROSPECT_OUT` file, then quits. |
| `PROSPECT_SHOT` | Saves a picture of the window to this file and quits. |
| `PROSPECT_DEMO` | With `PROSPECT_SHOT`: loads sample results from this JSON file first. |
| `PROSPECT_EVAL` + `PROSPECT_EVAL_OUT` | With `PROSPECT_SHOT`: runs a script file in the window first and writes its result. |

### Project layout

| Path | What it is |
|---|---|
| `main.js` | App window, the browsing window (phone emulation, memory-only session), settings, sending, and everything that talks to the sheet |
| `preload.js` | The bridge between the screen and `main.js` |
| `src/` | The screen: `index.html`, `app.js`, `style.css`, and `cities.js` (city lists from GeoNames, CC BY 4.0) |
| `engine/runner.js` | One run: Google Maps, then each website; the sheet columns |
| `engine/page-lib.js` | Reads a page: Maps results, schema, FAQ, links, emails, phones, people, the phone-size check |
| `engine/judge.js` | The three checks, schema detail, agency, email choice, owner name, other issues and priority |
| `engine/extras.js` | Mobile, tap-to-call and phone-vs-Google verdicts, and reading them back from the sheet |
| `engine/email.js` | The first email, the follow-up, the reply and the two offers |
| `engine/report.js` | The audit report (website breakdown) |
| `engine/sheet.js` | Calls to the connector and reading rows back from the sheet |
| `engine/periods.js` | Date ranges for loading earlier runs |
| `engine/phones.js` | Every phone number and whose it is: country checks (libphonenumber-js), labels, merging, sheet text |
| `test/` | `npm test`: sample pages and checks for the phone-number feature |
| `apps-script/Code.gs` | The connector (version 8) pasted into the Google Sheet; the app fills in the private key when you copy it |
| `release-extras/` | Files that go into the release zip next to the `App` folder |
| `assets/icon.png` | App icon (the ZFR monogram) |

# ShipChandler Myanmar — website

Plain HTML/CSS/JS. No build step: open `index.html`, or upload the whole folder to any static host.

## Structure (as the client asked)
| Section | File |
|---|---|
| Home + About Us (same page) | `index.html` (About Us is `index.html#about`) |
| Products & Services | `products.html` |
| Request Supply (contact form + Facebook) | `request.html` |

All visible text is the client's copy. The English, Myanmar and Japanese versions are in `js/i18n.js`. `<b>…</b>` marks the client's bracketed bold words.

## Photos
- `images/web/*.webp`: optimised copies of the client photos. The originals in `images/` are untouched.
- `images/world-map.svg`: the international-routes map behind "Asian Ports".
- `images/flags/`: country flags.

### Product photos
Add files with these names in `images/products/`. Each one replaces its placeholder tile automatically:

| Category | Files |
|---|---|
| 1. Drinks | `drinks-1.jpg`, `drinks-2.jpg`, `drinks-3.jpg` |
| 2. Appetizer foods | `appetizers-1.jpg`, `appetizers-2.jpg`, `appetizers-3.jpg` |
| 3. Sweets & snacks | `snacks-1.jpg`, `snacks-2.jpg`, `snacks-3.jpg` |

Category 4 (Personal Necessary Items) has no photos, as in the brief.

## Request Supply form
Fields: Contact Person Name, Ship Name\*, Ship Email\*, Desired Port\*, ETA to Port\*, Order Request Detail, and a Send button.
Requests are emailed to **shipchandlermyanmar@gmail.com** through FormSubmit (free, no server).

**One-time step:** the first time the form is sent, FormSubmit emails an activation link to that Gmail address. Click it once. Test this on the live site, because it may not work when the file is opened directly from your computer.

The Facebook card shows the live page (Facebook's page embed) and links to https://www.facebook.com/shipchandlermyanmar.

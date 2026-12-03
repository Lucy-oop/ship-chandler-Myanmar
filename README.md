# ShipChandler Myanmar — website

Plain HTML/CSS/JS. No build step. Products, page photos and contact details are edited in the admin panel (`/admin`) and stored in `content/*.json`.

**Preview locally:** run `python3 -m http.server` in this folder and open http://localhost:8000. (Opening `index.html` by double-click still works, but the admin-edited content can't load from a `file://` page, so the Products page shows category headings only.)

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

- `images/products/`: product photos. `images/samples/`: spare illustrated placeholders (marked "SAMPLE"), not currently used.
- `images/uploads/`: photos uploaded through the admin.

## CMS / backend
All editable content is loaded at runtime by `js/cms.js`:

| Content | Source while `apiBase` is empty | Backend endpoint |
|---|---|---|
| Contact details, page photos | `content/site.json` | `GET /site` |
| Product categories and products | `content/products.json` | `GET /products` |
| Asian Ports (Home) | `content/ports.json` | `GET /ports` |
| Text overrides (any language) | `content/texts.json` | `GET /texts` |
| Request Supply form | emails via FormSubmit | `POST /supply-requests` |

To connect a backend, set `apiBase` in **`js/config.js`**. The full API contract (fields, examples, CORS, image rules, admin portal checklist) is in **[docs/CMS-API.md](docs/CMS-API.md)**.

## Interim admin panel (until the real admin portal is ready)
Open **`/admin`** on the live site, e.g. https://lucy-oop.github.io/ship-chandler-Myanmar/admin/

It uses [Sveltia CMS](https://github.com/sveltia/sveltia-cms) (free). Every save is a commit to this GitHub repository, and the live site updates a minute or two later. There is no server or database.

What the admin can edit:
| Admin section | What it changes | File |
|---|---|---|
| Products & Services → Product catalogue | Categories (name, short list, icon, colour) and their products (photo, name, note) in English / မြန်မာ / 日本語 | `content/products.json` |
| Site settings → Contact & photos | Email, Facebook link, address; the hero, journey, headquarters and About Us photos | `content/site.json` |

Blank Myanmar or Japanese fields fall back to English.

### Signing in (one-time setup per admin)
1. The admin needs a GitHub account with write access to this repository (repo **Settings → Collaborators**).
2. They create a token: GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**. Repository access: *Only select repositories* → `ship-chandler-Myanmar`. Permissions: **Contents: Read and write**.
3. On `/admin`, choose **Sign In Using Access Token** and paste it. The browser remembers it.

("Sign In with GitHub" needs an extra OAuth helper service. The token method needs nothing else.)

Admin settings (field labels, which repository it saves to) are in `admin/config.yml`.

## Request Supply form
Fields: Contact Person Name, Ship Name\*, Ship Email\*, Desired Port\*, ETA to Port\*, Order Request Detail, and a Send button.
Requests are emailed to **shipchandlermyanmar@gmail.com** through FormSubmit (free, no server). This address is set in `js/main.js` (`ORDER_EMAIL`). Changing the email in the admin changes what the site *shows*, not where orders go.

**One-time step:** the first time the form is sent, FormSubmit emails an activation link to that Gmail address. Click it once. Test this on the live site, because it may not work when the file is opened directly from your computer.

The Facebook card shows the live page (Facebook's page embed) and links to https://www.facebook.com/shipchandlermyanmar.

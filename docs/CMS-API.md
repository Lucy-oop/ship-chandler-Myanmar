# ShipChandler Myanmar: CMS API contract

The website is static HTML/CSS/JS. All editable content (products, photos, ports, contact details and page text) is loaded at runtime from JSON. Your backend provides that JSON, and your admin portal edits it.

**The frontend is already done.** To connect it, set one value in `js/config.js`:

```js
window.SCM_CONFIG = { apiBase: "https://api.example.com/v1" };
```

While `apiBase` is `""`, the site reads the mock files in `content/`. **Each mock file is a valid example response for its endpoint.** Return the same shape and the site works without code changes.

| Method | Endpoint | Mock file | Used on |
|---|---|---|---|
| GET | `{apiBase}/site` | `content/site.json` | every page (contact details, page photos) |
| GET | `{apiBase}/products` | `content/products.json` | Products & Services |
| GET | `{apiBase}/ports` | `content/ports.json` | Home (Asian Ports) |
| GET | `{apiBase}/texts` | `content/texts.json` | every page (optional text overrides) |
| POST | `{apiBase}/supply-requests` | n/a | Request Supply form |

The loader is `js/cms.js`, and the form submit is in `js/main.js`.

---

## General rules

- **Format:** JSON, UTF-8. Myanmar and Japanese text is sent as-is (no escaping needed).
- **CORS:** the site runs on a different origin (e.g. `https://lucy-oop.github.io`). Send `Access-Control-Allow-Origin` for that origin on every endpoint. The POST sends `Content-Type: application/json`, so also answer the `OPTIONS` preflight (allow `POST`, header `Content-Type`).
- **Caching:** the site requests with `cache: no-cache`, so `ETag` or `Last-Modified` with 304 responses is enough. Edits should show up on the next page load.
- **Languages:** every translatable field comes as three keys: `<field>_en`, `<field>_my` (Myanmar), `<field>_ja` (Japanese). `_en` is required. If `_my` or `_ja` is empty or missing, the site shows English.
- **Order:** arrays are displayed in the order you return them. Sorting belongs in the admin portal (drag and drop, or a `sort` column on your side).
- **IDs:** `id` is a stable slug (`[a-z0-9-]`). The site doesn't display it, but keep it so records can be matched.
- **Images:** a string that is either an absolute `https://` URL (e.g. your storage or CDN) or a path relative to the site root (e.g. `images/products/tea-mix.png`). Other schemes (`javascript:`, `data:`) are ignored.
  - Product photos are shown **square** (1:1). Recommend at least 600×600 px, JPG/PNG/WebP, under about 300 KB.
  - Page photos (`site.photos`) are shown large. Recommend at least 1600 px wide.
- **Failures:** if a request fails or returns non-2xx, that part of the page keeps its built-in content. Nothing breaks, so the endpoints can be launched one at a time.

---

## GET /site

Contact details and the fixed photo slots on the pages.

```json
{
  "contact": {
    "email": "shipchandlermyanmar@gmail.com",
    "facebook_url": "https://www.facebook.com/shipchandlermyanmar",
    "address_en": "Osaka, Osaka 530-0014, Japan",
    "address_my": "Osaka, Osaka 530-0014, ဂျပန်",
    "address_ja": "〒530-0014 大阪府大阪市"
  },
  "photos": {
    "hero": "images/web/hero.webp",
    "journey_1": "images/web/foodstuffs.webp",
    "journey_2": "images/web/vessel.webp",
    "journey_3": "images/web/heartwarming.webp",
    "headquarters": "images/web/port.webp",
    "about_main": "images/web/preparing.webp",
    "about_small": "images/web/handoff.webp"
  }
}
```

| Field | Notes |
|---|---|
| `contact.email` | Shown in the header card and footer. Must look like an email address. |
| `contact.facebook_url` | Must start with `https://www.facebook.com/`. Also updates the Facebook page embed on Request Supply. |
| `contact.address_*` | Footer and headquarters card. |
| `photos.hero` | Home: large top photo (shown 21:9 on desktop, 4:3 on phone). |
| `photos.journey_1..3` | Home: three portrait photos (4:5): packing, delivery, seafarer. |
| `photos.headquarters` | Home: headquarters card (16:9). |
| `photos.about_main` / `about_small` | About Us: large portrait photo (4:5) and small overlapping photo (4:3). |

Every photo key is optional. A missing key keeps the built-in photo.

## GET /products

Categories, each with its products, as shown on the Products & Services page.

```json
{
  "categories": [
    {
      "id": "drinks",
      "title_en": "Drinks", "title_my": "အချိုရည်များ", "title_ja": "飲み物",
      "summary_en": "Coffee, tea, dry tea leaves", "summary_my": "…", "summary_ja": "…",
      "icon": "cup",
      "color": "c1",
      "products": [
        {
          "id": "3-in-1-coffee-mix",
          "name_en": "3-in-1 Coffee Mix", "name_my": "ကော်ဖီမစ်", "name_ja": "3in1 コーヒーミックス",
          "note_en": "", "note_my": "", "note_ja": "",
          "image": "images/products/coffee-mix.png"
        }
      ]
    }
  ]
}
```

| Field | Notes |
|---|---|
| `title_*` | Category heading. `_en` required. |
| `summary_*` | Optional one-line list under the heading. |
| `icon` | One of `cup`, `leaf`, `candy`, `soap`, `box`. Anything else falls back to `box`. |
| `color` | One of `c1` (tan), `c2` (green), `c3` (rose), `c4` (sea blue). |
| `products[].name_*` | Product name. `_en` required. |
| `products[].note_*` | Optional small line under the name (pack size, weight, price…). |
| `products[].image` | Optional. Without it, the category icon is shown. |

Categories are numbered 01, 02… automatically in the order returned. Return only published items; there is no `visible` flag on the frontend, so filter on your side.

## GET /ports

The "Asian Ports" section on the Home page. The headquarters card is not part of this endpoint: its photo, address and email come from `/site`.

```json
{
  "ports": [
    {
      "id": "th",
      "country_en": "Thailand", "country_my": "ထိုင်း", "country_ja": "タイ",
      "city_en": "Bangkok", "city_my": "ဘန်ကောက်", "city_ja": "バンコク",
      "flag": "images/flags/th.svg"
    }
  ],
  "also": [
    { "id": "cn", "name_en": "Shanghai, China", "name_my": "…", "name_ja": "…", "flag": "images/flags/cn.svg" }
  ]
}
```

- `ports`: the cards (designed for 4, displayed 2 per row).
- `also`: the small pills under the cards. An empty array hides the row.
- Flags for `au cn jp ph sg th vn` already exist in `images/flags/`. For other countries, upload a flag image.

## GET /texts (optional)

Overrides for any fixed text on the site. Keys are the translation keys in `js/i18n.js` (for example `home.title`, `about.p1`, `products.intro`, `f.send`).

```json
{
  "en": { "about.p2": "With over 10 years of experience across <b>Asian ports</b>, …" },
  "my": {},
  "ja": {}
}
```

- Only include keys that changed. Anything not listed keeps the text in `js/i18n.js`.
- Allowed HTML: `<b>`, `<strong>`, `<i>`, `<em>`, `<br>`, `<a href="…">` (http, https, mailto or relative links) and `<span class="hl">` (the orange brush underline in the home title). All other tags and attributes are stripped in the browser.
- Return `{}` or 404 if you don't support this yet.

---

## POST /supply-requests

Sent by the Request Supply form when `apiBase` is set. Without `apiBase`, the form emails `shipchandlermyanmar@gmail.com` through FormSubmit instead.

**Request** (`Content-Type: application/json`)

```json
{
  "contact_name": "U Aung",
  "ship_name": "MV Golden Star",
  "ship_email": "master@goldenstar.example",
  "port": "Bangkok",
  "eta": "2026-12-20",
  "details": "10 boxes tea mix, 5 laphet…",
  "lang": "my"
}
```

| Field | Required | Notes |
|---|---|---|
| `contact_name` | no | |
| `ship_name` | **yes** | |
| `ship_email` | **yes** | Validate the email format. |
| `port` | **yes** | Free text, as typed by the customer. |
| `eta` | **yes** | `YYYY-MM-DD`. |
| `details` | no | Free text, can be long. |
| `lang` | n/a | Language the customer was using (`en`, `my`, `ja`). Useful for replying. |

**Response**

- Success: any 2xx with `{ "ok": true, "id": "…" }` (`id` is optional). The form shows "Thank you! Your request has been sent." and clears.
- Error: non-2xx, or `{ "ok": false, "message": "…" }`. The form shows a generic "please try again" message, so `message` is for your logs only.

Recommendations:
- Validate server-side. Browser checks can be bypassed.
- Rate-limit by IP. A hidden honeypot field is already checked in the browser, but that alone won't stop direct posts.
- Email the team when a request arrives (today's behaviour), and list requests in the admin portal with a status (new, quoted, delivered).

---

## Admin portal: what it needs to cover

| Screen | Edits | Endpoint it feeds |
|---|---|---|
| Products | Categories (name ×3 languages, summary ×3, icon, colour, order) and products inside each (photo upload, name ×3, note ×3, order, publish on/off) | `/products` |
| Ports | Port cards and "also" pills (country/city ×3, flag, order) | `/ports` |
| Contact & photos | Email, Facebook URL, address ×3, the 7 page photo slots | `/site` |
| Page text (optional) | Override texts by key, per language | `/texts` |
| Supply requests | List, view, status | `POST /supply-requests` |

---

## Testing the connection

1. Serve the site locally: run `python3 -m http.server 8000` in the project folder and open http://localhost:8000.
2. Set `apiBase` in `js/config.js` to your API, and allow `http://localhost:8000` in CORS.
3. Check each page in the browser's Network tab: `site`, `texts`, `products` (Products page) and `ports` (Home) should return 200.
4. Change something in the admin portal and reload. It should appear immediately.

**Interim admin:** until the portal is ready, `/admin` (Sveltia CMS, configured in `admin/config.yml`) edits the mock files in `content/` through GitHub. Delete the `admin/` folder once the real backend is live.

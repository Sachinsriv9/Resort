# Arya Lawn — Wedding Lawn, Banquet & Resort Website

Website built for **Arya Lawn** (*The Arya’s Banquet & Resort*), located on Shahjahanpur–Lucknow Road (NH-30), Nariyawal, Bareilly, Uttar Pradesh 243123.

> **Authenticity & Launch Readiness Notice:** This build uses verified public business information where confirmed and **clearly marked illustrative preview placeholders** for photography until Arya Lawn’s original photographs, videos, phone number, WhatsApp number, email address, and live backend enquiry endpoint are supplied by management.

---

## 1. Verified Business Information Summary

| Field | Status | Details |
| :--- | :--- | :--- |
| **Business Name** | Verified | Arya Lawn — *The Arya’s (Banquet and Resort)* |
| **Category** | Verified | Wedding Lawn, Banquet Hall, Resort & Event Venue |
| **Address** | Verified (public listings) | Near Indian Oil Petrol Pump, 7th Km Stone, Shahjahanpur–Lucknow Road (NH-30), Nariyawal, Bareilly, Uttar Pradesh 243123, India |
| **Google Business Profile** | Verified (provided link) | `https://share.google/TgWEU5OBb1GTa5ekr` |
| **Google Maps Directions** | Safe destination query | `https://www.google.com/maps/search/?api=1&query=The+Arya%27s+Banquet+and+Resort+Nariyawal+Bareilly+243123` |
| **Listed Facilities** | Verified (public directories) | Outdoor Wedding Lawn, Indoor Banquet Hall, Guest Rooms & Changing Suites, Dedicated On-Site Parking (valet supported), Catering (Veg/Non-Veg), Decoration & Staging, Power Backup |
| **Listed Event Types** | Verified | Weddings, Engagements, Receptions, Birthdays, Anniversaries, Family Gatherings, Corporate Events |
| **Phone Number** | **Pending Confirmation** | Not hardcoded to prevent publishing an outdated/unverified number |
| **WhatsApp Number** | **Pending Confirmation** | Set `whatsappNumber` in `js/main.js` once officially confirmed |
| **Email Address** | **Pending Confirmation** | Optional — add once confirmed |
| **Exact Capacity / Room Count** | **Pending Confirmation** | Public directories list conflicting figures (250–400 vs. 1,000–1,200 guests); omitted intentionally until confirmed by management |
| **Opening Hours / GPS Coords** | **Pending Confirmation** | Confirm exact hours and lat/lng before adding to Schema.org JSON-LD |
| **Official Social Links** | **Pending Confirmation** | Add verified Instagram / Facebook URLs once supplied |
| **Customer Testimonials** | **Pending Confirmation** | Intentionally omitted (no fabricated reviews or awards) |

---

## 2. Project Structure

```text
d:\Resort\
├── index.html          # Main Homepage (Hero, Highlights, Why Choose, Preview Gallery, Location, CTA)
├── gallery.html        # Filterable Photo & Video Gallery with accessible Lightbox & swipe navigation
├── contact-us.html     # Dedicated Contact Us Page with validated Enquiry Form & honest backend fallback
├── css/
│   ├── style.css       # Design tokens, typography, layout, components
│   ├── animations.css  # Smooth progressive reveals, page fades, reduced-motion support
│   └── responsive.css  # Responsive rules (320px through 1920px+)
├── js/
│   ├── main.js         # Centralized ARYA_CONFIG, sticky nav, mobile drawer, scroll reveals, WhatsApp modal
│   ├── gallery.js      # Category filtering, URL query filter support, lightbox, touch swipe, lazy video loader
│   └── contact.js      # Input validation, honeypot, safe DOM feedback, honest unconfigured-backend fallback
├── assets/
│   ├── images/         # Optimized venue photographs (replace placeholders with official Arya Lawn photos)
│   ├── videos/         # Place official MP4 (H.264) & WebM venue videos here
│   ├── icons/          # favicon.svg brand monogram
│   └── fonts/          # Reserved for self-hosted fonts if desired
├── favicon.ico         # Classic favicon fallback
├── robots.txt          # Crawler configuration (update sitemap URL upon launch)
├── sitemap.xml         # XML sitemap (replace YOUR-DOMAIN.com before launch)
└── README.md           # Documentation, media inventory, deployment & security checklist
```

---

## 3. Media Inventory (Replacement Checklist)

Replace the temporary files inside `assets/images/` with authentic, authorized Arya Lawn photographs using the **exact same filenames** (or convert to WebP/AVIF with `<picture>`):

| File Path | Recommended Ratio & Size | Where Used | Status |
| :--- | :--- | :--- | :--- |
| `assets/images/hero-lawn.jpg` | 16:9 (`1600×900` px) | Homepage Hero, Gallery Preview, Gallery Page | Illustrative Placeholder |
| `assets/images/about-entrance.jpg` | 4:3 (`1200×900` px) | About Section, Contact Map Card, Gallery | Illustrative Placeholder |
| `assets/images/facility-banquet.jpg` | 4:3 (`1200×900` px) | Facilities (02), Gallery Preview, Gallery | Illustrative Placeholder |
| `assets/images/facility-rooms.jpg` | 4:3 (`1200×900` px) | Facilities (03), Gallery | Illustrative Placeholder |
| `assets/images/facility-catering.jpg` | 4:3 (`1200×900` px) | Facilities (04), Gallery Preview, Gallery | Illustrative Placeholder (generated) |
| `assets/images/facility-parking.jpg` | 4:3 (`1200×900` px) | Facilities (05), Home Map Card, Gallery | Illustrative Placeholder (generated) |
| `assets/images/event-wedding.jpg` | 4:3 (`1200×900` px) | Facilities (01), Events Card, Gallery | Illustrative Placeholder |
| `assets/images/event-reception.jpg` | 4:3 (`1200×900` px) | Events Card, Gallery Preview, Gallery | Illustrative Placeholder |
| `assets/images/event-engagement.jpg` | 4:3 (`1200×900` px) | Events Card, Gallery Preview, Gallery | Illustrative Placeholder |
| `assets/images/video-poster.jpg` | 16:9 (`1600×900` px) | Gallery Video Section Poster | Illustrative Placeholder |
| `assets/videos/arya-lawn-walkthrough.mp4` | 16:9 H.264 MP4 | Gallery Video Player (commented template) | Pending Client Video |

---

## 4. Configuring Official Contact Details & Enquiry Backend

Open `js/main.js` and update `ARYA_CONFIG` once confirmed:

```js
const ARYA_CONFIG = Object.freeze({
  businessName: "Arya Lawn — The Arya's Banquet & Resort",
  address: "Near Indian Oil Petrol Pump, 7th Km Stone, Shahjahanpur–Lucknow Road (NH-30), Nariyawal, Bareilly, Uttar Pradesh 243123",
  googleProfileUrl: "https://share.google/TgWEU5OBb1GTa5ekr",
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Arya%27s+Banquet+and+Resort+Nariyawal+Bareilly+243123",
  whatsappNumber: "",  // Example: "919XXXXXXXXX" (digits only)
  phoneDisplay: "",    // Example: "+91 9XXXX XXXXX"
  phoneHref: "",       // Example: "+919XXXXXXXXX"
  email: "",           // Optional official email
  formEndpoint: ""     // Verified HTTPS server endpoint URL ONLY
});
```

> **Important:** Do **not** place secret API keys, SMTP passwords, or private tokens inside `js/main.js` or any frontend file.

### Contact Form Security & Backend Requirement
This website deliberately refuses to pretend enquiries are delivered without a live backend:
- Currently, submitting the form validates all fields safely, checks a bot honeypot, displays an **honest status message**, stores **nothing** in `localStorage`/`sessionStorage`, and lets the visitor copy their message or contact Arya Lawn via Google Business Profile / configured WhatsApp.
- When connecting a backend endpoint (`formEndpoint`), enforce:
  1. Server-side input validation and length limits mirroring `js/contact.js`.
  2. CSRF protection (token/SameSite cookies) and strict CORS allow-listing.
  3. Rate limiting (e.g., per-IP and per-email throttling) and CAPTCHA if spam occurs.
  4. Parameterized database queries (if storing enquiries) and encrypted TLS/HTTPS transport.
  5. Generic error responses (never leak stack traces or internal errors).
  6. Clear retention and deletion policy for enquiry records.

---

## 5. Recommended Production Security Headers

Configure these headers at your host (Netlify `_headers`, Vercel `vercel.json`, Cloudflare Pages, or Nginx/Apache):

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Content-Security-Policy: default-src 'self'; img-src 'self' data: https://*.googleusercontent.com https://lh3.googleusercontent.com; media-src 'self' https://*.googleusercontent.com https://*.googlevideo.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; frame-src https://maps.google.com https://www.google.com; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';
```

*(Note: tighten `script-src` by removing `'unsafe-inline'` if you move the 1-line `js-enabled` class script into a separate file, and allow your form backend origin in `connect-src` once connected.)*

---

## 6. Deployment Guide

1. Replace all illustrative placeholder photos in `assets/images/` with Arya Lawn’s authentic photos and remove the `.preview-tag` / `.placeholder-disclaimer` notices once real photos are in place.
2. Convert final photos to WebP (keeping JPEG fallbacks if needed) and resize to exact displayed widths.
3. Update `robots.txt`, `sitemap.xml`, canonical tags, and Open Graph `og:image` / `og:url` with your live HTTPS domain.
4. Update `js/main.js` with the confirmed phone, WhatsApp number, email, and verified HTTPS `formEndpoint`.
5. Update Schema.org JSON-LD inside `index.html` with confirmed `telephone`, `openingHours`, and `geo` coordinates.
6. Upload all files to any static host supporting HTTPS (Cloudflare Pages, Netlify, Vercel, GitHub Pages, or Nginx/Apache).

---

## 7. Security & Limitations Summary

No website can be claimed "100% secure." This static frontend follows safe coding practices:
- Zero exposed API keys or credentials.
- No `eval()`, no `innerHTML` with user-controlled values (`textContent` used throughout).
- All external links use `rel="noopener noreferrer"`.
- No third-party tracking scripts or auto-loaded map iframes.
- **Remaining items before public launch:** backend form processing (with CSRF, server validation, and rate limiting), official HTTPS host security headers, authentic venue photos/videos, and verified contact numbers.

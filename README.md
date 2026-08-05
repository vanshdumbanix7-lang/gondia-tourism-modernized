# Gondia Tourism — React Version

This is your original **Gondia Tourism** HTML/CSS site converted into a
**React + Vite** project, with client-side routing so it still behaves like
a multi-page site.

## What was converted

| Old HTML file      | New React page              | Route         |
|---------------------|------------------------------|---------------|
| home.html            | `src/pages/Home.jsx`         | `/`           |
| about.html            | `src/pages/About.jsx`        | `/about`      |
| tourism.html           | `src/pages/Tourism.jsx`      | `/tourism`    |
| explore.html            | `src/pages/Explore.jsx`      | `/explore`    |
| funparks.html            | `src/pages/FunParks.jsx`     | `/funparks`   |
| hotel.html                | `src/pages/Hotel.jsx`        | `/hotel`      |
| nature.html                 | `src/pages/Nature.jsx`       | `/nature`     |
| services.html                 | `src/pages/Services.jsx`     | `/services`   |
| signin.html                     | `src/pages/SignIn.jsx`       | `/signin`     |
| signup.html                       | `src/pages/SignUp.jsx`       | `/signup`     |
| waterfall.html                      | `src/pages/Waterfall.jsx`    | `/waterfall`  |
| wildlife.html                         | `src/pages/Wildlife.jsx`     | `/wildlife`   |

Repeated navbar/footer markup was pulled into shared components:
`src/components/Navbar.jsx` and `src/components/Footer.jsx`.

All `.css` files were kept (content preserved) and moved into
`src/styles/`, imported directly by the page that used them — so the visual
design is unchanged.

All local images were moved to `src/assets/` and are now imported properly
(so Vite bundles and hashes them for production). Two pages (`hotel.html`
and `waterfall.html`) had images embedded as base64 data — these were
extracted into real `.jpg` files in `src/assets/` to keep the code readable.

**Skipped as "useless" (not referenced by any page in the original project):**
`home.jpeg`, `lake.jpg`, `nagzira.jpg`, `navegaon.jpg`, `pro2.jpeg`,
`tigerreserve.webp`, and the `.git` folder. Let me know if you actually
need any of these and I'll wire them back in.

Note: `tourism.html` referenced images (`nature1.jpg`, `wild1.jpg`, etc.)
that didn't exist anywhere in your original project either — those are
kept as-is (broken placeholders) in `Tourism.jsx` so you can swap in real
images later.

## Bug fix: pages were overlapping / layout was broken

The first version of this conversion had a real bug: your CSS files all use
generic class names (`.hero`, `.card`, `.container`, `.gallery`, etc.).
In a bundler like Vite, once every page is imported into the app (even
behind different routes), **all their CSS gets merged into one global
stylesheet** — so `.hero` from `wildlife.css` was overriding `.hero` from
`stylehome.css`, `.card` from three different files were fighting each
other, and so on. That's what caused cards to float on top of the hero
section.

Fixed by scoping every page's CSS under a unique wrapper class:

| Page | Wrapper class |
|---|---|
| Home / Services (`stylehome.css`) | `.gt-home` |
| About | `.gt-about` |
| Tourism | `.gt-tourism` |
| Explore | `.gt-explore` |
| Fun Parks | `.gt-funparks` |
| Hotel | `.gt-hotel` |
| Nature | `.gt-nature` |
| Sign In / Sign Up | `.gt-sign` |
| Waterfall | `.gt-waterfall` |
| Wildlife | `.gt-wildlife` |

Every selector in each `.css` file (including bare element selectors like
`footer`, `button`, `header`) is now prefixed with its page's wrapper
class, and each page's root JSX element carries that class. No more
cross-page leakage.

Also fixed: `home.jpeg` and `pro2.jpeg` were mistakenly deleted as "unused"
in the first pass — they're actually used as CSS `background-image`s
(not `<img>` tags, so the earlier check missed them). They're restored in
`src/assets/` and the CSS now points to them correctly. Three other
background images (`hero.jpg`, `hero-nature.jpg`, `hero-waterfall.jpg`)
never existed anywhere in your original project — those were swapped for
real local images so the hero sections render properly instead of showing
a blank background.

## Places & Hotels are now database-backed

Destinations and hotels used to be hardcoded in `src/data/places.js` and
`src/data/hotels.js`. They're now stored in MongoDB and fully manageable
from `/admin` → **Manage Places** / **Manage Hotels** (add, edit, delete,
change images — no code changes needed). See `backend/README.md` for the
one-time seed step that migrates the old content, the new API endpoints,
and notes on adding real file-upload support later.

## Getting started

This is a two-part app: the React frontend (this folder) and the Express/MongoDB
backend (`backend/`). Both need to be running for the site to work.

```bash
# 1. Backend — install, seed the database once, then start
cd backend
npm install
npm run seed     # one-time: migrates the old static places/hotels into MongoDB
npm start         # runs on http://localhost:5200

# 2. Frontend — in a second terminal, from the project root
npm install
npm run dev        # runs on http://localhost:5173
```

Then open the printed local URL (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
gondia-tourism-react/
├── index.html
├── package.json
├── vite.config.js
├── public/
└── src/
    ├── main.jsx        # React entry point + router setup
    ├── App.jsx          # Route definitions
    ├── index.css          # Global reset
    ├── components/
    │   ├── Navbar.jsx
    │   └── Footer.jsx
    ├── pages/            # One component per original HTML page
    ├── styles/           # Original CSS files, one per page
    └── assets/           # Images (local + extracted from base64)
```

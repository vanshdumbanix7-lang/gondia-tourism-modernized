# Gondia Tourism — Backend

Express + MongoDB (Mongoose) + JWT auth. Handles sign up / sign in and a
handful of protected routes (profile, saved places, trip bookings) used by
the React dashboard.

## Setup

1. Make sure a local MongoDB server is running (default: `mongodb://127.0.0.1:27017`).
2. Copy the example env file and adjust if needed:

   ```bash
   cd backend
   cp .env.example .env
   ```

   A ready-to-use `.env` is already included for local development —
   `MONGO_URI` points at `mongodb://127.0.0.1:27017/gondiaTourismDB`, so as
   long as your local Mongo is running on the default port you don't need to
   change anything.

3. Install and run:

   ```bash
   npm install
   npm start
   ```

Server runs at `http://localhost:5200`.

## Environment variables (`backend/.env`)

| Variable       | Purpose                                      |
|----------------|-----------------------------------------------|
| `MONGO_URI`    | Your local MongoDB connection string          |
| `JWT_SECRET`   | Secret used to sign/verify JWT auth tokens    |
| `JWT_EXPIRES_IN` | How long a login token stays valid (e.g. `7d`) |
| `PORT`         | Port the server listens on (default `5200`)   |

## Auth

Sign up / sign in return a JWT `token` plus the `user` object. The frontend
stores the token and sends it back as `Authorization: Bearer <token>` on
every protected request.

## Endpoints

**Public**
- `POST /signin` — body: `{ email, password }` → `{ success, token, user }`
- `POST /signup` — body: `{ firstName, lastName, phone, email, tourists, password }` → `{ success, token, user }`

**Protected** (require `Authorization: Bearer <token>`)
- `GET  /api/me` — current user's profile
- `PUT  /api/me` — update `{ firstName, lastName, phone }`
- `GET  /api/favorites` — list of saved place/hotel keys
- `POST /api/favorites/:key` — toggle a favorite, e.g. `place:godri-waterfall` or `hotel:hotel-green-park`
- `GET  /api/bookings` — list of saved trip plans
- `POST /api/bookings` — body: `{ destination, travelDate, tourists, notes }`
- `DELETE /api/bookings/:id` — remove a trip plan

## Places & Hotels (database-backed content)

Destinations and hotels used to be hardcoded in `src/data/places.js` and
`src/data/hotels.js`. They now live in MongoDB (`Place` and `Hotel`
collections — see `backend/models/`) and are fully manageable from the
`/admin` panel: add, edit, delete, and change images, without touching code.

**One-time migration:** the old static content has already been converted
into `backend/scripts/seed.js`. Run it once against your database:

```bash
cd backend
npm run seed
```

This is safe to re-run — entries are upserted by `slug`, so re-running just
updates existing rows instead of duplicating them.

**Public** (used by Tourism, Waterfall, FunParks, NatureWildlife, Hotel,
PlaceDetail, HotelDetail, SearchResults)
- `GET /api/places` — optional `?category=waterfalls|nature-wildlife|funparks`, `?exclude=slug`, `?limit=n`
- `GET /api/places/:slug`
- `GET /api/hotels` — optional `?exclude=slug`, `?limit=n`
- `GET /api/hotels/:slug`

**Admin** (require `Authorization: Bearer <token>` for the admin account)
- `GET/POST /api/admin/places`, `GET/PUT/DELETE /api/admin/places/:id`
- `GET/POST /api/admin/hotels`, `GET/PUT/DELETE /api/admin/hotels/:id`

### Images today: paste a URL

The admin form's "Hero image URL" and "Gallery image URLs" fields accept any
public image URL (e.g. an Unsplash link) — nothing else to configure. The
original local images (waterfall.jpg, wildlife.jpg, etc.) were copied to
`backend/public/uploads/seed/` and are served by Express's static middleware
at `http://localhost:5200/uploads/seed/...`, which is what the seed script
points at.

### Upgrading to real file uploads from your computer

If you'd rather drag-and-drop a photo than paste a URL, here's what it takes:

1. **Add `multer`** (`npm install multer` in `backend/`) to handle
   `multipart/form-data` uploads on the admin routes.
2. **Pick a storage target:**
   - *Simplest:* save files to `backend/public/uploads/<uuid>-<filename>`
     (same static folder already being served) — no new services needed,
     but files live on the one server's disk, so this doesn't work well if
     you ever deploy across multiple server instances or want backups.
   - *Production-friendly:* upload to an object store (Amazon S3, Cloudflare
     R2, Cloudinary) and save the returned URL on the `Place`/`Hotel`
     document instead of a local path. Needs an account + API keys for
     whichever provider you pick, plus an SDK (e.g. `@aws-sdk/client-s3` or
     `cloudinary`).
3. **New admin endpoint**, e.g. `POST /api/admin/uploads`, that accepts a
   file, stores it (disk or object store), and returns the resulting URL —
   the existing PlaceForm/HotelForm would swap their URL `<input>` for a
   `<input type="file">` that calls this endpoint first, then fills the
   heroImg/gallery field with the URL it gets back.
4. **Validation/limits:** restrict file types (jpg/png/webp) and size (e.g.
   5MB) with `multer`'s built-in options to avoid abuse.

None of this is wired up yet — today's URL-paste approach was chosen because
it needs zero extra setup, but the pieces above are the full list if you
want to add it later.

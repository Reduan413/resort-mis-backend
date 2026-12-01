# Nila Coral Resort — Backend (Express + MongoDB)

The REST API for the website and the admin panel.
Plain JavaScript, [Express 5](https://expressjs.com/) and [Mongoose](https://mongoosejs.com/).

## Run it

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URI, ADMIN_PASSWORD, SESSION_SECRET
npm run dev               # restarts automatically when you save a file
```

Open http://localhost:4000/api/health. You should see `{"ok":true}`.

On the first start with an **empty** database, the starter rooms, experiences and FAQs from
`src/data/defaultContent.js` are added automatically.

Then start the website in another terminal (`cd client && npm run dev`).
The website forwards every `/api/...` request to this server (see `client/next.config.ts`).

## Folders

```
src/
  server.js              START HERE: check .env → connect to MongoDB → add starter content → listen
  app.js                 The map of the API: middleware + which URL prefix goes to which routes file

  routes/                Which URL calls which controller function (a few lines each)
  controllers/           One file per feature. Reads the request, does the work, sends the answer
    websiteController      content, availability, guest booking, booking lookup
    authController         staff register / login / logout
    dashboardController    dashboard numbers, room calendar
    bookingController      list / view / add / change bookings (staff)
    roomController         room types
    experienceController   experiences  (the simplest CRUD example, start reading here)
    faqController          FAQs
    settingsController     website texts + pricing rules
    userController         admin users (who can sign in)
  services/              Logic shared by several controllers
    contentService         loadContent() + turning documents into JSON for the website
    bookingService         createBooking() + the double-booking guard
  models/                One file per MongoDB collection (what a document looks like)
  middleware/            Runs before/after routes: logger, requireAdmin, errorHandler
  config/                env.js (all settings from .env), db.js (MongoDB connection)
  utils/                 Small helpers: ApiError, input checks, dates, prices, login tokens
  data/                  Starter content + seed.js (fills an empty database)

requests.http            Ready-made requests to try the API from VS Code
```

### How a request flows

Example: the admin changes a room type → `PUT /api/admin/rooms/deluxe`

1. **app.js**: `/api/admin/rooms` → `requireAdmin` (are you signed in?) → `roomRoutes`
2. **routes/roomRoutes.js**: `PUT /:slug` → `updateRoom`
3. **controllers/roomController.js**: `updateRoom(req, res)` checks the input, saves it with the
   `RoomType` model and sends `res.json(...)`

If anything is wrong, the code does `throw new ApiError(400, "Friendly message")` and
**middleware/errorHandler.js** sends it back as `{ "error": "Friendly message" }`.
In Express 5, errors thrown inside async functions reach the error handler automatically,
so you don't need try/catch in controllers.

### Add a new feature (recipe)

1. **Model**: `models/Offer.js` (copy `Faq.js` and change the fields)
2. **Controller**: `controllers/offerController.js` (copy `faqController.js`)
3. **Routes**: `routes/offerRoutes.js` (copy `faqRoutes.js`)
4. **app.js**: `app.use("/api/admin/offers", requireAdmin, offerRoutes);`

### What you'll see in the terminal

```
✅ MongoDB connected (database: resort-mis)
🚀 API running at http://localhost:4000/api
GET /api/content → 200 (14 ms)
POST /api/auth/login → 401 (604 ms)
```

If a setting is missing from `.env`, the server stops and tells you exactly which one.

## Endpoints

All responses are JSON. Errors look like `{ "error": "message" }`.

### Website (no login)

| Method | URL | What it does |
| --- | --- | --- |
| GET | `/api/content` | Everything the website shows |
| GET | `/api/availability?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD` | Free rooms per room type |
| POST | `/api/bookings` | Guest booking `{ roomTypeId, checkIn, checkOut, guests, guest, payMethod }` |
| POST | `/api/bookings/lookup` | Find a booking `{ id, phone }` |

### Login

| Method | URL | What it does |
| --- | --- | --- |
| POST | `/api/auth/register` | `{ name, email, password, code }` → creates an admin account and signs in. `code` is `ADMIN_PASSWORD` from `.env` |
| POST | `/api/auth/login` | `{ email, password }` → sets the login cookie, also returns `{ token, user }` |
| POST | `/api/auth/logout` | Deletes the login cookie |
| GET | `/api/auth/me` | 200 `{ admin, user }` when signed in, 401 when not |

### Admin (login required)

Send the cookie, or the header `Authorization: Bearer <token>`.

| Method | URL | What it does |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Today's arrivals, money, 14-night occupancy |
| GET | `/api/admin/calendar?start=&days=` | Rooms × dates with bookings |
| GET | `/api/admin/bookings?view=&status=&q=&from=&to=&limit=` | List bookings |
| POST | `/api/admin/bookings` | Phone / walk-in booking |
| GET / PATCH | `/api/admin/bookings/:code` | One booking / change status, room, payment, notes |
| GET / PUT | `/api/admin/settings` | Website texts + pricing |
| GET / POST | `/api/admin/rooms` | Room types |
| PUT / DELETE | `/api/admin/rooms/:slug` | Edit / delete a room type |
| GET / POST | `/api/admin/experiences` | Experiences |
| PUT / DELETE | `/api/admin/experiences/:id` | Edit / delete an experience |
| GET / POST | `/api/admin/faqs` | FAQs |
| PUT / DELETE | `/api/admin/faqs/:id` | Edit / delete a FAQ |
| GET / POST | `/api/admin/users` | Admin users. Add one with `{ name, email, password }` |
| PUT / DELETE | `/api/admin/users/:id` | Edit (empty `password` keeps the current one) / delete an admin user |

### Try it

Open **requests.http** in VS Code (with the REST Client extension) and click "Send Request".
Or use curl:

```bash
curl http://localhost:4000/api/content

# log in and keep the cookie in a file
curl -c cookies.txt -H "Content-Type: application/json" -d '{"email":"you@example.com","password":"your-password"}' http://localhost:4000/api/auth/login
curl -b cookies.txt http://localhost:4000/api/admin/dashboard
```

## Good to know

- **No double bookings:** each booked night is saved in `roomnights` with a unique
  (room number + date) index, so MongoDB itself refuses a second booking of the same room night.
  See `models/RoomNight.js`.
- **Prices** are always calculated on the server (`utils/pricing.js`); the price sent by a
  browser is never trusted. The website has a copy of the same rules in `client/src/lib/rooms.ts`
  to show prices instantly. If you change a rule, change it in both places.
- **Admin accounts:** every staff member registers their own account at `/admin/register`
  (name, email, password) and needs the registration code (`ADMIN_PASSWORD` in `.env`) to do so.
  Passwords are stored only as scrypt hashes in the `users` collection (`models/User.js`,
  `utils/auth.js`). Signed-in admins can add, edit and delete accounts on the **Admin users**
  page (`/admin/users`); a deleted user is signed out immediately.

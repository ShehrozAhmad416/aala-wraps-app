# AALA Wraps — Mobile App (CS375 Semester Project, Fall 2026)

A React Native (Expo) app with a Node.js + Express + MongoDB backend for **AALA Wraps**,
a laptop-skin, sticker and decal shop in Satellite Town, Rawalpindi.

| | |
|---|---|
| **Group** | Shehroz Ahmad (9362), M. Qasim Tanveer (9640) |
| **Course** | CS375 Mobile Application Development — Dr. Sadaf Tanveer |
| **Client** | AALA Wraps (AL Razaq Traders), Rawalpindi |

## The problem it solves
Customers ask for prices in DMs on Instagram, TikTok, Facebook and WhatsApp. Every request
needs the device model, design and size, so the same questions are asked again and again,
requests get lost between apps, and there is no record of what was promised.

The app puts every request in one place:
1. The customer picks a **service** and a **design**, enters the **device model**, can attach a **photo**, and chooses **pickup or cash-on-delivery**.
2. Shop staff see all new requests and send a **quote** (price, delivery fee, days).
3. The customer **accepts or declines** in the app.
4. Staff move the order through **In Progress → Ready → Completed**; the customer sees each step.
5. The owner sees **revenue reports**, **low stock** and manages **staff logins**.

## Screens
| Customer | Staff | Owner (staff + these) |
|---|---|---|
| Login / Sign up | Orders board (filter by status) | Reports (today, month, 7-day chart, by category) |
| Shop (search + categories) | Order detail: send quote, update status, WhatsApp customer | Staff logins (create / switch off) |
| Request a quote (design gallery, finish, quantity, photo, pickup/delivery) | Stock (+/− quantity, low-stock alert) | Add stock items |
| My orders + order detail (accept/decline quote, progress steps) | Profile | |
| Favourites (saved designs, tap to order again) | | |
| Profile (shop address, hours, WhatsApp, call) | | |

## Security
| Area | What the app does |
|---|---|
| Passwords | Hashed with **bcrypt**; never returned by the API (`select: false`); 8+ characters with a letter and a number |
| Login | **JWT** (HS256, expires in 7 days); **rate limit** of 20 attempts per 15 min per IP; account **locked for 15 minutes after 5 wrong passwords**; same error for unknown email and wrong password |
| Token on the phone | Stored in **expo-secure-store** (Android Keystore / iOS Keychain), not plain AsyncStorage |
| Authorization | Roles **customer / staff / owner** checked on every route (`allowRoles`); sign-up can only create customers; customers can only see their own orders (others get 404) |
| Input | **NoSQL-injection filter** (removes `$` / `.` keys); every field validated on the server; prices and totals calculated **only on the server** |
| HTTPS | Server runs on Render behind **HTTPS (TLS)**; `FORCE_HTTPS=1` refuses plain HTTP; **HSTS** header; the APK does not allow cleartext HTTP |
| HTTP | **helmet** security headers, `x-powered-by` off, **CORS** limited to listed origins, JSON body limited to 20 KB (600 KB for orders with a photo) |
| Uploads | Only JPEG/PNG data URLs up to 400 KB; the photo is loaded only on the order detail route |
| Secrets | `MONGO_URI`, `JWT_SECRET` and the owner password live in `server/.env`, which is git-ignored; the server refuses to start with a short JWT secret |

## Run it

### 1. Server
```
cd server
copy .env.example .env        (Windows)   — then fill MONGO_URI, JWT_SECRET, OWNER_PASSWORD
npm install
npm run seed                  (services, designs, stock and the owner login)
npm run dev
```
The terminal prints the address for the phone, e.g. `http://192.168.100.38:5000`.

### 2. App (Expo Go, SDK 58)
```
npm install
set EXPO_PUBLIC_API_URL=https://aala-wraps-api.onrender.com
npx expo start
```
Scan the QR code with Expo Go. Phone and laptop must be on the same Wi-Fi.

### Accounts
- **Owner:** `OWNER_EMAIL` / `OWNER_PASSWORD` from `server/.env`
- **Staff:** created by the owner in Profile → Manage staff logins
- **Customer:** sign up in the app

## API
| Method | Route | Who |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | logged in |
| GET | `/api/catalog` | public |
| GET/POST | `/api/catalog/favorites`, `/api/catalog/favorites/:id` | customer |
| POST, GET | `/api/orders`, `/api/orders/my` | customer |
| GET | `/api/orders`, `/api/orders/:id` | staff/owner (customer: own order only) |
| PATCH | `/api/orders/:id/quote`, `/api/orders/:id/status` | staff/owner |
| PATCH | `/api/orders/:id/respond`, `/api/orders/:id/cancel` | customer |
| GET, PATCH | `/api/stock`, `/api/stock/:id/adjust` | staff/owner |
| POST, PATCH, DELETE | `/api/stock`, `/api/stock/:id` | owner |
| GET, POST, PATCH | `/api/users/staff` | owner |
| GET | `/api/reports/summary` | owner |

## Deploy the server with HTTPS (Render, free)
1. Push this repository to GitHub.
2. render.com → **New → Web Service** → pick the repository.
3. **Root Directory:** `server` · **Build Command:** `npm install` · **Start Command:** `npm start` · **Instance type:** Free
4. **Environment:** `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `TRUST_PROXY=1`, `FORCE_HTTPS=1`
5. MongoDB Atlas → **Network Access** → allow `0.0.0.0/0` (Render has no fixed IP; the database password protects it).
6. Open `https://<your-service>.onrender.com/api/health` → `{"status":"ok"}`.

The free plan sleeps after 15 minutes idle; the first request then takes up to a minute (the app waits 60 s).

## Build the APK
```
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```
Set `EXPO_PUBLIC_API_URL` in `eas.json` (preview → env) to the server address before building;
it is fixed into the APK at build time.

## Notes
- Demo for academic use: not on the Play Store. Laptop-skin designs use real photos of AALA Wraps' work, shared by the shop (`server/public/designs`); other categories use drawn placeholder designs.
- Prices are not stored in the app: every request gets a quote from the shop.

## Team roles
| Member | Work |
|---|---|
| Shehroz Ahmad (9362) | _fill in_ |
| M. Qasim Tanveer (9640) | _fill in_ |

# KETU CAFE – Admin Billing & POS

MERN stack: MongoDB, Express, React (Vite) and Node, styled with Tailwind in a Velvet & Cream theme.

```
ketu-cafe/
  server/   Express API, Mongoose models, seed scripts
  client/   React + Vite + Tailwind admin panel
```

## 1. Requirements
- Node.js 18 or newer
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

## 2. Backend setup
```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
```
Edit `server/.env`:
- `MONGO_URI`: your database URL
- `JWT_SECRET`: a long random string (generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: the first admin account (password at least 8 characters)

Seed the admin and the menu:
```bash
npm run seed        # runs seed:admin and seed:menu
```
Both scripts can be run repeatedly. The admin is created once, and the 32 menu items are only inserted when missing (matched by name). The API also runs the menu seed on every start.

Start the API:
```bash
npm run dev         # http://localhost:5000
```

## 3. Frontend setup
```bash
cd client
npm install
npm run dev         # http://localhost:5173
```
Vite proxies `/api` to `http://localhost:5000`, so the HTTP-only cookie works with no extra CORS setup.
After changing `ADMIN_*`, remove nothing: the seed never overwrites an existing admin.

## 4. Testing checklist
**Login**
1. Open http://localhost:5173. You are redirected to `/login`.
2. Try a wrong password: an error appears. Sign in with the seeded admin: you land on Menu / Billing.
3. Refresh: you stay signed in. Click Logout: you return to login, and `/billing` redirects back to `/login`.

**Cart**
1. Click Add on "Egg Rice Bowl" twice, then + on "Chicken Wrap". The cart shows 3 items and ₹307.
2. Use - until quantity hits 0: the item leaves the cart. Use the X on a row and Clear Cart.
3. Switch category chips and type in the search box ("wrap").
4. Click MAKE BILL with an empty cart: an error toast appears.

**Billing and receipt**
1. Add items, click MAKE BILL, check the confirmation screen, click Confirm & save bill.
2. The cart clears, a success toast appears and the receipt opens (bill number `KC-000001`).
3. Print Receipt opens the print dialog showing only the receipt. Download PDF saves `KC-000001.pdf`.
4. Double-click Confirm quickly: only one bill is created.

**History and dashboard**
1. Billing History lists the bill. Search `KC-000001`, filter by today's date, click View Bill and Print Receipt.
2. Make 11 or more bills to see pagination.
3. Dashboard shows today's sales, bill count, items sold, average, recent transactions and the 7-day chart.
4. Logout, log in again: all bills are still there (they live in MongoDB).

## 5. Notes
- **Prices are never trusted from the browser.** `POST /api/bills` receives only item ids and quantities, and the server prices them from MongoDB. Each bill stores a name and price snapshot per line.
- **Duplicate submissions:** each confirmation dialog sends a unique `requestId`. A retry or double click returns the already-saved bill.
- **Bill numbers** come from an atomic counter (`KC-000001`, `KC-000002`, ...).
- **Time zone:** the server uses `APP_TZ` (default `Asia/Kolkata`) for "today".
- **Production:** set `NODE_ENV=production` (cookie becomes `secure`, so use HTTPS), set `CLIENT_URL` to your site, and build the client with `npm run build`. If the API is on another domain, set `VITE_API_URL` and host both on the same site (for example `app.example.com` and `api.example.com`) so the `sameSite=lax` cookie is sent.
- To change prices or hide an item, edit its document in MongoDB (`price`, `isAvailable`); existing bills stay unchanged.

## API
| Method | Path | Notes |
|---|---|---|
| POST | /api/auth/login | sets HTTP-only cookie |
| POST | /api/auth/logout | clears cookie |
| GET | /api/auth/me | current admin |
| GET | /api/menu | available items (`?category=`, `?search=`) |
| GET | /api/menu/categories | categories with counts |
| POST | /api/bills | `{ requestId, items: [{ itemId, quantity }] }` |
| GET | /api/bills | `?page=&limit=&search=&date=YYYY-MM-DD` |
| GET | /api/bills/today/summary | today's totals |
| GET | /api/bills/:id | one bill |
| GET | /api/dashboard/stats | cards, recent bills, 7-day sales, best sellers |

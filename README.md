# 🛒 Cyber — E-commerce App

Full-stack e-commerce app: **NestJS** backend + **React (Vite)** frontend.

---

## 📦 Project Structure

```
project/
├── backend/    # NestJS REST API (SQLite, JWT, Swagger)
└── frontend/   # React + TypeScript (Vite)
```

---

## 🚀 Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # Edit secrets if needed
npm run start:dev           # Start in watch mode
```

Seed demo data (first run):

```bash
npx ts-node -r tsconfig-paths/register src/seed.ts
```

- **API base:** http://localhost:3000/api  
- **Swagger UI:** http://localhost:3000/api/docs  

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env        # Set VITE_API_URL if backend is not on :3000
npm run dev
```

- **App:** http://localhost:5173  

---

## 🔐 Demo Accounts

| Role   | Username | Password    |
|--------|----------|-------------|
| Client | `client` | `client123` |
| Admin  | `admin`  | `admin123`  |

---

## ✅ Feature Checklist

| # | Feature | Points | Status |
|---|---------|--------|--------|
| 1 | Register & Login | 10 | ✅ |
| 1b | **2FA (TOTP / Google Authenticator)** | (bonus) | ✅ |
| 2 | Refresh token | 10 | ✅ |
| 3 | Browse products | 5 | ✅ |
| 4 | Search & filter products | 5 | ✅ |
| 5 | Add to cart | 5 | ✅ |
| 6 | Remove from cart | 5 | ✅ |
| 7 | Update item count (qty +/-) | 5 | ✅ |
| 8 | Set delivery address | 5 | ✅ |
| 9 | Shipping types (free / express / scheduled) | 10 | ✅ |
| 10 | Payment (card / PayPal) | 20 | ✅ |
| 11 | Swagger docs for every API | 10 | ✅ |
| 12 | Admin: view own profile | 10 | ✅ |
| 13 | Admin: add product | 5 | ✅ |
| 14 | Admin: delete product | 5 | ✅ |

---

## 📖 API Overview

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Login → access + refresh tokens |
| POST | `/auth/refresh` | ❌ | Refresh access token |
| POST | `/auth/2fa/setup` | ✅ | Generate TOTP secret |
| POST | `/auth/2fa/enable` | ✅ | Confirm TOTP and enable 2FA |
| DELETE | `/auth/2fa/disable` | ✅ | Disable 2FA |
| POST | `/auth/2fa/verify` | ❌ | Verify TOTP at login |

### Profile (`/api/profile`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/profile` | ✅ | Get own profile |
| PATCH | `/profile` | ✅ | Update profile |

### Products
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/products` | ❌ | List (search, filter, paginate) |
| GET | `/products/:slug` | ❌ | Product detail |
| GET | `/brands` | ❌ | List brands |
| GET | `/categories` | ❌ | List categories |
| GET | `/admin/products` | 🔑 Admin | All products |
| POST | `/admin/products` | 🔑 Admin | Create product |
| DELETE | `/admin/products/:id` | 🔑 Admin | Delete product |

### Cart
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/cart` | ✅ | Get cart |
| POST | `/cart/add` | ✅ | Add product |
| PATCH | `/cart/items/:id` | ✅ | Update quantity |
| DELETE | `/cart/items/:id/delete` | ✅ | Remove item |

### Addresses
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/addresses` | ✅ | List addresses |
| POST | `/addresses` | ✅ | Create address |
| GET | `/addresses/:id` | ✅ | Get address |
| PATCH | `/addresses/:id` | ✅ | Update address |
| DELETE | `/addresses/:id` | ✅ | Delete address |

### Checkout & Orders
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/shipping-methods` | ✅ | List shipping options |
| POST | `/checkout` | ✅ | Place order |
| GET | `/orders` | ✅ | Order history |
| POST | `/payments` | ✅ | Pay for order |

### Wishlist
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/wishlist` | ✅ | List wishlist |
| POST | `/wishlist/toggle/:productId` | ✅ | Add/remove toggle |
| DELETE | `/wishlist/:productId` | ✅ | Remove item |

---

## 🔑 2FA Flow (Google Authenticator)

1. Login as any user
2. Go to **Admin Panel** (or use Swagger)
3. POST `/api/auth/2fa/setup` → get `secret` and `otpAuthUrl`
4. Open Google Authenticator → scan QR (or enter secret manually)
5. POST `/api/auth/2fa/enable` with `{ "code": "123456" }`
6. Next login: returns `{ "requires_2fa": true, "username": "..." }`
7. POST `/api/auth/2fa/verify` with `{ "username": "...", "code": "123456" }`

---

## 🔄 Refresh Token Flow

```
POST /api/auth/login
→ { access: "...", refresh: "...", user: {...} }

# When access token expires (401):
POST /api/auth/refresh
Body: { "refresh": "<refresh_token>" }
→ { access: "<new_access_token>" }
```

Access token expires in **30 minutes**. Refresh token is valid for **7 days**.  
The frontend auto-retries on 401 (see `src/api/client.ts`).

---

## 🛠️ Tech Stack

**Backend:** NestJS · TypeORM · SQLite · Passport-JWT · otplib · bcrypt · Swagger  
**Frontend:** React 18 · TypeScript · Vite · React Router · Axios

---

## 📝 Notes

- Database (`cyber.db`) is created automatically on first start
- Run seed script once to populate demo products and shipping methods
- Swagger persists authorization — paste token once, test all endpoints
- Payment is **optional** at checkout (there's a "Skip payment" button)

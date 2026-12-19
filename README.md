# FoodBridge — food rescue platform

MERN monorepo for connecting surplus-food donors with NGOs and community kitchens. It includes JWT auth, role-based authorization, listing discovery and filters, pickup request approval, OTP verification at handoff, analytics, notifications and admin verification.

## Requirements
- Node.js 18+ (20+ recommended)
- MongoDB Community running locally or a MongoDB Atlas URI

## Setup
1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.
2. In a terminal: `cd server && npm install && npm run seed && npm run dev`
3. In a second terminal: `cd client && npm install && npm run dev`
4. Open http://localhost:5173

Seed accounts (password for all: `FoodBridge123!`):
- Donor: `donor@foodbridge.demo`
- Receiver: `receiver@foodbridge.demo`
- Admin: `admin@foodbridge.demo`
- Additional donor: `bakery@foodbridge.demo`
- Receiver: `kitchen@foodbridge.demo`

## Client configuration
Optional `client/.env`: `VITE_API_URL=http://localhost:5000/api`

## API summary
- `POST /api/auth/register`, `/api/auth/login`, `GET /api/auth/me`
- `GET /api/listings`, `POST /api/listings`, `PATCH/DELETE /api/listings/:id`
- `POST /api/listings/:id/claim`
- `GET /api/claims`, `PATCH /api/claims/:id/approve`, `/reject`, `/complete`
- `GET /api/notifications`, `PATCH /api/notifications/read`
- `GET /api/analytics`
- Admin: `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`, `GET /api/admin/summary`

## Security and operational notes
- Passwords are bcrypt-hashed; JWT tokens expire after seven days; middleware enforces role and ownership checks.
- Claim pickup codes are generated server-side and only exposed to the claim parties through the claim response/history. The donor confirms the receiver's code at handoff.
- This is a starter implementation intended to be locally runnable. Before public production use, add rate limiting, structured audit logs, secure refresh-token/session handling, email verification, stronger validation (e.g. Zod), file storage (signed upload flow), CSP/security headers, automated tests, backup/monitoring, deployment secrets and a privacy/food-safety policy. The image field currently accepts an image URL rather than uploading files. Expired listings are excluded from discovery but are not yet transitioned by a background worker; a scheduler can be added for persistent expiry-state updates.

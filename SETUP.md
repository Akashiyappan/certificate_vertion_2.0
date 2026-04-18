# Academic Certificate Verification System — Setup Guide

## Prerequisites
- Node.js >= 18
- PostgreSQL >= 14
- Cloudinary free-tier account

---

## 1. Clone & Install

```bash
# Backend
cd backend
cp .env.example .env          # fill in your values
npm install

# Frontend
cd ../frontend
npm install
```

---

## 2. PostgreSQL Database

```bash
# Create the database
createdb cert_verify_db

# Apply the schema (optional — Sequelize sync handles it automatically)
psql -d cert_verify_db -f ../schema.sql
```

---

## 3. Environment Variables

Edit `backend/.env`:

```
NODE_ENV=development
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_pg_password
DB_NAME=cert_verify_db

JWT_SECRET=change_me_to_a_long_random_string
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CLIENT_URL=http://localhost:5173
```

### Getting Cloudinary credentials
1. Sign up at https://cloudinary.com (free tier)
2. Go to Dashboard → copy Cloud name, API Key, API Secret

---

## 4. Seed an Admin Account

```bash
cd backend
node -e "
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('./models');
(async () => {
  await sequelize.authenticate();
  await sequelize.sync();
  const hash = await bcrypt.hash('Admin@1234', 12);
  await User.create({ name: 'System Admin', email: 'admin@certverify.com', password: hash, role: 'admin' });
  console.log('Admin created: admin@certverify.com / Admin@1234');
  process.exit(0);
})();
"
```

---

## 5. Run in Development

```bash
# Terminal 1 — Backend
cd backend
npm run dev       # http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev       # http://localhost:5173
```

---

## 6. API Reference

### Auth
| Method | Endpoint | Auth | Body |
|--------|----------|------|------|
| POST | `/api/auth/register` | — | `{name, email, password}` |
| POST | `/api/auth/login` | — | `{email, password}` |
| GET | `/api/auth/me` | Bearer | — |

### Certificates
| Method | Endpoint | Auth | Notes |
|--------|----------|------|-------|
| POST | `/api/certificate/upload` | User | `multipart/form-data` field: `certificate` |
| POST | `/api/certificate/verify` | Optional | `certificate_id` (text) OR `certificate` (file) |
| GET | `/api/certificate/mine` | User | User's own certificates |
| GET | `/api/certificate/all` | Admin | Query: `status`, `is_suspicious`, `page`, `limit` |
| PUT | `/api/certificate/status/:id` | Admin | `{status: 'approved'|'rejected'}` |

### Verification
| Method | Endpoint | Auth | Notes |
|--------|----------|------|-------|
| GET | `/api/verification/logs` | Admin | Query: `result`, `page`, `limit` |
| GET | `/api/verification/stats` | Admin | Summary counts |

---

## 7. Example API Calls (curl)

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"pass1234"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"pass1234"}'

# Upload certificate
curl -X POST http://localhost:5000/api/certificate/upload \
  -H "Authorization: Bearer <TOKEN>" \
  -F "certificate=@/path/to/cert.jpg"

# Verify by ID
curl -X POST http://localhost:5000/api/certificate/verify \
  -F "certificate_id=CERT-2024-001"

# Admin: approve certificate
curl -X PUT http://localhost:5000/api/certificate/status/<cert-uuid> \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status":"approved"}'
```

---

## 8. Production Build

```bash
# Frontend
cd frontend
npm run build     # outputs to dist/

# Backend — set NODE_ENV=production in your env
# Then serve with PM2:
npm install -g pm2
cd backend
pm2 start server.js --name cert-verify-api
```

---

## 9. Project Structure

```
academic-cert-verify/
├── backend/
│   ├── config/          # DB + Cloudinary config
│   ├── controllers/     # Route handlers (auth, certificate, verification)
│   ├── middlewares/     # JWT auth, RBAC, multer, validation, error handler
│   ├── models/          # Sequelize models (User, Certificate, VerificationLog)
│   ├── routes/          # Express routers
│   ├── services/        # OCR, Cloudinary upload, fraud detection
│   ├── .env.example
│   └── server.js
├── frontend/
│   └── src/
│       ├── api/         # Axios instance + endpoint helpers
│       ├── components/  # Navbar, ProtectedRoute, Spinner
│       ├── context/     # AuthContext
│       └── pages/       # Login, Register, Dashboard, Upload, Verify, Admin
├── schema.sql           # Raw SQL schema
└── SETUP.md             # This file
```

# Academic Certificate Verification System

A web app to upload, verify, and detect fraud in academic certificates using OCR and AI-based analysis.

---

## What It Does

- Upload certificate images or PDFs
- Auto-extract text using OCR (Tesseract.js / pdf-parse)
- Detect fraud based on missing fields, duplicate IDs, and low confidence
- Verify certificates by ID or by re-uploading
- Admin dashboard to approve or reject flagged certificates

---

## Tech Stack

| Layer    | Technology                          |
|----------|--------------------------------------|
| Frontend | React 18, Vite, TailwindCSS          |
| Backend  | Node.js, Express.js                  |
| Database | PostgreSQL or MySQL (Sequelize ORM)  |
| Storage  | Cloudinary                           |
| OCR      | Tesseract.js, pdf-parse              |
| Auth     | JWT (JSON Web Tokens)                |

---

## Prerequisites

- Node.js >= 18
- PostgreSQL >= 14 **or** MySQL >= 8.0
- A free [Cloudinary](https://cloudinary.com) account

---

## Quick Start

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Create Database

```bash
# PostgreSQL
createdb cert_verify_db

# OR MySQL
mysql -u root -p -e "CREATE DATABASE cert_verify_db;"
```

### 3. Configure Environment

Create `backend/.env`:

```env
NODE_ENV=development
PORT=5001

DB_HOST=localhost
DB_PORT=5432          # 3306 for MySQL
DB_USER=postgres      # or root
DB_PASSWORD=your_password
DB_NAME=cert_verify_db

JWT_SECRET=your_secret_key_min_32_chars
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CLIENT_URL=http://localhost:5173
```

### 4. Run Database Migrations

```bash
cd backend
npm run db:migrate
npm run db:seed
```

### 5. Start the App

Open two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5001)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Open your browser at **http://localhost:5173**

---

## Default Admin Account

After seeding, log in with:

- **Email:** `admin@certverify.com`
- **Password:** `Admin@1234`

---

## Project Structure

```
certificate_check/
├── backend/
│   ├── config/          # Database & Cloudinary setup
│   ├── controllers/     # Auth, Certificate, Verification logic
│   ├── middlewares/     # JWT auth, file upload, validation
│   ├── models/          # Sequelize models (User, Certificate, Log)
│   ├── routes/          # API route definitions
│   ├── services/        # OCR, fraud detection, Cloudinary upload
│   ├── migrations/      # DB schema migrations
│   └── server.js        # App entry point
│
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios HTTP client
│   │   ├── components/  # Navbar, Spinner, ProtectedRoute
│   │   ├── context/     # Auth state (AuthContext)
│   │   ├── pages/       # Login, Register, Dashboard, Upload, Verify, Admin
│   │   └── main.jsx     # React entry point
│   └── index.html
│
├── schema.sql            # Raw SQL schema (optional)
└── SETUP.md              # Detailed setup guide
```

---

## API Endpoints

| Method | Endpoint                      | Description                  | Access  |
|--------|-------------------------------|------------------------------|---------|
| POST   | `/api/auth/register`          | Create account               | Public  |
| POST   | `/api/auth/login`             | Login and get token          | Public  |
| GET    | `/api/auth/me`                | Get current user             | Auth    |
| POST   | `/api/certificate/upload`     | Upload & process certificate | Auth    |
| POST   | `/api/certificate/verify`     | Verify by ID or file         | Public  |
| GET    | `/api/certificate/mine`       | My certificates              | Auth    |
| GET    | `/api/certificate/all`        | All certificates             | Admin   |
| PUT    | `/api/certificate/status/:id` | Approve / Reject             | Admin   |
| GET    | `/api/verification/logs`      | Verification history         | Admin   |
| GET    | `/api/verification/stats`     | Stats summary                | Admin   |
| GET    | `/api/health`                 | Health check                 | Public  |

---

## Build for Production

```bash
# Frontend
cd frontend
npm run build

# Backend (using PM2)
npm install -g pm2
pm2 start backend/server.js --name cert-verify-api
```

---

## Troubleshooting

| Issue                     | Fix                                                        |
|---------------------------|------------------------------------------------------------|
| DB connection error       | Check `.env` DB credentials and ensure DB is running       |
| Cloudinary upload fails   | Verify `CLOUDINARY_*` values in `.env`                     |
| Port already in use       | Change `PORT` in `.env` or kill the conflicting process    |
| OCR returns empty text    | Ensure image is clear and high-resolution (min 150 DPI)    |
| Frontend API 404 errors   | Confirm backend is running on port 5001                    |

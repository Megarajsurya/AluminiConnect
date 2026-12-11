# AlumniConnect

**AlumniConnect** is a full-stack MERN mentorship platform connecting college students with experienced alumni for career guidance, placement preparation, technical doubt clarification, and interview readiness.

---

## Key Features

### For Students
- Register and log in securely with JWT authentication (`bcrypt` password hashing).
- View personal dashboard statistics (total, pending, accepted, and rejected bookings).
- Browse and search the Alumni Directory by name, department, company, designation, and open slot availability.
- View individual alumni mentor profiles and their available mentorship slots.
- Book 1-on-1 mentorship slots with a session topic and optional questions (protected against double booking).
- Track full booking history with status filters (`All`, `Pending`, `Accepted`, `Rejected`) and view mentor contact email once accepted.
- View and edit profile information (`name`, `department`).

### For Alumni Mentors
- Register as an alumni mentor with department, company, and designation details.
- View mentorship activity and slot/booking statistics on the Alumni Dashboard.
- Create and manage mentorship availability slots (`date`, `startTime`, `endTime`).
- Review incoming student booking requests and **Accept** or **Reject** them (rejecting automatically reopens the slot for other students).
- View and edit profile information (`name`, `department`, `company`, `designation`).

---

## Technology Stack

- **Frontend:** React 19, Vite, React Router (`react-router-dom`), Axios, CSS
- **Backend:** Node.js, Express.js v5, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`
- **Database:** MongoDB Atlas

---

## Architecture Overview

```text
React (Vite SPA) ──▶ Axios (src/services/api.js + JWT Interceptor)
                          │
                          ▼  HTTP / JSON (CORS enabled)
Express API (backend/server.js)
  ├── /api/health
  ├── /api/users    ──▶ auth.middleware (protect, authorizeRoles) ──▶ auth & profile controllers
  ├── /api/slots    ──▶ auth.middleware (protect, authorizeRoles) ──▶ slot controller
  └── /api/bookings ──▶ auth.middleware (protect, authorizeRoles) ──▶ booking controller
                          │
                          ▼  Mongoose ODM
                    MongoDB Atlas (User, Slot, Booking collections)
```

---

## Project Structure

```text
Alumini/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── booking.controller.js
│   │   ├── profile.controller.js
│   │   └── slot.controller.js
│   ├── middleware/auth.middleware.js
│   ├── models/
│   │   ├── booking.js
│   │   ├── slot.js
│   │   └── user.js
│   ├── routes/
│   │   ├── booking.routes.js
│   │   ├── health.routes.js
│   │   ├── slot.routes.js
│   │   └── user.routes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Local Setup & Installation

### Prerequisites
- Node.js 20.19+ or 22.12+
- npm
- A MongoDB Atlas cluster (ensure your current IP address is whitelisted in **MongoDB Atlas → Network Access**)

### 1. Configure Environment Variables

**Backend** (`backend/.env` copied from `backend/.env.example`):
```env
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=replace-with-a-long-random-secret
```

**Frontend** (`frontend/.env` copied from `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install & Run the Backend

```powershell
cd backend
npm install
npm run dev
```

Verify the server at `http://localhost:5000/api/health`.

### 3. Install & Run the Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### 4. Frontend Lint & Build Checks

```powershell
cd frontend
npm run lint
npm run build
```

---

## API Documentation

All protected routes require `Authorization: Bearer <token>`.

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |

### Users, Auth & Profiles
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users/register` | Public | Register a `student` or `alumni` account |
| `POST` | `/api/users/login` | Public | Authenticate user and return JWT + user summary |
| `GET` | `/api/users/profile` | Authenticated | Fetch logged-in user's profile (excluding password) |
| `PATCH` | `/api/users/profile` | Authenticated | Update supported profile fields (`name`, `department`, `company`, `designation`) |
| `GET` | `/api/users/alumni` | Authenticated | List/filter alumni mentors with open slot counts |
| `GET` | `/api/users/alumni/:alumniId` | Authenticated | Fetch single alumni profile and their available slots |
| `GET` | `/api/users/student-dashboard` | Student | Fetch student booking stats and recent bookings |
| `GET` | `/api/users/alumni-dashboard` | Alumni | Fetch alumni slot and booking statistics |

### Mentorship Slots
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/slots` | Alumni | Create an available mentorship slot |
| `GET` | `/api/slots` | Student | List all currently available mentorship slots |
| `GET` | `/api/slots/my-slots` | Alumni | List all slots created by the logged-in alumni |

### Bookings
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/bookings` | Student | Atomically lock an available slot and create a `pending` booking |
| `GET` | `/api/bookings/my-bookings` | Student | View student's booking history |
| `GET` | `/api/bookings` | Alumni | View incoming student booking requests |
| `PATCH` | `/api/bookings/:bookingId` | Alumni | Accept or reject a pending booking (reject reopens the slot) |

---

## Security Practices

- Passwords hashed with `bcrypt` (`10` salt rounds) and excluded from profile queries (`-password`).
- Stateless JWT verification via `protect` middleware (`401` for missing/invalid/expired tokens).
- Role-based authorization via `authorizeRoles("student" | "alumni")` (`403` for unauthorized role access).
- Atomic MongoDB slot locking (`Slot.findOneAndUpdate`) prevents double booking race conditions.
- Explicit field allowlisting in profile updates prevents role/privilege escalation.
- `.env` files are excluded from Git via `.gitignore`; `.env.example` contains placeholders only.

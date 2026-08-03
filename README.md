# Hostel Management System — Backend API

Node.js + Express + Sequelize ORM + MySQL

## Quick Start

### 1. Prerequisites
- **Node.js** v18+ (LTS)
- **MySQL** 8+ running locally (or via Docker)

### 2. Database Setup
```sql
CREATE DATABASE hostel_management;
```

### 3. Environment Variables
Copy `.env.example` → `.env` and update your MySQL credentials:
```bash
cp .env.example .env
```

### 4. Install Dependencies
```bash
npm install
```

### 5. Start the Server
```bash
# Development (auto-restarts on changes)
npm run dev

# Production
npm start
```
The server will auto-sync all tables on first run (development mode).

### 6. Seed Dummy Data
```bash
node src/utils/seedData.js
```
This creates:
- **Admin**: `admin@hostel.com` / `admin123`
- **6 Students**: `ahmad@student.com`, `sara@student.com`, etc. / `student123`
- **10 Rooms** across 3 floors
- **3 Staff** members
- **36 Fee records** with invoices
- **8 Complaints** and **3 Notices**

---

## API Endpoints

Base URL: `http://localhost:5000/api`

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Student self-registration |
| POST | `/auth/login` | No | Login (returns JWT) |
| POST | `/auth/logout` | No | Logout (clears cookie) |
| POST | `/auth/refresh` | Cookie | Refresh access token |
| POST | `/auth/forgot-password` | No | Request password reset |
| POST | `/auth/reset-password/:token` | No | Reset password |
| GET | `/auth/me` | JWT | Get current user |

### Students (Admin only)
| Method | Endpoint | Query Params |
|--------|----------|-------------|
| GET | `/students` | `?search=&room=&floor=&status=&page=&limit=` |
| POST | `/students` | — |
| GET | `/students/:id` | — |
| PUT | `/students/:id` | — |
| DELETE | `/students/:id` | — |
| GET | `/students/:id/fees` | — |
| GET | `/students/:id/complaints` | — |

### Rooms
| Method | Endpoint | Query Params |
|--------|----------|-------------|
| GET | `/rooms` | `?floor=&type=&status=` |
| POST | `/rooms` | Admin only |
| GET | `/rooms/:id` | — |
| PUT | `/rooms/:id` | Admin only |
| DELETE | `/rooms/:id` | Admin only |
| POST | `/rooms/allocate` | `{ studentId, roomId }` |
| POST | `/rooms/vacate` | `{ studentId }` |

### Fees (Admin only)
| Method | Endpoint |
|--------|----------|
| GET | `/fees?status=&month=&studentId=&page=&limit=` |
| POST | `/fees` |
| GET | `/fees/:id` |
| PUT | `/fees/:id` |
| DELETE | `/fees/:id` |
| GET | `/fees/:id/invoice` |

### Complaints
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/complaints?status=&category=&page=&limit=` | All |
| POST | `/complaints` | Student |
| GET | `/complaints/:id` | All |
| PUT | `/complaints/:id/status` | Admin |
| DELETE | `/complaints/:id` | Admin |

### Notices, Staff, Dashboard, Settings
See route files for full details.

### Student Self-Service (no :id needed)
| Method | Endpoint |
|--------|----------|
| GET | `/student/dashboard` |
| GET | `/student/my-fees` |
| GET | `/student/my-complaints` |
| POST | `/student/my-complaints` |
| GET | `/student/profile` |
| PUT | `/student/profile` |

---

## Tech Stack
- **Express 4** — HTTP framework
- **Sequelize 6** — ORM with MySQL
- **JWT** — Access + refresh tokens
- **bcryptjs** — Password hashing
- **express-validator** — Request validation
- **multer** — File uploads
- **helmet + cors** — Security
- **morgan** — HTTP logging
- **express-rate-limit** — Rate limiting on auth routes

## Response Format
```json
{
  "success": true,
  "message": "Students fetched successfully",
  "data": {
    "items": [...],
    "pagination": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
  }
}
```

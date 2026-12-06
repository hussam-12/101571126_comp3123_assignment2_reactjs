# COMP 3123 – Assignment 2: Full Stack MERN Employee Management System

**Student ID:** `101571126`  
**Course:** COMP 3123 – Full Stack Development I (Fall 2026)  
**Repository:** `101571126_comp3123_assignment2_reactjs`

---

## 1. Project Overview & Architecture

A containerized full-stack **MERN (MongoDB, Express.js, ReactJS, Node.js)** employee management portal extending the secured Assignment 1 REST API with:
- **Owner-Scoped Search API** (`GET /api/v1/emp/employees/search`) supporting case-insensitive partial matching by `department` and/or `position` with regex sanitization.
- **Profile Picture Upload & Management** (`Multer`) supporting JPEG, PNG, and WebP images up to 2 MB, safe randomized filenames, static serving via `/uploads`, and automatic file cleanup on replacement or deletion.
- **ReactJS Single-Page Application** built with **Vite**, **React Router v7**, **Axios** (request/response interceptors), **TanStack Query**, and **TanStack Table**.
- **Four-Service Docker Compose Orchestration** (`mongo`, `mongo-express`, `backend`, `frontend`) with network-isolated MongoDB and persistent named volumes.

### Communication Flow
```text
[Browser: React SPA (Port 3000)]
        |  Axios + Authorization: Bearer <JWT> (HTTP/REST & multipart/form-data)
        v
[Backend: Express API (Port 5001)] --> Serves /uploads/* & writes Winston logs
        |  Mongoose ODM (Internal Docker Network: mongodb://mongo:27017/comp3123_assignment2)
        v
[Database: MongoDB 7.0 (No host port exposed)] <-- [Mongo Express UI (Port 8081)]
```
*MongoDB is accessible **only** from the backend service (and internal `mongo-express` admin viewer); the React frontend never communicates directly with MongoDB.*

---

## 2. Project Structure

```text
101571126_comp3123_assignment2_reactjs/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── README.md
├── postman/
│   └── COMP3123_Assignment2.postman_collection.json
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── server.js
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── validators/
│   ├── utils/
│   ├── uploads/
│   └── logs/
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── .env.example
    └── src/
```

---

## 3. Installation & Running

### Option A: Run with Docker Compose (Recommended)
1. **Clone the repository:**
   ```bash
   git clone [https://github.com/hussam-12/101571126_comp3123_assignment2_reactjs.git](https://github.com/hussam-12/101571126_comp3123_assignment2_reactjs.git)
   cd 101571126_comp3123_assignment2_reactjs
   ```
2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   *(Update `JWT_SECRET` in `.env` with a strong secret value.)*
3. **Build and launch all four services:**
   ```bash
   docker compose up --build -d
   docker compose ps
   ```
4. **Access the running services:**
   - **React Frontend:** `http://localhost:3000`
   - **Backend API & Health Check:** `http://localhost:5001/health`
   - **Mongo Express Database Viewer:** `http://localhost:8081`

### Option B: Run Locally Without Docker
1. Ensure local MongoDB is running on `127.0.0.1:27017`.
2. **Backend:** `cd backend && cp .env.example .env && npm install && npm run dev`
3. **Frontend:** `cd frontend && cp .env.example .env && npm install && npm run dev`

---

## 4. Environment Variables

| Variable | Description | Example |
| :--- | :--- | :--- |
| `BACKEND_PORT` | Host port mapped to Express API container (`5000`) | `5001` |
| `FRONTEND_PORT` | Host port mapped to Nginx React container (`80`) | `3000` |
| `MONGO_EXPRESS_PORT` | Host port mapped to Mongo Express UI | `8081` |
| `MONGODB_URI` | MongoDB connection string using Compose service name | `mongodb://mongo:27017/comp3123_assignment2` |
| `JWT_SECRET` | Secret key used to sign and verify JWTs | `replace_with_a_strong_random_secret_key` |
| `JWT_EXPIRES_IN` | Token expiration window | `1d` |
| `CORS_ORIGIN` | Allowed frontend origin (no wildcard `*`) | `http://localhost:3000` |
| `VITE_API_BASE_URL` | Backend base URL baked into the React build | `http://localhost:5001` |

---

## 5. API Documentation

Base URL: `http://localhost:5001`

| Method | Endpoint | Auth | Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | `200` / `503` | Returns server uptime, timestamp, and MongoDB connection state |
| `POST` | `/api/v1/user/signup` | Public | `201` / `400` / `409` | Registers a new user with bcrypt-hashed password |
| `POST` | `/api/v1/user/login` | Public | `200` / `400` / `401` | Authenticates via `username` or `email` + `password`, returning `jwt_token` |
| `GET` | `/api/v1/emp/employees` | Bearer JWT | `200` | Lists all employees owned by the authenticated user |
| `GET` | `/api/v1/emp/employees/search` | Bearer JWT | `200` / `400` | Searches user employees by `?department=...&position=...` (case-insensitive, partial, regex-escaped) |
| `POST` | `/api/v1/emp/employees` | Bearer JWT | `201` / `400` | Creates an employee (`multipart/form-data` with optional `profile_picture`: JPEG/PNG/WebP, max 2 MB) |
| `GET` | `/api/v1/emp/employees/:eid` | Bearer JWT | `200` / `403` / `404` | Retrieves single employee details if owned by requester |
| `PUT` | `/api/v1/emp/employees/:eid` | Bearer JWT | `200` / `400` / `403` / `404` | Updates employee fields and/or replaces `profile_picture` (removes old file) |
| `DELETE` | `/api/v1/emp/employees?eid=<id>` | Bearer JWT | `204` / `403` / `404` | Deletes employee record and removes stored profile image |

---

## 6. Authentication, Security & Frontend Architecture

- **JWT & Session Management:** JWTs are persisted in `localStorage` via `AuthContext` and attached automatically with `Authorization: Bearer <token>` via an Axios request interceptor. A response interceptor catches `401 Unauthorized` responses, clears stored credentials, and redirects to `/login`. Storing JWTs in `localStorage` enables simple SPA persistence across refreshes, though in high-security production deployments `HttpOnly`, `Secure`, `SameSite` cookies eliminate XSS token-theft exposure.
- **Server-Side Ownership Enforcement:** Every `Employee` document stores a `user` ObjectId referencing `User`. All CRUD and search queries verify `employee.user === req.user._id` on the server, returning `403 Forbidden` on unauthorized cross-user access.
- **Security Controls:** `bcryptjs` password hashing, strict `CORS_ORIGIN` whitelist, `Helmet` (`crossOriginResourcePolicy: cross-origin` so `/uploads` images render in the browser), `express-rate-limit` (`429` handling on auth and API routes), `express-validator` sanitization, and `Multer` MIME/size/filename restrictions.
- **Frontend Stack:** Built with React, `react-router-dom` (`ProtectedRoute` & `PublicOnlyRoute` guards), Axios, **TanStack Query** (`useQuery`/`useMutation` cache invalidation), and **TanStack Table** (sortable columns, debounced server search, image preview, and confirmation-guarded deletion).
- **Logging & Testing:** Winston logs to `backend/logs/` (excluding passwords, JWT secrets, and full tokens). Import `postman/COMP3123_Assignment2.postman_collection.json` into Postman to test all endpoints and two-user isolation.

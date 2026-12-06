# COMP 3123 — Assignment 1: Secure Employee Management REST API

**Student ID:** 101571126  
**Course:** COMP 3123 — Full Stack Development I  

## 1. Project Overview
A secure, modular RESTful backend API built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)**. The API supports user registration and login with bcrypt password hashing, JWT authentication, per-user employee ownership enforcement, input validation, Helmet HTTP security headers, rate limiting, local file logging, and a live health-check endpoint.

### Technologies Used
- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB (`comp3123_assignment1`), Mongoose
- **Authentication & Security:** `jsonwebtoken` (JWT), `bcryptjs`, `helmet`, `express-rate-limit`, `express-validator`, `dotenv`
- **Logging:** `winston`, `morgan`

### Project Structure
```text
101571126_COMP3123_Assignment1/
├── config/db.js
├── controllers/
│   ├── employeeController.js
│   └── userController.js
├── logs/
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── Employee.js
│   └── User.js
├── postman/COMP3123_Assignment1.postman_collection.json
├── routes/
│   ├── employeeRoutes.js
│   └── userRoutes.js
├── utils/logger.js
├── validators/
│   ├── authValidator.js
│   └── employeeValidator.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## 2. Installation & Setup
1. **Clone:** `git clone https://github.com/hussam-12/101571126_COMP3123_Assignment1.git && cd 101571126_COMP3123_Assignment1`
2. **Install dependencies:** `npm install`
3. **Configure environment:** `cp .env.example .env`
4. **Start MongoDB:** Ensure MongoDB is running on `127.0.0.1:27017` (e.g., `docker run -d --name comp3123-mongo -p 27017:27017 mongo:7.0`)
5. **Run server:** `npm run dev`
6. **Test API:** Import `postman/COMP3123_Assignment1.postman_collection.json` into Postman.

## 3. Configuration (`.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Express server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/comp3123_assignment1` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_jwt_secret_here` |
| `JWT_EXPIRES_IN` | Token expiration duration | `1d` |
| `NODE_ENV` | Runtime environment | `development` |

## 4. API Endpoints
- `GET /health` -> `200 OK` (Server & MongoDB health check)
- `POST /api/v1/user/signup` -> `201 Created` (Register user)
- `POST /api/v1/user/login` -> `200 OK` (Authenticate via username or email, returns JWT)
- `GET /api/v1/emp/employees` -> `200 OK` (List employees owned by authenticated user)
- `POST /api/v1/emp/employees` -> `201 Created` (Create employee for authenticated user)
- `GET /api/v1/emp/employees/:eid` -> `200 OK` (Get employee by ID if owned by user)
- `PUT /api/v1/emp/employees/:eid` -> `200 OK` (Update employee by ID if owned by user)
- `DELETE /api/v1/emp/employees?eid=xxx` -> `204 No Content` (Delete employee if owned by user)

## 5. Authentication & Ownership Authorization
- **JWT:** `protect` middleware verifies `Authorization: Bearer <token>` and attaches `req.user`.
- **Ownership:** `Employee.user` references `User._id`. Queries filter by `user: req.user._id` and single-record endpoints return `403 Forbidden` if `employee.user` does not match `req.user._id`.

## 6. Security, Logging & Health Check
- **Password Hashing:** `bcryptjs` (10 salt rounds) hashes passwords pre-save; `toJSON` omits `password`.
- **Helmet:** Adds defensive HTTP headers against XSS and clickjacking.
- **Rate Limiting:** `10 req / 15 min` on `/api/v1/user/*` and `100 req / 15 min` on `/api/v1/emp/*` (`429 Too Many Requests`).
- **Validation:** `express-validator` validates payloads and MongoDB `ObjectId`s (`400 Bad Request`).
- **Local Logging:** `winston` + `morgan` log events to `logs/app.log` and `logs/error.log` without sensitive credentials or tokens.

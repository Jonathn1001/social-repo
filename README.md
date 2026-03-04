<div align="center">

# 🌐 social-repo

[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Jest](https://img.shields.io/badge/Jest-30.x-C21325?style=for-the-badge&logo=jest&logoColor=white)](https://jestjs.io/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)](https://opensource.org/licenses/ISC)

A **RESTful User Management API** built with Express 5 and PostgreSQL.  
Clean repository pattern, raw SQL (no ORM), database migrations, and full integration test coverage.

</div>

---

## 📑 Table of Contents

- [✨ Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🗂️ Project Structure](#️-project-structure)
- [⚙️ Tech Stack](#️-tech-stack)
- [🗄️ Database Schema](#️-database-schema)
- [🔌 API Endpoints](#-api-endpoints)
- [🚀 Getting Started](#-getting-started)
- [🧪 Testing](#-testing)
- [📐 Design Decisions](#-design-decisions)

---

## ✨ Features

- 🔒 **Password-safe responses** — `password` is never returned in any API response
- 🐫 **Automatic camelCase** — all `snake_case` DB columns are transformed before reaching the client
- 🔁 **Full CRUD** — `GET`, `POST`, `PUT`, `PATCH`, `DELETE` for users
- ⚡ **Async-safe routing** — `asyncHandler` wrapper forwards every unhandled rejection to Express error middleware
- 🗄️ **Schema migrations** — versioned, reversible migrations via `node-pg-migrate`
- 🧪 **Integration tests** — test suite runs against a real PostgreSQL test database (no mocks)
- 🚦 **Postgres error handling** — unique-constraint violations (`23505`) are caught and returned as `409 Conflict`

---

## 🏗️ Architecture

```
HTTP Request
     │
     ▼
┌──────────┐     ┌─────────────────┐     ┌──────────────┐     ┌───────────┐
│ index.js │────▶│   src/app.js    │────▶│ routes/users │────▶│ UserRepo  │
│  (entry) │     │ (Express factory│     │  (Express    │     │(static SQL│
│          │     │  + middleware)  │     │   Router)    │     │  methods) │
└──────────┘     └─────────────────┘     └──────────────┘     └─────┬─────┘
                                                                      │
                                                               ┌──────▼──────┐
                                                               │  src/pool.js│
                                                               │  (singleton │
                                                               │   pg.Pool)  │
                                                               └──────┬──────┘
                                                                      │
                                                               ┌──────▼──────┐
                                                               │ PostgreSQL  │
                                                               └─────────────┘
```

**Request flow:**
`index.js` → connects pool → `app()` → `/api` router → `UserRepo` → `pool.query()` → PostgreSQL → `toCamelCase()` → JSON response

---

## 🗂️ Project Structure

```
social-repo/
├── 📄 index.js                        # Entry point — connects pool, starts HTTP server
├── 📦 package.json
│
├── migrations/
│   └── 📜 1772177292549_add-users-table.js   # Creates/drops the users table
│
└── src/
    ├── 🔧 app.js                      # Express factory — mounts JSON middleware + /api router
    ├── 🔌 pool.js                     # pg.Pool singleton with connect/query/close API
    │
    ├── repos/
    │   └── 👤 user-repo.js            # Static-method class: find, findById, create, update, patch, delete, count
    │
    ├── routes/
    │   └── 🛣️  users.js               # Express Router for /api/users — CRUD + error handler
    │
    ├── tests/
    │   ├── 🏗️  context.js             # Test context: builds/tears down DB connection for suites
    │   └── routes/
    │       ├── 🧪 users.test.js       # General user CRUD integration tests
    │       ├── 🧪 user-1.test.js
    │       ├── 🧪 user-2.test.js
    │       └── 🧪 user-3.test.js
    │
    └── utils/
        ├── 🛠️  index.js               # asyncHandler — wraps async route handlers
        └── 🔡 toCamelCase.js          # snake_case → camelCase recursive transformer
```

---

## ⚙️ Tech Stack

### 🟩 Runtime & Framework

| Technology                                                                                                            | Version  | Role                            |
| --------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------- |
| ![Node.js](https://img.shields.io/badge/-Node.js-339933?logo=nodedotjs&logoColor=white&style=flat-square) **Node.js** | `22.x`   | JavaScript runtime              |
| ![Express](https://img.shields.io/badge/-Express-000000?logo=express&logoColor=white&style=flat-square) **Express**   | `^5.1.0` | HTTP server & routing framework |

### 🐘 Database

| Technology                                                                                                                      | Version   | Role                                    |
| ------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------- |
| ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-4169E1?logo=postgresql&logoColor=white&style=flat-square) **PostgreSQL** | `17`      | Primary relational database             |
| ![](https://img.shields.io/badge/-pg-4169E1?style=flat-square) **node-postgres (pg)**                                           | `^8.19.0` | PostgreSQL client driver                |
| ![](https://img.shields.io/badge/-pg--format-lightgrey?style=flat-square) **pg-format**                                         | `^1.0.4`  | Safe SQL string formatting              |
| ![](https://img.shields.io/badge/-node--pg--migrate-lightgrey?style=flat-square) **node-pg-migrate**                            | `^7.9.1`  | Versioned, reversible schema migrations |

### 🧪 Testing

| Technology                                                                                              | Version   | Role                                         |
| ------------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------- |
| ![Jest](https://img.shields.io/badge/-Jest-C21325?logo=jest&logoColor=white&style=flat-square) **Jest** | `^30.2.0` | Test runner & assertion library              |
| ![](https://img.shields.io/badge/-Supertest-lightgrey?style=flat-square) **Supertest**                  | `^7.1.4`  | HTTP integration testing against Express app |

### 🛠️ Developer Tooling

| Technology                                                                                                          | Version   | Role                                            |
| ------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------- |
| ![Nodemon](https://img.shields.io/badge/-Nodemon-76D04B?logo=nodemon&logoColor=white&style=flat-square) **Nodemon** | `^3.1.10` | Auto-restart on file change (dev server)        |
| ![](https://img.shields.io/badge/-dotenv--cli-ECD53F?logo=dotenv&logoColor=black&style=flat-square) **dotenv-cli**  | `^11.0.0` | Load `.env` / `.env.test` per npm script        |
| ![](https://img.shields.io/badge/-dedent-lightgrey?style=flat-square) **dedent**                                    | `^1.7.0`  | Strip indentation from template literals in SQL |

---

## 🗄️ Database Schema

### `users` table

```sql
CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    username    VARCHAR(255) NOT NULL UNIQUE,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    created_at  TIMESTAMPTZ  DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  DEFAULT NOW()
);
```

| Column       | Type           | Constraints                                   |
| ------------ | -------------- | --------------------------------------------- |
| `id`         | `SERIAL`       | Primary Key, auto-increment                   |
| `username`   | `VARCHAR(255)` | NOT NULL, UNIQUE                              |
| `email`      | `VARCHAR(255)` | NOT NULL, UNIQUE                              |
| `password`   | `VARCHAR(255)` | NOT NULL — **never returned by the API**      |
| `created_at` | `TIMESTAMPTZ`  | Defaults to `NOW()`                           |
| `updated_at` | `TIMESTAMPTZ`  | Defaults to `NOW()`, updated on `PUT`/`PATCH` |

> 🔒 The `password` column is excluded from all responses via the `PUBLIC_FIELDS` constant in `user-repo.js`.

---

## 🔌 API Endpoints

Base URL: `http://localhost:<APP_PORT>/api`

### 👤 Users

| Method   | Path         | Description                                   | Success          |
| -------- | ------------ | --------------------------------------------- | ---------------- |
| `GET`    | `/users`     | List all users                                | `200 OK`         |
| `GET`    | `/users/:id` | Get a single user by ID                       | `200 OK`         |
| `POST`   | `/users`     | Create a new user                             | `201 Created`    |
| `PUT`    | `/users/:id` | Full replacement update (all fields required) | `200 OK`         |
| `PATCH`  | `/users/:id` | Partial update (one or more fields)           | `200 OK`         |
| `DELETE` | `/users/:id` | Delete a user                                 | `204 No Content` |

### 📤 Request / Response Examples

<details>
<summary><b>POST /api/users — Create a user</b></summary>

**Request body**

```json
{
  "username": "jane_doe",
  "email": "jane@example.com",
  "password": "s3cr3t!"
}
```

**Response `201 Created`**

```json
{
  "id": 1,
  "username": "jane_doe",
  "email": "jane@example.com",
  "createdAt": "2026-03-04T10:00:00.000Z",
  "updatedAt": "2026-03-04T10:00:00.000Z"
}
```

</details>

<details>
<summary><b>PATCH /api/users/:id — Partial update</b></summary>

**Request body** (only changed fields needed)

```json
{
  "email": "new-email@example.com"
}
```

**Response `200 OK`**

```json
{
  "id": 1,
  "username": "jane_doe",
  "email": "new-email@example.com",
  "createdAt": "2026-03-04T10:00:00.000Z",
  "updatedAt": "2026-03-04T11:30:00.000Z"
}
```

</details>

### ⚠️ Error Responses

| Status                      | Meaning                                                  |
| --------------------------- | -------------------------------------------------------- |
| `400 Bad Request`           | Missing required fields                                  |
| `404 Not Found`             | User with given ID does not exist                        |
| `409 Conflict`              | Duplicate `username` or `email` (Postgres error `23505`) |
| `500 Internal Server Error` | Unexpected server error                                  |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `>=20`
- **PostgreSQL** `>=14` running locally

### 1 — Install dependencies

```bash
npm install
```

### 2 — Configure environment

Create `.env` for development:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=social_repo_dev
DATABASE_URL=postgres://your_db_user:your_db_password@localhost:5432/social_repo_dev
APP_PORT=3000
```

Create `.env.test` for testing (separate database):

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=social_repo_test
DATABASE_URL=postgres://your_db_user:your_db_password@localhost:5432/social_repo_test
APP_PORT=3001
```

### 3 — Run migrations

```bash
# Development database
npm run migrate up

# Test database
npm run migrate:test up
```

### 4 — Start the server

```bash
# Development (auto-restart on save)
npm run dev

# Production
npm run start
```

---

## 🧪 Testing

Tests are **integration-style** — they run against the real test database (no mocks).

```bash
# Run all tests
npm test

# Run a single test file
dotenv -e .env.test jest src/tests/routes/users.test.js
```

> ✅ `beforeAll` connects the pool using `.env.test` vars; `afterAll` closes it cleanly.

---

## 📐 Design Decisions

| Decision                     | Rationale                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------- |
| **No ORM**                   | Raw SQL gives full control over queries and avoids N+1 pitfalls by design                         |
| **Singleton `Pool`**         | A single `pg.Pool` instance shared across all repos prevents connection exhaustion                |
| **Static-method repos**      | No instantiation boilerplate; repo methods are pure functions over the pool                       |
| **`asyncHandler` wrapper**   | Keeps route handlers clean; errors bubble to the centralised Express error handler                |
| **`toCamelCase` utility**    | Decouples DB naming conventions from API contract — DB uses `snake_case`, API returns `camelCase` |
| **`PUBLIC_FIELDS` constant** | Password is excluded at the SQL level, not filtered in JS — it never leaves the DB layer          |
| **Separate test DB**         | Isolation guarantees tests never corrupt development data                                         |
| **`node-pg-migrate`**        | Versioned, reversible migrations with both `up` and `down` functions                              |

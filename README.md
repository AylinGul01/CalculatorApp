# Calculator Application

A full-stack calculator application built with **React + TypeScript** on the frontend and **Go** on the backend. The application provides basic and advanced mathematical operations through a REST API and is fully containerized using Docker.

---

# Features

- Addition
- Subtraction
- Multiplication
- Division
- Power
- Square Root
- Percentage
- Error handling (e.g. division by zero)
- REST API
- Dockerized frontend and backend
- Unit tests using Vitest and React Testing Library

---

# Project Structure

```
CalculatorApp/
│
├── backend/
│   ├── cmd/
│   │   └── server/
│   ├── internal/
│   ├── Dockerfile
│   └── go.mod
│
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.ts
│   └── package.json
│
└── docker-compose.yml
```

---

# Prerequisites

Make sure the following software is installed:

- Go 1.22+
- Node.js 20+
- npm
- Docker
- Docker Compose

---

# Setup Instructions

Clone the repository.

```bash
git clone https://github.com/AylinGul01/CalculatorApp.git
cd CalculatorApp
```

---

# Running the Backend

## Without Docker

```bash
cd backend

go mod tidy

go run ./cmd/server
```

The backend will start on:

```
http://localhost:8080
```

Health endpoint:

```
GET /health
```

---

# Running the Frontend

```bash
cd frontend

npm install

npm run dev
```

The development server runs on:

```
http://localhost:5173
```

---

# Running with Docker

From the project root:

```bash
docker compose up --build
```

Services:

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:8080 |

---

# REST API Examples

## Addition

**Request**

```http
POST /api/v1/calculate
Content-Type: application/json
```

```json
{
  "operation": "add",
  "a": 5,
  "b": 3
}
```

Response

```json
{
  "result": 8
}
```

---

## Division

```json
{
  "operation": "divide",
  "a": 12,
  "b": 4
}
```

Response

```json
{
  "result": 3
}
```

---

## Square Root

```json
{
  "operation": "sqrt",
  "a": 25
}
```

Response

```json
{
  "result": 5
}
```

---

## Division by Zero

```json
{
  "operation": "divide",
  "a": 5,
  "b": 0
}
```

Response

```json
{
  "error": "Division by zero"
}
```

---

# Running Tests

Frontend tests:

```bash
cd frontend

npm test
```

or

```bash
npx vitest
```

---

# Design Decisions

- The application follows a client-server architecture.
- The frontend is implemented with React and TypeScript.
- The backend is implemented in Go using a layered structure (`cmd` and `internal`).
- REST was chosen because the calculator exposes a small set of stateless operations.
- Errors returned by the backend are propagated to the UI using custom API error handling.
- Docker is used to provide a consistent execution environment.

---

# Development Notes

When running the application using Docker, the frontend communicates with the backend through **Nginx**, which proxies requests from `/api/*` to the backend service.

When running the frontend locally with the Vite development server (`http://localhost:5173`), a proxy configuration is required in `vite.config.ts` so that API requests are forwarded to:

```
http://localhost:8080
```

Without this proxy, requests sent to `/api/...` would be handled by the Vite dev server instead of the backend, resulting in API errors during local development.

---

# Assumptions

- The backend is available on port **8080**.
- The frontend development server runs on **5173**.
- The Dockerized frontend is exposed on **3000**.
- All API responses are returned in JSON format.
- Mathematical validation (such as division by zero) is performed on the backend.

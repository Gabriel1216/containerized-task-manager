# 📋 Containerized Task Manager

A production-ready 3-tier microservices application demonstrating Docker containerization, orchestration, CI/CD, monitoring, and security best practices.

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Docker Network                           │
│                                                                 │
│  ┌──────────────┐    frontend_net    ┌──────────────────────┐   │
│  │   Frontend   │◄──────────────────►│     Backend API      │   │
│  │  React+Nginx │  :4000             │   Node.js/Express    │   │
│  │  Port: 3000  │                    │   Port: 4000         │   │
│  └──────────────┘                    └──────────┬───────────┘   │
│                                                 │ backend_net   │
│                                      ┌──────────▼───────────┐   │
│                                      │     PostgreSQL 16     │   │
│                                      │   Persistent Volume   │   │
│                                      │   Port: 5432          │   │
│                                      └──────────────────────┘   │
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐  (--profile monitoring)  │
│  │  Prometheus  │◄───│   Grafana    │                          │
│  │  Port: 9090  │    │  Port: 3001  │                          │
│  └──────────────┘    └──────────────┘                          │
└─────────────────────────────────────────────────────────────────┘
```

### Services

| Service    | Technology          | Port | Purpose                        |
|------------|---------------------|------|--------------------------------|
| frontend   | React 18 + Nginx    | 3000 | SPA — Kanban task board        |
| api        | Node.js + Express   | 4000 | REST API + JWT auth            |
| db         | PostgreSQL 16       | 5432 | Persistent relational storage  |
| prometheus | Prometheus          | 9090 | Metrics scraping (optional)    |
| grafana    | Grafana             | 3001 | Dashboards (optional)          |

---

## ✨ Features

- **Kanban board** — drag tasks through To Do → In Progress → Done
- **JWT authentication** — register/login, token-based sessions
- **Full CRUD** — create, read, update, delete tasks with priorities and due dates
- **Stats dashboard** — task counts by status
- **Multi-stage Docker builds** — separate dev/prod targets, non-root users
- **Health checks** — all containers expose `/health` endpoints
- **Restart policies** — `unless-stopped` on all services
- **Structured JSON logging** — Winston (API) + Nginx access logs
- **Prometheus metrics** — default Node.js + custom app metrics at `/metrics`
- **Rate limiting** — 200 req/15 min per IP on API routes
- **Input validation** — `express-validator` on every route
- **Security headers** — Helmet.js + Nginx security headers

---

## 🚀 Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ≥ 24.0
- [Docker Compose](https://docs.docker.com/compose/) ≥ 2.0 (bundled with Desktop)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/containerized-task-manager.git
cd containerized-task-manager
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and set strong values for POSTGRES_PASSWORD and JWT_SECRET
```

### 3. Start all services

```bash
docker compose up -d
```

### 4. Open the app

| Service    | URL                        |
|------------|----------------------------|
| Frontend   | http://localhost:3000      |
| API Health | http://localhost:4000/health |
| API Docs   | http://localhost:4000/api  |

### 5. (Optional) Start with monitoring

```bash
docker compose --profile monitoring up -d
# Prometheus: http://localhost:9090
# Grafana:    http://localhost:3001  (admin / password from .env)
```

---

## 🛠 Development

### Run in dev mode (hot reload)

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

Both the API (nodemon) and the React app refresh automatically when source files change.

### View container logs

```bash
# All services
docker compose logs -f

# Single service
docker compose logs -f api

# Tail last 100 lines
docker compose logs --tail=100 api
```

### Shell into a container

```bash
docker compose exec api sh
docker compose exec db psql -U taskuser taskmanager
```

### Rebuild after code changes

```bash
docker compose build --no-cache api
docker compose up -d api
```

---

## 🧪 Testing

### Backend

```bash
cd backend
npm ci
npm test
```

### Run tests inside the container

```bash
docker compose run --rm api npm test
```

---

## 📡 API Reference

All task endpoints require `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint             | Description      |
|--------|----------------------|------------------|
| POST   | `/api/auth/register` | Create account   |
| POST   | `/api/auth/login`    | Get JWT token    |
| GET    | `/api/auth/me`       | Current user     |

### Tasks

| Method | Endpoint                  | Description                  |
|--------|---------------------------|------------------------------|
| GET    | `/api/tasks`              | List tasks (filter/paginate) |
| POST   | `/api/tasks`              | Create task                  |
| GET    | `/api/tasks/:id`          | Get single task              |
| PATCH  | `/api/tasks/:id`          | Update task                  |
| DELETE | `/api/tasks/:id`          | Delete task                  |
| GET    | `/api/tasks/stats/summary`| Count by status              |

#### Task object

```json
{
  "id":          "uuid",
  "title":       "Write unit tests",
  "description": "Cover auth routes",
  "status":      "todo | in_progress | done",
  "priority":    "low | medium | high",
  "due_date":    "2024-12-31T00:00:00Z",
  "created_at":  "2024-01-01T12:00:00Z",
  "updated_at":  "2024-01-01T12:00:00Z"
}
```

---

## ☸️ Kubernetes Deployment

Manifests are in the `k8s/` directory.

```bash
# Create secrets first (edit k8s/02-secrets.yml with base64-encoded values)
kubectl apply -f k8s/01-namespace-config.yml
kubectl apply -f k8s/02-secrets.yml
kubectl apply -f k8s/03-postgres.yml
kubectl apply -f k8s/04-api.yml        # includes HPA (2–8 replicas)
kubectl apply -f k8s/05-frontend.yml   # includes Ingress

# Check rollout
kubectl rollout status deployment/api -n taskmanager
kubectl get pods -n taskmanager
```

---

## 🔄 CI / CD

GitHub Actions pipeline (`.github/workflows/ci-cd.yml`):

```
push to main
      │
      ├── test-backend   (Node tests + Postgres service container)
      ├── test-frontend  (React build check)
      │
      └── docker-build   (only on main)
            ├── Build backend  → ghcr.io/.../taskmanager-api:latest
            ├── Build frontend → ghcr.io/.../taskmanager-frontend:latest
            └── security-scan  (Trivy CRITICAL/HIGH CVE scan)
```

### Secrets required in GitHub repository settings

| Secret Name      | Description                            |
|------------------|----------------------------------------|
| `GITHUB_TOKEN`   | Auto-provided — used for GHCR push     |

---

## 📁 Project Structure

```
containerized-task-manager/
├── docker-compose.yml          # Production orchestration
├── docker-compose.dev.yml      # Dev overrides (hot reload)
├── .env.example                # Environment template
│
├── backend/
│   ├── Dockerfile              # Multi-stage: deps → dev → build → prod
│   ├── package.json
│   └── src/
│       ├── server.js           # Entry + graceful shutdown
│       ├── app.js              # Express setup, middleware, routes
│       ├── config/
│       │   ├── database.js     # pg Pool + migrations
│       │   └── logger.js       # Winston structured logging
│       ├── middleware/
│       │   ├── auth.js         # JWT verification
│       │   └── errorHandler.js # Global error handler
│       └── routes/
│           ├── auth.js         # Register, login, me
│           └── tasks.js        # CRUD + stats
│
├── frontend/
│   ├── Dockerfile              # Multi-stage: deps → dev → build → nginx
│   ├── nginx.conf              # SPA routing + API proxy + security headers
│   ├── package.json
│   └── src/
│       ├── index.js            # React entry
│       ├── App.js              # Router + AuthContext
│       ├── services/api.js     # Axios client + interceptors
│       ├── pages/
│       │   ├── Dashboard.js    # Kanban board
│       │   ├── Login.js
│       │   └── Register.js
│       ├── components/
│       │   ├── TaskCard.js
│       │   ├── TaskModal.js
│       │   ├── StatsBar.js
│       │   └── Navbar.js
│       └── styles/global.css
│
├── database/
│   └── init/01-init.sql        # PostgreSQL init (pgcrypto extension)
│
├── monitoring/
│   └── prometheus.yml          # Scrape config
│
├── k8s/                        # Kubernetes manifests
│   ├── 01-namespace-config.yml
│   ├── 02-secrets.yml
│   ├── 03-postgres.yml         # StatefulSet + PVC
│   ├── 04-api.yml              # Deployment + HPA
│   └── 05-frontend.yml         # Deployment + Ingress
│
└── .github/workflows/
    └── ci-cd.yml               # Test → Build → Push → Scan
```

---

## 🔒 Security Notes

- All containers run as **non-root users**
- JWT secrets and DB passwords managed via environment variables / K8s Secrets
- Helmet.js sets security headers on every API response
- Nginx adds `X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`
- Rate limiting prevents brute-force attacks
- Input validation on every API route prevents injection
- Trivy scans container images for CVEs on every main branch push
- **Never commit `.env`** — it's in `.gitignore`

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push and open a pull request

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

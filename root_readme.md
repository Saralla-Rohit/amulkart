# AmulKart — Daily Dairy Ordering & Distribution Platform

AmulKart (`com.rohit.amulkart`) is a full-stack e-commerce web application built for daily dairy ordering and distributor management. Customers browse daily essentials and limited-edition GOLD products, manage recurring daily orders with an automated **03:00 AM IST** rollover and a **04:00 PM IST** cutoff for regular items, and track order history. Administrators manage the product catalogue, single-image uploads, customer approvals, daily orders, and product-wise demand analytics.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Repository Structure](#repository-structure)
3. [System Architecture & Topology](#system-architecture--topology)
4. [Daily Order Lifecycle & Cutoff Rules](#daily-order-lifecycle--cutoff-rules)
5. [Database Schema & Isolation](#database-schema--isolation)
6. [Backend API Reference](#backend-api-reference)
7. [Security, JWT & CORS Configuration](#security-jwt--cors-configuration)
8. [Product Image Upload Pipeline](#product-image-upload-pipeline)
9. [Frontend API Client & Page Mapping](#frontend-api-client--page-mapping)
10. [Spring Profiles & Environment Variables](#spring-profiles--environment-variables)
11. [Docker Workflow (`amulkart-network`)](#docker-workflow-amulkart-network)
12. [Kubernetes & Minikube Operations](#kubernetes--minikube-operations)
13. [Troubleshooting Playbook](#troubleshooting-playbook)
14. [License](#license)

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 21, Spring Boot 3.3.5, Spring Security (stateless JWT), Spring Data JPA, Hibernate ORM 6.5.3.Final, HikariCP, Apache Tomcat 10.1.31 |
| **Frontend** | React, TypeScript, Vite, Axios, React Router, Nginx (`nginx:alpine`) |
| **Database** | MySQL (`amulkart_dev`, `amulkart_qa`, `amulkart_prod`), H2 in-memory (tests) |
| **Containerization** | Docker (`node:22-alpine`, `nginx:alpine`), Docker Compose |
| **Orchestration** | Kubernetes / Minikube (`containerd` runtime), Kustomize |
| **CI/CD** | Jenkins (`Jenkinsfile`) |

---

## Repository Structure

```text
amulkart/
├── backend/                          # Spring Boot 3.3.5 REST API (com.rohit.amulkart)
│   ├── env/                          # Git-ignored env files (docker-dev.env, docker-qa.env, prod.env)
│   ├── src/main/java/com/rohit/amulkart/
│   │   ├── AmulkartApplication.java
│   │   ├── config/                   # SecurityConfig, AdminBootstrap, StaticResourceConfig
│   │   ├── controller/               # Auth, User, Admin, ProductImageController
│   │   ├── exception/                # GlobalExceptionHandler, ApiException
│   │   ├── model/                    # JPA entities (app_users, products, daily_orders, order_items)
│   │   ├── repository/               # Spring Data JPA repositories
│   │   ├── scheduler/                # DailyOrderScheduler (03:00 AM IST cron)
│   │   ├── security/                 # JwtService, JwtAuthenticationFilter
│   │   └── service/                  # AuthService, ordering & admin business logic
│   ├── src/main/resources/           # application.yaml, application-{dev,qa,prod,test}.yaml
│   └── Dockerfile
├── frontend/                         # React + Vite SPA served by Nginx
│   ├── src/
│   │   ├── api/client.ts             # Axios instance + Bearer token + 401 logout guard
│   │   └── pages/                    # AuthPage, UserDashboard, ProductsPage, OrderPage, HistoryPage, Admin*
│   ├── nginx.conf                    # SPA routing config (/etc/nginx/conf.d/default.conf)
│   ├── package.json
│   └── Dockerfile                    # Multi-stage build (node:22-alpine -> nginx:alpine)
├── k8s/
│   └── overlays/
│       ├── dev/                      # configmap.yaml, secret.yaml, kustomization.yaml
│       ├── qa/                       # configmap.yaml, secret.yaml, kustomization.yaml
│       └── prod/                     # configmap.yaml, secret.yaml, kustomization.yaml
├── compose/                          # Docker Compose manifests
├── Jenkinsfile                       # CI/CD pipeline
├── Dockerfile
└── README.md
```

---

## System Architecture & Topology

### Kubernetes / Minikube Topology (`amulkart` namespace)
```text
Browser (React SPA served by Nginx — NodePort :30081)
  │  HTTP/JSON + Authorization: Bearer <jwt>
  ▼
amulkart-backend (Spring Boot 3.3.5 — :8080 / NodePort :30080)
  ├── Spring Security (JwtAuthenticationFilter + CORS)
  ├── DailyOrderScheduler (03:00 AM IST cron)
  ├── StaticResourceConfig (/uploads/products/**)
  └── Spring Data JPA / Hibernate 6.5.3.Final
        │  JDBC (UTC)
        ▼
MySQL (mysql.default.svc.cluster.local:3306, Pod CIDR 10.244.0.0/16)
  ├── amulkart_dev   (ddl-auto: update)
  ├── amulkart_qa    (ddl-auto: validate)
  └── amulkart_prod  (ddl-auto: validate)
```

### Single-Host Docker Topology (`amulkart-network`)
```text
                Host Machine
┌────────────────────────────────────────────────────────┐
│  :5173  Vite Dev Server (points to localhost:8080)     │
│                                                        │
│  :8080 ◄──┐                                            │
│           │  docker network: amulkart-network          │
│  ┌────────┴──────────────┐    ┌─────────────────────┐  │
│  │ amulkart-backend-*    │    │ mysql               │  │
│  │ (dev / qa / prod tag) │───►│ :3306               │  │
│  │ --env-file swapped    │    │  ├─ amulkart_dev    │  │
│  └───────────┬───────────┘    │  ├─ amulkart_qa     │  │
│              │                │  └─ amulkart_prod   │  │
│              ▼                └─────────────────────┘  │
│  ┌───────────────────────┐                             │
│  │ amulkart-uploads vol  │                             │
│  │ (/app/uploads)        │                             │
│  └───────────────────────┘                             │
└────────────────────────────────────────────────────────┘
```

---

## Daily Order Lifecycle & Cutoff Rules

```text
03:00 AM IST   DailyOrderScheduler copies previous order -> AUTO_GENERATED
     │
     ▼
Before 4 PM    REGULAR: editable, addable, can clear to 0
     │         LIMITED: editable while stock > 0
     ▼
04:00 PM IST   ── CUTOFF (app.ordering.regular-cutoff = "16:00") ─────
     │
     ▼
After 4 PM     REGULAR: LOCKED (400 Bad Request if changed)
               LIMITED: still editable while stock > 0
```

- **Regular products (`type: REGULAR`):** Everyday dairy essentials; locked after 4:00 PM IST (`regularEditingOpen: false`).
- **Gold products (`type: LIMITED`):** Limited-edition items; remain editable after 4:00 PM as long as `availableQuantity > 0`.

---

## Database Schema & Isolation

A single MySQL instance hosts three isolated databases so environments never pollute each other:
- `amulkart_dev` — Development (`ddl-auto: update`)
- `amulkart_qa` — QA (`ddl-auto: validate`)
- `amulkart_prod` — Production (`ddl-auto: validate`)

### Core Tables

| Table | Purpose |
| :--- | :--- |
| `app_users` | Customer & admin accounts (`ROLE_USER` / `ROLE_ADMIN`), approval status (`accountStatus`), `active` flag, BCrypt password hash |
| `products` | Regular and Gold limited items, pricing, unit, `available_quantity`, `image_url`, `featured`, `active`, `feed_visible` |
| `daily_orders` | Per-customer daily order headers, `order_type` (`AUTO_GENERATED` / daily order), created/updated timestamps |
| `order_items` | Line items linking `daily_orders` to `products` with quantities and unit prices |

### Provisioning MySQL Users

**For Minikube (scoped to pod CIDR `10.244.%`):**
```sql
CREATE DATABASE IF NOT EXISTS amulkart_dev;
CREATE USER IF NOT EXISTS 'dev_user'@'10.244.%' IDENTIFIED BY '<dev_password>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON amulkart_dev.* TO 'dev_user'@'10.244.%';
DROP USER IF EXISTS 'dev_user'@'%';

CREATE DATABASE IF NOT EXISTS amulkart_qa;
CREATE USER IF NOT EXISTS 'qa_user'@'10.244.%' IDENTIFIED BY '<qa_password>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON amulkart_qa.* TO 'qa_user'@'10.244.%';

FLUSH PRIVILEGES;
SHOW GRANTS FOR 'qa_user'@'10.244.%';
```

**For Docker Compose (scoped to bridge subnet `172.22.0.%`):**
```sql
CREATE DATABASE IF NOT EXISTS amulkart_prod;
CREATE USER IF NOT EXISTS 'prod_user'@'172.22.0.%' IDENTIFIED BY '<strong_password>';
GRANT ALL PRIVILEGES ON amulkart_prod.* TO 'prod_user'@'172.22.0.%';
FLUSH PRIVILEGES;
```

Always run `CREATE USER` **before** `GRANT` (avoids MySQL Error 1410).

---

## Backend API Reference

- **Local Base URL:** `http://localhost:8080`
- **Minikube Base URL:** `http://192.168.49.2:30080`
- **Swagger UI:** `/swagger-ui.html`

### Auth (`/api/auth`) — Public

| Method | Endpoint | Body / Notes | Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | `{ username, password (8-72), fullName, mobileNumber (10-15 digits) }` | `201` `{ message }` |
| `POST` | `/api/auth/login` | `{ username, password }` | `200` `{ token, username, fullName, role }` |

### Customer (`/api/user`) — `ROLE_USER`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/user/dashboard` | User name, IST date, and today's order |
| `GET` | `/api/user/products` | Active & feed-visible products |
| `GET` | `/api/user/products/featured` | Featured visible products |
| `GET` | `/api/user/products/limited` | `LIMITED` (Gold) visible products |
| `GET` | `/api/user/orders/today` | Today's order (returns `exists: false` if not created yet) |
| `POST` | `/api/user/orders` | Creates/initializes today's order (copies previous order if present) |
| `PUT` | `/api/user/orders/today` | Updates full order `{ items: [{ productId, quantity }] }`; pass `items: []` to clear |
| `POST` | `/api/user/orders/today/items` | Adds item `{ productId, quantity }` (increments if already in order) |
| `GET` | `/api/user/orders/history` | Past daily orders before today |

### Admin (`/api/admin`) — `ROLE_ADMIN`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Analytics + customer counts (`totalCustomers`, `pendingCustomers`, `approvedCustomers`) |
| `GET` | `/api/admin/analytics/daily` | Today's order count, estimated revenue, product demand & revenue |
| `GET` | `/api/admin/orders/today` | All customer orders for today |
| `GET` | `/api/admin/orders` | Full order history sorted by date desc, created desc |
| `GET` | `/api/admin/products` | All products (including hidden/inactive & `availableQuantity`) |
| `POST` | `/api/admin/products` | Create product (`ProductRequest`) |
| `PUT` | `/api/admin/products/{id}` | Update product |
| `DELETE` | `/api/admin/products/{id}` | Soft-deactivate product (`active=false`, `feedVisible=false`) |
| `POST` | `/api/admin/products/images` | Multipart image upload (`file` field) → `{ imageUrl }` |
| `GET` | `/api/admin/users` | All `ROLE_USER` accounts |
| `GET` | `/api/admin/users/pending` | Pending registrations |
| `POST` | `/api/admin/users` | Admin creates pre-approved customer |
| `PUT` | `/api/admin/users/{id}/approve` | Approve customer |
| `PUT` | `/api/admin/users/{id}/reject` | Reject customer |
| `PUT` | `/api/admin/users/{id}/active` | Body `{ active: true/false }` |

### Standard Error Format (`GlobalExceptionHandler.java`)

```json
{
  "timestamp": "2026-12-22T01:00:00Z",
  "message": "Human-readable error message"
}
```

---

## Security, JWT & CORS Configuration

- **Stateless JWT:** `SessionCreationPolicy.STATELESS` (no server-side HTTP session).
- **Token Claims:** `sub` (username), `role`, `iat`, `exp` (default 90 days / `7776000s`).
- **Route Matrix (`SecurityConfig.java`):**
  - `permitAll`: `/api/auth/**`, `/v3/api-docs/**`, `/swagger-ui/**`, `/swagger-ui.html`, `/error`, `/uploads/products/**`
  - `hasRole("ADMIN")`: `/api/admin/**`
  - `hasRole("USER")`: `/api/user/**`
  - Everything else: `authenticated()`
- **CORS:** Configured dynamically via `APP_CORS_ALLOWED_ORIGINS` (comma-separated).
  - Allowed methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`
  - Allowed headers: `Authorization`, `Content-Type`
  - Credentials: `true`
- **Authentication Flow:**
  1. Client sends `POST /api/auth/login` with `{ username, password }`.
  2. `AuthService` verifies user exists, is `active`, and (for `USER`) has `accountStatus == APPROVED`.
  3. `AuthenticationManager` validates password against BCrypt hash.
  4. `JwtService` signs and returns the JWT.
  5. `JwtAuthenticationFilter` reads `Authorization: Bearer <token>`, validates signature & expiry, and populates `SecurityContextHolder`.
- **Bootstrap Admin (`AdminBootstrap.java`):** Runs once at startup via `CommandLineRunner`. When all four `APP_ADMIN_*` variables are set and the username does not exist yet in `app_users`, it seeds the admin account (`ROLE_ADMIN`, `APPROVED`, `active = true`). It does **not** overwrite existing admin passwords.

---

## Product Image Upload Pipeline

```text
AdminProducts.tsx
  │  multipart/form-data (file)
  ▼
ProductImageController ──► empty? / type? / >5MB? / traversal?
  │  valid                      │ invalid -> ApiException.bad (400)
  ▼
Save UUID file ──► ${app.upload-dir} (mounted to amulkart-uploads)
  │  returns { imageUrl: "/uploads/products/<uuid>.<ext>" }
  ▼
StaticResourceConfig reads same ${app.upload-dir} ──► serves /uploads/products/**
```

- Each product supports one image (`products.image_url`).
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/avif`.
- Max file size: **5 MB** (`spring.servlet.multipart.max-file-size: 5MB`).
- Path traversal protection ensures the resolved path remains inside `${app.upload-dir:/app/uploads/products}`.
- Always mount `-v amulkart-uploads:/app/uploads` when running containers with `--rm` so uploads persist.

---

## Frontend API Client & Page Mapping

### Axios Client (`frontend/src/api/client.ts`)
- **Base URL:** `import.meta.env.VITE_API_URL || "http://localhost:8080/api"`
- **Request interceptor:** Reads `amulkart_token` from `localStorage` and attaches `Authorization: Bearer <token>`.
- **Response interceptor:** On `401 Unauthorized` (excluding `/auth/login` so wrong passwords stay on the form), clears `localStorage` and dispatches `amulkart:unauthorized` to log out.
- **`messageOf(error)`:** Extracts `error.response?.data?.message` or falls back to a friendly error message.

### Pages → Endpoints

| Page | Role | Endpoints Called |
| :--- | :--- | :--- |
| `AuthPage.tsx` | Public | `POST /auth/login`, `POST /auth/register` |
| `UserDashboard.tsx` | `USER` | `GET /user/products`, `GET /user/orders/today`, `POST /user/orders/today/items` |
| `ProductsPage.tsx` | `USER` | `GET /user/products`, `POST /user/orders/today/items` |
| `OrderPage.tsx` | `USER` | `GET /user/orders/today`, `POST /user/orders`, `PUT /user/orders/today` |
| `HistoryPage.tsx` | `USER` | `GET /user/orders/history` |
| `AdminDashboard.tsx` | `ADMIN` | `GET /admin/analytics/daily`, `GET /admin/orders/today`, `GET /admin/users` |
| `AdminOrders.tsx` | `ADMIN` | `GET /admin/orders/today`, `GET /admin/orders` |
| `AdminProducts.tsx` | `ADMIN` | `GET/POST/PUT /admin/products`, `POST /admin/products/images` |
| `AdminUsers.tsx` | `ADMIN` | `GET /admin/users`, `GET /admin/users/pending`, `POST /admin/users`, `PUT /admin/users/{id}/approve\|reject\|active` |

---

## Spring Profiles & Environment Variables

Spring Boot loads `application.yaml` first, then overlays `application-<profile>.yaml` based on `SPRING_PROFILES_ACTIVE`.

| File | Purpose | `ddl-auto` | SQL Logging |
| :--- | :--- | :--- | :--- |
| `application.yaml` | Base config: datasource, UTC JDBC TZ, IST Jackson TZ, 5MB upload limit, port `8080`, JWT/admin keys | *(set by profile)* | *(set by profile)* |
| `application-dev.yaml` | Local & Docker development | `update` | `true` (`DEBUG`) |
| `application-qa.yaml` | Pre-production validation | `validate` | `false` |
| `application-prod.yaml` | Production runtime | `validate` | `false` |
| `application-test.yaml` | JUnit tests with in-memory H2 (MySQL mode) | `create-drop` | `false` |

### Key Base Properties
- `spring.jpa.open-in-view: false` — closes DB session before JSON serialization.
- `spring.jpa.properties.hibernate.jdbc.time_zone: UTC` — stores timestamps in UTC.
- `spring.jackson.time-zone: Asia/Kolkata` — serializes JSON dates/times in IST.
- `app.ordering.regular-cutoff: "16:00"` — locks `REGULAR` items after 4:00 PM IST.
- `app.ordering.scheduler-cron: ${ORDER_COPY_CRON:0 0 3 * * *}` — runs daily order rollover at 3:00 AM IST.

### `.env` Format Rules (`backend/env/`)
- Ignored by Git (`*.env`).
- No quotes around values, no spaces around `=`, trailing newline required.
- Generate a unique JWT secret per environment: `openssl rand -base64 32`.

---

## Docker Workflow (`amulkart-network`)

```bash
# 1. Create shared network (one-time)
docker network create amulkart-network

# 2. Build JAR & images
cd backend && ./mvnw clean package -DskipTests
docker build -t amulkart-backend:dev .
docker build -t amulkart-backend:qa .
docker build -t amulkart-backend:prod .

# 3. Stop any existing backend container on :8080
docker rm -f amulkart-backend-dev amulkart-backend-qa amulkart-backend-prod 2>/dev/null

# 4. Run dev (ddl-auto: update)
docker run --rm -p 8080:8080 \
  --network amulkart-network \
  --env-file env/docker-dev.env \
  -v amulkart-uploads:/app/uploads \
  --name amulkart-backend-dev \
  amulkart-backend:dev

# 5. Run prod (first-time schema init only)
docker run --rm -p 8080:8080 \
  --network amulkart-network \
  --env-file env/prod.env \
  -e SPRING_JPA_HIBERNATE_DDL_AUTO=update \
  -v amulkart-uploads:/app/uploads \
  --name amulkart-backend-prod \
  amulkart-backend:prod
```

---

## Kubernetes & Minikube Operations

### Cluster Constants
- **App namespace:** `amulkart`
- **DB namespace:** `default` (`mysql.default.svc.cluster.local:3306`)
- **Pod CIDR:** `10.244.0.0/16`
- **Minikube IP:** `192.168.49.2` (verify with `minikube ip`)
- **Services:** `amulkart-backend` (`NodePort 30080`), `amulkart-frontend` (`NodePort 30081`)

### Build & Load Images (`containerd` runtime)
Ensure `frontend/Dockerfile` declares these args **before** `RUN npm run build`:
```dockerfile
ARG VITE_API_URL
ARG VITE_API_ORIGIN
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_API_ORIGIN=$VITE_API_ORIGIN
```

Always build on **host Docker** (avoids BuildKit `404` under Minikube `containerd`) and load explicitly:
```bash
eval $(minikube docker-env -u)

docker build -t callmee6/amulkart-backend:qa ./backend
docker build --no-cache -t callmee6/amulkart-frontend:qa \
  --build-arg VITE_API_URL=http://192.168.49.2:30080/api \
  --build-arg VITE_API_ORIGIN=http://192.168.49.2:30080 \
  ./frontend

minikube image load callmee6/amulkart-backend:qa
minikube image load callmee6/amulkart-frontend:qa
```

### Deploy / Switch Overlay
```bash
kubectl apply -f k8s/overlays/qa/secret.yaml -n amulkart
kubectl apply -k k8s/overlays/qa/
kubectl rollout restart deployment/amulkart-backend deployment/amulkart-frontend -n amulkart
kubectl get pods -n amulkart -w
```

Open the app at **`http://192.168.49.2:30081`** (hard-refresh with `Ctrl+Shift+R`).

---

## Troubleshooting Playbook

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| `Schema-validation: missing table [app_users]` | Empty database with `ddl-auto: validate` | Patch `amulkart-config` with `SPRING_JPA_HIBERNATE_DDL_AUTO: "update"`, restart backend, confirm tables via `SHOW TABLES;`, then remove patch |
| `403 Invalid CORS request` on `localhost:8080` | Host container (`amulkart-backend-prod`) holding port `8080` | Run `docker ps --filter "publish=8080"`, stop conflicting container, or rebuild frontend targeting `http://192.168.49.2:30080/api` |
| MySQL Error `1045` (Access denied) | Host pattern mismatch or wrong password | Re-run `CREATE USER` / `ALTER USER` for `'user'@'10.244.%'` (Minikube) or `'user'@'172.22.0.%'` (Docker) |
| MySQL Error `1044` (Access denied to DB) | Missing `GRANT` after `CREATE USER` | Run `GRANT ... ON amulkart_<env>.* TO ...; FLUSH PRIVILEGES;` |
| Frontend still calls old `localhost:8080` | Docker build cache reused `npm run build` | Rebuild with `--no-cache` and verify via `kubectl exec -it deploy/amulkart-frontend -n amulkart -- grep -r "192.168.49.2:30080" /usr/share/nginx/html/assets/` |

### Quick Verification Commands
```bash
# Verify CORS preflight directly against Minikube backend NodePort
curl -i -X OPTIONS http://192.168.49.2:30080/api/admin/users \
  -H "Origin: http://192.168.49.2:30081" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Authorization"

# Check active Spring profile & startup
kubectl logs -l app=amulkart-backend -n amulkart --tail=30 | grep -E "profile|Started"
```

---

## License

Maintained by Rohit Sarla (`com.rohit.amulkart`).
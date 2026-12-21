# AmulKart

A full-stack daily dairy ordering and distributor management platform built with **Spring Boot 3.3.5 (Java 21)**, **MySQL 8**, **React 19 + TypeScript + Vite + Tailwind CSS**, and **Docker**.

AmulKart lets customers manage a repeating daily dairy order (with automatic 3:00 AM IST rollover and a 4:00 PM IST cutoff for regular essentials) while giving the distributor admin a live dashboard for approvals, product catalogue, stock tracking, and daily demand analytics.

## System Architecture

```mermaid
flowchart LR
  Browser["React 19 SPA\n(:5173)"] -- "REST + Bearer JWT" --> Backend["Spring Boot 3.3.5\n(:8080)"]
  Backend -- "JDBC :3306" --> MySQL[(MySQL 8\ndev / qa / prod)]
  Backend -- "Read / Write" --> Vol[("amulkart-uploads\nVolume")]
  Browser -- "GET /uploads/products/**" --> Backend
```

```text
Browser (:5173)
  │
  ├── POST /api/auth/login ────────► AuthController ──► JwtService (HMAC token)
  │
  ├── GET/PUT /api/user/orders/** ─► JwtAuthenticationFilter (checks ROLE_USER)
  │                                      │
  │                                      ▼
  │                                OrderService ──► Pessimistic Lock on LIMITED stock
  │                                      │
  └── POST /api/admin/products/images ─► ProductImageController ──► /app/uploads/products
```

## Key Features

### Customer (`ROLE_USER`)
* **Account registration & approval:** New users register with username, password, full name, and mobile number, then wait for admin approval before logging in.
* **Daily auto-repeat orders:** A scheduled job copies each approved active customer's previous order every day at 3:00 AM IST.
* **4:00 PM IST cutoff rule:** Regular (`REGULAR`) items lock after 4:00 PM IST; limited (`LIMITED` / Gold Edition) items remain editable while in stock.
* **Clear order / day off:** Customers can set today's entire order to zero (sending `items: []`) before the 4:00 PM cutoff for regular items.
* **Order history:** View past daily orders and estimated bills.

### Distributor Admin (`ROLE_ADMIN`)
* **Live dashboard:** Daily order count, estimated revenue, customer count, and product-wise demand bar chart.
* **Customer directory:** Approve or reject pending registrations, create pre-approved customers, and activate/deactivate accounts.
* **Product catalogue:** Add/edit/deactivate products, classify them manually as `REGULAR` or `LIMITED`, manage stock, and upload product images.
* **Order book:** Inspect today's orders and full order history with expandable line items.

## Tech Stack & Package Structure
* **Architecture:** Decoupled SPA frontend + **package-by-feature modular monolith** backend (`auth`, `order`, `product`, `user`, plus shared `common`, `config`, and `security`).
* **Backend:** Spring Boot 3.3.5, Java 21, Spring Security, JWT (`jjwt 0.12.6`), Spring Data JPA (Hibernate), Springdoc OpenAPI / Swagger UI.
* **Frontend:** React 19, TypeScript, Vite 6, React Router 7, Axios, Tailwind CSS 3, Lucide Icons.
* **Database & Infra:** MySQL (containerized on `amulkart-network`), Docker ("build once, run anywhere" via `--env-file`).

## Documentation Index

- [Security, JWT & CORS](docs/security_jwt_cors_guide.md)
- [YAML Profiles & .env Setup](docs/yaml_profiles_env_guide.md)
- [Backend API Reference](docs/backend_api_reference.md)
- [Frontend API & Client](docs/frontend_api_client_guide.md)
- [Database Setup & Users](docs/database_setup_users_guide.md)
- [Image Upload Pipeline](docs/image_upload_pipeline_guide.md)
- [Docker & Networking](docs/docker_workflow_guide.md)

## Quick Start
1. Create the Docker network and MySQL databases/users -> see [docs/database-setup.md](docs/database-setup.md).
2. Create `backend/env/*.env` files -> see [docs/yaml-and-env.md](docs/yaml-and-env.md).
3. Build and start the backend container on port `8080` -> see [docs/docker-workflow.md](docs/docker-workflow.md).
4. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open **`http://localhost:5173`**.
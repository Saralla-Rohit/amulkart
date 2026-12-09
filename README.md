# AmulKart

AmulKart is organized as one repository with two independent application folders:

```text
amulkart/
├── backend/       # Java 21 + Spring Boot REST API
├── frontend/      # React + TypeScript + Vite + Tailwind (desktop phase)
├── env/           # Existing local / Docker environment files (kept at repository root)
└── README.md
```

## Existing infrastructure preservation

The existing environment files and Git metadata are not included in this delivery archive. Keep your current `env/`, `.git/`, MySQL container, Docker networks, volumes, and credentials unchanged. No database has been reset or recreated.

When merging this archive into your existing `~/Downloads/amulkart` folder, extract it from `~/Downloads` so its `amulkart/` directory merges into the existing repository. After confirming that `backend/pom.xml`, `backend/mvnw`, and `backend/src/` are present, remove the old duplicate backend files from the repository root:

```bash
cd ~/Downloads/amulkart
rm -rf pom.xml mvnw mvnw.cmd .mvn src HELP.md
```

Do not remove `.git/`, `env/`, `.vscode/`, or your existing MySQL data. The root `Dockerfile` is intentionally retained and updated to build from `backend/target/`.

## Backend configuration

The backend uses the existing `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` variables, plus:

- `APP_JWT_SECRET`: at least 32 characters; keep it private.
- `APP_ADMIN_USERNAME`, `APP_ADMIN_PASSWORD`, `APP_ADMIN_FULL_NAME`, `APP_ADMIN_MOBILE_NUMBER`: set all four only when bootstrapping the first admin. The bootstrap does not reset an existing account.
- `ORDER_COPY_CRON`: optional Spring cron expression; default is 03:00 every day in Asia/Kolkata.

Example local run (from `backend/`), reusing your existing local DEV environment file:

```bash
set -a
source ../env/local-dev.env
set +a
export APP_JWT_SECRET='replace-with-a-private-random-secret-of-at-least-32-characters'
export APP_ADMIN_USERNAME='your-admin-username'
export APP_ADMIN_PASSWORD='your-private-admin-password'
export APP_ADMIN_FULL_NAME='Distributor Admin'
export APP_ADMIN_MOBILE_NUMBER='9999999999'
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Do not put real secrets in source control or send them in chat. Use the already existing ignored environment files locally.

Swagger UI: `http://localhost:8080/swagger-ui.html`

## Frontend

From `frontend/`:

```bash
npm install
npm run dev
```

The Vite app runs at `http://localhost:5173`. Optional API override: create `frontend/.env.local` with `VITE_API_URL=http://localhost:8080/api`.

## Implemented application areas

- JWT login, registration request, BCrypt passwords, ADMIN / USER roles, 90-day token validity, admin bootstrap, approval/rejection and account activation.
- Product CRUD, manual REGULAR / LIMITED type, featured/feed visibility, stock quantity management, and public stock quantity suppression.
- User daily order initialization, unique user/date constraint, product snapshot prices, order history, daily repetition scheduler, 4 PM Asia/Kolkata regular-product lock, LIMITED product ordering outside the cutoff, stock checks with row locking, and mobile-number-confirmed zero orders.
- Admin dashboard analytics, customer management, daily order book, product-wise demand and intentional zero-order highlighting.
- Desktop React interface for customer and admin workflows. Mobile/tablet breakpoints are deliberately not included in this phase.

## Important database rollout note

The DEV profile retains the original `ddl-auto: update` behavior and will add the AmulKart tables when the backend is first run. QA and PROD remain `validate`, as in the original project. Before using QA/PROD, create and review a versioned schema migration for the new tables and constraints. Do not switch QA/PROD to `update` as a shortcut.

## Current verification status

The source archive has been reorganized and implementation files generated. Java 21 is available in the build environment, but the Maven Wrapper could not download Maven because the Maven Central connection was unavailable. Therefore the Spring Boot compile/test suite remains unverified. Run the build on your Fedora machine before connecting the backend to the existing DEV database.

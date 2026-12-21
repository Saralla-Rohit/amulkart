# Security, JWT & CORS Configuration

[<- Back to README](../README.md)\`

## Overview

AmulKart uses **stateless JWT authentication** with role-based access control (`ROLE_ADMIN` and `ROLE_USER`). No server-side HTTP session is stored (`SessionCreationPolicy.STATELESS`).

## Auth & 401 Guard Flow

```
Axios response error (status === 401)
  │
  ├── url includes "/auth/login"? ── YES ──► Show form error only (stay on login)
  │
  └── NO (expired/bad token) ──────────────► Clear token/user
                                             └─► dispatch "amulkart:unauthorized" -> logout

```

## Route Authorization Rules (`SecurityConfig.java`)

* **Public (`permitAll`):**

  * `/api/auth/**` (login & register)

  * `/v3/api-docs/**`, `/swagger-ui/**`, `/swagger-ui.html` (OpenAPI docs)

  * `/error`

  * `/uploads/products/**` (product images)

* **Admin only (`hasRole("ADMIN")`):** `/api/admin/**`

* **Customer only (`hasRole("USER")`):** `/api/user/**`

* **Everything else:** `authenticated()`

## CORS Configuration

Origins are injected from an environment variable so production domains never require code changes:

```
@Value("${app.cors.allowed-origins:http://localhost:5173,http://127.0.0.1:5173}")
private String allowedOrigins;

```

* **Allowed methods:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`

* **Allowed headers:** `Authorization`, `Content-Type`

* **Credentials:** `true`

To allow a deployed frontend domain, add this to your `.env` file:

```
APP_CORS_ALLOWED_ORIGINS=https://your-domain.com,http://localhost:5173

```

## Authentication Flow

1. Client sends `POST /api/auth/login` with `{ username, password }`.

2. `AuthService` verifies the user exists, is `active`, and (if `USER`) has `accountStatus == APPROVED`.

3. `AuthenticationManager` checks the password against the BCrypt hash.

4. `JwtService` signs a JWT containing `sub` (username), `role`, `iat`, and `exp` (default 90 days / `7776000` seconds).

5. On protected requests, `JwtAuthenticationFilter` reads `Authorization: Bearer <token>`, validates the signature and expiry, loads `UserDetails`, and populates `SecurityContextHolder`.

## Bootstrap Admin (`AdminBootstrap.java`)

Runs once on startup via `CommandLineRunner`. If all four `APP_ADMIN_*` variables are set and the username does not exist yet in `app_users`, it inserts the admin account with `ROLE_ADMIN`, `APPROVED`, and `active = true`. It does **not** overwrite an existing admin's password.
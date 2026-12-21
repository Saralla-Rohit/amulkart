# YAML Profiles & `.env` Setup

[<- Back to README](../README.md)

## How Spring Boot YAML Files Work Together
Spring Boot always loads `application.yaml` first, then overlays `application-<profile>.yaml` based on `SPRING_PROFILES_ACTIVE`.

```text
application.yaml          (base: port 8080, UTC JDBC, IST Jackson, 5MB upload, JWT/admin keys)
       │
       ├── + application-dev.yaml   ──► ddl-auto: update   | SQL DEBUG
       ├── + application-qa.yaml    ──► ddl-auto: validate | INFO
       ├── + application-prod.yaml  ──► ddl-auto: validate | INFO
       └── + application-test.yaml  ──► H2 in-memory       | create-drop
```

| File | Purpose | `ddl-auto` | SQL Logging |
| :--- | :--- | :--- | :--- |
| `application.yaml` | Base config: datasource bindings, UTC JDBC timezone, IST Jackson timezone, 5MB multipart limit, port `8080`, JWT & admin bindings | *(set by profile)* | *(set by profile)* |
| `application-dev.yaml` | Local & Docker development | `update` | `true` (`DEBUG`) |
| `application-qa.yaml` | Pre-production validation | `validate` | `false` |
| `application-prod.yaml` | Production runtime | `validate` | `false` |
| `application-test.yaml` | JUnit tests with in-memory H2 (MySQL mode) | `create-drop` | `false` |

### Key Properties in `application.yaml`
* `spring.jpa.open-in-view: false` — closes the DB session before view/JSON serialization so lazy-loading issues surface early.
* `spring.jpa.properties.hibernate.jdbc.time_zone: UTC` — stores timestamps consistently in UTC.
* `spring.jackson.time-zone: Asia/Kolkata` — serializes JSON dates/times in IST.
* `spring.servlet.multipart.max-file-size: 5MB` — matches the 5 MB limit in `ProductImageController`.
* `app.ordering.regular-cutoff: "16:00"` — locks `REGULAR` items after 4:00 PM IST.
* `app.ordering.scheduler-cron: ${ORDER_COPY_CRON:0 0 3 * * *}` — runs daily auto-order generation at 3:00 AM IST.

## Creating `.env` Files (`backend/env/`)
`backend/env/` and `*.env` are ignored by Git. Create these files manually with:
* **No quotes** around values
* **No spaces** around `=`
* **Trailing newline** at the end of every file

### `backend/env/docker-dev.env`
```env
SPRING_PROFILES_ACTIVE=dev
DB_URL=jdbc:mysql://mysql:3306/amulkart_dev
DB_USERNAME=<dev_db_user>
DB_PASSWORD=<dev_db_password>
APP_JWT_SECRET=<base64_secret_at_least_32_bytes>
APP_ADMIN_USERNAME=admin
APP_ADMIN_PASSWORD=<strong_password>
APP_ADMIN_FULL_NAME=AmulKart Administrator
APP_ADMIN_MOBILE_NUMBER=1234567890
```

### `backend/env/docker-qa.env`
```env
SPRING_PROFILES_ACTIVE=qa
DB_URL=jdbc:mysql://mysql:3306/amulkart_qa
DB_USERNAME=<qa_db_user>
DB_PASSWORD=<qa_db_password>
APP_JWT_SECRET=<base64_secret_at_least_32_bytes>
APP_ADMIN_USERNAME=admin_qa
APP_ADMIN_PASSWORD=<strong_password>
APP_ADMIN_FULL_NAME=AmulKart QA Administrator
APP_ADMIN_MOBILE_NUMBER=1234567890
```

### `backend/env/prod.env`
```env
SPRING_PROFILES_ACTIVE=prod
DB_URL=jdbc:mysql://mysql:3306/amulkart_prod
DB_USERNAME=prod_user
DB_PASSWORD=<strong_prod_db_password>
APP_JWT_SECRET=<unique_base64_secret>
APP_ADMIN_USERNAME=admin_prod
APP_ADMIN_PASSWORD=<strong_prod_admin_password>
APP_ADMIN_FULL_NAME=AmulKart Production Administrator
APP_ADMIN_MOBILE_NUMBER=1234567890
```

Generate a fresh JWT secret per environment:
```bash
openssl rand -base64 32
```
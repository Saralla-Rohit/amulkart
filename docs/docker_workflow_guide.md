# Docker Build, Networking & Environment Commands

[<- Back to README](../README.md)

## Network & Container Topology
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

## 1. Create Docker Network (One-Time)
```bash
docker network create amulkart-network
```
Both the `mysql` container and the active backend container attach to `amulkart-network`, so the backend reaches MySQL using the hostname `mysql:3306` instead of `localhost:3306`.

## 2. Build JAR & Docker Images
From `backend/`:
```bash
cd ~/Downloads/amulkart-21/amulkart/backend
./mvnw clean package -DskipTests

docker build -t amulkart-backend:dev .
docker build -t amulkart-backend:qa .
docker build -t amulkart-backend:prod .
```

## 3. Run Environments (One at a Time on Port `8080`)
Always remove any previously running backend container first:
```bash
docker rm -f amulkart-backend-dev amulkart-backend-qa amulkart-backend-prod 2>/dev/null
```

### Dev (`ddl-auto: update`)
```bash
docker run --rm -p 8080:8080 \
  --network amulkart-network \
  --env-file env/docker-dev.env \
  -v amulkart-uploads:/app/uploads \
  --name amulkart-backend-dev \
  amulkart-backend:dev
```

### QA (`ddl-auto: validate`)
```bash
docker run --rm -p 8080:8080 \
  --network amulkart-network \
  --env-file env/docker-qa.env \
  -v amulkart-uploads:/app/uploads \
  --name amulkart-backend-qa \
  amulkart-backend:qa
```

### Prod — First-Time Schema Init Only
```bash
docker run --rm -p 8080:8080 \
  --network amulkart-network \
  --env-file env/prod.env \
  -e SPRING_JPA_HIBERNATE_DDL_AUTO=update \
  -v amulkart-uploads:/app/uploads \
  --name amulkart-backend-prod \
  amulkart-backend:prod
```
Stop with `Ctrl+C` once `Started AmulkartApplication` appears.

### Prod — Normal Startup (`ddl-auto: validate`)
```bash
docker run --rm -p 8080:8080 \
  --network amulkart-network \
  --env-file env/prod.env \
  -v amulkart-uploads:/app/uploads \
  --name amulkart-backend-prod \
  amulkart-backend:prod
```
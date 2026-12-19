# ALL-IN-ONE MARKETPLACE

> **One Platform. Every Business. Everything You Need.**
> Multi-vendor e-commerce, food delivery, retail, and EFDA-regulated pharmacy marketplace built for Ethiopia and international expansion.

---

## Architecture & Documentation
- **Phase 1 Architecture, Missing Decisions & 31-Table ER Diagram**: [PHASE1_ARCHITECTURE.md](./PHASE1_ARCHITECTURE.md)
- **Swagger / OpenAPI UI (when backend is running)**: `http://localhost:8080/api/v1/swagger-ui.html`
- **Health Endpoint**: `http://localhost:8080/api/v1/health`

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Radix UI, React Router, TanStack Query, React Hook Form, Zod, Recharts
- **Backend**: Java 21, Spring Boot 3.4.2 (Modular Monolith), Spring Security, JWT (JJWT), Spring Data JPA, Bean Validation, WebSocket, OpenAPI/Swagger
- **Database**: PostgreSQL 16 + Flyway Migrations (`V1`–`V5`, 31 normalized tables)
- **Infrastructure**: Docker, Docker Compose, Nginx reverse proxy

---

## Quick Start (Docker Compose)

1. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Update `POSTGRES_PASSWORD`, `JWT_SECRET`, and payment secrets in `.env`.

2. Build the frontend static bundle:
   ```bash
   cd frontend && npm install && npm run build && cd ..
   ```

3. Start PostgreSQL, Spring Boot backend, and Nginx:
   ```bash
   docker compose up --build
   ```
   - Frontend: `http://localhost`
   - Backend API: `http://localhost:8080/api/v1`

## Deploy with Supabase PostgreSQL

The production backend connects to Supabase PostgreSQL directly; the browser never receives database credentials. See [DEPLOY_SUPABASE.md](./DEPLOY_SUPABASE.md) for Supabase setup, required secrets, production Compose, migration cautions, and payment go-live blockers. Start with `.env.production.example`; do not commit real secrets.

---

## Local Development

### Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev       # http://localhost:5173
npm run build     # TypeScript check + production build
npm run lint      # oxlint
```
- Set `VITE_USE_MOCK_API=false` in `frontend/.env` to route `apiClient.ts` to the live Spring Boot backend (`VITE_API_BASE_URL=http://localhost:8080/api/v1`).

### Backend (`backend/`)
```bash
cd backend
mvn test-compile
mvn test
mvn spring-boot:run
```

---

## Demo Accounts (Frontend Ethiopian Sample Mode)
All demo accounts use password `password123`:

| Role | Name | Email |
|---|---|---|
| `CUSTOMER` | Dawit Mekonnen | `john@example.com` |
| `SELLER` | Tigist Alemu | `jane@example.com` |
| `DELIVERY_AGENT` | Bereket Tadesse | `mike@example.com` |
| `SUPPORT_AGENT` | Sara Tesfaye | `support@example.com` |
| `ADMIN` | Yohannes Bekele | `admin@example.com` |
| `SUPER_ADMIN` | Abebe Kebede | `superadmin@example.com` |

---

## Production Readiness Notes
- **Payment Gateways**: `TelebirrPaymentAdapter` and `CbeBirrPaymentAdapter` implement server-side callback signature verification (`POST /api/v1/payments/callback/{provider}`). Provide live merchant IDs and webhook secrets via environment variables before production launch.
- **Object Storage**: Configure S3/MinIO signed URLs for business KYC documents (`business_documents`) and pharmacy prescriptions.
- **Notifications**: Wire SMS/Email provider credentials to the notification module for out-of-band alerts.

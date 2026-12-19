# Supabase PostgreSQL and Deployment

The marketplace backend connects directly to Supabase PostgreSQL using JDBC, JPA, and Flyway. The frontend does **not** connect to Supabase directly, and no Supabase `anon` or `service_role` key is needed. Keep database credentials on the backend only.

> **Important application limitation:** setting `VITE_USE_MOCK_API=false` enables the backend for authentication, but most marketplace screens still read/write browser-local fixture state in `MarketplaceContext`; they are not yet wired to persistent backend APIs. The backend also has only a subset of the APIs needed by those dashboards. The deployment configuration can host the current application and migrate the backend schema to Supabase, but completing the frontend-to-backend data integration is required before customer/seller/admin activity is persisted in Supabase.

## 1. Create a Supabase project

1. Create a Supabase project and save its database password securely.
2. In **Project Settings → Database → Connection string**, choose the **Session pooler** when your hosting provider cannot reach Supabase's direct IPv6 endpoint. Use the host, port, database name, and username shown by Supabase.
3. Compose the JDBC URL as `jdbc:postgresql://HOST:PORT/postgres?sslmode=require`. Preserve any additional connection parameters required by the Supabase connection details. Session pooling is preferred for Flyway migrations; avoid transaction pooling for the migration connection.
4. Do not expose PostgreSQL to the public internet from your deployment. Restrict Supabase network access where the plan and host allow it.

## 2. Configure secrets

Copy `.env.production.example` to `.env.production` and replace every placeholder. Generate a unique `JWT_SECRET` with at least 32 bytes of cryptographically random entropy. Set `CORS_ALLOWED_ORIGINS` to the exact HTTPS origin of the production site; do not use `*`.

Do not paste secrets into source code, frontend `VITE_` variables, chat, or commits. The `.env.production` file is ignored by Git. On a managed container host, add the same settings through its encrypted environment/secrets interface instead.

## 3. Apply the schema and deploy

The production Compose file builds the backend and frontend, points the backend at Supabase, enables the real API rather than mock mode, and exposes only the Nginx frontend port. On the first deployment, Spring/Flyway applies the versioned SQL migrations to the new database. Back up the database before deploying later schema changes.

For deployment, build and run `docker-compose.production.yml` with `.env.production` as the environment file. If deploying to a managed container platform, deploy the backend and frontend images separately and set the environment variables from `.env.production.example`; route `/api/` and `/ws/` to the backend or use the included Nginx proxy configuration.

After deployment, verify `/api/v1/health`, registration/login, and the browser's network calls to `/api/v1`. Do not treat successful deployment as proof that all dashboards persist to Supabase: complete and test the remaining frontend/API integration first. Set the platform's HTTPS/TLS domain and make the CORS origin match that exact domain.

## Before accepting real payments

- The CBE Birr callback adapter currently has placeholder signature verification; it is not production-ready.
- Telebirr initiation currently returns a synthetic reference, not a live payment request.
- Configure and verify real provider credentials, callback signatures, webhook URLs, and end-to-end payment/refund flows before enabling live checkout.
- Configure automated Supabase backups/point-in-time recovery and test a restore.
- Review Supabase database roles, network restrictions, monitoring, rate limits, and production error logging.

Supabase Row Level Security is not used by this architecture: requests go through the Spring backend using the database connection. Authorization must be enforced and tested in Spring services/controllers; never expose database credentials to the browser.
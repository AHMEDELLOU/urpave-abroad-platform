# Urpave Abroad - Fixed Run Guide

This copy contains small fixes to make the project easier to run for demo/defense.

## What was fixed

- Fixed `api_gateway/Dockerfile` typo: `SFROM` -> `FROM`.
- Fixed broken Python requirements formatting in API Gateway and Auth Service.
- Added Docker service URLs for the API Gateway so containers call each other by service name instead of `127.0.0.1`.
- Added Docker service URLs for the Agent Service.
- Fixed frontend Docker ports: student app on `5173`, admin app on `5174`.
- Changed local frontend scripts from `bun` to `npm` because the previous error was `bun: command not found: vite`.
- Fixed frontend API URLs for Docker/browser access.
- Exposed microservice ports for teacher/demo debugging.

## Best way to run for defense

From the root project folder:

```bash
docker compose up --build
```

Open:

- Student UI: http://localhost:5173
- Admin UI: http://localhost:5174
- API Gateway docs: http://localhost:8001/docs
- Agent docs: http://localhost:8010/docs
- Kafka UI: http://localhost:8080
- MinIO UI: http://localhost:9001

## Local run without Docker

Install dependencies first:

```bash
npm install
cd frontend/student-app && npm install
cd ../admin-app && npm install
```

Then from the root folder:

```bash
npm run dev
```

## Important note

The project is a strong university prototype. Core services, frontend, gateway, Kafka/Redpanda, Redis/Valkey, MongoDB, PostgreSQL, and the agent service are present. Some advanced production parts such as full observability stack, real load balancing, complete Kafka consumers for every service, and Kubernetes production deployment are still best described as future improvements in the report.

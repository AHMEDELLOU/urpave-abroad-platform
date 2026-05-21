# Routing Layer: API Gateway & Traffic Management

The API Gateway acts as the single entry point for all traffic, providing security, routing, and observability.

## Responsibilities

1. **Reverse Proxying**: Routes traffic to the correct microservice based on path prefixes.
   - `/api/student/*` -> Application/Notification Service
   - `/api/admin/*` -> Management endpoints
   - `/api/agent/*` -> AI Agent Service
2. **Rate Limiting**: Protects the system from DDoS and brute-force attacks.
   - **Public**: 10 req/min (Login/Register)
   - **Student**: 30 req/min
   - **AI Chat**: 20 req/min (Expensive LLM calls)
3. **Authentication Guard**: Verifies JWT tokens and roles (Admin/Student) before forwarding requests to upstream services.
4. **Correlation IDs**: Generates a `X-Request-ID` for every request, which is passed through all microservices for distributed tracing.

## Infrastructure Alignment

- **Local**: FastAPI Gateway + Redis.
- **Production (Planned)**: **Nginx** or **Traefik** as the Ingress Controller, with the API Gateway service handling business-level routing and logic.

## Rate Limiting Architecture

We use a **Fixed Window Counter** algorithm implemented in Redis. 
- Key: `rate_limit:{type}:{ip_or_uid}`
- Value: Integer counter.
- Expiry: 60 seconds.

## Future Path: Load Balancing

In a Kubernetes environment, **Cilium** or **Istio** will handle L7 load balancing and service-to-service communication (Service Mesh), allowing the Gateway to focus on external traffic and authentication.

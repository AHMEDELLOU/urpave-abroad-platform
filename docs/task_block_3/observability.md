# Observability: Full-Stack Monitoring

Urpave Abroad employs the LGTM (Loki, Grafana, Tempo, Mimir) stack or VictoriaMetrics for comprehensive system visibility.

## The Three Pillars

### 1. Metrics (Prometheus / VictoriaMetrics)
- **Standard**: RED pattern (Rate, Errors, Duration).
- **Service Specific**:
  - **Kafka**: Consumer lag, topic throughput, partitions state.
  - **Redis**: Hit rate, memory usage, eviction count.
  - **Agent Service**: Prompt tokens, inference latency, model status.

### 2. Logs (Loki / VictoriaLogs)
- **Centralized Logging**: All stdout/stderr from containers are scraped.
- **Structured Logs**: Pydantic-based JSON logs facilitate easy querying in Grafana.

### 3. Tracing (Jaeger / Tempo)
- **Distributed Tracing**: Follows a request from the API Gateway through the AI Agent and into Kafka.
- **Correlation**: Trace IDs are injected into logs to link metrics to specific events.

## Dashboards (Grafana)
- **Executive View**: Total applications, system health, revenue.
- **Developer View**: Latency p99, error rates per microservice, Kafka lag.
- **AI View**: LLM cost estimation and accuracy tracking.

## Health Check Endpoints
Every service exposes:
- `GET /health`: Basic liveness and readiness check.
- `GET /metrics`: Prometheus-compatible metrics export.

## Alerting
- **Critical**: Service down, High error rate (>5%), Kafka lag > 10,000 messages.
- **Warning**: High latency (>2s), Redis memory > 80%.

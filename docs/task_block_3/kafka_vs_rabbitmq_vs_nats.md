# Kafka vs RabbitMQ vs NATS

This document explains why **Kafka (Redpanda)** was chosen as the Event-Driven Architecture (EDA) backbone for Urpave Abroad.

## Comparison Table

| Feature | Kafka / Redpanda | RabbitMQ | NATS |
|---------|-----------------|----------|------|
| **Core Architecture** | Distributed Log | Message Broker (Queue) | Pub/Sub & Request/Response |
| **Persistence** | Durable, multi-day retention | Transient (deleted after ack) | Optional (JetStream) |
| **Throughput** | Ultra-high (millions/sec) | High (thousands/sec) | Extreme (low latency) |
| **Complexity** | High (partitioning, offset) | Medium (AMQP) | Very Low |
| **Event Replay** | Native (offsets) | Difficult (requires plugins) | Possible (JetStream) |

## Why Kafka/Redpanda for Urpave?

1. **Durable Event Log**: Student journeys (applications, document uploads, AI chats) are long-running. We need a persistent record of all events to build audit logs and allow services to "catch up" if they go offline.
2. **Event Sourcing & Analytics**: The Admin Dashboard needs to replay events to generate historical analytics (e.g., "how many students uploaded documents last month?").
3. **Recommendation Engine**: Our RecSys needs a stream of user activity to learn and improve. Kafka's ability to feed the same event stream to multiple consumers (Analytics, RecSys, Notifications) is ideal.
4. **Auditability**: Administrative actions (reviewing documents, changing statuses) are strictly recorded in the event log for compliance.

## When to use others?

- **RabbitMQ**: Better for simple "fire and forget" background tasks or job queues where persistence isn't required.
- **NATS**: Better for lightweight, low-latency communication in highly dynamic cloud-native environments where data retention is handled elsewhere.

**Chosen: Redpanda** - For its Kafka-compatibility, high performance, and easier local development (no Zookeeper required).

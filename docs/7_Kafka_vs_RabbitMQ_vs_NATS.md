# Kafka vs RabbitMQ vs NATS
- **Kafka**: High throughput, durable, scalable, replayable events. Ideal for event sourcing.
- **RabbitMQ**: Traditional message broker, complex routing, lacks built-in event sourcing replay capabilities at scale.
- **NATS**: Extremely fast, lightweight, at-most-once delivery by default.

**Why Kafka?**
We chose Kafka because of the event-driven architecture requirements (Task Block 3). The ability to replay events and handle massive throughput for analytics, recommendation engine events, and reliable microservice decoupling makes Kafka the perfect fit.

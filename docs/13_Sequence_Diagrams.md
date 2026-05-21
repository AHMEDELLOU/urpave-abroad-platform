# Sequence Diagrams

## Student Application Submission
```mermaid
sequenceDiagram
    Student->>Frontend: Submit Application
    Frontend->>API Gateway: POST /applications
    API Gateway->>Application Service: Create Application
    Application Service->>DB: Save Application
    Application Service->>Kafka: Publish application_created
    Kafka-->>Notification Service: Consume event
    Notification Service->>Student: Send Email
```

## Admin Document Review
```mermaid
sequenceDiagram
    Admin->>Frontend: Review Document
    Frontend->>Document Service: PUT /documents/{id}/status
    Document Service->>DB: Update Status
    Document Service->>Kafka: Publish document_reviewed
```

## AI Agent Flow
```mermaid
sequenceDiagram
    Student->>Agent Service: Ask question
    Agent Service->>Ollama: Generate response
    Ollama-->>Agent Service: Text
    Agent Service-->>Student: Response
```

## Recommendation Flow
```mermaid
sequenceDiagram
    Frontend->>Recommendation Service: GET /recs
    Recommendation Service->>Redis: Check Cache
    Recommendation Service->>DB: Fetch if miss
    Recommendation Service-->>Frontend: Returns Recs
```

## Kafka Event Flow
```mermaid
sequenceDiagram
    ServiceA->>Kafka: Publish Event
    Kafka->>ServiceB: Consume Event
    Kafka->>ServiceC: Consume Event
```

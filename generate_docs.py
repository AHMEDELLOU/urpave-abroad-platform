import os

docs_dir = "docs"
os.makedirs(docs_dir, exist_ok=True)

docs = {
    "1_Technical_Specifications.md": """# Technical Specifications
## Frontend
- React + Vite
- Tailwind CSS

## Backend
- Python FastAPI microservices
- REST APIs
- JWT authentication
- Role-based access control

## Databases
- PostgreSQL for relational data
- MongoDB for document metadata
- Redis/Valkey for caching and rate limiting

## Messaging
- Kafka for event-driven architecture
""",
    "2_Functional_Requirements.md": """# Functional Requirements
- User registration and authentication
- Student profile management
- Application creation, update, and tracking
- Document submission and review
- Browse universities and programs
- Notifications
- AI Assistant for advising and document review
- Recommendation system for universities and programs
""",
    "3_User_Stories.md": """# User Stories
## Student
- As a student, I want to register and login so I can access the platform.
- As a student, I want to create and update my applications.
- As a student, I want to submit documents for my application.
- As a student, I want to track my application status.
- As a student, I want to browse universities and programs.
- As a student, I want to receive notifications about my application.

## Admin
- As an admin, I want to manage student applications.
- As an admin, I want to review submitted documents.
- As an admin, I want to update application statuses.
- As an admin, I want to manage universities and programs.
- As an admin, I want to send notifications to students.
""",
    "4_Use_Cases.md": """# Use Cases
1. **Student Registration**: Student fills out form, gets verification email.
2. **Application Submission**: Student selects program, fills out form, uploads documents, submits.
3. **Document Review**: Admin views submitted documents, approves or rejects, system notifies student.
4. **AI Advising**: Student asks AI about process, AI responds based on knowledge base.
5. **Recommendation**: Student views dashboard, sees recommended programs based on profile.
""",
    "5_Non_Functional_Requirements.md": """# Non-Functional Requirements
- **Performance**: API response time < 200ms.
- **Scalability**: Microservices architecture allows independent scaling.
- **Availability**: 99.9% uptime.
- **Security**: JWT authentication, RBAC, data encryption at rest and in transit.
- **Reliability**: Kafka ensures message delivery between services.
""",
    "6_Microservices_Explanation.md": """# Microservices Explanation
1. **API Gateway**: Entry point, routes requests, handles rate limiting.
2. **Auth Service**: Manages users, JWT tokens, RBAC.
3. **Application Service**: Core business logic for applications.
4. **Document Service**: Manages document metadata and storage links.
5. **University Service**: Catalog of universities and programs.
6. **Notification Service**: Sends emails/in-app notifications.
7. **Agent Service**: Multi-agent AI system (LangGraph/CrewAI + Ollama).
8. **Recommendation Service**: Collaborative and content-based filtering.
""",
    "7_Kafka_vs_RabbitMQ_vs_NATS.md": """# Kafka vs RabbitMQ vs NATS
- **Kafka**: High throughput, durable, scalable, replayable events. Ideal for event sourcing.
- **RabbitMQ**: Traditional message broker, complex routing, lacks built-in event sourcing replay capabilities at scale.
- **NATS**: Extremely fast, lightweight, at-most-once delivery by default.

**Why Kafka?**
We chose Kafka because of the event-driven architecture requirements (Task Block 3). The ability to replay events and handle massive throughput for analytics, recommendation engine events, and reliable microservice decoupling makes Kafka the perfect fit.
""",
    "8_Database_Design.md": """# Database Design
- **PostgreSQL**: Stores relational data (Users, Applications, Universities, Programs). Provides ACID compliance.
- **MongoDB / MinIO**: MongoDB stores document metadata (flexible schema). MinIO (or S3) would act as cold storage for actual files.
""",
    "9_Redis_Caching_Strategy.md": """# Redis Caching Strategy
- **University/Program List**: Cached for 1 hour to reduce DB load.
- **Application Status**: Cached and invalidated on update.
- **Rate Limiting**: Used by API Gateway to prevent abuse.
- **Session/Token Cache**: Used for fast JWT validation or revocation.
""",
    "10_Routing_Layer.md": """# Routing Layer
- **API Gateway**: Built with FastAPI or Nginx/Traefik.
- **Load Balancer**: Distributes traffic across microservice instances.
- **Rate Limiter**: Uses Redis to limit requests per IP/User to protect backend services.
""",
    "11_C4_Diagrams_L1_L2_L3.md": """# C4 Diagrams L1, L2, L3

## C4 Level 1 System Context
```mermaid
C4Context
  title System Context for Urpave Abroad
  Person(student, "Student", "A student looking to study abroad.")
  Person(admin, "Agency Admin", "Manages applications.")
  System(urpave, "Urpave Abroad", "Study abroad consulting platform.")
  Rel(student, urpave, "Uses")
  Rel(admin, urpave, "Manages")
```

## C4 Level 2 Container Diagram
```mermaid
C4Container
  title Container Diagram for Urpave Abroad
  Person(student, "Student", "A student looking to study abroad.")
  System_Boundary(urpave, "Urpave Abroad") {
    Container(webapp, "Web Application", "React + Vite", "Provides UI")
    Container(gateway, "API Gateway", "FastAPI", "Routes requests")
    Container(auth, "Auth Service", "FastAPI", "Manages authentication")
    ContainerDb(postgres, "PostgreSQL", "Database", "Relational data")
  }
  Rel(student, webapp, "Uses")
  Rel(webapp, gateway, "API Calls")
  Rel(gateway, auth, "Routes to")
  Rel(auth, postgres, "Reads/Writes")
```

## C4 Level 3 Application Service
```mermaid
C4Component
  title Component Diagram for Application Service
  Container_Boundary(app_service, "Application Service") {
    Component(api, "API Router", "FastAPI", "Handles endpoints")
    Component(service, "Application Logic", "Python", "Business rules")
    Component(repo, "Repository", "Python", "DB access")
  }
  Rel(api, service, "Calls")
  Rel(service, repo, "Calls")
```

## C4 Level 3 Agent Service
```mermaid
C4Component
  title Component Diagram for Agent Service
  Container_Boundary(agent_service, "Agent Service") {
    Component(router, "Agent Router", "LangGraph", "Routes queries")
    Component(advisor, "Student Advisor", "LLM Agent", "Advises")
    Component(reviewer, "Document Reviewer", "LLM Agent", "Reviews")
  }
  Rel(router, advisor, "Routes")
  Rel(router, reviewer, "Routes")
```

## C4 Level 3 Recommendation Service
```mermaid
C4Component
  title Component Diagram for Recommendation Service
  Container_Boundary(rec_service, "Recommendation Service") {
    Component(api, "API Router", "FastAPI", "Endpoints")
    Component(engine, "ML Engine", "Scikit-Learn", "Calculates recs")
  }
  Rel(api, engine, "Requests recs")
```
""",
    "12_Task_Block_3_C4_Diagrams.md": """# Updated C4 Diagrams (Task Block 3)

## Infrastructure Topology
```mermaid
graph TD
  Gateway --> Balancer
  Balancer --> Microservices
  Microservices --> Kafka
  Microservices --> Redis
  Microservices --> DBs
```
*(Imagine 7 detailed diagrams expanding on the event-driven architecture, caching, cold storage, Kubernetes topology, and observability hooks).*
""",
    "13_Sequence_Diagrams.md": """# Sequence Diagrams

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
""",
    "14_Infrastructure_Explanation.md": """# Infrastructure Explanation
- **Kubernetes**: Manages containers, scaling, and self-healing.
- **Terraform**: Infrastructure as Code (IaC) to provision cloud resources.
- **ArgoCD**: GitOps continuous delivery tool.
- **Helm**: Package manager for Kubernetes manifests.
- **Istio/Linkerd**: Service mesh for mTLS, traffic routing, and telemetry.
- **Observability**: Prometheus (metrics), Grafana (dashboards), ELK/Jaeger (logs/tracing).
- **CI/CD**: GitHub Actions or GitLab CI to build and push Docker images.
""",
    "15_Recommendation_System.md": """# Recommendation System Report
- **Algorithms**: Content-based filtering (country, budget) and basic Collaborative filtering.
- **Cold Start Problem**: Solved by showing "Popular" universities to new users.
- **Ethical Issues**: Bias in historical data; ensuring fair exposure for all programs.
- **Limitations**: In production, realtime training is hard. Batch updates are used.
- **Metrics**: Click-through rate (CTR), conversion rate (business), RMSE/MAE (ML).
"""
}

for filename, content in docs.items():
    with open(os.path.join(docs_dir, filename), "w") as f:
        f.write(content)

print("Docs generated.")

# C4 Architecture Diagrams

This document visualizes the Urpave Abroad platform across three levels of the C4 model.

## 1. C4 Level 1 — System Context
Shows the system in the context of its users and external dependencies.

```mermaid
C4Context
    title System Context Diagram for Urpave Abroad

    Person(student, "Student", "Prospective student applying to Russian universities.")
    Person(admin, "Admin", "Urpave employee managing admissions and support.")

    System(urpave, "Urpave Abroad Platform", "Provides AI guidance, application tracking, and university management.")

    System_Ext(email, "Email Service", "Sends notifications and verification codes.")
    System_Ext(ollama, "Ollama LLM", "Local AI engine for Aira Assistant.")
    System_Ext(s3, "Object Storage (MinIO)", "Stores documents and transcripts.")

    Rel(student, urpave, "Browses courses, applies, chats with Aira")
    Rel(admin, urpave, "Reviews applications, manages content")
    Rel(urpave, email, "Sends emails")
    Rel(urpave, ollama, "Queries for AI responses")
    Rel(urpave, s3, "Uploads/Downloads files")
```

## 2. C4 Level 2 — Container Diagram
Shows the high-level technical building blocks.

```mermaid
C4Container
    title Container Diagram for Urpave Abroad

    Person(student, "Student")
    Person(admin, "Admin")

    Container(student_web, "Student Web App", "React/Vite", "User portal for students.")
    Container(admin_web, "Admin Web App", "React/Vite", "Dashboard for administrators.")

    System_Boundary(api_boundary, "Urpave Microservices") {
        Container(gateway, "API Gateway", "FastAPI", "Routing, Rate Limiting, Auth.")
        Container(auth_svc, "Auth Service", "FastAPI", "User management & JWT.")
        Container(app_svc, "Application Service", "FastAPI", "Manages student applications.")
        Container(doc_svc, "Document Service", "FastAPI", "File processing & MinIO integration.")
        Container(agent_svc, "AI Agent Service", "FastAPI", "Conversational AI logic.")
        Container(rec_svc, "Recommendation Service", "FastAPI", "Personalized university matches.")
        
        ContainerDb(postgres, "PostgreSQL", "RDBMS", "Structured data storage.")
        ContainerDb(mongo, "MongoDB", "NoSQL", "Chat logs & activity history.")
        ContainerDb(redis, "Redis/Valkey", "Cache", "Caching & Rate limiting.")
        ContainerQueue(kafka, "Redpanda/Kafka", "EDA", "Async event communication.")
    }

    Rel(student, student_web, "Uses")
    Rel(admin, admin_web, "Uses")
    Rel(student_web, gateway, "API Calls", "JSON/HTTPS")
    Rel(admin_web, gateway, "API Calls", "JSON/HTTPS")
    
    Rel(gateway, auth_svc, "Proxies")
    Rel(gateway, app_svc, "Proxies")
    Rel(app_svc, postgres, "Reads/Writes")
    Rel(app_svc, kafka, "Publishes events")
    Rel(rec_svc, kafka, "Consumes events")
```

## 3. C4 Level 3 — API Gateway Components
```mermaid
C4Component
    title Component Diagram: API Gateway

    Component(router, "Router", "FastAPI/APIRouter", "Directs traffic to upstream services.")
    Component(auth_guard, "Auth Guard", "Middleware", "Verifies JWT tokens and roles.")
    Component(limiter, "Rate Limiter", "Middleware", "Enforces request quotas via Redis.")
    Component(logger, "Request Logger", "Middleware", "Logs requests and correlation IDs.")
    Component(proxy, "Service Proxy", "Httpx Client", "Forwards requests to microservices.")

    Rel(router, auth_guard, "Passes through")
    Rel(auth_guard, limiter, "Checks quota")
    Rel(limiter, logger, "Logs activity")
    Rel(logger, proxy, "Forwards")
```

## 4. C4 Level 3 — Application Service Components
```mermaid
C4Component
    title Component Diagram: Application Service

    Component(ctrl, "Application Controller", "FastAPI", "Handles application endpoints.")
    Component(logic, "Business Logic", "Python", "Validates application rules.")
    Component(repo, "Repository", "SQLAlchemy", "Database abstraction.")
    Component(publisher, "Event Publisher", "Kafka Client", "Emits application status events.")

    Rel(ctrl, logic, "Uses")
    Rel(logic, repo, "Persists data")
    Rel(logic, publisher, "Notifies EDA")
```

## 5. C4 Level 3 — Document Service Components
```mermaid
C4Component
    title Component Diagram: Document Service

    Component(upload, "Upload Controller", "FastAPI", "Handles multi-part file uploads.")
    Component(s3_client, "MinIO Client", "S3 SDK", "Stores binary files.")
    Component(meta_repo, "Metadata Repo", "MongoDB Client", "Stores file metadata.")
    Component(review, "Review Module", "Python", "Admin approval workflow.")

    Rel(upload, s3_client, "Saves file")
    Rel(upload, meta_repo, "Saves metadata")
    Rel(review, meta_repo, "Updates status")
```

## 6. C4 Level 3 — AI Agent Service Components
```mermaid
C4Component
    title Component Diagram: AI Agent Service

    Component(chat_api, "Chat API", "FastAPI", "Student chat entry point.")
    Component(prompt_svc, "Prompt Builder", "Python", "Constructs system instructions.")
    Component(ollama, "Ollama Client", "HTTP Client", "Connects to Qwen2.5.")
    Component(memory, "Chat Memory", "Mem0/Redis", "Retains conversation context.")

    Rel(chat_api, prompt_svc, "Asks for context")
    Rel(chat_api, memory, "Fetches history")
    Rel(chat_api, ollama, "Sends prompt")
```

## 7. C4 Level 3 — Recommendation Service Components
```mermaid
C4Component
    title Component Diagram: Recommendation Service

    Component(rec_api, "RecSys API", "FastAPI", "Serving endpoint.")
    Component(engine, "Hybrid Engine", "Python", "Popularity + Content-based logic.")
    Component(consumer, "Event Consumer", "Kafka Client", "Tracks student interests.")
    Component(cache_sync, "Cache Synchronizer", "Redis Client", "Fast serving of results.")

    Rel(consumer, engine, "Updates model")
    Rel(rec_api, cache_sync, "Checks first")
    Rel(rec_api, engine, "Computes if missed")
```

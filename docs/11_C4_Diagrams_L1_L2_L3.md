# C4 Diagrams L1, L2, L3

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

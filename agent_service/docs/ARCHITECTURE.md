# Multi-Agent Architecture

## Overview
Urpave Abroad uses a LangGraph-based Multi-Agent system to intelligently route support chat messages to specialized agents. 

### Why LangGraph?
LangGraph was chosen over simple rule-based routers because it treats the conversation flow as a state machine. It allows deterministic routing while maintaining the full conversational context, making it easier to integrate branching logic, human-in-the-loop escalation, and cyclic workflows in the future.

### Why Ollama?
Ollama provides local, secure, and fast inference for LLMs. By running models like `llama3.1:8b` and `qwen2.5:7b` locally, Urpave Abroad ensures user privacy and reduces token latency while avoiding external API costs.

### Why Simple Memory First?
A simple SQLite `MemoryStore` was implemented first because it is lightweight, fast, and deterministic for structured conversational state tracking (like tracking fields of study and budgets). While vector-based memory solutions (like **Mem0**, **Graphiti**, **Zep**, **LangMem**, or **LlamaIndex**) are powerful for semantic retrieval, they introduce latency and overhead that is unnecessary for the current scope of explicit form-filling flows.

---

## Agent Sequence Flow

```mermaid
sequenceDiagram
    participant User
    participant RouterAgent as Router
    participant SpecializedAgent as Agent
    participant MemoryStore as Memory
    participant Ollama as LLM

    User->>Router: Send Message
    Router->>Router: Determine Intent
    Router->>SpecializedAgent: Pass State & Route
    SpecializedAgent->>SpecializedAgent: Process State (Ask 1 question at a time)
    SpecializedAgent->>Ollama: Fetch Natural phrasing (if configured)
    Ollama-->>SpecializedAgent: Response
    SpecializedAgent->>Memory: Save Interaction
    SpecializedAgent-->>User: Chat Reply + Quick Replies
```

## System Context (C4 Model)

```mermaid
C4Context
    title Urpave Abroad Multi-Agent System
    
    Person(student, "Student", "A user seeking study abroad assistance.")
    System_Boundary(agent_service, "Agent Service") {
        System(router, "Router Node (LangGraph)", "Determines user intent")
        System(agents, "Specialized Agents", "Handles specific tasks (Visa, Documents, etc.)")
        SystemDb(memory, "SQLite Memory Store", "Stores conversation state and history")
    }
    System_Ext(ollama, "Ollama LLM", "Local inference for natural language generation")
    
    Rel(student, router, "Sends chat message")
    Rel(router, agents, "Routes message")
    Rel(agents, ollama, "Requests dynamic response")
    Rel(agents, memory, "Reads/Writes State")
    Rel(agents, student, "Returns chat reply")
```

## Observability & Evaluation Plan
- **Observability**: FastAPI handles Prometheus metrics for system health. LangGraph's internal tracer logs state transitions. All interactions are timestamped and saved in the SQLite `memory.db`.
- **Evaluation**: The deterministic rule-based backbone guarantees safety for critical tasks (Visa disclaimers). Success rates of fallback intents versus correctly routed intents serve as the primary evaluation metric.

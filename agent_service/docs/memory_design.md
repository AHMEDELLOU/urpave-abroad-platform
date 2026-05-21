# Memory Design
Implement simple memory first: Store conversation history in SQLite.
Compare:
- Classic RAG: stateless, relies on vector search.
- Mem0/Zep/Graphiti/LangMem: maintain long-term state across sessions.
Chosen simple local SQLite for prototype, but Graphiti/Zep/Mem0 would be better for production.

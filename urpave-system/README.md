# Urpave Abroad AI Assistant

This is the multi-agent system for Urpave Abroad, designed to assist both students and agency admins in the study abroad consulting process.

## 1. System Overview
The system is built on a **Router-Specialist Architecture**. An Orchestrator Agent routes incoming messages to one of the specialist agents:
- **Student Advisor Agent**
- **Document Checker Agent**
- **Admin Assistant Agent**

## 2. LLM Selection
**Primary Model**: Claude Sonnet 4 (Anthropic)
- **Why**: Best balance of deep reasoning, long context (200k), instruction following, and safety. Essential for complex consulting tasks and ensuring proper disclaimers are always outputted.

**Local Fallback**: Ollama with `llama3:70b`
- **Why**: Allows offline/local deployment, easier management than raw llama.cpp.

## 3. Framework
**Orchestration**: LangGraph
- **Why**: LangGraph allows defining the agent workflow as a state graph, supporting conditional routing, cycles, and built-in human-in-the-loop checkpoints which are critical for sensitive visa/application processes.

## 4. Memory Management
**Memory System**: Mem0
- **Why**: Standard RAG is retrieval-only and static. Mem0 allows for multi-level memory (user, session, agent) and actively learns from conversations to update a student's profile across sessions.
- **Stack**: Mem0 + PostgreSQL (Structured) + Qdrant (Semantic) + Redis (Session).

## 5. Deployment
All agents run in isolated Docker containers defined in `docker-compose.yml`. This ensures fault tolerance, independent scaling, and consistent environments.

## 6. Observability
- **Langfuse**: Traces every LLM call, token usage, and latency.
- **Prometheus & Grafana**: Service-level metrics and dashboards.

## 7. Evaluations
Run automated evaluations using the golden dataset to prevent regression in disclaimer compliance and response accuracy:
```bash
python evals/run_evals.py
```

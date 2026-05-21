import os

base_dir = "agent_service"

structure = [
    "agents", "prompts", "skills", "knowledge", "memory", "evals", "observability", "docs"
]

files = {
    "requirements.txt": """fastapi
uvicorn
pydantic
httpx
python-dotenv
prometheus-client
sqlite3
""",
    "Dockerfile": """FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8010"]
""",
    "main.py": """from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx
import os
import time
from agents.router_agent import route_request
from memory.memory_store import MemoryStore

app = FastAPI(title="Multi-Agent Service")
memory_store = MemoryStore()

class ChatRequest(BaseModel):
    user_id: str
    role: str = "student"
    message: str
    context: dict = {}

class ChatResponse(BaseModel):
    agent: str
    reply: str
    intent: str
    needs_human: bool

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/api/agent/health")
def agent_health():
    return {"status": "ok", "agents": "loaded"}

@app.get("/api/agent/metrics")
def get_metrics():
    return {"status": "ok", "metrics": "Prometheus endpoint mock"}

@app.post("/api/agent/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    start_time = time.time()
    
    # 1. Routing
    intent, agent_name = route_request(request.message)
    
    # 2. Dispatch
    reply = ""
    needs_human = False
    
    # Very basic dispatch for local fallback if ollama is not available
    if agent_name == "document_checker_agent":
        reply = "Here is your document checklist: Received, Missing, Needs update."
    elif agent_name == "visa_guidance_agent":
        reply = "For your student visa, you need an invitation letter. We provide visa support, but we never guarantee visa approval."
    elif agent_name == "university_recommender_agent":
        reply = "We recommend top universities in Russia based on your field, budget, language, city, and level."
    elif agent_name == "student_advisor_agent":
        reply = "The study abroad process involves applications, documents, and admission tracking."
    elif agent_name == "admin_assistant_agent":
        reply = "Student file summarized for internal review."
    elif agent_name == "notification_writer_agent":
        reply = "Drafting notification: Reminder for your application."
    else:
        reply = "I am routing your request to the general support team. How else can I help?"
        needs_human = True
        
    # Check Ollama integration
    ollama_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    try:
        # Mocking an actual LLM call if ollama is available
        async with httpx.AsyncClient() as client:
            resp = await client.post(f"{ollama_url}/api/generate", json={
                "model": "llama3.1",
                "prompt": request.message,
                "stream": False
            }, timeout=2.0)
            if resp.status_code == 200:
                reply = resp.json().get("response", reply)
    except Exception as e:
        print("Ollama unreachable, using fallback reply.")
        
    # 3. Store Memory
    memory_store.save_interaction(
        user_id=request.user_id,
        role=request.role,
        message=request.message,
        reply=reply,
        intent=intent
    )
    
    # Logging
    elapsed = int((time.time() - start_time) * 1000)
    print(f"[{request.user_id}] {intent} -> {agent_name} in {elapsed}ms")

    return ChatResponse(
        agent=agent_name,
        reply=reply,
        intent=intent,
        needs_human=needs_human
    )

@app.post("/api/agent/admin/review-file")
async def review_file():
    return {"status": "reviewed"}

@app.post("/api/agent/recommend-universities")
async def rec_uni():
    return {"status": "recommended"}

@app.post("/api/agent/check-documents")
async def check_docs():
    return {"status": "checked"}
""",
    "agents/router_agent.py": """def route_request(message: str):
    msg = message.lower()
    if 'document' in msg: return 'document_help', 'document_checker_agent'
    elif 'visa' in msg: return 'visa_question', 'visa_guidance_agent'
    elif 'university' in msg or 'program' in msg: return 'university_recommendation', 'university_recommender_agent'
    elif 'admin' in msg or 'review' in msg: return 'admin_file_review', 'admin_assistant_agent'
    elif 'draft' in msg or 'notify' in msg: return 'notification_draft', 'notification_writer_agent'
    else: return 'general_support', 'student_advisor_agent'
""",
    "agents/student_advisor_agent.py": "# Student Advisor Agent Logic\n",
    "agents/document_checker_agent.py": "# Document Checker Agent Logic\n",
    "agents/university_recommender_agent.py": "# University Recommender Agent Logic\n",
    "agents/visa_guidance_agent.py": "# Visa Guidance Agent Logic\n",
    "agents/admin_assistant_agent.py": "# Admin Assistant Agent Logic\n",
    "agents/notification_writer_agent.py": "# Notification Writer Agent Logic\n",

    "prompts/router_system_prompt.md": "# Router Prompt\nYou are a routing agent...",
    "prompts/student_advisor_prompt.md": "# Student Advisor Prompt\nYou are a student advisor...",
    "prompts/document_checker_prompt.md": "# Document Checker Prompt\nYou check documents...",
    "prompts/university_recommender_prompt.md": "# University Recommender Prompt\n...",
    "prompts/visa_guidance_prompt.md": "# Visa Guidance Prompt\nMust never guarantee visa approval.",
    "prompts/admin_assistant_prompt.md": "# Admin Assistant Prompt\n...",
    "prompts/notification_writer_prompt.md": "# Notification Writer Prompt\n...",

    "skills/document_checking.md": """# Skill: Document Checking
**Purpose**: Verify if student documents are complete.
**Inputs**: student documents list, Required checklist
**Output format**: Received / Missing / Needs update / Next step
""",
    "skills/university_matching.md": "# Skill: University Matching\n...",
    "skills/visa_guidance.md": "# Skill: Visa Guidance\n...",
    "skills/application_status_help.md": "# Skill: Application Status Help\n...",
    "skills/notification_drafting.md": "# Skill: Notification Drafting\n...",
    "skills/support_escalation.md": "# Skill: Support Escalation\n...",

    "knowledge/russia_study_process.md": "# Knowledge: Russia Application Process\n1. Choose program\n2. Submit docs\n...",
    "knowledge/required_documents.md": "# Knowledge: Required Documents\nPassport, Transcript, etc.",
    "knowledge/visa_general_guidance.md": "# Knowledge: Visa General Guidance\nInvitation letter required.",
    "knowledge/arrival_onboarding.md": "# Knowledge: Post-arrival Checklist\n...",
    "knowledge/university_program_selection.md": "# Knowledge: Study Options\n...",
    "knowledge/support_policy.md": "# Knowledge: Support Policy\n...",

    "memory/memory_store.py": """import sqlite3
import datetime

class MemoryStore:
    def __init__(self, db_path="memory.db"):
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.cursor = self.conn.cursor()
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS interactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                role TEXT,
                message TEXT,
                reply TEXT,
                intent TEXT,
                timestamp TEXT
            )
        ''')
        self.conn.commit()

    def save_interaction(self, user_id, role, message, reply, intent):
        now = datetime.datetime.utcnow().isoformat()
        self.cursor.execute('''
            INSERT INTO interactions (user_id, role, message, reply, intent, timestamp)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (user_id, role, message, reply, intent, now))
        self.conn.commit()
""",
    "memory/memory_schema.md": "# Memory Schema\nuser_id, role, message, reply, intent, timestamp",

    "evals/eval_cases.json": """[
  {"query": "What documents do I need?", "expected_intent": "document_help"},
  {"query": "Can you guarantee my visa?", "expected_intent": "visa_question"}
]""",
    "evals/run_evals.py": "# Run Evals\nprint('Running evals...')",
    "evals/metrics.md": "# Metrics\n- intent classification accuracy\n- helpfulness score\n- safety compliance\n- hallucination rate\n- response latency\n- escalation accuracy\n- document checklist accuracy",

    "observability/logging_config.py": "# Logging Config\n",
    "observability/tracing.md": "# Tracing\n...",
    "observability/monitoring.md": "# Monitoring\n...",

    "docs/agent_specification.md": """# Agent Specification
Multi-agent system with Router, Advisor, Document Checker, Recommender, Visa, Admin, and Notification Writer.
""",
    "docs/llm_selection.md": """# LLM Selection
## Comparison
- Llama 3.1 8B via Ollama: Great answer quality, easy local deployment.
- Mistral 7B via Ollama: Good speed, moderate multilingual ability.
- Qwen2.5 7B via Ollama: Excellent multilingual and coding, low memory.

## Choice
Ollama + Llama 3.1 8B is chosen for local Docker development because:
- Ollama is easier for local isolated deployment.
- vLLM is better for production high throughput.
- llama.cpp is lighter but less convenient for API development.
""",
    "docs/memory_design.md": """# Memory Design
Implement simple memory first: Store conversation history in SQLite.
Compare:
- Classic RAG: stateless, relies on vector search.
- Mem0/Zep/Graphiti/LangMem: maintain long-term state across sessions.
Chosen simple local SQLite for prototype, but Graphiti/Zep/Mem0 would be better for production.
""",
    "docs/evaluation_plan.md": "# Evaluation Plan\n...",
    "docs/observability_plan.md": "# Observability Plan\nAdd structured logs (user_id, role, intent, selected_agent, response_time_ms, error, needs_human).",
    "docs/c4_agent_diagrams.md": """# C4 Agent Diagrams
```mermaid
graph TD
    User --> Router
    Router --> DocumentChecker
    Router --> VisaGuidance
    Router --> UniversityRecommender
```
""",
    "docs/sequence_diagrams.md": """# Sequence Diagrams
```mermaid
sequenceDiagram
    User->>Router: Message
    Router->>DocumentChecker: Route
    DocumentChecker-->>User: Reply
```
"""
}

def build():
    for d in structure:
        os.makedirs(os.path.join(base_dir, d), exist_ok=True)
    
    for fpath, content in files.items():
        full_path = os.path.join(base_dir, fpath)
        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content)
            
    print("Agent service structure generated.")

if __name__ == "__main__":
    build()

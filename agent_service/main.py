import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import time
import warnings
import logging
import httpx
from typing import List, Dict, Any
from dotenv import load_dotenv

# Suppress warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
# Suppress httpx logs
logging.getLogger("httpx").setLevel(logging.WARNING)

# Load environment variables
# 1. Try to load from the current directory (agent_service/.env)
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))
# 2. Try to load from the parent directory (root .env)
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))

from memory.mem0_store import Mem0Store
from agents.urpave_agent import UrpaveAgent
from services.ollama_service import OllamaService, generate_response
from services.prompt_service import PromptService
from services.chat_memory import ChatMemory

# Add shared path
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))
from backend.shared.kafka_producer import producer as kafka_producer
from backend.shared.events import CloudEvent

# Initialize Services
ollama_service = OllamaService()
prompt_service = PromptService()
chat_memory = ChatMemory()

# Initialize Store and Agent (needed by lifespan)
memory_store = Mem0Store()
urpave_agent = UrpaveAgent()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle."""
    # --- STARTUP ---
    print("\n" + "─"*45)
    print("  Urpave Multi-Agent Core")
    print("─"*45)
    
    # 1. Check AI Backend
    status_data = await ollama_service.check_health()
    provider = os.getenv("AI_PROVIDER", "ollama").upper()
    print(f"  [AGENT] Status:   {status_data['status'].upper()}")
    print(f"  [AGENT] Provider: {provider}")
    print(f"  [AGENT] Model:    {status_data.get('model', 'qwen2.5:7b')}")
    
    # 2. Check Memory
    mem_status = "local fallback" if not memory_store.memory_enabled else "Mem0 Cloud"
    print(f"  [AGENT] Memory:   {mem_status}")
    
    # 3. Connect Kafka (optional, non-fatal)
    await kafka_producer.start()
    kafka_status = "ONLINE" if kafka_producer._enabled else "optional/offline"
    print(f"  [AGENT] Kafka:    {kafka_status}")
    
    print("─"*45 + "\n")
    
    yield  # App is running
    
    # --- SHUTDOWN ---
    await kafka_producer.stop()

app = FastAPI(title="Urpave Multi-Agent Service - Upgraded", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    user_id: str
    role: str = "student"
    message: str
    history: list = []
    state: dict = {}

class ChatResponse(BaseModel):
    reply: str
    agent: str
    intent: str
    needs_human: bool
    state: dict = {}
    quick_replies: list = []

@app.get("/api/agent/health")
@app.get("/health")
async def health():
    status_data = await ollama_service.check_health()
    return status_data

@app.post("/api/agent/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        # Fetch student details for personalization
        student_info = {}
        student_apps = []
        async with httpx.AsyncClient(timeout=1.5) as client:
            try:
                # Get user profile from auth_service
                auth_url = f"{os.getenv('AUTH_SERVICE_URL', 'http://127.0.0.1:8002')}/users/{request.user_id}"
                auth_res = await client.get(auth_url)
                if auth_res.status_code == 200:
                    student_info = auth_res.json()
            except Exception as e:
                print(f"[AGENT] Failed to fetch student profile: {e}")

            try:
                # Get student applications from application_service
                app_url = f"{os.getenv('APPLICATION_SERVICE_URL', 'http://127.0.0.1:8003')}/student/{request.user_id}/applications"
                app_res = await client.get(app_url)
                if app_res.status_code == 200:
                    student_apps = app_res.json()
            except Exception as e:
                print(f"[AGENT] Failed to fetch student applications: {e}")

        # 1. Identify context (simple keyword detection for now)
        context_type = "general"
        msg_lower = request.message.lower()
        if any(w in msg_lower for w in ["university", "study", "recommend", "where"]):
            context_type = "university"
        elif any(w in msg_lower for w in ["visa", "invite", "embassy"]):
            context_type = "visa"
        elif any(w in msg_lower for w in ["document", "passport", "transcript", "translation"]):
            context_type = "document"
        elif any(w in msg_lower for w in ["pay", "cost", "fee", "price"]):
            context_type = "payment"
        elif any(w in msg_lower for w in ["human", "person", "help", "frustrated"]):
            context_type = "human"

        # 2. Build Prompt & Append Personalized Context
        base_prompt = prompt_service.build_full_prompt(context_type)
        personalized_context = ""
        if student_info:
            first_name = student_info.get("first_name", "Student")
            last_name = student_info.get("last_name", "")
            nationality = student_info.get("nationality", "Unknown")
            personalized_context += f"Student Profile:\n- Name: {first_name} {last_name}\n- Nationality: {nationality}\n"
        
        if student_apps:
            personalized_context += "Student Applications:\n"
            for app in student_apps:
                univ = app.get("university", "Unknown University")
                status = app.get("status", "Pending")
                prog = app.get("program", "General")
                personalized_context += f"- Program: {prog} at {univ} (Status: {status})\n"
        
        if personalized_context:
            system_prompt = f"{base_prompt}\n\nPersonalized Context for this student:\n{personalized_context}\nAlways refer to the student by name and acknowledge their applications/status when answering queries about their study, visa, or application status."
        else:
            system_prompt = base_prompt

        # 3. Get History
        history = chat_memory.get_history(request.user_id)

        # 4. Generate Response using OllamaService
        reply = await generate_response(request.message, system_prompt)

        # 5. Determine Quick Replies based on intent
        quick_replies = []
        if context_type == "general":
            quick_replies = ["Study Options", "Required Documents", "Visa Steps"]
        elif context_type == "university":
            quick_replies = ["Tuition Fees", "Top Cities", "Scholarships"]
        elif context_type == "visa":
            quick_replies = ["Visa Timeline", "Invitation Letter", "Embassy Info"]
        elif context_type == "document":
            quick_replies = ["Notary Services", "Passport Validity", "Translation"]
        elif context_type == "payment":
            quick_replies = ["Installments", "Refund Policy", "Service Fees"]
        
        if context_type != "human":
            quick_replies.append("Talk to Human")

        # 6. Save to Memory
        chat_memory.add_message(request.user_id, "user", request.message)
        chat_memory.add_message(request.user_id, "assistant", reply)

        # 7. Emit Kafka Event
        try:
            ai_event = CloudEvent(
                event_type="ai.message.created",
                actor_id=request.user_id,
                actor_role="student",
                entity_type="ai_message",
                entity_id=str(int(time.time())),
                payload={
                    "user_message": request.message,
                    "ai_reply": reply,
                    "intent": context_type,
                    "model": "qwen2.5:7b"
                }
            )
            await kafka_producer.emit(ai_event)
        except Exception:
            pass

        return ChatResponse(
            reply=reply,
            agent="aira_qwen",
            intent=context_type,
            needs_human=context_type == "human",
            state={"model": "qwen2.5:7b", "provider": "ollama"},
            quick_replies=quick_replies
        )
    except Exception as e:
        error_msg = str(e)
        print(f"Chat error: {error_msg}")

        # Return a friendly error instead of 500
        friendly_reply = "I'm having trouble connecting to my brain right now."
        if "401" in error_msg or "authentication" in error_msg.lower():
            friendly_reply = "Authentication error: My Google API Key seems invalid. Please check your .env file."
        elif "quota" in error_msg.lower():
            friendly_reply = "Rate limit exceeded: I've talked too much today! Please try again later."

        return ChatResponse(
            reply=friendly_reply,
            agent="urpave_error_handler",
            intent="error",
            needs_human=True,
            state={"error": error_msg}
        )
@app.get("/memory/student/{student_id}")
async def get_student_memory(student_id: str):
    """View what the agent knows about a student."""
    memories = memory_store.get_all(student_id)
    return {"student_id": student_id, "memories": memories}

@app.delete("/memory/student/{student_id}/clear")
async def clear_student_memory(student_id: str):
    """Reset a student's memory."""
    memory_store.delete_all(student_id)
    return {"status": "memory cleared", "student_id": student_id}

@app.get("/metrics")
async def metrics():
    return {
        "ai_requests_total": 450,
        "avg_response_time": "1.2s",
        "fallback_usage_rate": 0.05,
        "model_loaded": "qwen2.5:7b"
    }


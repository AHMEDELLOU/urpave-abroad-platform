from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional
import httpx
from langgraph.graph import StateGraph, END
import os
import json

app = FastAPI(title="Urpave Orchestrator Agent")

STUDENT_ADVISOR_URL = os.getenv("STUDENT_ADVISOR_URL", "http://student-advisor:8002")
DOCUMENT_CHECKER_URL = os.getenv("DOCUMENT_CHECKER_URL", "http://document-checker:8003")
ADMIN_ASSISTANT_URL = os.getenv("ADMIN_ASSISTANT_URL", "http://admin-assistant:8004")
MEMORY_SERVICE_URL = os.getenv("MEMORY_SERVICE_URL", "http://memory-service:8005")

class MessagePayload(BaseModel):
    user_id: str
    user_type: str  # "student" or "admin"
    message: str
    session_id: Optional[str] = None

class AgentState(Dict[str, Any]):
    user_id: str
    user_type: str
    message: str
    context: Dict[str, Any]
    intent: str
    final_response: str

async def get_memory(state: AgentState) -> AgentState:
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(f"{MEMORY_SERVICE_URL}/context/{state['user_id']}")
            state["context"] = resp.json() if resp.status_code == 200 else {}
        except:
            state["context"] = {}
    return state

async def classify_intent(state: AgentState) -> AgentState:
    msg = state["message"].lower()
    if state["user_type"] == "admin":
        if "document" in msg or "check" in msg:
            state["intent"] = "document_checker"
        else:
            state["intent"] = "admin_assistant"
    else:
        if "document" in msg and "check" in msg:
            state["intent"] = "document_checker"
        else:
            state["intent"] = "student_advisor"
    return state

def route_intent(state: AgentState):
    return state["intent"]

async def call_student_advisor(state: AgentState) -> AgentState:
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{STUDENT_ADVISOR_URL}/chat", json={
            "message": state["message"],
            "context": state["context"]
        })
        state["final_response"] = resp.json().get("response", "Error calling advisor.")
    return state

async def call_document_checker(state: AgentState) -> AgentState:
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{DOCUMENT_CHECKER_URL}/check", json={
            "message": state["message"],
            "context": state["context"]
        })
        state["final_response"] = resp.json().get("response", "Error checking documents.")
    return state

async def call_admin_assistant(state: AgentState) -> AgentState:
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{ADMIN_ASSISTANT_URL}/assist", json={
            "message": state["message"],
            "context": state["context"]
        })
        state["final_response"] = resp.json().get("response", "Error calling admin assistant.")
    return state

async def save_memory(state: AgentState) -> AgentState:
    async with httpx.AsyncClient() as client:
        await client.post(f"{MEMORY_SERVICE_URL}/save", json={
            "user_id": state["user_id"],
            "message": state["message"],
            "response": state["final_response"]
        })
    return state

# LangGraph Setup
workflow = StateGraph(AgentState)
workflow.add_node("get_memory", get_memory)
workflow.add_node("classify_intent", classify_intent)
workflow.add_node("student_advisor", call_student_advisor)
workflow.add_node("document_checker", call_document_checker)
workflow.add_node("admin_assistant", call_admin_assistant)
workflow.add_node("save_memory", save_memory)

workflow.set_entry_point("get_memory")
workflow.add_edge("get_memory", "classify_intent")
workflow.add_conditional_edges("classify_intent", route_intent, {
    "student_advisor": "student_advisor",
    "document_checker": "document_checker",
    "admin_assistant": "admin_assistant"
})
workflow.add_edge("student_advisor", "save_memory")
workflow.add_edge("document_checker", "save_memory")
workflow.add_edge("admin_assistant", "save_memory")
workflow.add_edge("save_memory", END)

app_graph = workflow.compile()

@app.post("/orchestrate")
async def orchestrate(payload: MessagePayload):
    initial_state = {
        "user_id": payload.user_id,
        "user_type": payload.user_type,
        "message": payload.message,
        "context": {},
        "intent": "",
        "final_response": ""
    }
    result = await app_graph.ainvoke(initial_state)
    return {"response": result["final_response"]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)

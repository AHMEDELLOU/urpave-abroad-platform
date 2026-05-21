from fastapi import FastAPI
from pydantic import BaseModel
from typing import Dict, Any

app = FastAPI(title="Student Advisor Agent")

class ChatRequest(BaseModel):
    message: str
    context: Dict[str, Any]

@app.post("/chat")
async def chat(req: ChatRequest):
    # In a real setup, this would invoke Anthropic API (Claude Sonnet 3.5) with the Aira prompt
    # and the provided context. Mocking the logic here for architectural completeness.
    system_prompt = """You are Aira, the study abroad advisor for Urpave Abroad.
You guide students through their international education journey step by step.
... (as per SOUL.md and prompt requirements)
"""
    return {
        "response": f"Hello! I am Aira. I see you asked: '{req.message}'. "
                    f"I will help you with your study abroad journey. Please note: Final decisions on admission and visas are made solely by universities and official authorities."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)

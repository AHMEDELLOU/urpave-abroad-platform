from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx
import os

app = FastAPI(title="Urpave API Gateway")

ORCHESTRATOR_URL = os.getenv("ORCHESTRATOR_URL", "http://orchestrator:8001")

class ChatRequest(BaseModel):
    user_id: str
    user_type: str
    message: str

@app.post("/chat")
async def chat_endpoint(req: ChatRequest):
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.post(f"{ORCHESTRATOR_URL}/orchestrate", json=req.dict())
            if resp.status_code != 200:
                raise HTTPException(status_code=500, detail="Orchestrator failed.")
            return resp.json()
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

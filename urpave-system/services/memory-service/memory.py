from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Dict, Any

app = FastAPI(title="Memory & Context Agent")

# Dummy storage for demonstration. In production, Mem0 with Qdrant/Postgres is used.
memory_store = {}

class SaveRequest(BaseModel):
    user_id: str
    message: str
    response: str

@app.get("/context/{user_id}")
async def get_context(user_id: str):
    return memory_store.get(user_id, {"history": [], "profile": {"name": "Student", "target_country": "Russia"}})

@app.post("/save")
async def save_context(req: SaveRequest):
    if req.user_id not in memory_store:
        memory_store[req.user_id] = {"history": [], "profile": {"name": "Student", "target_country": "Russia"}}
    memory_store[req.user_id]["history"].append({"user": req.message, "agent": req.response})
    return {"status": "saved"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8005)

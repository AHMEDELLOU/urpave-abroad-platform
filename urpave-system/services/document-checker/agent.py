from fastapi import FastAPI
from pydantic import BaseModel
from typing import Dict, Any

app = FastAPI(title="Document Checker Agent")

class CheckRequest(BaseModel):
    message: str
    context: Dict[str, Any]

@app.post("/check")
async def check(req: CheckRequest):
    # This would use Claude to parse the document list and compare it with the country checklist.
    return {
        "response": "✅ Received: Passport\n❌ Missing (Required): High School Transcript\n⚠️ Needs Update: Medical Certificate (expired)\n📋 Next Step: Please upload your valid High School Transcript."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)

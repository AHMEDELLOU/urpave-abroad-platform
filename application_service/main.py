from fastapi import FastAPI, HTTPException
from typing import List, Optional
from pydantic import BaseModel
import time

app = FastAPI(title="Urpave Application Service", version="1.1.0")

# Mock Database
applications = [
    {"id": "app-1", "student_id": "student-1", "university": "Moscow State University", "status": "Pending"},
    {"id": "app-2", "student_id": "student-1", "university": "Kazan Federal University", "status": "Approved"},
]

class ApplicationCreate(BaseModel):
    student_id: str
    university: str
    program: Optional[str] = "General"

@app.get("/health")
def health():
    return {"status": "ok", "service": "application_service"}

@app.post("/applications")
async def create_application(app_data: ApplicationCreate):
    new_app = {
        "id": f"app-{len(applications) + 1}",
        "student_id": app_data.student_id,
        "university": app_data.university,
        "program": app_data.program,
        "status": "Pending",
        "created_at": time.time()
    }
    applications.append(new_app)
    print(f"[APP-SVC] Created application for student {app_data.student_id}")
    return new_app

@app.get("/student/{student_id}/applications")
async def get_student_applications(student_id: str):
    return [a for a in applications if a["student_id"] == student_id]

@app.get("/admin/applications")
async def get_all_applications():
    return applications

@app.patch("/applications/{app_id}/status")
async def update_application_status(app_id: str, status: str):
    app = next((a for a in applications if a["id"] == app_id), None)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    allowed_statuses = ["Pending", "Reviewing", "Approved", "Rejected", "Incomplete"]
    if status not in allowed_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {allowed_statuses}")
        
    app["status"] = status
    app["updated_at"] = time.time()
    print(f"[APP-SVC] Updated application {app_id} status to {status}")
    return app

@app.get("/")
def root():
    return {"message": "Urpave Application Service - Status Management Ready"}

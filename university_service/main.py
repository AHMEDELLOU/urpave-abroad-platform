from fastapi import FastAPI, HTTPException
import uuid
import time
from typing import List, Optional
from pydantic import BaseModel

app = FastAPI(title="university_service", version="1.1.0")

# In-memory data store
universities = [
    {
        "id": "1", 
        "name": "Moscow State University", 
        "city": "Moscow",
        "country": "Russia",
        "description": "Leading university in Russia.",
        "website_url": "https://msu.ru",
        "is_partner": True,
        "ranking_hint": 5000,
        "created_at": time.time()
    },
    {
        "id": "2", 
        "name": "Saint Petersburg State University", 
        "city": "St. Petersburg",
        "country": "Russia",
        "description": "Historic state university.",
        "website_url": "https://spbu.ru",
        "is_partner": True,
        "ranking_hint": 4500,
        "created_at": time.time()
    }
]

programs = [
    {
        "id": "1",
        "university_id": "1",
        "title": "General Medicine (MBBS)",
        "field_of_study": "Medicine",
        "degree_level": "Bachelor's Degree",
        "tuition_amount_cents": 500000,
        "tuition_currency": "USD",
        "is_active": True,
        "created_at": time.time()
    },
    {
        "id": "2",
        "university_id": "2",
        "title": "Computer Science",
        "field_of_study": "Technology",
        "degree_level": "Bachelor's Degree",
        "tuition_amount_cents": 420000,
        "tuition_currency": "USD",
        "is_active": True,
        "created_at": time.time()
    }
]

class UniversityCreate(BaseModel):
    name: str
    city: str
    country: Optional[str] = "Russia"
    description: Optional[str] = ""
    website_url: Optional[str] = ""
    is_partner: Optional[bool] = True
    ranking_hint: Optional[int] = 0

class ProgramCreate(BaseModel):
    university_id: str
    title: str
    field_of_study: str
    degree_level: str
    tuition_amount_cents: int
    tuition_currency: Optional[str] = 'USD'
    is_active: Optional[bool] = True

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "university_service"}

@app.get("/universities")
def get_universities():
    return universities

@app.post("/universities")
def create_university(payload: UniversityCreate):
    new_univ = payload.model_dump()
    new_univ["id"] = str(uuid.uuid4())
    new_univ["created_at"] = time.time()
    universities.append(new_univ)
    return new_univ

@app.delete("/universities/{univ_id}")
def delete_university(univ_id: str):
    global universities
    universities = [u for u in universities if u["id"] != univ_id]
    return {"success": True}

@app.get("/programs")
def get_programs():
    # Enrich with university name
    enriched = []
    for p in programs:
        univ = next((u for u in universities if u["id"] == p["university_id"]), None)
        enriched_prog = p.copy()
        if univ:
            enriched_prog["universities"] = {"name": univ["name"]}
        else:
            enriched_prog["universities"] = {"name": "Unknown"}
        enriched.append(enriched_prog)
    return enriched

@app.post("/programs")
def create_program(payload: ProgramCreate):
    new_prog = payload.model_dump()
    new_prog["id"] = str(uuid.uuid4())
    new_prog["created_at"] = time.time()
    programs.append(new_prog)
    return new_prog

@app.delete("/programs/{prog_id}")
def delete_program(prog_id: str):
    global programs
    programs = [p for p in programs if p["id"] != prog_id]
    return {"success": True}

@app.get("/")
def read_root():
    return {"message": "Welcome to university_service"}

from fastapi import FastAPI, Request
import os
import sys
import random
from typing import List, Dict, Any

# Add shared path
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))
from backend.shared.cache import cache
from backend.shared.kafka_producer import producer
from backend.shared.events import CloudEvent

app = FastAPI(title="Urpave Recommendation Service", version="1.0.0")

# Sample Data (In a real app, this would be in Postgres/Mongo)
UNIVERSITIES = [
    {"id": "u1", "name": "Moscow State University", "field": "Medicine", "city": "Moscow", "budget": "Medium", "popularity": 95},
    {"id": "u2", "name": "Saint Petersburg Polytechnic", "field": "Engineering", "city": "Saint Petersburg", "budget": "Medium", "popularity": 88},
    {"id": "u3", "name": "Kazan Federal University", "field": "Humanities", "city": "Kazan", "budget": "Low", "popularity": 82},
    {"id": "u4", "name": "HSE University", "field": "Economics", "city": "Moscow", "budget": "High", "popularity": 91},
    {"id": "u5", "name": "Tomsk Polytechnic", "field": "Engineering", "city": "Tomsk", "budget": "Low", "popularity": 75},
]

@app.on_event("startup")
async def startup_event():
    await cache.connect()
    await producer.start()
    print("[RECSYS] Started and connected to Cache & Kafka")

@app.get("/api/recommendations/me")
async def get_my_recommendations(user_id: str = "anonymous"):
    # 1. Check Cache
    cache_key = f"recs:{user_id}"
    cached_recs = await cache.get_cache(cache_key)
    if cached_recs:
        return {"source": "cache", "recommendations": cached_recs}

    # 2. Hybrid Logic (Mock)
    # A. Popularity Baseline
    popular = sorted(UNIVERSITIES, key=lambda x: x["popularity"], reverse=True)[:2]
    
    # B. Random Exploration (Simulated Collaborative)
    random_picks = random.sample(UNIVERSITIES, 2)
    
    recs = list({v["id"]: v for v in (popular + random_picks)}.values())
    
    # 3. Store in Cache (1 hour)
    await cache.set_cache(cache_key, recs, ttl=3600)
    
    return {"source": "engine", "recommendations": recs}

@app.post("/api/recommendations/track-event")
async def track_event(event: Dict[str, Any]):
    # Emit event to Kafka for offline processing
    ce = CloudEvent(
        event_type="recommendation.requested",
        actor_id=event.get("user_id", "anonymous"),
        actor_role="student",
        entity_type="recommendation",
        entity_id=str(random.randint(1000, 9999)),
        payload=event
    )
    await producer.emit(ce)
    return {"status": "event tracked"}

@app.get("/health")
def health():
    return {"status": "ok", "service": "recommendation_service"}

@app.get("/")
def root():
    return {"message": "Urpave Recommendation Service - Task Block 3"}

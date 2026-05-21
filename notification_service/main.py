from fastapi import FastAPI
import os

app = FastAPI(title="notification_service", version="1.0.0")

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "notification_service"}

@app.get("/")
def read_root():
    return {"message": "Welcome to notification_service"}

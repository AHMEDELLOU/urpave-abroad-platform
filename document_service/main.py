from fastapi import FastAPI
import os

app = FastAPI(title="document_service", version="1.0.0")

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "document_service"}

@app.get("/")
def read_root():
    return {"message": "Welcome to document_service"}

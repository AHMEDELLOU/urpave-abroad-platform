from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import Optional, List
import uuid
import time
import hashlib
import jwt
import os

app = FastAPI(title="Urpave Auth Service", version="1.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

JWT_SECRET = os.getenv("JWT_SECRET", "super-secret-key-change-in-prod-32-chars")
ALGORITHM = "HS256"

# Seed admin account from env vars (auto-creates if missing)
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@urpave.com")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

# In-memory user store — seeded with admin on startup
users = [
    {
        "id": "admin-1",
        "email": ADMIN_EMAIL,
        "password_hash": hash_password(ADMIN_PASSWORD),
        "first_name": "System",
        "last_name": "Admin",
        "role": "admin",
        "created_at": time.time()
    }
]

print(f"[AUTH] Admin account seeded: {ADMIN_EMAIL}")


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: str
    date_of_birth: Optional[str] = None
    role: str = "student"

class LoginRequest(BaseModel):
    email: str
    password: str


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = time.time() + 3600 * 24 # 24 hours
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=ALGORITHM)
    return encoded_jwt

@app.get("/health")
def health():
    return {"status": "ok", "service": "auth_service"}

@app.post("/api/auth/register")
async def register(payload: RegisterRequest):
    if any(u["email"] == payload.email for u in users):
        raise HTTPException(status_code=400, detail="Email already exists")

    user_id = str(uuid.uuid4())
    new_user = {
        "id": user_id,
        "email": payload.email,
        "password_hash": hash_password(payload.password),
        "first_name": payload.first_name,
        "last_name": payload.last_name,
        "phone": payload.phone,
        "date_of_birth": payload.date_of_birth,
        "role": "student",  # Force role to student for all new registrations
        "created_at": time.time()
    }
    
    users.append(new_user)
    print(f"[AUTH] Registered new user: {payload.email} as {payload.role}")
    
    token = create_access_token({"sub": user_id, "email": payload.email, "role": payload.role})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "email": payload.email,
            "first_name": payload.first_name,
            "last_name": payload.last_name,
            "role": payload.role
        }
    }

@app.post("/api/auth/login")
async def login(payload: LoginRequest):
    print(f"[AUTH] Login attempt: {payload.email}")
    password_hash = hash_password(payload.password)
    user = next((u for u in users if u["email"] == payload.email and u["password_hash"] == password_hash), None)
    
    if not user:
        print(f"[AUTH] Login failed for {payload.email}")
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"sub": user["id"], "email": user["email"], "role": user["role"]})
    print(f"[AUTH] Login success for {payload.email} (Role: {user['role']})")
        
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "role": user["role"],
            "first_name": user["first_name"]
        }
    }

@app.get("/api/auth/me")
async def get_me(user_id: str):
    user = next((u for u in users if u["id"] == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.get("/users")
async def get_users():
    return users

@app.get("/users/{user_id}")
async def get_user(user_id: str):
    user = next((u for u in users if u["id"] == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": user["id"],
        "email": user["email"],
        "role": user["role"],
        "first_name": user["first_name"],
        "last_name": user.get("last_name"),
        "phone": user.get("phone"),
        "date_of_birth": user.get("date_of_birth")
    }

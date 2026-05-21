import time
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
import os
import sys

# Add shared path
sys.path.append(os.path.join(os.path.dirname(__file__), "../.."))
from backend.shared.cache import cache

class RateLimiterMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, limits: dict = None):
        super().__init__(app)
        # Default limits: requests per minute
        self.limits = limits or {
            "public": 10,
            "student": 30,
            "admin": 60,
            "ai": 20
        }

    async def dispatch(self, request: Request, call_next):
        # Identify client (IP or User ID)
        client_ip = request.client.host
        path = request.url.path
        
        # Determine limit type
        limit_type = "public"
        if path.startswith("/api/student"): limit_type = "student"
        elif path.startswith("/api/admin"): limit_type = "admin"
        elif path.startswith("/api/agent"): limit_type = "ai"
        
        limit = self.limits.get(limit_type, 10)
        key = f"rate_limit:{limit_type}:{client_ip}"
        
        # Use shared cache
        current_count = await cache.get_cache(key) or 0
        
        if current_count >= limit:
            raise HTTPException(status_code=429, detail="Rate limit exceeded. Try again later.")
        
        # Increment count with 60s TTL
        await cache.set_cache(key, current_count + 1, ttl=60)
        
        response = await call_next(request)
        return response

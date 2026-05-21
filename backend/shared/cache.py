import os
import json
import redis.asyncio as redis
from typing import Optional, Any

class CacheService:
    def __init__(self):
        self.host = os.getenv("REDIS_HOST", "localhost")
        self.port = int(os.getenv("REDIS_PORT", 6379))
        self.client = None
        self._enabled = True

    async def connect(self):
        try:
            self.client = redis.Redis(host=self.host, port=self.port, decode_responses=True)
            await self.client.ping()
            print(f"[CACHE] Connected to Redis/Valkey at {self.host}:{self.port}")
        except Exception as e:
            print(f"[CACHE] Redis unavailable: {e}. Graceful fallback active.")
            self._enabled = False

    async def get_cache(self, key: str) -> Optional[Any]:
        if not self._enabled or not self.client:
            return None
        try:
            value = await self.client.get(key)
            return json.loads(value) if value else None
        except Exception:
            return None

    async def set_cache(self, key: str, value: Any, ttl: int = 3600):
        if not self._enabled or not self.client:
            return
        try:
            await self.client.set(key, json.dumps(value), ex=ttl)
        except Exception:
            pass

    async def delete_cache(self, key: str):
        if not self._enabled or not self.client:
            return
        try:
            await self.client.delete(key)
        except Exception:
            pass

# Global instance
cache = CacheService()

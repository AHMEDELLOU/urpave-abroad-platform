import time
import uuid
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

class RequestLoggerMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        start_time = time.time()
        
        print(f"[GATEWAY] Incoming {request.method} {request.url.path} | ID: {request_id}")
        
        response = await call_next(request)
        
        duration = time.time() - start_time
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time"] = f"{duration:.4f}s"
        
        print(f"[GATEWAY] Completed {request.method} {request.url.path} | Status: {response.status_code} | Time: {duration:.4f}s")
        
        return response

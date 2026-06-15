import time
from fastapi import APIRouter
from app.config import settings
import httpx

router = APIRouter()

startup_time = time.time()

@router.get("/health")
async def health_check():
    gateway_status = "UP"
    backend_status = "DOWN"
    
    # Verify backend connectivity
    try:
        async with httpx.AsyncClient() as client:
            res = await client.get(f"{settings.BACKEND_URL}/api/health", timeout=2.0)
            # Even if it's 404, the backend is up (since Spring Boot handles it)
            # A connection error would raise an exception
            backend_status = "UP"
    except Exception:
        backend_status = "DOWN"
        
    return {
        "gateway": gateway_status,
        "backend": backend_status
    }

@router.get("/gateway/info")
async def gateway_info():
    uptime_seconds = int(time.time() - startup_time)
    
    return {
        "gateway": "FastAPI Gateway",
        "version": settings.GATEWAY_VERSION,
        "backend": settings.BACKEND_URL,
        "environment": settings.ENVIRONMENT,
        "uptime_seconds": uptime_seconds,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "status": "UP"
    }

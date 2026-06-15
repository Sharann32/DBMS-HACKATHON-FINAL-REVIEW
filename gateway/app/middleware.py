import time
import uuid
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from pythonjsonlogger import jsonlogger

# Configure structured logging
logger = logging.getLogger("gateway")
logger.setLevel(logging.INFO)
logHandler = logging.StreamHandler()
formatter = jsonlogger.JsonFormatter('%(timestamp)s %(method)s %(path)s %(status)s %(duration_ms)s %(correlationId)s')
logHandler.setFormatter(formatter)
if not logger.handlers:
    logger.addHandler(logHandler)

class GatewayMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # 1. Generate or extract correlation ID
        correlation_id = request.headers.get("X-Correlation-ID")
        if not correlation_id:
            correlation_id = str(uuid.uuid4())
            
        # Add correlation ID to request state so routes can access it
        request.state.correlation_id = correlation_id
        
        # We need to inject the correlation ID into the downstream headers.
        # This will be handled in the proxy route, but we log it here.
        
        try:
            response = await call_next(request)
            status_code = response.status_code
        except Exception as e:
            # We catch exceptions globally in main.py, but log here if they bubble up
            status_code = 500
            raise e
        finally:
            duration_ms = int((time.time() - start_time) * 1000)
            
            # Log structured data
            log_data = {
                "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "method": request.method,
                "path": request.url.path,
                "status": status_code,
                "duration_ms": duration_ms,
                "correlationId": correlation_id
            }
            logger.info("Request processed", extra=log_data)
            
        # Optional: Add correlation ID to response headers
        response.headers["X-Correlation-ID"] = correlation_id
        return response

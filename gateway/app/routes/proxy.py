import httpx
from fastapi import APIRouter, Request, Response
from app.config import settings
from app.responses import create_error_response
import logging

router = APIRouter()
logger = logging.getLogger("gateway")

# Use global httpx AsyncClients for connection pooling
# Note: In production, manage the lifecycle properly via app lifespan events
client = httpx.AsyncClient(base_url=settings.BACKEND_URL, timeout=httpx.Timeout(10.0))
node_client = httpx.AsyncClient(base_url=settings.NODEJS_URL, timeout=httpx.Timeout(10.0))

@router.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"])
async def proxy_to_backend(path: str, request: Request):
    correlation_id = getattr(request.state, "correlation_id", "unknown")
    
    # 1. Forward validation (Add specific logic if needed)
    # E.g., block POSTs without Content-Type if there's a body
    if request.method in ["POST", "PUT", "PATCH"]:
        content_length = request.headers.get("content-length", "0")
        if int(content_length) > 0 and "content-type" not in request.headers:
             return create_error_response(400, "Missing Content-Type header for body payload", correlation_id)

    # 2. Extract headers
    # Forward all headers except host to avoid routing issues on the backend
    headers_to_forward = {}
    for key, value in request.headers.items():
        if key.lower() not in ["host"]:
            headers_to_forward[key] = value
            
    # Inject correlation ID
    headers_to_forward["X-Correlation-ID"] = correlation_id

    # 3. Read body
    try:
        body = await request.body()
    except Exception:
        return create_error_response(400, "Malformed request body", correlation_id)

    # 4. Proxy request
    url = f"/api/{path}"
    # Append query params
    if request.url.query:
        url += f"?{request.url.query}"
        
    target_client = node_client if path.startswith("history/") else client
        
    try:
        req = target_client.build_request(
            method=request.method,
            url=url,
            headers=headers_to_forward,
            content=body
        )
        response = await target_client.send(req)
        
        # 5. Return response to client
        # Pass headers back
        response_headers = dict(response.headers)
        # Exclude transfer-encoding and content-encoding as FastAPI handles them
        response_headers.pop("transfer-encoding", None)
        response_headers.pop("content-encoding", None)
        
        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=response_headers,
            media_type=response.headers.get("content-type")
        )
    except httpx.ConnectError:
        logger.error(f"Backend connection failed for {url}", extra={"correlationId": correlation_id})
        return create_error_response(502, "Backend service unavailable", correlation_id)
    except httpx.ReadTimeout:
        logger.error(f"Backend read timeout for {url}", extra={"correlationId": correlation_id})
        return create_error_response(504, "Backend read timeout", correlation_id)
    except Exception as e:
        logger.error(f"Proxy error: {str(e)}", extra={"correlationId": correlation_id})
        return create_error_response(500, "Gateway proxy error", correlation_id)

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from app.config import settings
from app.middleware import GatewayMiddleware
from app.responses import create_error_response
from app.routes import gateway, proxy

app = FastAPI(
    title="API Gateway",
    version=settings.GATEWAY_VERSION,
    description="FastAPI API Gateway routing to Spring Boot backend."
)

# CORS Configuration
# Allowed origins can be configured in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add custom gateway middleware for logging and correlation
app.add_middleware(GatewayMiddleware)

# Exception Handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    correlation_id = getattr(request.state, "correlation_id", "unknown")
    return create_error_response(500, "Internal gateway error", correlation_id)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    correlation_id = getattr(request.state, "correlation_id", "unknown")
    return create_error_response(400, "Malformed request or validation error", correlation_id)

# Include routers
app.include_router(gateway.router)
app.include_router(proxy.router)

import json
from fastapi.responses import JSONResponse

def create_error_response(status_code: int, message: str, correlation_id: str):
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "message": message,
            "correlationId": correlation_id
        }
    )

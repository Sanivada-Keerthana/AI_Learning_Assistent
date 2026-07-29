from pydantic import BaseModel, ConfigDict


class ApiResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    success: bool = True
    message: str = "Request processed successfully"


class ErrorResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    success: bool = False
    message: str
    error_code: str | None = None

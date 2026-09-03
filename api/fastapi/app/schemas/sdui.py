from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional

class SduiActionSchema(BaseModel):
    type: str
    payload: Optional[Dict[str, Any]] = None

class SduiNodeSchema(BaseModel):
    id: str
    type: str
    props: Optional[Dict[str, Any]] = None
    style: Optional[Dict[str, Any]] = None
    children: Optional[List['SduiNodeSchema']] = None
    action: Optional[SduiActionSchema] = None

SduiNodeSchema.model_rebuild()

class SduiSchemaCreate(BaseModel):
    page_id: str = Field(..., example="stocks_dashboard")
    version: str = Field(..., example="2.5.0")
    title: str = Field(..., example="Markets & Stocks SDUI")
    schema_payload: Dict[str, Any]

class SduiSchemaResponse(SduiSchemaCreate):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional

from app.database import get_db
from app.models.sdui_schema import SduiSchema
from app.schemas.sdui import SduiSchemaCreate, SduiSchemaResponse

router = APIRouter(prefix="/sdui", tags=["SDUI Engine & Admin Schemas"])

DEFAULT_SDUI_SCHEMA = {
  "pageId": "stocks_dashboard",
  "title": "Markets & Stocks SDUI",
  "version": "2.5.0",
  "root": {
    "id": "root-container",
    "type": "container",
    "style": { "padding": 16, "backgroundColor": "#0f172a" },
    "children": [
      {
        "id": "header-banner",
        "type": "header",
        "props": { "title": "📈 Server-Driven Financial Markets", "subtitle": "Dynamic FastAPI & SDUI Schema Engine" }
      },
      {
        "id": "inapp-banner-widget",
        "type": "notification_banner"
      },
      {
        "id": "stocks-grid",
        "type": "container",
        "style": { "marginTop": 16 },
        "children": [
          {
            "id": "stock-nvda",
            "type": "stock_card",
            "props": { "symbol": "NVDA", "company": "NVIDIA Corp.", "price": 721.33, "changePercent": 3.51, "marketCap": "$1.78T" },
            "action": { "type": "SEND_EMAIL", "payload": { "symbol": "NVDA" } }
          },
          {
            "id": "stock-aapl",
            "type": "stock_card",
            "props": { "symbol": "AAPL", "company": "Apple Inc.", "price": 185.4, "changePercent": 1.17, "marketCap": "$2.85T" },
            "action": { "type": "TRIGGER_PUSH_NOTIFICATION", "payload": { "title": "AAPL Alert", "body": "Apple up +1.17%" } }
          }
        ]
      }
    ]
  }
}

@router.get("/schemas/active", response_model=SduiSchemaResponse)
async def get_active_schema(page_id: str = "stocks_dashboard", db: AsyncSession = Depends(get_db)):
    stmt = select(SduiSchema).filter(SduiSchema.page_id == page_id, SduiSchema.is_active == True).order_by(SduiSchema.id.desc())
    result = await db.execute(stmt)
    schema_record = result.scalars().first()

    if not schema_record:
        # Create default record
        schema_record = SduiSchema(
            page_id=page_id,
            version="2.5.0",
            title="Markets & Stocks SDUI",
            schema_payload=DEFAULT_SDUI_SCHEMA,
            is_active=True
        )
        db.add(schema_record)
        await db.commit()
        await db.refresh(schema_record)

    return schema_record

@router.post("/schemas", response_model=SduiSchemaResponse, status_code=status.HTTP_201_CREATED)
async def save_sdui_schema(schema_in: SduiSchemaCreate, db: AsyncSession = Depends(get_db)):
    # Deactivate previous active schemas for page_id
    stmt = select(SduiSchema).filter(SduiSchema.page_id == schema_in.page_id)
    result = await db.execute(stmt)
    existing_schemas = result.scalars().all()
    for s in existing_schemas:
        s.is_active = False

    new_schema = SduiSchema(
        page_id=schema_in.page_id,
        version=schema_in.version,
        title=schema_in.title,
        schema_payload=schema_in.schema_payload,
        is_active=True
    )
    db.add(new_schema)
    await db.commit()
    await db.refresh(new_schema)
    return new_schema

@router.get("/schemas", response_model=List[SduiSchemaResponse])
async def list_all_schemas(db: AsyncSession = Depends(get_db)):
    stmt = select(SduiSchema).order_by(SduiSchema.id.desc())
    result = await db.execute(stmt)
    return result.scalars().all()

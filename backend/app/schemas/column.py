from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class ColumnCreate(BaseModel):
    name: str
    position: int | None = None


class ColumnUpdate(BaseModel):
    name: str | None = None
    position: int | None = None


class ColumnResponse(BaseModel):
    id: UUID
    name: str
    position: int
    board_id: UUID

    model_config = {"from_attributes": True}


class ColumnReorder(BaseModel):
    column_ids: list[UUID]

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.schemas.column import ColumnResponse
from app.schemas.task import TaskResponse


class BoardCreate(BaseModel):
    name: str


class BoardUpdate(BaseModel):
    name: str | None = None


class BoardResponse(BaseModel):
    id: UUID
    name: str
    owner_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BoardWithColumns(BoardResponse):
    columns: list["ColumnWithTasks"] = []


class ColumnWithTasks(ColumnResponse):
    tasks: list[TaskResponse] = []


# resolve forward ref
BoardWithColumns.model_rebuild()

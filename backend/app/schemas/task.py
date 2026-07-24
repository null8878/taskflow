from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    priority: str = "medium"
    labels: list[str] = []
    assignee_id: UUID | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    priority: str | None = None
    labels: list[str] | None = None
    assignee_id: UUID | None = None


class TaskMove(BaseModel):
    column_id: UUID
    position: int


class TaskResponse(BaseModel):
    id: UUID
    title: str
    description: str | None
    position: int
    column_id: UUID
    assignee_id: UUID | None
    created_by: UUID
    created_at: datetime
    updated_at: datetime
    priority: str
    labels: list[str]

    model_config = {"from_attributes": True}

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.board import Board
from app.models.column import Column
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskCreate, TaskMove, TaskResponse, TaskUpdate

router = APIRouter(tags=["tasks"])


async def _get_column_with_board_access(
    column_id: UUID, user: User, db: AsyncSession
) -> tuple[Column, Board]:
    result = await db.execute(select(Column).where(Column.id == column_id))
    column = result.scalar_one_or_none()
    if not column:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Column not found")

    board_result = await db.execute(
        select(Board).where(Board.id == column.board_id, Board.owner_id == user.id)
    )
    board = board_result.scalar_one_or_none()
    if not board:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    return column, board


async def _get_task(task_id: UUID, db: AsyncSession) -> Task:
    result = await db.execute(select(Task).where(Task.id == task_id))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.post("/columns/{column_id}/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    column_id: UUID,
    payload: TaskCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Task:
    column, _ = await _get_column_with_board_access(column_id, current_user, db)

    result = await db.execute(
        select(Task).where(Task.column_id == column_id).order_by(Task.position.desc())
    )
    last = result.scalars().first()
    position = (last.position + 1) if last else 0

    task = Task(
        title=payload.title,
        description=payload.description,
        priority=payload.priority,
        labels=payload.labels,
        assignee_id=payload.assignee_id,
        column_id=column_id,
        created_by=current_user.id,
        position=position,
    )
    db.add(task)
    await db.flush()
    await db.refresh(task)
    return task


@router.get("/tasks/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Task:
    task = await _get_task(task_id, db)
    await _get_column_with_board_access(task.column_id, current_user, db)
    return task


@router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: UUID,
    payload: TaskUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Task:
    task = await _get_task(task_id, db)
    await _get_column_with_board_access(task.column_id, current_user, db)

    if payload.title is not None:
        task.title = payload.title
    if payload.description is not None:
        task.description = payload.description
    if payload.priority is not None:
        task.priority = payload.priority
    if payload.labels is not None:
        task.labels = payload.labels
    if "assignee_id" in payload.model_fields_set:
        task.assignee_id = payload.assignee_id

    await db.flush()
    await db.refresh(task)
    return task


@router.put("/tasks/{task_id}/move", response_model=TaskResponse)
async def move_task(
    task_id: UUID,
    payload: TaskMove,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Task:
    task = await _get_task(task_id, db)
    await _get_column_with_board_access(task.column_id, current_user, db)

    target_result = await db.execute(select(Column).where(Column.id == payload.column_id))
    target_column = target_result.scalar_one_or_none()
    if not target_column:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target column not found")

    await _get_board_for_user(target_column.board_id, current_user, db)

    old_column_id = task.column_id
    task.column_id = payload.column_id
    task.position = payload.position

    await db.flush()
    await db.refresh(task)
    return task


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    task = await _get_task(task_id, db)
    await _get_column_with_board_access(task.column_id, current_user, db)
    await db.delete(task)


async def _get_board_for_user(board_id: UUID, user: User, db: AsyncSession) -> Board:
    result = await db.execute(
        select(Board).where(Board.id == board_id, Board.owner_id == user.id)
    )
    board = result.scalar_one_or_none()
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")
    return board

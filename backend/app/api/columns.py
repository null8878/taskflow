from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.board import Board
from app.models.column import Column
from app.models.user import User
from app.schemas.column import ColumnCreate, ColumnReorder, ColumnResponse, ColumnUpdate

router = APIRouter(tags=["columns"])


async def _get_board_for_user(board_id: UUID, user: User, db: AsyncSession) -> Board:
    result = await db.execute(
        select(Board).where(Board.id == board_id, Board.owner_id == user.id)
    )
    board = result.scalar_one_or_none()
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")
    return board


async def _get_column(column_id: UUID, db: AsyncSession) -> Column:
    result = await db.execute(select(Column).where(Column.id == column_id))
    column = result.scalar_one_or_none()
    if not column:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Column not found")
    return column


@router.post("/boards/{board_id}/columns", response_model=ColumnResponse, status_code=status.HTTP_201_CREATED)
async def create_column(
    board_id: UUID,
    payload: ColumnCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Column:
    await _get_board_for_user(board_id, current_user, db)

    if payload.position is not None:
        position = payload.position
    else:
        result = await db.execute(
            select(Column).where(Column.board_id == board_id).order_by(Column.position.desc())
        )
        last = result.scalars().first()
        position = (last.position + 1) if last else 0

    column = Column(name=payload.name, position=position, board_id=board_id)
    db.add(column)
    await db.flush()
    await db.refresh(column)
    return column


@router.put("/columns/{column_id}", response_model=ColumnResponse)
async def update_column(
    column_id: UUID,
    payload: ColumnUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Column:
    column = await _get_column(column_id, db)
    await _get_board_for_user(column.board_id, current_user, db)

    if payload.name is not None:
        column.name = payload.name
    if payload.position is not None:
        column.position = payload.position
    await db.flush()
    await db.refresh(column)
    return column


@router.delete("/columns/{column_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_column(
    column_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    column = await _get_column(column_id, db)
    await _get_board_for_user(column.board_id, current_user, db)
    await db.delete(column)


@router.put("/boards/{board_id}/columns/reorder", response_model=list[ColumnResponse])
async def reorder_columns(
    board_id: UUID,
    payload: ColumnReorder,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Column]:
    await _get_board_for_user(board_id, current_user, db)

    for index, col_id in enumerate(payload.column_ids):
        result = await db.execute(
            select(Column).where(Column.id == col_id, Column.board_id == board_id)
        )
        column = result.scalar_one_or_none()
        if not column:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Column {col_id} not found on this board")
        column.position = index

    await db.flush()
    result = await db.execute(
        select(Column).where(Column.board_id == board_id).order_by(Column.position)
    )
    return list(result.scalars().all())

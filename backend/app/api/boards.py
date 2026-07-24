from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.board import Board
from app.models.column import Column
from app.models.user import User
from app.schemas.board import BoardCreate, BoardResponse, BoardUpdate, BoardWithColumns

router = APIRouter(prefix="/boards", tags=["boards"])


@router.post("", response_model=BoardResponse, status_code=status.HTTP_201_CREATED)
async def create_board(
    payload: BoardCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Board:
    board = Board(name=payload.name, owner_id=current_user.id)
    db.add(board)
    await db.flush()

    default_columns = [
        Column(name="To Do", position=0, board_id=board.id),
        Column(name="In Progress", position=1, board_id=board.id),
        Column(name="Done", position=2, board_id=board.id),
    ]
    db.add_all(default_columns)
    await db.flush()
    await db.refresh(board)
    return board


@router.get("", response_model=list[BoardResponse])
async def list_boards(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Board]:
    result = await db.execute(
        select(Board).where(Board.owner_id == current_user.id).order_by(Board.updated_at.desc())
    )
    return list(result.scalars().all())


@router.get("/{board_id}", response_model=BoardWithColumns)
async def get_board(
    board_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Board:
    result = await db.execute(
        select(Board)
        .options(selectinload(Board.columns).selectinload(Column.tasks))
        .where(Board.id == board_id, Board.owner_id == current_user.id)
    )
    board = result.scalar_one_or_none()
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")
    return board


@router.put("/{board_id}", response_model=BoardResponse)
async def update_board(
    board_id: UUID,
    payload: BoardUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Board:
    result = await db.execute(
        select(Board).where(Board.id == board_id, Board.owner_id == current_user.id)
    )
    board = result.scalar_one_or_none()
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")

    if payload.name is not None:
        board.name = payload.name
    await db.flush()
    await db.refresh(board)
    return board


@router.delete("/{board_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_board(
    board_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    result = await db.execute(
        select(Board).where(Board.id == board_id, Board.owner_id == current_user.id)
    )
    board = result.scalar_one_or_none()
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")
    await db.delete(board)

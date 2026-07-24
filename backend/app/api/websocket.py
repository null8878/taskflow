import json
from uuid import UUID

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import async_session
from app.models.board import Board
from app.models.user import User

router = APIRouter(tags=["websocket"])


class ConnectionManager:
    def __init__(self) -> None:
        self.active_connections: dict[str, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, board_id: str) -> None:
        await websocket.accept()
        if board_id not in self.active_connections:
            self.active_connections[board_id] = []
        self.active_connections[board_id].append(websocket)

    def disconnect(self, websocket: WebSocket, board_id: str) -> None:
        if board_id in self.active_connections:
            self.active_connections[board_id] = [
                conn for conn in self.active_connections[board_id] if conn != websocket
            ]
            if not self.active_connections[board_id]:
                del self.active_connections[board_id]

    async def broadcast(self, message: dict, board_id: str) -> None:
        if board_id in self.active_connections:
            dead: list[WebSocket] = []
            for connection in self.active_connections[board_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    dead.append(connection)
            for d in dead:
                self.disconnect(d, board_id)


manager = ConnectionManager()


async def _authenticate_ws(token: str) -> UUID | None:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str | None = payload.get("sub")
        if user_id is None:
            return None
        return UUID(user_id)
    except (JWTError, ValueError):
        return None


async def _user_owns_board(user_id: UUID, board_id: UUID) -> bool:
    async with async_session() as db:
        result = await db.execute(
            select(Board).where(Board.id == board_id, Board.owner_id == user_id)
        )
        return result.scalar_one_or_none() is not None


@router.websocket("/ws/{board_id}")
async def websocket_endpoint(websocket: WebSocket, board_id: str) -> None:
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=4001, reason="Missing token")
        return

    user_id = await _authenticate_ws(token)
    if user_id is None:
        await websocket.close(code=4003, reason="Invalid token")
        return

    try:
        board_uuid = UUID(board_id)
    except ValueError:
        await websocket.close(code=4004, reason="Invalid board ID")
        return

    if not await _user_owns_board(user_id, board_uuid):
        await websocket.close(code=4003, reason="Access denied")
        return

    await manager.connect(websocket, board_id)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            await manager.broadcast(message, board_id)
    except WebSocketDisconnect:
        manager.disconnect(websocket, board_id)

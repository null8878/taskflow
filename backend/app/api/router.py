from fastapi import APIRouter

from app.api.auth import router as auth_router
from app.api.boards import router as boards_router
from app.api.columns import router as columns_router
from app.api.tasks import router as tasks_router
from app.api.websocket import router as ws_router

api_router = APIRouter(prefix="/api")
api_router.include_router(auth_router)
api_router.include_router(boards_router)
api_router.include_router(columns_router)
api_router.include_router(tasks_router)
api_router.include_router(ws_router)

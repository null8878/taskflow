<div align="center">

# TaskFlow

**Full-stack project management with real-time collaboration**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat&logo=next.js)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-green?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?style=flat&logo=postgresql)](https://postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-24-blue?style=flat&logo=docker)](https://docker.com)
[![WebSocket](https://img.shields.io/badge/WebSocket-Real--time-purple)](#)

</div>

---

## What is TaskFlow?

A Kanban-style project management app built with modern full-stack architecture. Think Linear/Trello but built from scratch to demonstrate real engineering skills.

**Live features:**
- JWT authentication (register/login)
- Create and manage boards, columns, and tasks
- Drag-and-drop task reordering (same library Linear uses)
- Real-time updates via WebSocket — changes sync across all connected clients
- Priority levels (low/medium/high/urgent) with color-coded badges
- Labels and assignees
- Responsive dark theme UI

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Next.js   │────▶│   FastAPI    │────▶│  PostgreSQL  │
│  Frontend   │     │   Backend    │     │   Database   │
│  Port 3000  │     │  Port 8000   │     │  Port 5432   │
└─────────────┘     └──────┬──────┘     └──────────────┘
                           │
                    ┌──────▼──────┐
                    │  WebSocket  │
                    │  Real-time  │
                    │  Updates    │
                    └─────────────┘
```

### Backend Stack
- **FastAPI** — async Python API with automatic OpenAPI docs
- **SQLAlchemy 2.0** — async ORM with asyncpg driver
- **Alembic** — database migrations
- **JWT Auth** — python-jose + passlib/bcrypt
- **WebSocket** — real-time board synchronization
- **Pydantic** — request/response validation

### Frontend Stack
- **Next.js 14** — App Router, server components
- **TypeScript** — full type safety
- **Tailwind CSS** — utility-first dark theme
- **@hello-pangea/dnd** — drag-and-drop (maintained fork of react-beautiful-dnd)
- **Lucide React** — icon library

## Quick Start

```bash
# Clone
git clone https://github.com/null8878/taskflow.git
cd taskflow

# Start everything
docker compose up --build

# Open
# Frontend: http://localhost:3000
# Backend:  http://localhost:8000/docs
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/auth/me` | Current user |
| POST | `/api/boards` | Create board |
| GET | `/api/boards` | List boards |
| GET | `/api/boards/{id}` | Board with columns + tasks |
| PUT | `/api/boards/{id}` | Update board |
| DELETE | `/api/boards/{id}` | Delete board |
| POST | `/api/boards/{id}/columns` | Add column |
| PUT | `/api/columns/{id}` | Update column |
| DELETE | `/api/columns/{id}` | Delete column |
| PUT | `/api/columns/reorder` | Reorder columns |
| POST | `/api/columns/{id}/tasks` | Create task |
| GET | `/api/tasks/{id}` | Get task |
| PUT | `/api/tasks/{id}` | Update task |
| DELETE | `/api/tasks/{id}` | Delete task |
| PUT | `/api/tasks/{id}/move` | Move task to column/position |
| WS | `/ws/{board_id}` | Real-time board updates |

## Project Structure

```
taskflow/
├── backend/
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── core/         # Config, database, security
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   └── main.py       # FastAPI app
│   ├── alembic/          # DB migrations
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js App Router pages
│   │   ├── components/   # React components
│   │   ├── lib/          # API client, utilities
│   │   └── types/        # TypeScript types
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## Development

```bash
# Backend only
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend only
cd frontend
npm install
npm run dev

# Run tests
cd backend && pytest
cd frontend && npm test
```

## License

MIT

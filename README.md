# Vantage

A web application for generating informative dashboards about GitHub repositories using the GitHub API.

## Tech Stack

### Client
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 (Material 3 style)
- **Testing:** Vitest + React Testing Library

### Server
- **Framework:** FastAPI + Uvicorn
- **Data Modeling:** SQLModel
- **HTTP Client:** `httpx2`
- **Tooling:** `uv`, pytest, Ruff, ty

## Getting Started

### Prerequisites
- Node.js and npm
- Python 3.14+ and [uv](https://docs.astral.sh/uv/)

### Running the Server

```bash
uv --directory server sync
uv --directory server run uvicorn main:app --reload
```

The API will be available at `http://127.0.0.1:8000` (interactive docs at `http://127.0.0.1:8000/docs`).

### Running the Client

```bash
cd client
npm install
npm run dev
```

## Development Commands

### Client (`client/`)
- **Tests:** `npm run test`
- **Lint:** `npm run lint`
- **Typecheck:** `npm run typecheck`
- **Build:** `npm run build`

### Server (`server/`)
- **Tests:** `uv --directory server run pytest`
- **Lint:** `uv --directory server run ruff check .`
- **Format:** `uv --directory server run ruff format .`
- **Typecheck:** `uv --directory server run ty check`

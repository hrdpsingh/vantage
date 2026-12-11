# Vantage
Creates informative repository dashboards with GitHub API

## Organization
```
./client
./client/public
./client/src
./client/src/assets
./client/src/components
./client/src/hooks
./client/src/pages
./client/src/types
./client/src/utils
./client/tests
./server
./server/api
./server/tests
```

## Client

### Commands
- `npm --prefix client run format`
- `npm --prefix client run lint`
- `npm --prefix client run typecheck`
- `npm --prefix client run test -- --run`
- `npx openapi-typescript@latest ../server/openapi.json -o src/types/api.d.ts`

### Stack
- **Framework:** React
- **Testing:** Vitest, React Testing Library
- **Routing:** React Router
- **Styling:** Tailwind
- **Graphs:** Recharts

### Interface
- Follow Material Design 3
- Create light and dark theme
- Define theme variables inside index.css

## Server

### Commands
- `uv --directory server run ruff format`
- `uv --directory server run ruff check`
- `uv --directory server run ty check`
- `uv --directory server run pytest`
- `uv --directory server run export_openapi.py`

### Stack
- **Framework:** FastAPI
- **Testing:** pytest
- **ORM:** SQLAlchemy
- **Driver:** Psycopg

**Note:** Treat `httpx2` as drop-in replacement of `httpx`

## Phases
- **Red:** Write failing tests
- **Green:** Pass failing tests
- **Refactor:** Improve structure, readability, and maintainability
- **Design:** Modify appearance
- **Git:** Stage and commit changes

## Version Control
- Follow Conventional Commits
- Group by type while staging
- Attribute yourself with `--trailer`

## Testing
- Mock rate limited endpoints with factories
- Factories must be type checked

## Forbidden
- Command chaining
- Inline terminal scripts
- Package installation
- Exploration outside specified directories
- Reading environment files
- Checking Git history

## Escalation
Stop and inform in following scenarios:
- Package needed
- Contradictory information
- Unrelated issue spotted
- Uncertain about something
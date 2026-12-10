# Vantage
Creates informative repository dashboards with GitHub API

## Organization
```
./client
./client/public
./client/src
./client/src/assets
./client/src/components
./client/src/pages
./client/src/types
./client/src/utils
./client/tests
./client/tests/mocks
./server
./server/api
./server/tests
./server/tests/mocks
```

## Client

### Commands
- `npm --prefix client run format`
- `npm --prefix client run lint`
- `npm --prefix client run typecheck`
- `npm --prefix client run test -- --run`

### Stack
- **Framework:** React
- **Testing:** Vitest, React Testing Library
- **Routing:** React Router
- **Styling:** Tailwind
- **Graphs:** Recharts

### Interface
- Define theme variables inside index.css
- Follow Material Design 3
- Create light and dark theme

**Note:** Infer server contract from `api.d.ts`

## Server

### Commands
- `uv --directory server run ruff format`
- `uv --directory server run ruff check`
- `uv --directory server run ty check`
- `uv --directory server run pytest`

### Stack
- **Framework:** FastAPI
- **Testing:** pytest
- **ORM:** SQLAlchemy
- **Driver:** Psycopg

**Note:** Treat `httpx2` as drop-in replacement of `httpx`

## Phases
- **Red:** Write failing tests
- **Green:** Pass failing tests
- **Refactor:** Follow Martin Fowler’s catalog
- **Style:** Modify appearance

## Testing
- Mock rate limited endpoints
- Call rate limited endpoints once and redirect output to mocks directory
- Backend dev server is active during client-side red phase
- No test editing during green phase

## Version Control
- Follow Conventional Commits
- Attribute yourself with `--trailer`
- Group by type while staging

## Forbidden
- Command chaining
- Inline terminal scripts
- Package installation
- Reading environment files
- Checking Git history

## Escalation
Stop and inform in following scenarios:
- Package needed
- Contradictory information
- Unrelated issue spotted
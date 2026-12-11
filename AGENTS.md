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
- **Refactor:** Improve structure, readability, and maintainability
- **Style:** Modify appearance

## Version Control
- Follow Conventional Commits
- Attribute yourself with `--trailer`
- Group by type while staging

## Testing
- Mock rate limited endpoints with factories
- Factories must be type checked

## Forbidden
- Command chaining
- Inline terminal scripts
- Exploration outside specified directories
- Package installation
- Reading environment files
- Checking Git history
- Test editing during green phase

## Escalation
Stop and inform in following scenarios:
- Package needed
- Contradictory information
- Unrelated issue spotted
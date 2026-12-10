# Vantage
Creates informative repository dashboards with GitHub API

## Workflow
- **Red Phase:** Write failing tests
- **Green Phase:** Pass failing tests
- **Refactor Phase:**
    - Remove redundancy
    - Reduce complexity
    - Reduce coupling
    - Remove performance bottlenecks
    - Improve documentation

## Structure
```
./client
./client/public
./client/src
./client/src/assets
./client/src/components
./client/src/pages
./client/src/tests
./client/src/tests/mocks
./client/src/types
./client/src/utils
./server
./server/api
./server/tests
./server/tests/mocks
```

## Commands

### Client
- `npm --prefix client run format`
- `npm --prefix client run lint`
- `npm --prefix client run typecheck`
- `npm --prefix client run test`

### Server
- `uv --directory server run ruff format`
- `uv --directory server run ruff check`
- `uv --directory server run ty check`
- `uv --directory server run pytest`

## Stack
- **Client:** Node.js, React, Tailwind, Recharts, Vitest, React Testing Library
- **Server:** FastAPI, PostgreSQL, SQLAlchemy

## Interface
- Define theme variables inside index.css
- Follow Material Design 3

## Testing
- Mock rate limited endpoints
- Call rate limited endpoint once and redirect output to mocks directory
- Backend dev server is active during client-side red phase
- No test editing during green phase

## Version Control
- Follow Conventional Commits
- Do not read old commits
- Add `--trailer` to attribute yourself
- Group by type while staging

## Coding Guidelines
- Descriptive identifier names
- Simple code
- Avoid magic literals

## Command Guidelines
- Explain what it does
- No chaining
- No inline terminal scripts

## Documentation
- TSDoc for client
- Google style docstrings for server
- Explain "why" over "what"

## Forbidden
- Package installation
- Reading environment files
- Exploration outside specified directories

**Note:** httpx2 is drop-in replacement of httpx
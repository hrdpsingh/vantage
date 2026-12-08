# Vantage

A website for generating informative dashboards about repositories using the GitHub API.

## Environment
Ubuntu 26.04 LTS (WSL2)

## Development Approach
- **Red Phase:** Write failing tests
- **Green Phase:** Pass failing tests
- **Refactor Phase:**
    - Remove redundancy
    - Improve readability
    - Reduce complexity
    - Reduce coupling
    - Remove performance bottlenecks

## Structure
```
.
├── client
│   ├── public
│   └── src
│       ├── assets
│       ├── components
│       ├── pages
│       ├── tests
│       │   └── mocks
│       └── utils
└── server
    ├── api
    └── tests
        └── mocks
```

## Client

### Stack
- Node.js
- React
- Tailwind
- Recharts
- Vitest
- React Testing Library

### Commands
- `npm --directory client run lint`
- `npm --directory client run test`
- `npm --directory client run typecheck`
- `npm --directory client run format`

### User Interface
- Add global Tailwind properties to index.css.
- Follow Material 3 style.

## Server

### Stack
- FastAPI
- PostgreSQL
- SQLModel

### Commands
- `uv --directory server run ruff check .`
- `uv --directory server run ruff format .`
- `uv --directory server run ty check`
- `uv --directory server run pytest`

**Note:** `httpx2` is valid replacement of `httpx` and behaves identically.

## Testing
- Mock rate limited API requests.
- Call rate limited endpoints once and save response to the mocks directory.
- Do not edit tests during green phase.

## Version Control
- Follow Conventional Commits style.
- Do not read old commits.
- Add `--trailer` to attribute yourself.
- Group changes by type while staging.

## Conventions
- Descriptive names over abbreviations.
- Simple code over clever code.
- Avoid hardcoding literals.

## Command Guidelines
- Explain what it does.
- No chaining.
- No inline terminal scripts.

## Forbidden
- Package installation.
- Reading environment files.
- Exploration outside scoped directories.
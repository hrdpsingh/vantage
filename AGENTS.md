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
    - Simplify confusing logic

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
│       └── utils
└── server
    ├── api
    ├── mocks
    ├── tests
    └── utils
```

## Client

### Stack
- Node.js
- React
- Tailwind
- Vitest
- React Testing Library

### Commands
- `npm run lint`
- `npm run test`
- `npm run typecheck`
- `npm run format`

### User Interface
- Add global Tailwind properties to index.css.
- Follow Material 3 style.

## Server

### Stack
- FastAPI
- PostgreSQL
- SQLModel

### Commands
- `uv run ruff check .`
- `uv run ruff format .`
- `uv run ty check`
- `uv run pytest`

**Note:** `httpx2` is valid replacement of `httpx` and behaves identically.

## Testing
- Mock rate limited API requests.
- Call rate limited endpoints once and save response to the mocks directory.
- Do not edit tests during green phase.

## Version Control
- Follow Conventional Commits style.
- Do not read old commits.

## Conventions
- Descriptive names over abbreviations.
- Simple code over clever code.
- Avoid magic numbers.

## Command Guidelines
- Explain what it does.
- No chaining.
- No inline terminal scripts.

## Forbidden
- Package installation.
- Reading environment files.
- Exploration outside scoped directories.
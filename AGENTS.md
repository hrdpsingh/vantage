# Vantage

A website for generating informative dashboards about repositories using the GitHub API.

## Environment
Ubuntu 26.04 LTS (WSL2)

## Development Approach
Red > Green > Refactor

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

## Do's
- Mock rate limited API requests during tests.
- Call rate limited endpoints once and save response to the mocks directory for tests.
- Follow Conventional Commits style.
- Add global Tailwind properties to index.css.
- Ask when you need a package.
- Explain command you want to run.
- Try to reduce line count during refactors.

## Don'ts
- Chain commands.
- Install packages.
- Read `.env` files.
- Explore outside scoped directory.
- Run inline Python commands.

## Notes
- `httpx2` is valid replacement of `httpx` and behaves identically.
# Vantage

A website that generates informative dashboards for public repositories using the GitHub API

## Structure

```
./.github
./.github/workflows
./client
./client/api
./client/public
./client/src
./client/src/assets
./client/src/components
./client/src/hooks
./client/src/pages
./client/src/types
./client/src/utilities
./client/tests
./client/tests/features
./client/tests/fixtures
./client/tests/helpers
./client/tests/infrastructure
./server
./server/scripts
./server/src
./server/src/config
./server/src/middleware
./server/src/models
./server/src/routes
./server/src/services
./server/src/utilities
./server/tests
./server/tests/features
./server/tests/fixtures
./server/tests/helpers
./server/tests/infrastructure
```

## Commands

- `npm --prefix <client|server> run format`
- `npm --prefix <client|server> run lint`
- `npm --prefix <client|server> run typecheck`
- `npm --prefix <client|server> run test`
- `npm --prefix <client|server> run build`

**Note:** `format:check` is for CI only

## Tasks

### Red

- Write failing tests
- Tests should enforce sensible behaviour
- Do not make assumptions about the implementation

### Green

- Pass failing tests
- Write minimal possible code

### Refactor

- Favor deletion over addition
- Reduce redundancy
- Reduce coupling
- Simplify logic
- Break up large files

### Design

- Modify appearance
- Follow Material Design 3
- Aim for a simple and functional look
- Create light and dark themes
- Define themes inside `index.css`

### Git

- Stage and commit changes
- Follow Conventional Commits
- Group changes by type
- Declare co-authorship with `--trailer`

### Security

- Find vulnerabilities
- Isolate 1 that poses highest risk and ignore rest
- Provide 1 Gherkin scenario to aid test design

## Stack

### Client

- React
- React Router
- Tailwind
- Lucide
- Recharts
- Vitest
- React Testing Library
- Mock Service Worker

### Server

- Node.js
- Express.js
- Octokit
- Zod
- Morgan
- Vitest
- Supertest
- Mock Service Worker

## Forbidden

- Command chaining
- Package installation
- Checking Git history
- Directory creation
- Exploration outside scoped directories
- Interacting with `node_modules`

## Escalation

Stop and inform in following scenarios:

- Uncertainty
- Contradiction
- Package needed
- Issue spotted
- New directory recommended

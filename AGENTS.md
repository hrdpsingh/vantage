# Vantage

A website that generates informative dashboards for public repositories using the GitHub API

## Structure

```
./.github
./.github/workflows
./client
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
```

## Commands

- Use `--prefix server` and `--prefix client` when needed
- `format:check` is for CI only
- Explain each command you run except the following:
    - `npm run format`
    - `npm run lint`
    - `npm run typecheck`
    - `npm run test`
    - `npm run build`

## Tasks

### Red

- Write failing tests
- Tests must fail for the right reasons

### Green

- Pass failing tests
- Write minimal code to pass tests

### Refactor

Apply following principles:

- DRY
- KISS
- SOLID

### Git

- Stage and commit changes
- Follow Conventional Commits
- Group changes by type
- Declare co-authorship with `--trailer`

### CI

Configure GitHub Actions

### Security

- Find vulnerabilities
- Isolate 1 that poses highest risk and ignore rest
- Provide 1 Gherkin scenario to aid test design

## Stack

### Client

- React
- Tailwind
- Vitest
- React Testing Library

### Server

- Node.js
- Express.js
- Octokit
- Zod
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

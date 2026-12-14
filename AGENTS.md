# Vantage

A website that generates informative dashboards for public repositories using the GitHub API

## Structure

```
./.github
./.github/workflows
./server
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

Explain each command you run except the following:

- `npm --prefix server run format`
- `npm --prefix server run lint`
- `npm --prefix server run typecheck`
- `npm --prefix server run test`
- `npm --prefix server run build`

## Tasks

- **Red:** Write failing tests
- **Green:** Pass failing tests
- **Refactor:** Apply DRY, KISS, and SOLID
- **Audit:** Inspect security, reliability, and performance
- **Git:** Stage and commit changes
- **CI:** Configure GitHub Actions

## Stack

- Node.js
- Express.js
- Octokit
- Vitest
- Supertest
- Mock Service Worker

## Version Control

- Follow Conventional Commits
- Group changes by type
- Use `--trailer` to declare yourself as co-author

## Forbidden

- Command chaining
- Package installation
- Directory creation
- Checking Git history
- Environment probing

## Escalation

Stop and inform in following scenarios:

- Uncertainty
- Contradiction
- Package needed
- Issue spotted
- New directory recommended
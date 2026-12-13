# Vantage

A website that generates informative dashboards for public repositories using the GitHub API

## Structure

```
./server
./server/src
./server/src/api
./server/src/utilities
./server/tests
./server/tests/features
./server/tests/fixtures
```

## Commands

- `npm --prefix server run format`
- `npm --prefix server run lint`
- `npm --prefix server run typecheck`
- `npm --prefix server run test`

## Phases

- **Red:** Write failing tests
- **Green:** Pass failing tests
- **Refactor:** DRY, KISS, SOLID
- **Audit:** Security, reliability, performance
- **Git:** Stage and commit changes

## Stack

- Node.js
- Express.js
- Vitest
- Supertest
- Octokit

## Version Control

- Follow Conventional Commits
- Group changes by type
- Attribute yourself with `--trailer`

## Escalation

Stop and inform in following scenarios:

- Uncertainty
- Contradiction
- Package needed
- Issue spotted
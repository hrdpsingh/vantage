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
- Classify as follows:
  - Critical
  - High
  - Medium
  - Low
- Provide Given-When-Then scenarios to aid test design 

## Stack

- Node.js
- Express.js
- Octokit
- Vitest
- Supertest
- Mock Service Worker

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

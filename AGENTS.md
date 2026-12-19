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

## Coding Conventions

- Make small changes
- Use descriptive names
- Keep it simple

## User Interface

- Follow Material Design
- Aim for a simple and functional look
- Create light theme and dark theme
- Define themes in `index.css`

## Testing

- Tests should enforce sensible behaviour
- Implementation should not influence tests

## Version Control

- Follow Conventional Commits
- Group changes by type
- Declare co-authorship with `--trailer`

## Refactoring

- Trim dispensable code
- Break up large files
- Reduce redundancy
- Reduce coupling

## Forbidden

- Command chaining
- Package installation
- Checking Git history
- Directory creation
- Interacting with `node_modules`

## Escalation

Stop and inform in following scenarios:

- Uncertainty
- Contradiction
- Package needed
- Unrelated flaw spotted

**Bun.js Documentation:** `./backend/node_modules/bun-types/docs`

## Structure

```
./backend
./backend/source
./backend/source/configuration
./backend/source/database
./backend/source/errors
./backend/source/middlewares
./backend/source/modules
./backend/source/modules/authentication
./backend/source/modules/repository
./backend/source/utilities
./backend/tests
./backend/tests/fixtures
./backend/tests/integration
./backend/tests/utilities
./shared
./shared/routes
./shared/types
```

## Commands

```
bun run format
bun run backend:lint
bun run backend:typecheck
bun run backend:test
bun run backend:build
```

## Project Guidelines

### Commit Format

```
<type>: <description>

<body>

Co-authored-by: Claude <noreply@anthropic.com>
```

**Note:** Stay on the main branch

### Conventions

- Use kebab-case for `.ts` files
- Use PascalCase for `.tsx` files

### User Interface

- Base colors should be neutral
- Use shades of blue for accents
- Create light theme and dark theme
- Avoid layer effects

### Testing

- Convert `test.todo` items into failing tests
- Do not assert visual appearance

## Special Instructions

- Keep edits minimal
- Split logic into appropriate directories
- Raise queries in case of uncertainty
- Ask before installing packages

# Project Guidelines

**Bun.js Documentation:** `./backend/node_modules/bun-types/docs`

## Commands

```
bun run format
bun run <frontend|backend>:lint
bun run <frontend|backend>:typecheck
bun run <frontend|backend>:test [FILE]
```

## Commit Format

```
<type>: <description>

<body>

Co-authored-by: Claude <noreply@anthropic.com>
```

**Note:** Stay on the main branch

## Conventions

- Use kebab-case for `.ts` files
- Use PascalCase for `.tsx` files

## Testing

- Convert `test.todo` items into failing tests
- Do not read `source` during red phase
- Do not assert visual appearance

## Special Instructions

- Keep edits minimal
- Ask before installing packages
- Do not check Git history
- Split logic into appropriate directories

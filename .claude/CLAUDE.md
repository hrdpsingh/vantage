# Project Guidelines

**Bun.js Documentation:** `./backend/node_modules/bun-types/docs`

## Commands

```
bun run format
bun run <frontend|backend>:lint
bun run <frontend|backend>:typecheck
bun run <frontend|backend>:test [FILE]
```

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
- Split logic into appropriate directories
- Do not check Git history
- Do not use escape hatches

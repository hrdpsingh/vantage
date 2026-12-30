**Bun.js Documentation:** `./backend/node_modules/bun-types/docs`

## Commands

```
bun run format
bun run backend:lint
bun run backend:typecheck
bun run backend:test [FILE]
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
- Use colorful palette for charts
- Apply subtle rounding to corners
- Create light theme and dark theme
- Avoid layer effects

### Testing

- Convert `test.todo` items into failing tests
- Remove `test.skip` items
- Do not read `source` during red phase
- Do not assert visual appearance

## Special Instructions

- Keep edits minimal
- Raise queries in case of uncertainty
- Ask before installing packages
- Do not check Git history
- Split logic into appropriate directories

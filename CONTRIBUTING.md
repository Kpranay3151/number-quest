# Contributing

1. Create a branch from `main`.
2. Make one focused change and add tests where it makes sense.
3. Run `npm run format`, `npm run build` and `npm test`.
4. Use [Conventional Commits](https://www.conventionalcommits.org/) for messages, such as `fix: reject stale progress writes`.
5. Open a pull request that says what changed and why.

## Code conventions

- Reuse a function before writing one; shared helpers live in `client/src/app/core/utils/`.
- Name functions for what they do (`createQuestion`, `spendCoins`), constants in `UPPER_SNAKE_CASE`.
- Type all data. Shared shapes live in `client/src/app/core/models.ts` and `shared/progress.ts`.
- Delete code that nothing uses.

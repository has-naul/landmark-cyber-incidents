import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default tseslint.config(
  { ignores: ['dist', '.astro', 'playwright-report', 'test-results'] },
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  // The toy database is a small untyped parser. Its behaviour is held by tests instead.
  { files: ['src/lib/toy-sql.ts'], rules: { '@typescript-eslint/ban-ts-comment': 'off' } },
);

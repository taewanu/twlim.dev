import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: {
    singleQuote: true,
    sortImports: true,
  },
  lint: {
    plugins: ['typescript', 'unicorn', 'oxc', 'react', 'jsx-a11y', 'nextjs', 'import'],
    categories: {
      correctness: 'error',
      suspicious: 'error',
      perf: 'warn',
    },
    ignorePatterns: ['.next/', 'next-env.d.ts'],
    options: {
      typeAware: true,
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      'react/rules-of-hooks': 'error',
      'react/unsupported-syntax': 'error',
      'react/react-in-jsx-scope': 'off',
      'react/no-multi-comp': 'error',
      'typescript/ban-ts-comment': 'error',
      'typescript/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      'typescript/consistent-type-imports': 'error',
      'typescript/no-empty-object-type': 'error',
      'typescript/no-explicit-any': 'error',
      'typescript/no-namespace': 'error',
      'typescript/no-non-null-assertion': 'error',
      'typescript/no-require-imports': 'error',
      'typescript/no-unsafe-function-type': 'error',
      'typescript/no-misused-promises': 'error',
      'typescript/no-unsafe-argument': 'error',
      'typescript/no-unsafe-assignment': 'error',
      'typescript/no-unsafe-call': 'error',
      'typescript/no-unsafe-member-access': 'error',
      'typescript/no-unsafe-return': 'error',
      'typescript/only-throw-error': 'error',
      'typescript/prefer-promise-reject-errors': 'error',
      'typescript/require-await': 'error',
      'typescript/restrict-plus-operands': 'error',
      'typescript/switch-exhaustiveness-check': 'error',
      'eslint/curly': ['error', 'all'],
      'eslint/eqeqeq': ['error', 'always', { null: 'ignore' }],
      'eslint/no-array-constructor': 'error',
      'eslint/no-console': 'error',
      'eslint/no-fallthrough': 'error',
      'eslint/no-var': 'error',
      'eslint/prefer-const': 'error',
      'import/no-default-export': 'error',
      'import/no-unassigned-import': ['warn', { allow: ['**/*.css', 'server-only'] }],
      'unicorn/filename-case': ['error', { cases: { kebabCase: true, pascalCase: true } }],
      'unicorn/no-abusive-eslint-disable': 'error',
    },
    overrides: [
      {
        files: [
          '*.config.{ts,mjs}',
          'src/app/**/{page,layout,default,template,loading,error,global-error,not-found}.tsx',
          'src/app/**/{opengraph-image,twitter-image,icon,apple-icon,sitemap,robots,manifest}.{ts,tsx}',
        ],
        rules: {
          'import/no-default-export': 'off',
        },
      },
    ],
  },
  staged: {
    '*': 'vp check --fix',
  },
});

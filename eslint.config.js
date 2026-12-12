import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import tseslint from 'typescript-eslint'

const relativeImport = {
  regex: '^\\.{1,2}(/|$)',
  message: 'Import with @/ (or @data/ for the sample file), not a relative path.',
}

const deepImportInto = (modules) => ({
  regex: `^@/(${modules})/`,
  message: 'Import another module through its index only: @/sessions, @/daily-cap or @/report.',
})

const importOf = (modules) => ({
  regex: `^@/(${modules})(/|$)`,
  message: 'Modules import in one direction: report -> daily-cap -> sessions.',
})

const reactImport = { regex: '^react(-dom)?(/|$)', message: 'Counting logic has no React.' }

const restrictImports = (...patterns) => ['error', { patterns }]

const pureLogic = {
  'no-restricted-globals': ['error', 'Date', 'fetch', 'window', 'document', 'localStorage', 'sessionStorage'],
  'no-restricted-properties': ['error', { object: 'Math', property: 'random' }],
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
}

export default defineConfig([
  globalIgnores(['dist', 'test-results']),
  {
    files: ['**/*.{js,ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    rules: {
      'id-length': ['error', { min: 2 }],
      'func-style': ['error', 'expression'],
      'prefer-arrow-callback': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'e2e/**/*.ts'],
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'no-restricted-imports': restrictImports(relativeImport, deepImportInto('sessions|daily-cap|report')),
      'simple-import-sort/imports': [
        'error',
        { groups: [['^react(-dom)?(/|$)'], ['^@?\\w'], ['^@/', '^@data/'], ['^.+\\.css$']] },
      ],
    },
  },
  {
    files: ['src/sessions/**/*.ts'],
    rules: { ...pureLogic, 'no-restricted-imports': restrictImports(relativeImport, importOf('daily-cap|report'), reactImport) },
  },
  {
    files: ['src/daily-cap/**/*.ts'],
    rules: {
      ...pureLogic,
      'no-restricted-imports': restrictImports(relativeImport, deepImportInto('sessions'), importOf('report'), reactImport),
    },
  },
  {
    files: ['src/report/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': restrictImports(relativeImport, deepImportInto('sessions|daily-cap')) },
  },
])

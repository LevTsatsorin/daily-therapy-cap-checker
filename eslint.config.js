import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

const deepImport = {
  regex: '^\\.{1,2}/(\\.\\./)*(sessions|daily-cap|report)/.',
  message: 'Import a module through its index only.',
}

const importsOnly = (banned) => [
  'error',
  {
    patterns: [
      deepImport,
      { regex: `^(\\.\\./)+(${banned})(/|$)`, message: 'Modules import in one direction: report -> daily-cap -> sessions.' },
      { regex: '^react(-dom)?(/|$)', message: 'Counting logic has no React.' },
    ],
  },
]

const pureLogic = {
  'no-restricted-globals': ['error', 'Date', 'fetch', 'window', 'document', 'localStorage', 'sessionStorage'],
  'no-restricted-properties': ['error', { object: 'Math', property: 'random' }],
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
}

export default defineConfig([
  globalIgnores(['dist']),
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
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [deepImport] }] },
  },
  {
    files: ['src/sessions/**/*.ts'],
    rules: { ...pureLogic, 'no-restricted-imports': importsOnly('daily-cap|report') },
  },
  {
    files: ['src/daily-cap/**/*.ts'],
    rules: { ...pureLogic, 'no-restricted-imports': importsOnly('report') },
  },
])

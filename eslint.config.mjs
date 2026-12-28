import js from '@eslint/js'
import next from '@next/eslint-plugin-next'
import { defineConfig, globalIgnores } from 'eslint/config'
import ts from 'typescript-eslint'

export default defineConfig(
  globalIgnores([
    'brand/**',
    '.next/**',
    'out/**',
    'dist/**',
    'build/**',
    'next-env.d.ts',
    'src/generated/prisma/**',
    'src/components/arc/**',
  ]),
  js.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.ts', '*.config.ts'],
    extends: [ts.configs.recommended, next.configs['core-web-vitals']],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ regex: '(^|/)brand(/|$)', message: '正式应用不得直接导入品牌预览工程。' }],
        },
      ],
    },
  },
  {
    files: ['src/components/ui/3d-card.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
)

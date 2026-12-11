import tseslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import prettierPlugin from 'eslint-plugin-prettier';

export default [
    {
        ignores: ['src/generated/'],
    },
    {
        files: ['**/*.ts'],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                ecmaVersion: 'latest',
                sourceType: 'module',
                project: './tsconfig.json',
            },
        },
        plugins: {
            '@typescript-eslint': tseslint,
            prettier: prettierPlugin,
        },
        rules: {
            '@typescript-eslint/no-unused-vars': [
                'warn',
                { argsIgnorePattern: '^_' },
            ],
            '@typescript-eslint/no-explicit-any': 'off',
            'prefer-const': 'error',
            'no-var': 'error',
            eqeqeq: 'error',
            'prefer-template': 'error',
            'prefer-arrow-callback': 'error',
            'consistent-return': 'error',
            'prettier/prettier': ['error', { endOfLine: 'auto' }],
        },
    },
];

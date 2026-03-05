import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['node_modules', 'dist', 'build', 'webpack.config.js'],
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      // ✅ ОСНОВНЫЕ ПРАВИЛА ДЛЯ ОТСТУПОВ И СТИЛЯ
      'indent': ['error', 2, {
        'SwitchCase': 1, // отступы в switch/case
        'VariableDeclarator': 2, // отступы в объявлениях переменных
        'outerIIFEBody': 1, // отступы в IIFE
        'MemberExpression': 1, // отступы в цепочках вызовов
        'FunctionDeclaration': {
          'parameters': 2,
          'body': 1,
        },
        'FunctionExpression': {
          'parameters': 2,
          'body': 1,
        },
        'CallExpression': {
          'arguments': 2,
        },
        'ArrayExpression': 1,
        'ObjectExpression': 1,
        'ImportDeclaration': 1,
        'flatTernaryExpressions': false,
        'offsetTernaryExpressions': false,
        'ignoreComments': false,
      }],

      'semi': ['error', 'always'],
      'quotes': ['error', 'single'],
      'comma-dangle': ['error', 'always-multiline'],
      'no-multi-spaces': ['error', { 'ignoreEOLComments': false }],
      'no-trailing-spaces': 'error',
      'eol-last': ['error', 'always'],
      'no-multiple-empty-lines': ['error', { 'max': 1, 'maxEOF': 1 }],
      'space-before-function-paren': ['error', {
        'anonymous': 'always',
        'named': 'never',
        'asyncArrow': 'always',
      }],
      'keyword-spacing': ['error', { 'before': true, 'after': true }],
      'space-infix-ops': 'error',
      'arrow-spacing': ['error', { 'before': true, 'after': true }],
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'comma-spacing': ['error', { 'before': false, 'after': true }],

      // Логические правила
      'no-console': 'warn',
      'no-unused-vars': ['warn', {
        'argsIgnorePattern': '^_',
        'varsIgnorePattern': '^_',
      }],
    },
  },
];

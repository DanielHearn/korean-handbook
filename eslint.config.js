const vue = require('eslint-plugin-vue');
const prettierConfig = require('eslint-config-prettier');
const prettierVue = require('eslint-plugin-prettier-vue');
const globals = require('globals');

module.exports = [
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  ...vue.configs['flat/recommended'],
  prettierConfig,
  {
    files: ['**/*.{js,vue}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      'prettier-vue': prettierVue,
    },
    rules: {
      'prettier-vue/prettier': [
        'error',
        {
          trailingComma: 'es5',
          tabWidth: 2,
          semi: true,
          singleQuote: true,
          printWidth: 100,
        },
      ],
    },
  },
];

// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      // TypeScript checks these imports; the rule cannot resolve this app's aliases in Expo lint.
      'import/namespace': 'off',
    },
  },
  {
    ignores: ['dist/*'],
  },
]);

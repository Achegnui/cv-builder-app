// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      // TypeScript checks imports; Expo lint cannot resolve the app's TypeScript aliases.
      'import/namespace': 'off',
      'import/no-unresolved': 'off',
    },
  },
  {
    ignores: ['dist/*'],
  },
]);

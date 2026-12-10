import typescriptRules from "@ethberry/eslint-config/presets/tsx.mjs";
import vitestRules from "@ethberry/eslint-config/tests/vitest.mjs";

export default [
  {
    ignores: ["**/dist"],
  },

  {
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.eslint.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      "import/resolver": {
        typescript: {
          project: ["./tsconfig.eslint.json"],
        },
      },
    },
  },

  ...typescriptRules,
  ...vitestRules,
];

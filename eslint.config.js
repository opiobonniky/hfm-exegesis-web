// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config({ ignores: ["dist/**", "storybook-static/**", "test-results/**", "playwright-report/**"] }, {
  extends: [js.configs.recommended, ...tseslint.configs.recommended],
  files: ["**/*.{ts,tsx}"],
  languageOptions: {
    ecmaVersion: 2020,
    globals: globals.browser,
  },
  plugins: {
    "react-hooks": reactHooks,
    "react-refresh": reactRefresh,
  },
  rules: {
    ...reactHooks.configs.recommended.rules,
    "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    "@typescript-eslint/no-unused-vars": "off",
  },
}, {
  files: ["src/**/*.{ts,tsx}"],
  ignores: ["**/*.test.*", "**/*.stories.*"],
  rules: {
    "no-restricted-syntax": ["error", {
      selector: "JSXOpeningElement[name.name='select']",
      message: "Use the shared searchable Combobox from @/components/ui/combobox.",
    }],
    "no-restricted-imports": ["error", {
      paths: ["@radix-ui/react-select", "@/components/ui/select"],
      patterns: [{ group: ["**/ui/select"], message: "Use the shared searchable Combobox." }],
    }],
  },
}, storybook.configs["flat/recommended"]);

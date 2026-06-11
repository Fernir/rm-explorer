import pluginVue from 'eslint-plugin-vue';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting';

// Линтер настроен только на поиск потенциальных багов (неиспользуемый/мёртвый
// код, дубли, плавающие промисы и т.п.). Форматирование оставлено Prettier —
// все стилистические правила выключает skipFormatting.
export default defineConfigWithVueTs(
   {
      name: 'app/files',
      files: ['**/*.{ts,mts,tsx,vue}'],
   },

   {
      name: 'app/ignores',
      ignores: ['dist/**', 'coverage/**', 'node_modules/**'],
   },

   pluginVue.configs['flat/recommended'],
   vueTsConfigs.recommendedTypeChecked,
   skipFormatting,

   {
      name: 'app/rules',
      rules: {
         // --- Неиспользуемый код ---
         '@typescript-eslint/no-unused-vars': [
            'warn',
            {
               argsIgnorePattern: '^_',
               varsIgnorePattern: '^_',
               caughtErrorsIgnorePattern: '^_',
            },
         ],

         // --- Мёртвый / недостижимый код ---
         'no-unreachable': 'error',
         'no-constant-condition': 'error',
         'no-constant-binary-expression': 'error',
         'no-unused-expressions': 'error',
         '@typescript-eslint/no-unnecessary-condition': 'warn',

         // --- Дубликаты ---
         'no-duplicate-imports': 'error',
         'no-dupe-else-if': 'error',
         'no-self-compare': 'error',

         // --- Прочие частые баги ---
         eqeqeq: ['error', 'smart'],
         'no-implicit-coercion': 'warn',
         '@typescript-eslint/no-floating-promises': 'error',
         '@typescript-eslint/no-misused-promises': 'error',
         '@typescript-eslint/await-thenable': 'error',
      },
   },

   {
      // Тесты: глобалы vitest и допущения для удобства проверок.
      name: 'app/tests',
      files: ['**/*.test.{ts,tsx}', 'src/test/**'],
      rules: {
         '@typescript-eslint/no-unnecessary-condition': 'off',
      },
   },
);

import js from '@eslint/js'
import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'

export default [
  { ignores: ['dist/**', 'public/**'] },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser }
    },
    // keep the rule set the vue-cli 4 / eslint 6 setup enforced:
    // these rules are newer than that setup and would only rename components
    rules: {
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
      'vue/multi-word-component-names': 'off',
      'vue/no-reserved-component-names': 'off'
    }
  },
  {
    // Node runs these; the app in src/ runs in the browser
    files: ['vite.config.js', 'eslint.config.js', 'tests/**'],
    languageOptions: { globals: { ...globals.node } }
  }
]

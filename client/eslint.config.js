import js from '@eslint/js'
import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'

export default [
  {
    ignores: ['dist/', 'coverage/']
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    languageOptions: {
      globals: globals.browser
    },
    rules: {
      // 不強制要求組件命名
      'vue/multi-word-component-names': 'off'
    }
  }
]

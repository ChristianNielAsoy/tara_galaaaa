import { defineBoot } from '#q-app/wrappers'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'

export const i18n = createI18n({
  locale: 'fil',
  fallbackLocale: 'en-US',
  messages,
  legacy: false,
})

export default defineBoot(({ app }) => {
  app.use(i18n)
})

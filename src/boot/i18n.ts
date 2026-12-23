import { defineBoot } from '@quasar/app-vite'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'

const savedLocale =
  typeof localStorage !== 'undefined' ? localStorage.getItem('locale') : null
const startLocale =
  savedLocale === 'fil' || savedLocale === 'en-US' ? savedLocale : 'fil'

export const i18n = createI18n({
  locale: startLocale,
  fallbackLocale: 'en-US',
  messages,
  legacy: false
})

export default defineBoot(({ app }) => {
  app.use(i18n)
})

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './language/es.jsx';
import en from './language/en.jsx';

const resources = {
  es: {
    translation: es
  },
  en: {
    translation: en
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'es', // idioma por defecto
    fallbackLng: 'es', // idioma de respaldo
    interpolation: {
      escapeValue: false // React ya escapa los valores
    },
    react: {
      useSuspense: false // Evita problemas con SSR
    }
  });

export default i18n;

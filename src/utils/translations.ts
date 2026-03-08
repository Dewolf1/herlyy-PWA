export type Language = 'en' | 'hi';

const translations = {
  en: {
    home: 'Home',
    settings: 'Settings',
    profile: 'Profile',
  },
  hi: {
    home: 'होम',
    settings: 'सेटिंग्स',
    profile: 'प्रोफ़ाइल',
  },
};

export function getTranslation(language: Language) {
  return translations[language] || translations.en;
}

export function getLanguageName(language: Language): string {
  switch (language) {
    case 'en': return 'English';
    case 'hi': return 'हिंदी (Hindi)';
    default: return 'English';
  }
}

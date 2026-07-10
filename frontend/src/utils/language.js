export const getLanguageCode = (language = '') => {
  const normalized = language.toLowerCase();
  return normalized.startsWith('en') ? 'en' : 'id';
};

export const getNextLanguage = (language = '') => (getLanguageCode(language) === 'id' ? 'en' : 'id');

export const getLanguageToggleLabel = (language = '') => (getLanguageCode(language) === 'id' ? 'EN' : 'ID');

export const changeToNextLanguage = (i18n) => i18n.changeLanguage(getNextLanguage(i18n.language));

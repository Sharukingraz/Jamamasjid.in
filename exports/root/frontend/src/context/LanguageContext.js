import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || null;
  });
  const [showLanguageModal, setShowLanguageModal] = useState(!language);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
    setShowLanguageModal(false);
  };

  const openLanguageModal = () => {
    setShowLanguageModal(true);
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, showLanguageModal, setShowLanguageModal, openLanguageModal }}>
      {children}
    </LanguageContext.Provider>
  );
};

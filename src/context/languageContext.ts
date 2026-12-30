import { createContext, useContext } from 'react';

export type Locale = 'en' | 'ar';

export interface LanguageContextValue {
  locale: Locale;
  isArabic: boolean;
  toggleLocale: () => void;
  setLocale: (next: Locale) => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}

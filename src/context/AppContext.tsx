import React, { createContext, useContext, useEffect, useState } from 'react';
import { dictionary, type Dictionary, type Language } from '../i18n/dictionary';
import type { ProcessedDocument } from '../utils/documentProcessor';

export type Theme = 'light' | 'dark';
export type PageId =
  | 'landing'
  | 'login'
  | 'dashboard'
  | 'upload'
  | 'study'
  | 'flashcards'
  | 'quiz'
  | 'math'
  | 'code'
  | 'feynman'
  | 'exam'
  | 'dashboard'
  | 'export'
  | 'settings'
  | 'chat'
  | 'planner'
  | 'focus'
  | 'assignments'
  | 'pdf-assistant';

export interface UserProfile {
  name: string;
  email: string;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
  t: Dictionary;
  currentPage: PageId;
  navigate: (page: PageId) => void;
  goBack: () => void;
  user: UserProfile | null;
  loginUser: (user: UserProfile) => void;
  logoutUser: () => void;
  activeDoc: ProcessedDocument | null;
  setActiveDoc: (doc: ProcessedDocument | null) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const [currentPage, setCurrentPage] = useState<PageId>('landing');
  const [activeDoc, setActiveDocState] = useState<ProcessedDocument | null>(() => {
    try {
      const saved = localStorage.getItem('studymate_active_doc');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const setActiveDoc = (doc: ProcessedDocument | null) => {
    setActiveDocState(doc);
    try {
      if (doc) {
        localStorage.setItem('studymate_active_doc', JSON.stringify(doc));
      } else {
        localStorage.removeItem('studymate_active_doc');
      }
    } catch {
      // ignore storage quota errors
    }
  };
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('studymate_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const loginUser = (profile: UserProfile) => {
    setUser(profile);
    try {
      localStorage.setItem('studymate_user', JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  };

  const logoutUser = () => {
    setUser(null);
    try {
      localStorage.removeItem('studymate_user');
    } catch {
      // ignore storage errors
    }
    setCurrentPage('landing');
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'bn' : 'en'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const navigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const goBack = () => navigate(user ? 'dashboard' : 'landing');

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        toggleTheme,
        t: dictionary[lang] as Dictionary,
        currentPage,
        navigate,
        goBack,
        user,
        loginUser,
        logoutUser,
        activeDoc,
        setActiveDoc,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

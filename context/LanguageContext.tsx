import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'pt' | 'en' | 'es' | 'it';

interface Translations {
  [key: string]: {
    pt: string;
    en: string;
    es: string;
    it: string;
  };
}

// Basic dictionary for the app
const dictionary: Translations = {
  // Navigation & Menu
  'Início': { pt: 'Início', en: 'Home', es: 'Inicio', it: 'Inizio' },
  'Atividade': { pt: 'Atividade', en: 'Activity', es: 'Actividad', it: 'Attività' },
  'Metas': { pt: 'Metas', en: 'Goals', es: 'Metas', it: 'Obiettivi' },
  'Menu': { pt: 'Menu', en: 'Menu', es: 'Menú', it: 'Menu' },
  'Configurações': { pt: 'Configurações', en: 'Settings', es: 'Ajustes', it: 'Impostazioni' },
  'Mais opções': { pt: 'Mais opções', en: 'More options', es: 'Más opciones', it: 'Più opzioni' },
  'Bem-vindo,': { pt: 'Bem-vindo,', en: 'Welcome,', es: 'Bienvenido,', it: 'Benvenuto,' },
  'Saldo total': { pt: 'Saldo total', en: 'Total balance', es: 'Saldo total', it: 'Saldo totale' },
  
  // Settings
  'PREFERÊNCIAS': { pt: 'PREFERÊNCIAS', en: 'PREFERENCES', es: 'PREFERENCIAS', it: 'PREFERENZE' },
  'Vibração': { pt: 'Vibração', en: 'Vibration', es: 'Vibración', it: 'Vibrazione' },
  'Idioma': { pt: 'Idioma', en: 'Language', es: 'Idioma', it: 'Lingua' },
  'Moeda': { pt: 'Moeda', en: 'Currency', es: 'Moneda', it: 'Valuta' },
  'SEGURANÇA': { pt: 'SEGURANÇA', en: 'SECURITY', es: 'SEGURIDAD', it: 'SICUREZZA' },
  'Atualizar senha': { pt: 'Atualizar senha', en: 'Update password', es: 'Actualizar contraseña', it: 'Aggiorna password' },
  'Senha para abrir o app': { pt: 'Senha para abrir o app', en: 'Password to open the app', es: 'Contraseña para abrir la app', it: 'Password per aprire l\'app' },
  'Alterar senha de login': { pt: 'Alterar senha de login', en: 'Change login password', es: 'Cambiar contraseña de inicio', it: 'Cambia password di accesso' },
  'Senha que você usa para entrar na conta': { pt: 'Senha que você usa para entrar na conta', en: 'Password used to log in', es: 'Contraseña usada para iniciar sesión', it: 'Password usata per accedere' },
  'Autenticação em duas etapas': { pt: 'Autenticação em duas etapas', en: 'Two-step authentication', es: 'Autenticación en dos pasos', it: 'Autenticazione a due fattori' },
  'Um código a mais ao entrar': { pt: 'Um código a mais ao entrar', en: 'An extra code when logging in', es: 'Un código extra al entrar', it: 'Un codice in più all\'accesso' },
  'CONTA': { pt: 'CONTA', en: 'ACCOUNT', es: 'CUENTA', it: 'ACCOUNT' },
  'Resetar meus dados': { pt: 'Resetar meus dados', en: 'Reset my data', es: 'Restablecer mis datos', it: 'Reimposta i miei dati' },
  'Apaga lançamentos, contas, cartões, categorias, metas e limites. Seu login continua.': { 
    pt: 'Apaga lançamentos, contas, cartões, categorias, metas e limites. Seu login continua.', 
    en: 'Deletes transactions, accounts, cards, categories, goals, and limits. Your login remains.', 
    es: 'Borra transacciones, cuentas, tarjetas, categorías, metas y límites. Su inicio de sesión continúa.', 
    it: 'Elimina transazioni, conti, carte, categorie, obiettivi e limiti. Il tuo login rimane.' 
  },
  'Excluir minha conta': { pt: 'Excluir minha conta', en: 'Delete my account', es: 'Eliminar mi cuenta', it: 'Elimina il mio account' },
  'Remove a conta e tudo que há nela.': { pt: 'Remove a conta e tudo que há nela.', en: 'Removes the account and everything in it.', es: 'Elimina la cuenta y todo lo que hay en ella.', it: 'Rimuove l\'account e tutto ciò che contiene.' },
  
  // Languages
  'Português': { pt: 'Português', en: 'Portuguese', es: 'Portugués', it: 'Portoghese' },
  'Inglês': { pt: 'Inglês', en: 'English', es: 'Inglés', it: 'Inglese' },
  'Espanhol': { pt: 'Espanhol', en: 'Spanish', es: 'Español', it: 'Spagnolo' },
  'Italiano': { pt: 'Italiano', en: 'Italian', es: 'Italiano', it: 'Italiano' },
  
  // Dialog
  'Selecionar Idioma': { pt: 'Selecionar Idioma', en: 'Select Language', es: 'Seleccionar Idioma', it: 'Seleziona Lingua' },
  'Cancelar': { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar', it: 'Annulla' },
  'Remover foto': { pt: 'Remover foto', en: 'Remove photo', es: 'Quitar foto', it: 'Rimuovi foto' },
  'Editar perfil': { pt: 'Editar perfil', en: 'Edit profile', es: 'Editar perfil', it: 'Modifica profilo' },
  'Seu nome': { pt: 'Seu nome', en: 'Your name', es: 'Tu nombre', it: 'Il tuo nome' },
  'Seu telefone / WhatsApp': { pt: 'Seu telefone / WhatsApp', en: 'Your phone / WhatsApp', es: 'Tu teléfono / WhatsApp', it: 'Il tuo telefono / WhatsApp' },
  'Seu email': { pt: 'Seu email', en: 'Your email', es: 'Tu correo electrónico', it: 'La tua email' },
  'SALVAR': { pt: 'SALVAR', en: 'SAVE', es: 'GUARDAR', it: 'SALVA' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'lumina_app_language';

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('pt');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language;
    if (stored && ['pt', 'en', 'es', 'it'].includes(stored)) {
      setLanguageState(stored);
    }
    setIsLoaded(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  };

  const t = (key: string): string => {
    if (dictionary[key] && dictionary[key][language]) {
      return dictionary[key][language];
    }
    return key; // Fallback to key if translation not found
  };

  if (!isLoaded) return null;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
};

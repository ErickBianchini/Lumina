import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Smartphone, 
  Languages, 
  CircleDollarSign,
  Key,
  Lock,
  ShieldCheck,
  RotateCcw,
  Trash2,
  ChevronRight,
  Check,
  X,
  Sparkles
} from 'lucide-react';
import { useLanguage, Language } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { collection, doc, getDocs, writeBatch } from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';
import { db, auth } from '../utils/firebase';
import { defaultCategories, CATEGORIES_STORAGE_KEY } from '../context/CategoryContext';
import ConfirmDialog from './ConfirmDialog';

const Settings = () => {
  const navigate = useNavigate();
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const { language, setLanguage, t } = useLanguage();
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const { geminiModel, setGeminiModel } = useSettings();
  const { user, signOut } = useAuth();
  const { showToast } = useToast();

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const clearUserDataFromFirestoreAndStorage = async (keepDefaultCategories: boolean = true) => {
    const collectionsToClear = [
      'transactions',
      'accounts',
      'creditCards',
      'goals',
      'parcels',
      'categories',
      'settings',
      'tags',
      'chat_messages'
    ];

    const storageKeysToClear = [
      'lumina_finance_transactions_v3',
      'lumina_finance_accounts_v3',
      'lumina_credit_cards_v3',
      'lumina_finance_goals_v3',
      'lumina_parcels_tracker_v3',
      'lumina_categories_v3',
      'lumina_settings_v3',
      'lumina_finance_tags_v3',
      'lumina_chat_messages_v3'
    ];

    const defaultCategoryIds = new Set(defaultCategories.map((c) => c.id));

    if (user) {
      for (const colName of collectionsToClear) {
        try {
          const colPath = `users/${user.uid}/${colName}`;
          const snapshot = await getDocs(collection(db, colPath));

          if (colName === 'categories' && keepDefaultCategories) {
            const batch = writeBatch(db);
            snapshot.docs.forEach((docSnapshot) => {
              if (!defaultCategoryIds.has(docSnapshot.id)) {
                batch.delete(docSnapshot.ref);
              }
            });
            defaultCategories.forEach((cat) => {
              batch.set(doc(db, colPath, cat.id), cat);
            });
            await batch.commit();
          } else if (!snapshot.empty) {
            const batch = writeBatch(db);
            snapshot.docs.forEach((docSnapshot) => {
              batch.delete(docSnapshot.ref);
            });
            await batch.commit();
          }
        } catch (err) {
          console.error(`Error clearing ${colName}:`, err);
        }
      }
    }

    storageKeysToClear.forEach((key) => {
      localStorage.removeItem(key);
      if (user) {
        localStorage.setItem(`${key}_migrated_${user.uid}`, 'true');
      }
    });

    if (keepDefaultCategories) {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(defaultCategories));
      if (user) {
        localStorage.setItem(`${CATEGORIES_STORAGE_KEY}_migrated_${user.uid}`, 'true');
      }
    } else {
      localStorage.removeItem(CATEGORIES_STORAGE_KEY);
    }
  };

  const handleResetData = async () => {
    setIsProcessing(true);
    try {
      await clearUserDataFromFirestoreAndStorage(true);
      showToast(t('Todos os dados foram resetados com sucesso!'), 'success');
      setIsResetModalOpen(false);
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error('Error resetting data:', error);
      showToast(t('Erro ao resetar os dados. Tente novamente.'), 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsProcessing(true);
    try {
      await clearUserDataFromFirestoreAndStorage(false);

      if (auth.currentUser) {
        await deleteUser(auth.currentUser);
      } else {
        await signOut();
      }

      showToast(t('Sua conta foi excluída com sucesso.'), 'success');
      navigate('/login');
    } catch (error: any) {
      console.error('Error deleting account:', error);
      if (error?.code === 'auth/requires-recent-login') {
        showToast(t('Por segurança, faça login novamente para excluir a conta.'), 'error');
      } else {
        await signOut();
        showToast(t('Conta desconectada.'), 'success');
        navigate('/login');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const availableLanguages: { code: Language; label: string }[] = [
    { code: 'pt', label: 'Português' },
    { code: 'en', label: 'Inglês' },
    { code: 'es', label: 'Espanhol' },
    { code: 'it', label: 'Italiano' }
  ];

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark font-sans pb-24">
      <div className="container mx-auto px-4 max-w-lg md:max-w-3xl lg:max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:py-6 sticky top-0 bg-background/80 dark:bg-background-dark/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/menu')} className="p-2 -ml-2 text-text-primary dark:text-text-primary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">{t('Configurações')}</h1>
          </div>
        </div>

        <div className="space-y-6 mt-4">
          {/* Preferences Section */}
          <section>
            <h2 className="text-xs font-bold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wider mb-3 px-2">
              {t('PREFERÊNCIAS')}
            </h2>
            <div className="bg-white dark:bg-white/5 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-white/5">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                  </div>
                  <span className="text-text-primary dark:text-text-primary-dark font-medium">{t('Vibração')}</span>
                </div>
                <button 
                  onClick={() => setVibrationEnabled(!vibrationEnabled)}
                  className={`w-12 h-7 rounded-full relative transition-colors duration-200 ease-in-out ${
                    vibrationEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div 
                    className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-transform duration-200 ease-in-out ${
                      vibrationEnabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <button onClick={() => setIsLanguageModalOpen(true)} className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
                    <Languages className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                  </div>
                  <span className="text-text-primary dark:text-text-primary-dark font-medium">{t('Idioma')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-text-secondary dark:text-text-secondary-dark">{t(availableLanguages.find(l => l.code === language)?.label || 'Português')}</span>
                  <ChevronRight className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                </div>
              </button>

              <button className="w-full flex items-center justify-between p-4 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
                    <CircleDollarSign className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                  </div>
                  <span className="text-text-primary dark:text-text-primary-dark font-medium">{t('Moeda')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-text-secondary dark:text-text-secondary-dark">R$ • BRL</span>
                  <ChevronRight className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                </div>
              </button>
            </div>
          </section>

          {/* AI Settings Section */}
          <section>
            <h2 className="text-xs font-bold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wider mb-3 px-2">
              {t('INTELIGÊNCIA ARTIFICIAL')}
            </h2>
            <div className="bg-white dark:bg-white/5 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-white/5 p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <span className="block text-text-primary dark:text-text-primary-dark font-medium">{t('Modelo do Gemini')}</span>
                    <span className="block text-xs text-text-secondary dark:text-text-secondary-dark mt-1">
                      {t('Selecione o modelo do Gemini usado pela LuminIA no Chat e nas análises automáticas.')}
                    </span>
                  </div>
                </div>

                <div className="flex bg-gray-100 dark:bg-zinc-800 p-1 rounded-xl self-end sm:self-auto shrink-0">
                  <button
                    onClick={() => setGeminiModel('flash')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      geminiModel === 'flash'
                        ? 'bg-white dark:bg-zinc-900 text-text-primary dark:text-text-primary-dark shadow-sm'
                        : 'text-text-secondary dark:text-text-secondary-dark hover:text-text-primary'
                    }`}
                  >
                    Gemini Flash
                  </button>
                  <button
                    onClick={() => setGeminiModel('pro')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      geminiModel === 'pro'
                        ? 'bg-white dark:bg-zinc-900 text-text-primary dark:text-text-primary-dark shadow-sm'
                        : 'text-text-secondary dark:text-text-secondary-dark hover:text-text-primary'
                    }`}
                  >
                    Gemini Pro ✨
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-zinc-800/30 p-3 rounded-xl border border-gray-100/50 dark:border-zinc-800/50 text-xs text-text-secondary dark:text-text-secondary-dark">
                {geminiModel === 'flash' ? (
                  <p>
                    ⚡ <strong>Gemini Flash:</strong> Recomendado para uso diário. Respostas ultra-rápidas, concisas e econômicas para suas dúvidas gerais sobre finanças.
                  </p>
                ) : (
                  <p>
                    🧠 <strong>Gemini Pro:</strong> Recomendado para análises financeiras aprofundadas. Possui raciocínio avançado, melhor compreensão de tendências de mercado e planejamento detalhado de metas.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section>
            <h2 className="text-xs font-bold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wider mb-3 px-2">
              {t('SEGURANÇA')}
            </h2>
            <div className="bg-white dark:bg-white/5 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-white/5">
              <button className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
                    <Key className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                  </div>
                  <div>
                    <span className="block text-text-primary dark:text-text-primary-dark font-medium">{t('Atualizar senha')}</span>
                    <span className="block text-sm text-text-secondary dark:text-text-secondary-dark mt-0.5">{t('Senha para abrir o app')}</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark shrink-0" />
              </button>

              <button className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                  </div>
                  <div>
                    <span className="block text-text-primary dark:text-text-primary-dark font-medium">{t('Alterar senha de login')}</span>
                    <span className="block text-sm text-text-secondary dark:text-text-secondary-dark mt-0.5">{t('Senha que você usa para entrar na conta')}</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark shrink-0" />
              </button>

              <button className="w-full flex items-center justify-between p-4 hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark" />
                  </div>
                  <div>
                    <span className="block text-text-primary dark:text-text-primary-dark font-medium">{t('Autenticação em duas etapas')}</span>
                    <span className="block text-sm text-text-secondary dark:text-text-secondary-dark mt-0.5">{t('Um código a mais ao entrar')}</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark shrink-0" />
              </button>
            </div>
          </section>

          {/* Account Section */}
          <section>
            <h2 className="text-xs font-bold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wider mb-3 px-2">
              {t('CONTA')}
            </h2>
            <div className="bg-white dark:bg-white/5 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-white/5">
              <button 
                onClick={() => setIsResetModalOpen(true)}
                disabled={isProcessing}
                className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 hover:bg-orange-50 dark:hover:bg-orange-950/20 transition-colors text-left disabled:opacity-50"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                    <RotateCcw className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <span className="block text-orange-600 dark:text-orange-400 font-medium">{t('Resetar meus dados')}</span>
                    <span className="block text-sm text-text-secondary dark:text-text-secondary-dark mt-0.5">{t('Apaga lançamentos, contas, cartões, categorias, metas e limites. Seu login continua.')}</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark shrink-0" />
              </button>

              <button 
                onClick={() => setIsDeleteAccountModalOpen(true)}
                disabled={isProcessing}
                className="w-full flex items-center justify-between p-4 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-left disabled:opacity-50"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <span className="block text-red-600 dark:text-red-400 font-medium">{t('Excluir minha conta')}</span>
                    <span className="block text-sm text-text-secondary dark:text-text-secondary-dark mt-0.5">{t('Remove a conta e tudo que há nela.')}</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-text-secondary dark:text-text-secondary-dark shrink-0" />
              </button>
            </div>
          </section>
        </div>
      </div>
      
      {/* Language Modal */}
      {isLanguageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setIsLanguageModalOpen(false)}>
          <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-5 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
                {t('Selecionar Idioma')}
              </h3>
              <button 
                onClick={() => setIsLanguageModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/10 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-2">
              {availableLanguages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code);
                    setIsLanguageModalOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl transition-colors ${
                    language === lang.code 
                      ? 'bg-primary/10 text-primary' 
                      : 'text-text-primary dark:text-text-primary-dark hover:bg-gray-50 dark:hover:bg-white/5'
                  }`}
                >
                  <span className="font-medium text-base">{t(lang.label)}</span>
                  {language === lang.code && <Check className="w-5 h-5" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Reset Modal */}
      <ConfirmDialog
        open={isResetModalOpen}
        onOpenChange={setIsResetModalOpen}
        title={t('Resetar meus dados')}
        description={t('Tem certeza de que deseja apagar todas as suas movimentações, contas, cartões, categorias, metas e parcelamentos? Esta ação não poderá ser desfeita.')}
        confirmText={t('Sim, limpar tudo')}
        cancelText={t('Cancelar')}
        onConfirm={handleResetData}
      />

      {/* Confirm Delete Account Modal */}
      <ConfirmDialog
        open={isDeleteAccountModalOpen}
        onOpenChange={setIsDeleteAccountModalOpen}
        title={t('Excluir minha conta')}
        description={t('Tem certeza de que deseja excluir permanentemente sua conta e todos os dados associados?')}
        confirmText={t('Sim, excluir conta')}
        cancelText={t('Cancelar')}
        onConfirm={handleDeleteAccount}
      />
    </div>
  );
};

export default Settings;

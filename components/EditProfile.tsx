import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';

const EditProfile = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { profileImage, setProfileImage } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic resize/compression could be added here if needed, 
      // but for now we'll just read the Data URL.
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark pb-24 font-sans text-text-primary dark:text-text-primary-dark">
      <div className="container mx-auto px-4 max-w-lg md:max-w-3xl lg:max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:py-6 sticky top-0 bg-background/80 dark:bg-background-dark/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/menu')} className="p-2 -ml-2 text-text-primary dark:text-text-primary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">{t('Editar perfil')}</h1>
          </div>
        </div>

        <div className="flex flex-col items-center mt-8 mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-3xl bg-slate-600 dark:bg-slate-500 flex items-center justify-center shadow-lg overflow-hidden relative">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-4xl font-bold">E</span>
              )}
            </div>
            <button 
              onClick={handleImageClick}
              className="absolute -bottom-1 -right-1 bg-white dark:bg-gray-800 p-1.5 rounded-full shadow-md border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors z-10"
            >
              <ImageIcon className="w-4 h-4 text-text-secondary dark:text-text-secondary-dark" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
          {profileImage && (
            <button 
              onClick={() => setProfileImage(null)}
              className="mt-4 text-sm text-red-500 hover:text-red-600 dark:hover:text-red-400 font-medium transition-colors"
            >
              {t('Remover foto')}
            </button>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm text-text-secondary dark:text-text-secondary-dark mb-2">
              {t('Seu nome')}
            </label>
            <input 
              type="text" 
              defaultValue="Erick"
              className="w-full bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary dark:text-text-primary-dark"
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary dark:text-text-secondary-dark mb-2">
              {t('Seu telefone / WhatsApp')}
            </label>
            <div className="flex bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/50">
              <div className="flex items-center px-4 border-r border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                <span className="mr-2">🇧🇷</span>
                <span className="text-text-primary dark:text-text-primary-dark">+55</span>
                <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
              <input 
                type="tel" 
                placeholder="(00) 00000-0000"
                className="w-full bg-transparent px-4 py-4 focus:outline-none text-text-primary dark:text-text-primary-dark"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-text-secondary dark:text-text-secondary-dark mb-2">
              {t('Seu email')}
            </label>
            <input 
              type="email" 
              value="bianchi03340@gmail.com"
              disabled
              className="w-full bg-gray-100 dark:bg-white/5 border border-transparent rounded-2xl px-4 py-4 text-text-secondary dark:text-text-secondary-dark cursor-not-allowed opacity-70"
            />
          </div>

          <button className="w-full bg-white dark:bg-white text-black font-bold text-sm py-4 rounded-full mt-8 shadow-sm hover:bg-gray-50 transition-colors">
            {t('SALVAR')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Wallet, ShieldCheck, Zap, Cloud } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const { user, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError('Ocorreu um erro ao fazer login. Tente novamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 font-sans">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 dark:bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 dark:bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        {/* Logo Section */}
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-lg shadow-primary/30 flex items-center justify-center bg-white">
            <img 
              src="/logo.png" 
              alt="Lumina Finance Logo" 
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to Wallet icon if logo.png doesn't exist yet
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement?.classList.add('bg-gradient-to-br', 'from-primary', 'to-blue-600');
                const fallback = document.getElementById('logo-fallback');
                if (fallback) fallback.style.display = 'block';
              }}
            />
            <Wallet id="logo-fallback" className="text-white w-10 h-10 hidden" />
          </div>
        </div>

        {/* Main Card with Glassmorphism */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-2xl border border-white/50 dark:border-white/10 rounded-[2rem] p-8 sm:p-10 shadow-2xl">
          
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
              Lumina Finance
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Assuma o controle do seu futuro financeiro com inteligência e simplicidade.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-2xl text-sm animate-in fade-in zoom-in-95 duration-300">
              {error}
            </div>
          )}

          {/* Feature highlights */}
          <div className="space-y-4 mb-10">
            <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center shrink-0">
                <Cloud className="w-4 h-4 text-primary" />
              </div>
              <p>Sincronização em tempo real na nuvem</p>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-primary" />
              </div>
              <p>Segurança e privacidade de ponta</p>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-primary" />
              </div>
              <p>Análises financeiras inteligentes</p>
            </div>
          </div>

          {/* Elegant Google Button */}
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full relative group overflow-hidden py-4 px-6 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-white border border-slate-200 dark:border-white/10 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center gap-3 shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-slate-300 dark:border-white/30 border-t-primary dark:border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-5 h-5 transition-transform group-hover:scale-110 duration-300" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                <span>Entrar com o Google</span>
              </>
            )}
          </button>
        </div>
        
        {/* Footer info */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-500 mt-8">
          Ao entrar, você concorda com nossos Termos de Serviço<br/> e Política de Privacidade.
        </p>
      </div>
    </div>
  );
};

export default Login;

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SignInForm } from './components/SignInForm';
import { SignUpForm } from './components/SignUpForm';
import { Toast } from '../../components/Toast';
import { useAuth } from './hooks/useAuth';

export function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const { loading, toast, setToast, signIn, signUp, signInWithGoogle } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 overflow-hidden transition-colors">
      <div className="max-w-md w-full bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 relative overflow-hidden">
        
        {/* Contenedor con animación de deslizamiento lateral */}
        <div className="relative overflow-hidden w-full">
          <AnimatePresence mode="wait" initial={false}>
            {!isSignUp ? (
              <motion.div
                key="signin"
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="w-full"
              >
                <SignInForm 
                  onSwitchToSignUp={() => setIsSignUp(true)} 
                  onLogin={signIn}
                  loading={loading}
                />
              </motion.div>
            ) : (
              <motion.div
                key="signup"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="w-full"
              >
                <SignUpForm 
                  onSwitchToSignIn={() => setIsSignUp(false)} 
                  onRegister={(email, pass) => signUp(email, pass, () => setIsSignUp(false))}
                  loading={loading}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sección Google OAuth compartida */}
        <div className="mt-6">
          <div className="relative flex py-2 items-center">
            <div className="grow border-t border-gray-200 dark:border-gray-800"></div>
            <span className="shrink mx-4 text-xs uppercase tracking-wider text-gray-400">o continuar con</span>
            <div className="grow border-t border-gray-200 dark:border-gray-800"></div>
          </div>

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full mt-2 flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 text-sm font-medium transition-all shadow-sm cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.15v3.14C3.15 21.32 7.23 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.5-.38-2.24s.13-1.52.38-2.24V6.62H1.15C.42 8.1 0 9.77 0 12s.42 3.9 1.15 5.38l4.12-3.14z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.15 2.68 1.15 6.62l4.12 3.14c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            Google
          </button>
        </div>

        {/* Notificaciones Toast */}
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

      </div>
    </div>
  );
}
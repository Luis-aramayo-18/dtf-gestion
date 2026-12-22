import { useState } from 'react';
import { ActionButton } from '../../../components/ActionButton';
import { Mail, Lock, Printer } from 'lucide-react';

interface SignInFormProps {
  onSwitchToSignUp: () => void;
  onLogin: (email: string, pass: string) => void;
  loading: boolean;
}

export function SignInForm({ onSwitchToSignUp, onLogin, loading }: SignInFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="text-center space-y-2">
        <div className="mx-auto w-14 h-14 bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center">
          <Printer size={28} />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Sistema de Gestión
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Taller de Impresión DTF UV & Textil
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
            Correo electrónico
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Mail size={18} />
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="taller@gestion.com"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
            Contraseña
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Lock size={18} />
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
            />
          </div>
        </div>

        <div className="pt-2">
          <ActionButton
            type="submit"
            disabled={loading}
            className="w-full justify-center py-3 text-sm font-medium shadow-lg shadow-orange-500/20"
          >
            {loading ? 'Iniciando sesión...' : 'Ingresar al Sistema'}
          </ActionButton>
        </div>
      </form>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={onSwitchToSignUp}
          className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
        >
          ¿No tienes cuenta? Regístrate por primera vez
        </button>
      </div>
    </div>
  );
}
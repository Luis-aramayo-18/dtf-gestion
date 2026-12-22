import { Spinner } from './components/Spinner';
import { Printer } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  className?: string;
}

export function LoadingScreen({
  message = 'Cargando sistema...',
  className = '',
}: LoadingScreenProps) {
  return (
    <div
      className={`w-full h-full min-h-60 py-10 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 rounded-xl transition-colors ${className}`}
    >
      <div className="flex flex-col items-center justify-center space-y-6 text-center">
        <div className="relative flex items-center justify-center w-20 h-20">
          <div className="absolute inset-0 flex items-center justify-center">
            <Spinner size="lg" />
          </div>

          <div className="w-12 h-12 bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center shadow-sm z-10">
            <Printer size={24} />
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 tracking-wide">
            {message}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            DTF UV & Textil Management
          </p>
        </div>
      </div>
    </div>
  );
}
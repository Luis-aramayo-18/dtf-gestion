import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-2xl border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 animate-fade-in transition-all max-w-md">
      {/* Icono de estado */}
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
        isSuccess 
          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400' 
          : 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
      }`}>
        {isSuccess ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
      </div>
      
      {/* Mensaje extraído de la respuesta */}
      <div className="text-sm font-medium text-gray-900 dark:text-white pr-4">
        {message}
      </div>

      {/* Botón de cierre manual */}
      <button
        onClick={onClose}
        type="button"
        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer ml-auto"
      >
        <X size={16} />
      </button>
    </div>
  );
}
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  icon?: ReactNode;
  maxWidth?: "md" | "lg";
  contentClassName?: string;
  children: ReactNode;
}

export function Modal({
  isOpen,
  onClose,
  icon,
  maxWidth = "md",
  contentClassName = "",
  children,
}: ModalProps) {
  if (!isOpen) return null;

  const widthClass = maxWidth === "lg" ? "max-w-lg" : "max-w-md";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs overflow-hidden animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 w-full ${widthClass} max-h-[88vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden transition-all duration-200 animate-modal-pop`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fila superior dedicada al botón de cerrar */}
        <div className="shrink-0 flex items-center justify-end p-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Contenido alineado */}
        <div
          className={`flex-1 min-h-0 flex flex-col ${contentClassName}`}
        >
          {icon && (
            <div className="inline-flex p-1.5 mb-3 bg-orange-500/10 text-orange-600 rounded-lg shrink-0">
              {icon}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
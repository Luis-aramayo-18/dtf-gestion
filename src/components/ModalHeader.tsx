import type { ReactNode } from "react";

interface ModalHeaderProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  className?: string;
}

export function ModalHeader({
  title,
  subtitle,
  icon,
  className = "",
}: ModalHeaderProps) {
  return (
    <div
      className={`flex items-center gap-3 ${className}`}
    >
      {icon && (
        <div className="h-9 w-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500 shrink-0">
          {icon}
        </div>
      )}

      <div className="min-w-0">
        <h2 className="text-base font-semibold tracking-tight text-gray-900 dark:text-white leading-tight truncate">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
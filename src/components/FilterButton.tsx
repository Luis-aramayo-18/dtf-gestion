import type { LucideIcon } from 'lucide-react';

interface FilterButtonProps {
  active: boolean;
  onClick: () => void;
  icon: LucideIcon;
  title?: string;
  className?: string;
}

export function FilterButton({
  active,
  onClick,
  icon: Icon,
  title,
  className = '',
}: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center justify-center p-2.5 rounded-xl transition-all cursor-pointer shadow-sm ${
        active
          ? 'bg-orange-600 text-white shadow-orange-600/20'
          : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800'
      } ${className}`}
    >
      <Icon size={18} />
    </button>
  );
}
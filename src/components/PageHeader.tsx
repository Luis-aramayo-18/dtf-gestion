interface PageHeaderProps {
  title: string;
  subtitle: string;
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-1.5 h-10 bg-primary rounded-full shrink-0 shadow-xs shadow-primary/40" />
      
      <div>
        <h1 className="text-2xl font-bold uppercase tracking-wide text-gray-900 dark:text-white leading-tight">
          {title}
        </h1>
        <p className="text-sm font-normal text-gray-500 dark:text-gray-400 mt-0.5">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
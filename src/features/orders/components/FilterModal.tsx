import { useEffect } from "react";
import { X, Calendar, Layers, User } from "lucide-react";

import { SearchInput } from "../../../components/SearchInput";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedService: string;
  onServiceChange: (serviceId: string) => void;
  servicesList: Array<{ id: string; name: string }>;
  startDate: string;
  onStartDateChange: (date: string) => void;
  endDate: string;
  onEndDateChange: (date: string) => void;
  onReset: () => void;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function FilterModal({
  isOpen,
  onClose,
  searchQuery,
  onSearchChange,
  selectedService,
  onServiceChange,
  servicesList,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  onReset,
}: FilterModalProps) {
  const today = getTodayDateString();

  useEffect(() => {
    if (isOpen && !endDate) {
      onEndDateChange(today);
    }
  }, [isOpen, endDate, today, onEndDateChange]);

  if (!isOpen) return null;

  const handleResetClick = () => {
    onReset();
    onEndDateChange(today);
  };

  const hasActiveFilters = Boolean(
  searchQuery.trim() ||
    selectedService ||
    startDate ||
    (endDate && endDate !== today)
);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl overflow-hidden transition-all">
        {/* Cabecera */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Filtrar Pedidos
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg hover:bg-orange-500/10 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cuerpo del Modal */}
        <div className="p-6 space-y-5">
          {/* 1. Buscador por cliente */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
              <User size={14} />
              <span>Cliente</span>
            </label>
            <SearchInput
              value={searchQuery}
              onChange={onSearchChange}
              placeholder="Buscar por cliente..."
              className="w-full"
            />
          </div>

          {/* 2. Selector de Servicio */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
              <Layers size={14} />
              <span>Servicio</span>
            </label>
            <select
              value={selectedService}
              onChange={(e) => onServiceChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm transition-all"
            >
              <option value="">Todos los servicios</option>
              {servicesList.map((service) => (
                <option
                  key={service.id}
                  value={service.id}
                  className="uppercase"
                >
                  {service.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Rango de Fechas */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                <Calendar size={14} />
                <span>Desde</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
                className="w-full px-3.5 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400">
                <Calendar size={14} />
                <span>Hasta</span>
              </label>
              <input
                type="date"
                value={endDate || today}
                onChange={(e) => onEndDateChange(e.target.value)}
                className="w-full px-3.5 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm transition-all"
              />
            </div>
          </div>
        </div>

        {/* Pie del Modal */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={handleResetClick}
            disabled={!hasActiveFilters}
            className={`text-sm font-medium transition-colors ${
              hasActiveFilters
                ? "text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 cursor-pointer"
                : "text-gray-400 dark:text-gray-600 cursor-not-allowed"
            }`}
          >
            Limpiar filtros
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium text-sm rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronDown, RotateCcw, X } from "lucide-react";
import type {
  CashFilters,
  CashMovementType,
  CashPaymentMethod,
} from "../types/cash";

interface CashFiltersBarProps {
  filters: CashFilters;
  onFilterChange: (partial: Partial<CashFilters>) => void;
  onReset: () => void;
}

const TYPE_OPTIONS: { value: "all" | CashMovementType; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "income", label: "Ingresos" },
  { value: "expense", label: "Egresos" },
];

const METHOD_OPTIONS: { value: "all" | CashPaymentMethod; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "cash", label: "Efectivo" },
  { value: "transfer", label: "Transferencia" },
];

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateLabel(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
  });
}

export function CashFiltersBar({
  filters,
  onFilterChange,
  onReset,
}: CashFiltersBarProps) {
  const [dateOpen, setDateOpen] = useState(false);
  const datePopoverRef = useRef<HTMLDivElement>(null);

  const hasDateFilter = filters.startDate !== "" || filters.endDate !== "";
  const hasActiveFilters =
    filters.type !== "all" || filters.paymentMethod !== "all" || hasDateFilter;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        datePopoverRef.current &&
        !datePopoverRef.current.contains(event.target as Node)
      ) {
        setDateOpen(false);
      }
    }
    if (dateOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dateOpen]);

  const applyQuickRange = (preset: "today" | "week" | "month") => {
    const now = new Date();
    const end = toISODate(now);

    if (preset === "today") {
      onFilterChange({ startDate: end, endDate: end });
    } else if (preset === "week") {
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      onFilterChange({ startDate: toISODate(start), endDate: end });
    } else {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      onFilterChange({ startDate: toISODate(start), endDate: end });
    }
    setDateOpen(false);
  };

  const getDateRangeSummary = () => {
    if (filters.startDate && filters.endDate) {
      if (filters.startDate === filters.endDate) {
        return formatDateLabel(filters.startDate);
      }
      return `${formatDateLabel(filters.startDate)} — ${formatDateLabel(filters.endDate)}`;
    }
    if (filters.startDate) return `Desde ${formatDateLabel(filters.startDate)}`;
    if (filters.endDate) return `Hasta ${formatDateLabel(filters.endDate)}`;
    return "Rango de fechas";
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200/90 dark:border-gray-800 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
      <div className="flex flex-wrap items-center gap-3">
        {/* Tipo (Segmented con feedback naranja) */}
        <div className="inline-flex items-center p-0.5 rounded-xl bg-gray-100 dark:bg-gray-950 border border-gray-200/70 dark:border-gray-800">
          {TYPE_OPTIONS.map((opt) => {
            const active = filters.type === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onFilterChange({ type: opt.value })}
                className={`px-3 py-1.5 rounded-[10px] text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-white dark:bg-gray-800 text-orange-600 dark:text-orange-400 shadow-2xs"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="hidden sm:block h-5 w-px bg-gray-200 dark:bg-gray-800" />

        {/* Método de pago (Segmented con feedback naranja) */}
        <div className="inline-flex items-center p-0.5 rounded-xl bg-gray-100 dark:bg-gray-950 border border-gray-200/70 dark:border-gray-800">
          {METHOD_OPTIONS.map((opt) => {
            const active = filters.paymentMethod === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onFilterChange({ paymentMethod: opt.value })}
                className={`px-3 py-1.5 rounded-[10px] text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-white dark:bg-gray-800 text-orange-600 dark:text-orange-400 shadow-2xs"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="hidden md:block h-5 w-px bg-gray-200 dark:bg-gray-800" />

        {/* Selector de fechas con Popover */}
        <div className="relative" ref={datePopoverRef}>
          <div className="inline-flex items-center">
            <button
              type="button"
              onClick={() => setDateOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                hasDateFilter
                  ? "bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400"
                  : "bg-gray-100/80 dark:bg-gray-950 border-gray-200/80 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-700"
              }`}
            >
              <Calendar
                size={13}
                className={
                  hasDateFilter
                    ? "text-orange-500"
                    : "text-gray-400 dark:text-gray-500"
                }
              />
              <span>{getDateRangeSummary()}</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-150 ${
                  dateOpen ? "rotate-180" : ""
                } ${hasDateFilter ? "text-orange-500" : "text-gray-400"}`}
              />
            </button>

            {hasDateFilter && (
              <button
                type="button"
                onClick={() => onFilterChange({ startDate: "", endDate: "" })}
                title="Quitar filtro de fecha"
                className="ml-1 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {dateOpen && (
            <div className="absolute left-0 mt-2 w-72 p-3.5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl z-30 space-y-3">
              {/* Atajos rápidos */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyQuickRange("today")}
                  className="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-500/10 transition-colors cursor-pointer"
                >
                  Hoy
                </button>
                <button
                  type="button"
                  onClick={() => applyQuickRange("week")}
                  className="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-500/10 transition-colors cursor-pointer"
                >
                  7 días
                </button>
                <button
                  type="button"
                  onClick={() => applyQuickRange("month")}
                  className="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-500/10 transition-colors cursor-pointer"
                >
                  Este mes
                </button>
              </div>

              <div className="h-px bg-gray-100 dark:bg-gray-800" />

              {/* Inputs personalizados */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">
                    Desde
                  </label>
                  <input
                    type="date"
                    value={filters.startDate}
                    max={filters.endDate || undefined}
                    onChange={(e) =>
                      onFilterChange({ startDate: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl text-xs bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-orange-500 scheme-light dark:scheme-dark"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">
                    Hasta
                  </label>
                  <input
                    type="date"
                    value={filters.endDate}
                    min={filters.startDate || undefined}
                    onChange={(e) =>
                      onFilterChange({ endDate: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl text-xs bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-orange-500 scheme-light dark:scheme-dark"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Limpiar */}
      <button
        type="button"
        onClick={onReset}
        disabled={!hasActiveFilters}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none"
      >
        <RotateCcw size={13} />
        <span>Limpiar</span>
      </button>
    </div>
  );
}

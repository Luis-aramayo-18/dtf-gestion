import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { useCash } from "./hook/useCash";

import { CashActionsBar } from "./components/CashActionsBar";
import { CashSummaryCards } from "./components/CashSummaryCards";
import { CashTabs, type CashTab } from "./components/CashTabs";
import { CashFiltersBar } from "./components/CashFiltersBar";
import { CashMovementsTable } from "./components/CashMovementsTable";
import { CashClosuresHistory } from "./components/CashClosuresHistory";
import { ExpenseModal } from "./components/ExpenseModal";
import { CashClosureModal } from "./components/CashClosureModal";

import { PageHeader } from "../../components/PageHeader";
import { Toast } from "../../components/Toast";

export function CashPage() {
  const {
    filters,
    updateFilters,
    resetFilters,
    summary,
    movements,
    closures,
    loading,
    submitting,
    error,
    loadingMore,
    pagination,
    createExpense,
    closeCash,
    handleLoadMore,
  } = useCash();

  const [activeTab, setActiveTab] = useState<CashTab>("movements");
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [isClosureOpen, setIsClosureOpen] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  return (
    <div className="space-y-6">
      {/* Encabezado y acciones */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Gestión de Caja"
          subtitle="Controla los movimientos de caja y realiza cierres de manera eficiente"
        />

        <CashActionsBar
          onOpenClosure={() => setIsClosureOpen(true)}
          onOpenExpense={() => setIsExpenseOpen(true)}
          disabled={submitting}
        />
      </div>

      {error && (
        <div className="p-4 rounded-2xl text-xs bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
          {error}
        </div>
      )}

      {/* KPIs */}
      <CashSummaryCards summary={summary} loading={loading} />

      {/* Selector de vista */}
      <CashTabs
        activeTab={activeTab}
        onChange={setActiveTab}
        closuresCount={closures.length}
      />

      <AnimatePresence mode="wait">
        {activeTab === "movements" ? (
          <motion.div
            key="movements"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="space-y-4"
          >
            <CashFiltersBar
              filters={filters}
              onFilterChange={updateFilters}
              onReset={resetFilters}
            />

            <CashMovementsTable
              movements={movements}
              loading={loading}
              loadingMore={loadingMore}
              totalCount={pagination.total}
              hasMore={movements.length < pagination.total}
              onLoadMore={handleLoadMore}
            />
          </motion.div>
        ) : (
          <motion.div
            key="closures"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <CashClosuresHistory closures={closures} loading={loading} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modales */}
      <ExpenseModal
        isOpen={isExpenseOpen}
        submitting={submitting}
        availableCash={summary?.expected_cash ?? 0}
        availableTransfer={summary?.expected_transfer ?? 0}
        onClose={() => setIsExpenseOpen(false)}
        onSubmit={createExpense}
      />

      <CashClosureModal
        isOpen={isClosureOpen}
        summary={summary}
        submitting={submitting}
        onClose={() => setIsClosureOpen(false)}
        onConfirm={closeCash}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

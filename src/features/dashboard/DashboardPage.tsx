import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";

import { PageHeader } from "../../components/PageHeader";

import { LoadingScreen } from "../loading/LoadingScreen"; 

import { useDashboard } from "./hooks/useDashboard";

import { DashboardRangeTabs } from "./components/DashboardRangeTabs";
import { DashboardKpiCards } from "./components/DashboardKpiCards";
import { ServicesBreakdownCard } from "./components/ServicesBreakdownCard";
import { CashFlowChartCard } from "./components/CashFlowChartCard";
import { RecentOrdersCard } from "./components/RecentOrdersCard";
import { CashStatusCard } from "./components/CashStatusCard";

export function DashboardPage() {
  const navigate = useNavigate();
  const { range, setRange, data, loading, error, refresh } = useDashboard();

  const hasInitialData =
    data.services.length > 0 ||
    data.cash_flow.length > 0 ||
    data.recent_orders.length > 0 ||
    data.kpis.orders_total > 0 ||
    data.kpis.income_total > 0;

  if (loading && !hasInitialData) {
    return <LoadingScreen />;
  }

  return (
    <div className="space-y-6">
      {/* Encabezado + selector de rango */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <PageHeader
          title="Panel General"
          subtitle="Resumen financiero y productivo de tu taller de impresión"
        />

        <div className="flex items-center gap-2.5 flex-wrap">
          <DashboardRangeTabs value={range} onChange={setRange} />

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label="Actualizar datos"
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl text-xs bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
          {error}
        </div>
      )}

      {/* KPIs */}
      <DashboardKpiCards kpis={data.kpis} loading={loading} />

      {/* Zona media: gráfico + desglose por servicio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CashFlowChartCard points={data.cash_flow} loading={loading} />
        <ServicesBreakdownCard services={data.services} loading={loading} />
      </div>

      {/* Zona inferior: últimas órdenes + caja actual */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RecentOrdersCard
            orders={data.recent_orders}
            loading={loading}
            onViewAll={() => navigate("/orders")}
          />
        </div>
        <CashStatusCard
          cash={data.current_cash}
          loading={loading}
          onNavigate={navigate}
        />
      </div>
    </div>
  );
}
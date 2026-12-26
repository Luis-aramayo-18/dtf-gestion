import { useState, useEffect, useRef } from "react";
import { useOrders } from "./hooks/useOrders";

import { OrderFilters } from "./components/OrderFilters";
import { OrdersTable } from "./components/OrdersTable";
import { OrderModal } from "./components/OrderModal";
import { FilterModal } from "./components/FilterModal";

import { PageHeader } from "../../components/PageHeader";
import { Toast } from "../../components/Toast";
import { LoadingScreen } from "../../features/loading/LoadingScreen";

export function OrdersPage() {
  const {
    orders,
    clients,
    services,
    loading,
    toast,
    searchQuery,
    selectedService,
    startDate,
    endDate,
    hasMore,
    loadingMore,
    loadingOrders,
    setToast,
    setSearchQuery,
    createOrder,
    updateOrderStatus,
    createClient,
    searchClients,
    setSelectedService,
    setStartDate,
    setEndDate,
    resetFilters,
    markOrderNotified,
    loadMoreOrders,
  } = useOrders();

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const transitionTimerRef = useRef<number | null>(null);

  const filterActive = Boolean(
    searchQuery.trim() || selectedService || startDate || endDate,
  );

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <PageHeader
        title="Gestión de Pedidos"
        subtitle="Controla el flujo de producción del taller en tiempo real"
      />

      {/* Filtros y buscador */}
      <OrderFilters
        filterActive={filterActive}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNewOrder={() => setIsOrderModalOpen(true)}
        onFilterClick={() => setIsFilterModalOpen(true)}
      />

      {/* Tablero Kanban principal */}
      {loading ? (
        <LoadingScreen message="Cargando pedidos..." />
      ) : (
        <OrdersTable
          orders={orders}
          onStatusChange={updateOrderStatus}
          onNotifyOrder={markOrderNotified}
          hasMore={hasMore}
          loadingMore={loadingMore}
          loadingOrders={loadingOrders}
          loadMoreOrders={loadMoreOrders}
        />
      )}

      {/* Modales */}
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        onSubmit={async (orderData) => {
          await createOrder(orderData);
        }}
        onCreateClient={createClient}
        onSearchClient={searchClients}
        clients={clients}
        services={services}
      />

      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedService={selectedService}
        onServiceChange={setSelectedService}
        servicesList={services}
        startDate={startDate}
        onStartDateChange={setStartDate}
        endDate={endDate}
        onEndDateChange={setEndDate}
        onReset={resetFilters}
      />

      {/* Notificaciones */}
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

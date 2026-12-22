import { useState } from "react";

import { useServices } from "./hooks/useServices";
import type { Service, ServiceFormData } from "./types/service.types";

import { ServiceHeader } from "./components/ServiceHeader";
import { ServiceTable } from "./components/ServiceTable";
import { ServiceFormModal } from "./components/ServiceFormModal";

import { LoadingScreen } from "../../features/loading/LoadingScreen";
import { Toast } from "../../components/Toast";

export function ServicesPage() {
  const {
    services,
    loading,
    error: fetchError,
    createService,
    updateService,
    deleteService,
  } = useServices();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState<ServiceFormData>({
    name: "",
    roll_width_cm: 58,
    price_per_unit: "",
    cost_per_unit: "",
  });

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const handleOpenModal = (service: Service | null = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name,
        roll_width_cm: service.roll_width_cm,
        price_per_unit: service.price_per_unit.toString(),
        cost_per_unit: service.cost_per_unit.toString(),
      });
    } else {
      setEditingService(null);
      setFormData({
        name: "",
        roll_width_cm: 58,
        price_per_unit: "",
        cost_per_unit: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    let response;

    if (editingService) {
      response = await updateService(editingService.id, formData);
    } else {
      response = await createService(formData);
    }

    setToast({
      message: response.message,
      type: response.success ? "success" : "error",
    });

    if (response.success) {
      setIsModalOpen(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!window.confirm("¿Estás seguro de eliminar este servicio?")) return;

    const result = await deleteService(id);
    setToast({
      message: result.message,
      type: result.success ? "success" : "error",
    });
  };

  return (
    <div className="space-y-8 relative">
      <ServiceHeader onOpenModal={() => handleOpenModal()} />

      {fetchError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
          {fetchError}
        </div>
      )}

      {loading ? (
        <LoadingScreen message="Cargando servicios..." />
      ) : (
        <ServiceTable
          services={services}
          loading={loading}
          onEdit={handleOpenModal}
          onDelete={handleDeleteService}
        />
      )}

      <ServiceFormModal
        isOpen={isModalOpen}
        editingService={editingService}
        formData={formData}
        onChange={setFormData}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveService}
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

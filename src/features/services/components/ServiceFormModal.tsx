import { Printer, DollarSign } from "lucide-react";
import { Modal } from "../../../components/Modal"; // ajustá la ruta según tu carpeta
import { ModalHeader } from "../../../components/ModalHeader"; // ajustá la ruta según tu carpeta
import { ActionButton } from "../../../components/ActionButton"; // ajustá la ruta según tu carpeta
import type { Service, ServiceFormData } from "../types/service.types";

interface ServiceFormModalProps {
  isOpen: boolean;
  editingService: Service | null;
  formData: ServiceFormData;
  submitting?: boolean;
  onChange: (data: ServiceFormData) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ServiceFormModal({
  isOpen,
  editingService,
  formData,
  submitting = false,
  onChange,
  onClose,
  onSubmit,
}: ServiceFormModalProps) {
  if (!isOpen) return null;

  const title = editingService
    ? "Editar Servicio"
    : "Nuevo Servicio de Impresión";
  const subtitle = editingService
    ? "Actualizá los parámetros y precios del servicio"
    : "Configurá el ancho de bobina y valores por metro";

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="h-full flex flex-col min-h-0">
        {/* HEADER */}
        <div className="pb-4 mx-4 mb-4 border-b border-gray-100 dark:border-gray-800/80 shrink-0">
          <ModalHeader
            title={title}
            subtitle={subtitle}
            icon={<Printer size={18} />}
          />
        </div>

        {/* FORM */}
        <form onSubmit={onSubmit} className="flex flex-col flex-1 min-h-0">
          {/* MAIN */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Nombre del Servicio *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: DTF Textil o DTF UV"
                value={formData.name}
                onChange={(e) => onChange({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-orange-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Ancho de Bobina (cm) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="58"
                  value={formData.roll_width_cm}
                  onChange={(e) =>
                    onChange({
                      ...formData,
                      roll_width_cm: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white tabular-nums focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Costo por Metro ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="4500"
                  value={formData.cost_per_unit}
                  onChange={(e) =>
                    onChange({ ...formData, cost_per_unit: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white tabular-nums focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Precio de Venta por Metro ($) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <DollarSign size={15} />
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="12500"
                  value={formData.price_per_unit}
                  onChange={(e) =>
                    onChange({ ...formData, price_per_unit: e.target.value })
                  }
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white tabular-nums focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="py-4 mx-4 mt-4 border-t border-gray-100 dark:border-gray-800/80 shrink-0">
            <ActionButton
              type="submit"
              disabled={submitting}
              className="w-full justify-center"
            >
              {submitting
                ? "Guardando..."
                : editingService
                  ? "Guardar Cambios"
                  : "Crear Servicio"}
            </ActionButton>
          </div>
        </form>
      </div>
    </Modal>
  );
}
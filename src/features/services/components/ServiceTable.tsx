import {
  Layers,
  Maximize2,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
} from "lucide-react";
import type { Service } from "../types/service.types";

interface ServiceTableProps {
  services: Service[];
  loading: boolean;
  onEdit: (service: Service) => void;
  onDelete: (id: string) => void;
}

export function ServiceTable({
  services,
  onEdit,
  onDelete,
}: ServiceTableProps) {

  if (services.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-500 dark:text-gray-400">
        No hay servicios configurados todavía. ¡Creá el primero!
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden transition-colors">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <th className="py-4 px-6">Servicio</th>
              <th className="py-4 px-6">Ancho de Bobina</th>
              <th className="py-4 px-6">Costo / Metro</th>
              <th className="py-4 px-6">Precio Venta / Metro</th>
              <th className="py-4 px-6">Estado</th>
              <th className="py-4 px-6 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800 text-sm">
            {services.map((service) => (
              <tr
                key={service.id}
                className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <td className="py-4 px-6 font-medium text-gray-900 dark:text-white flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary">
                    <Layers size={20} />
                  </div>
                  <h3 className="uppercase">{service.name}</h3>
                </td>
                <td className="py-4 px-6 text-gray-600 dark:text-gray-300">
                  <span className="inline-flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-lg text-xs font-medium">
                    <Maximize2 size={14} className="text-gray-400" />
                    {service.roll_width_cm} cm
                  </span>
                </td>
                <td className="py-4 px-6 text-gray-600 dark:text-gray-300">
                  ${service.cost_per_unit.toLocaleString("es-AR")}
                </td>
                <td className="py-4 px-6 font-semibold text-primary">
                  ${service.price_per_unit.toLocaleString("es-AR")}
                </td>
                <td className="py-4 px-6">
                  {service.is_active ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium text-xs bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full">
                      <CheckCircle2 size={14} /> Activo
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-gray-400 font-medium text-xs bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full">
                      <XCircle size={14} /> Inactivo
                    </span>
                  )}
                </td>
                <td className="py-4 px-6 text-right space-x-2">
                  <button
                    onClick={() => onEdit(service)}
                    type="button"
                    className="p-2 rounded-lg text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                    title="Editar servicio"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => onDelete(service.id)}
                    type="button"
                    className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    title="Eliminar servicio"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

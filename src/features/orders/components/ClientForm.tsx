import { useState } from "react";
import { ArrowLeft, UserPlus } from "lucide-react";

import type { Client } from "../types/orders";

import { ModalHeader } from "../../../components/ModalHeader";
import { ActionButton } from "../../../components/ActionButton";

interface ClientFormProps {
  onSave: (client: {
    name: string;
    phone: string;
    email: string;
  }) => Promise<any>;
  onSuccess?: (client: Client) => void;
  onBack?: () => void;
}

export function ClientForm({ onSave, onSuccess, onBack }: ClientFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const created = await onSave({ name, phone, email });
    setLoading(false);

    if (created) {
      setName("");
      setPhone("");
      setEmail("");
      onSuccess?.(created);
    }
  };

  return (
    <>
      <div className="pb-4 mx-4 mb-4 border-b border-gray-100 dark:border-gray-800/80 shrink-0">
        <ModalHeader
          title="Crear Orden de Impresión"
          subtitle="Completá los datos del pedido y guardalo para iniciar la producción"
          icon={<UserPlus size={14} />}
        />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        <div className="space-y-4 px-4 pb-4">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-medium text-gray-500 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft size={14} /> Volver al pedido
            </button>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Nombre y Apellido / Taller
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Juan Pérez"
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Teléfono / WhatsApp
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ej: 381 555-1234"
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                Correo electrónico
              </label>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                Opcional
              </span>
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@correo.com"
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <div className="py-4 mx-4 mt-4 border-t border-gray-100 dark:border-gray-800/80 shrink-0">
          <ActionButton
            type="submit"
            disabled={loading}
            className="w-full justify-center"
          >
            {loading ? "Guardando..." : "Registrar Cliente"}
          </ActionButton>
        </div>
      </form>
    </>
  );
}

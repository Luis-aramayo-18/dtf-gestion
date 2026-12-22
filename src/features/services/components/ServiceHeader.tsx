import { Plus } from 'lucide-react';
import { PageHeader } from '../../../components/PageHeader';
import { ActionButton } from '../../../components/ActionButton';

interface ServiceHeaderProps {
  onOpenModal: () => void;
}

export function ServiceHeader({ onOpenModal }: ServiceHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <PageHeader 
        title="Tarifario de Servicios" 
        subtitle="gestioná los precios por metro lineal y anchos de bobina para el cotizador." 
      />

      <ActionButton
        label="Nuevo Servicio"
        onClick={onOpenModal}
        icon={<Plus size={16} />} />
    </div>
  );
}
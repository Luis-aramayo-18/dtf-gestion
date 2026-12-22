import { Plus, Filter } from "lucide-react";

import { SearchInput } from "../../../components/SearchInput";
import { ActionButton } from "../../../components/ActionButton";
import { FilterButton } from "../../../components/FilterButton";

interface OrderFiltersProps {
  filterActive?: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNewOrder: () => void;
  onFilterClick: () => void;
}

export function OrderFilters({
  filterActive = false,
  searchQuery,
  onSearchChange,
  onNewOrder,
  onFilterClick,
}: OrderFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
      {/* Buscador */}
      <SearchInput
        value={searchQuery}
        onChange={onSearchChange}
        placeholder="Buscar por cliente"
      />

      {/* Botón Nuevo Pedido y Filtros */}
      <div className="flex items-center gap-2">
        <FilterButton
          active={filterActive}
          onClick={onFilterClick}
          icon={Filter}
          className="ml-2"
          title="Filtrar pedidos"
        />

        <ActionButton
          onClick={onNewOrder}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-medium text-sm rounded-xl shadow-lg shadow-orange-600/20 transition-all cursor-pointer"
        >
          <Plus size={18} />
          Nuevo Pedido
        </ActionButton>
      </div>
    </div>
  );
}

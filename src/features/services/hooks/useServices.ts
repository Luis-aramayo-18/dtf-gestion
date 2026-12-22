import { useState, useEffect, useCallback } from "react";
import { supabase } from "../../../lib/supabase/supabaseClient";
import type { Service, ServiceFormData } from "../types/service.types";

interface RpcResponse<T = null> {
  success: boolean;
  message: string;
  data?: T;
  error_code?: string;
}

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: rpcError } = await supabase
        .schema("services_rpc")
        .rpc("get_services");

      if (rpcError) throw new Error(rpcError.message);

      const response = data as RpcResponse<Service[]>;

      if (response && response.success) {
        setServices(response.data || []);
      } else {
        setError(response?.message || "Error al obtener el tarifario.");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Error inesperado de conexión.";
      setError(message);
      console.error("Error [fetchServices]:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const createService = async (
    payload: ServiceFormData,
  ): Promise<RpcResponse> => {
    try {
      setError(null);

      const { data, error: rpcError } = await supabase
        .schema("services_rpc")
        .rpc("create_service", {
          p_name: payload.name,
          p_roll_width_cm: Number(payload.roll_width_cm),
          p_price_per_unit: Number(payload.price_per_unit),
          p_cost_per_unit: Number(payload.cost_per_unit),
        });

      if (rpcError) throw new Error(rpcError.message);

      const response = data as RpcResponse;

      if (response.success) {
        await fetchServices();
      }

      return response;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "No se pudo crear el servicio.";
      return { success: false, message };
    }
  };

  const updateService = async (
    serviceId: string,
    payload: ServiceFormData,
  ): Promise<RpcResponse> => {
    try {
      setError(null);

      const { data, error: rpcError } = await supabase
        .schema("services_rpc")
        .rpc("update_service", {
          p_id: serviceId,
          p_name: payload.name,
          p_roll_width_cm: Number(payload.roll_width_cm),
          p_price_per_unit: Number(payload.price_per_unit),
          p_cost_per_unit: Number(payload.cost_per_unit),
        });

      if (rpcError) throw new Error(rpcError.message);

      const response = data as RpcResponse;

      if (response.success) {
        await fetchServices();
      }

      return response;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el servicio.";
      return { success: false, message };
    }
  };

  const deleteService = async (serviceId: string): Promise<RpcResponse> => {
    try {
      setError(null);

      const { data, error: rpcError } = await supabase
        .schema("services_rpc")
        .rpc("delete_service", {
          p_id: serviceId,
        });

      if (rpcError) throw new Error(rpcError.message);

      const response = data as RpcResponse;

      if (response.success) {
        await fetchServices();
      }

      return response;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "No se pudo eliminar el servicio.";
      return { success: false, message };
    }
  };

  return {
    services,
    loading,
    error,
    refetchServices: fetchServices,
    createService,
    updateService,
    deleteService,
  };
}

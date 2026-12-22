import { useState, useEffect, useCallback } from "react";

import { supabase } from "../../../lib/supabase/supabaseClient";
import { extractRpcMessage } from "../../../lib/supabase/rpc";

import { useServices } from "../../services/hooks/useServices";

import { type UpdateOrderStatusPayload } from '../types/orders';

import type {
  Client,
  Order,
  GetOrdersParams,
  RpcResponse,
} from "../types/orders";

export function useOrders() {
  const {
    services: hookServices,
    loading: loadingServices,
    refetchServices,
  } = useServices();

  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Paginación
  const [offset, setOffset] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const limit = 10;

  // Estados de filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const getOrders = useCallback(
    async ({
      clientId = null,
      serviceId = null,
      startDate = null,
      endDate = null,
      search = null,
      limit = 10,
      offset = 0,
    }: GetOrdersParams = {}): Promise<{ orders: Order[]; total: number }> => {
      try {
        setLoadingOrders(true);
        const { data, error } = await supabase
          .schema("orders_rpc")
          .rpc("get_orders", {
            p_client_id: clientId || null,
            p_service_id: serviceId || null,
            p_start_date: startDate || null,
            p_end_date: endDate || null,
            p_search: search?.trim() || null,
            p_limit: limit,
            p_offset: offset,
          });

        if (error) {
          const message = extractRpcMessage(
            error,
            "Error al obtener las órdenes.",
          );
          setToast({ message, type: "error" });
          return { orders: [], total: 0 };
        }

        const response = data as RpcResponse | null;
        if (!response?.success) {
          const message = extractRpcMessage(
            response,
            "No se pudieron cargar las órdenes.",
          );
          setToast({ message, type: "error" });
          return { orders: [], total: 0 };
        }

        const rawList = Array.isArray(response.data?.orders)
          ? response.data.orders
          : [];

        const list: Order[] = rawList.map((row: any) => ({
          ...row,
          meters: Number(row.meters ?? 0),
          discount: Number(row.discount ?? 0),
          total: Number(row.total ?? 0),
        }));

        const total = Number(response.data?.total ?? list.length);

        setOrders(list);
        setTotalOrders(total);
        return { orders: list, total };
      } catch (err: unknown) {
        const message = extractRpcMessage(
          err,
          "Error inesperado al obtener las órdenes.",
        );
        setLoadingOrders(false);
        setToast({ message, type: "error" });
        return { orders: [], total: 0 };
      } finally {
        setLoadingOrders(false);
      }
    },
    [],
  );

  useEffect(() => {
    setLoadingOrders(true);

    const timerId = window.setTimeout(() => {
      getOrders({
        search: searchQuery,
        serviceId: selectedService || null,
        startDate: startDate || null,
        endDate: endDate || null,
        limit,
        offset,
      });
    }, 300);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [
    searchQuery,
    selectedService,
    startDate,
    endDate,
    offset,
    limit,
    getOrders,
  ]);

  const handleSearchChange = (value: string) => {
    setOffset(0);
    setSearchQuery(value);
  };

  const handleServiceChange = (value: string) => {
    setOffset(0);
    setSelectedService(value);
  };

  const handleStartDateChange = (value: string) => {
    setOffset(0);
    setStartDate(value);
  };

  const handleEndDateChange = (value: string) => {
    setOffset(0);
    setEndDate(value);
  };

  const resetFilters = () => {
    setOffset(0);
    setSearchQuery("");
    setSelectedService("");
    setStartDate("");
    setEndDate("");
  };

  const createOrder = async (
    orderData: Partial<Order>,
  ): Promise<RpcResponse> => {
    try {
      if (!orderData.client_id) {
        throw new Error("Debe seleccionar un cliente.");
      }

      if (!orderData.service_id) {
        throw new Error("Debe seleccionar un servicio.");
      }

      if (
        orderData.meters === undefined ||
        Number.isNaN(Number(orderData.meters)) ||
        Number(orderData.meters) <= 0
      ) {
        throw new Error("La cantidad de metros debe ser mayor a 0.");
      }

      if (
        orderData.total === undefined ||
        Number.isNaN(Number(orderData.total)) ||
        Number(orderData.total) < 0
      ) {
        throw new Error("El monto total del pedido no es válido.");
      }

      const safeSubtotal =
        orderData.subtotal !== undefined &&
        !Number.isNaN(Number(orderData.subtotal))
          ? Math.max(0, Number(orderData.subtotal))
          : Number(orderData.total) + Number(orderData.discount ?? 0);

      const safeDiscount = Math.max(0, Number(orderData.discount ?? 0));
      const safeTotal = Math.max(0, Number(orderData.total));
      const safeDeposit = Math.min(
        Math.max(0, Number(orderData.deposit ?? 0)),
        safeTotal,
      );

      const { data, error } = await supabase
        .schema("orders_rpc")
        .rpc("create_order", {
          p_client_id: orderData.client_id,
          p_service_id: orderData.service_id,
          p_meters: Number(orderData.meters),
          p_subtotal: safeSubtotal,
          p_discount: safeDiscount,
          p_total: safeTotal,
          p_deposit: safeDeposit,
          p_payment_method: orderData.payment_method ?? null,
          p_status: orderData.status || "production",
          p_notes: orderData.notes?.trim() || null,
        });

      if (error) {
        const message = extractRpcMessage(
          error,
          "Error al comunicarse con el servidor al crear el pedido.",
        );
        setToast({ message, type: "error" });
        return { success: false, message };
      }

      const response = (data as RpcResponse) || {
        success: false,
        message: "Respuesta vacía del servidor.",
      };

      const message = extractRpcMessage(
        response,
        response.success
          ? "¡Pedido creado con éxito!"
          : "Error al crear pedido.",
      );

      if (response.success) {
        setToast({ message, type: "success" });
        await getOrders({
          search: searchQuery,
          serviceId: selectedService || null,
          startDate: startDate || null,
          endDate: endDate || null,
          limit,
          offset,
        });
      } else {
        setToast({ message, type: "error" });
      }

      return { ...response, message };
    } catch (err: unknown) {
      const message = extractRpcMessage(err, "Error al guardar el pedido.");
      setToast({ message, type: "error" });
      return { success: false, message };
    }
  };

  const updateOrderStatus = async (
    payload: UpdateOrderStatusPayload,
  ): Promise<RpcResponse | boolean> => {
    const { orderId, status, notifyWhatsApp, paymentAmount, paymentMethod } =
      payload;

    try {
      const { data, error } = await supabase
        .schema("orders_rpc")
        .rpc("update_order_status", {
          p_order_id: orderId,
          p_new_status: status,
          p_notify_whatsapp: notifyWhatsApp ?? false,
          p_payment_amount: paymentAmount ?? null,
          p_payment_method: paymentMethod ?? null,
        });

      if (error) {
        const message = extractRpcMessage(
          error,
          "Error al actualizar el estado.",
        );
        setToast({ message, type: "error" });
        return { success: false, message };
      }

      const response = (data ?? { success: true }) as RpcResponse;
      if (response.success) {
        setOrders((prev) =>
          prev.map((o) => {
            if (o.id !== orderId) return o;

            const paidNow =
              status === "delivered" ? Number(paymentAmount ?? 0) : 0;
            const nextDeposit =
              status === "delivered"
                ? Number((Number(o.deposit || 0) + paidNow).toFixed(2))
                : o.deposit;
            const nextBalanceDue =
              status === "delivered"
                ? Math.max(
                    0,
                    Number(
                      (Number(o.total || 0) - Number(nextDeposit || 0)).toFixed(
                        2,
                      ),
                    ),
                  )
                : o.balance_due;

            return {
              ...o,
              status,
              ...(status === "ready" && notifyWhatsApp
                ? { notified_at: new Date().toISOString() }
                : {}),
              ...(status === "delivered"
                ? {
                    deposit: nextDeposit,
                    balance_due: nextBalanceDue,
                    ...(paymentMethod ? { payment_method: paymentMethod } : {}),
                  }
                : {}),
            };
          }),
        );
      } else {
        const message = extractRpcMessage(
          response,
          "Error al actualizar estado.",
        );
        setToast({ message, type: "error" });
      }

      return response;
    } catch (err: unknown) {
      const message = extractRpcMessage(err, "Error al actualizar el estado.");
      setToast({ message, type: "error" });
      return { success: false, message };
    }
  };

  const createClient = async (clientData: {
    name: string;
    phone?: string;
    email?: string;
  }): Promise<Client | null> => {
    try {
      const { data, error } = await supabase
        .schema("orders_rpc")
        .rpc("create_client", {
          p_name: clientData.name,
          p_phone: clientData.phone?.trim() || null,
          p_email: clientData.email?.trim() || null,
        });

      if (error) {
        const rpcErrorMessage = extractRpcMessage(
          error,
          "Error al comunicarse con el servidor al crear el cliente.",
        );
        setToast({ message: rpcErrorMessage, type: "error" });
        return null;
      }

      const response = data as RpcResponse | null;
      const message = extractRpcMessage(
        response,
        response?.success
          ? "¡Cliente creado con éxito!"
          : "No se pudo crear el cliente.",
      );

      if (response?.success && response.data) {
        const createdClient = response.data as Client;
        setClients((prev) => [...prev, createdClient]);
        setToast({ message, type: "success" });
        return createdClient;
      }

      setToast({ message, type: "error" });
      return null;
    } catch (err: unknown) {
      const catchMessage = extractRpcMessage(
        err,
        "Error inesperado al crear el cliente.",
      );
      setToast({ message: catchMessage, type: "error" });
      return null;
    }
  };

  const searchClients = useCallback(
    async (query: string, limit = 20): Promise<Client[]> => {
      try {
        const { data, error } = await supabase
          .schema("orders_rpc")
          .rpc("search_clients", {
            p_query: query.trim() || null,
            p_limit: limit,
          });

        if (error) {
          const message = extractRpcMessage(error, "Error al buscar clientes.");
          setToast({ message, type: "error" });
          return [];
        }

        const response = data as RpcResponse | null;
        if (!response?.success) {
          const message = extractRpcMessage(
            response,
            "No se pudieron obtener los clientes.",
          );
          setToast({ message, type: "error" });
          return [];
        }

        return Array.isArray(response.data) ? (response.data as Client[]) : [];
      } catch (err: unknown) {
        const message = extractRpcMessage(
          err,
          "Error inesperado al buscar clientes.",
        );
        setToast({ message, type: "error" });
        return [];
      }
    },
    [],
  );

  const markOrderNotified = async (orderId: string) => {
    const previousOrders = orders;
    const optimisticNotifiedAt = new Date().toISOString();

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, notified_at: optimisticNotifiedAt } : o,
      ),
    );

    try {
      const { data, error } = await supabase
        .schema("orders_rpc")
        .rpc("mark_order_notified", {
          p_order_id: orderId,
        });

      if (error) {
        setOrders(previousOrders);
        const message = extractRpcMessage(
          error,
          "Error al registrar la notificación.",
        );
        setToast({ message, type: "error" });
        return;
      }

      const response = data as RpcResponse;
      if (response?.success) {
        const serverNotifiedAt =
          (response.data as { notified_at?: string } | undefined)
            ?.notified_at ?? optimisticNotifiedAt;

        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, notified_at: serverNotifiedAt } : o,
          ),
        );
        setToast({
          message: extractRpcMessage(response, "Cliente notificado."),
          type: "success",
        });
      } else {
        setOrders(previousOrders);
        setToast({
          message: extractRpcMessage(
            response,
            "No se pudo marcar como notificado.",
          ),
          type: "error",
        });
      }
    } catch (err: unknown) {
      setOrders(previousOrders);
      setToast({
        message: extractRpcMessage(err, "Error al registrar la notificación."),
        type: "error",
      });
    }
  };

  const refreshData = useCallback(async () => {
    await Promise.all([
      getOrders({
        search: searchQuery,
        serviceId: selectedService || null,
        startDate: startDate || null,
        endDate: endDate || null,
        limit,
        offset,
      }),
      refetchServices(),
    ]);
  }, [
    getOrders,
    refetchServices,
    searchQuery,
    selectedService,
    startDate,
    endDate,
    limit,
    offset,
  ]);

  return {
    orders,
    allOrders: orders,
    clients,
    services: hookServices,
    loading: loadingOrders,
    loadingServices,
    offset,
    limit,
    totalOrders,
    searchQuery,
    selectedService,
    startDate,
    endDate,
    toast,
    setToast,
    setOffset,
    setSearchQuery: handleSearchChange,
    setSelectedService: handleServiceChange,
    setStartDate: handleStartDateChange,
    setEndDate: handleEndDateChange,
    getOrders,
    createOrder,
    updateOrderStatus,
    createClient,
    searchClients,
    refreshData,
    resetFilters,
    markOrderNotified,
  };
}

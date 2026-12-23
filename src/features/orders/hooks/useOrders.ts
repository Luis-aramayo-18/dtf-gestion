import { useState, useEffect, useCallback } from "react";

import { useServices } from "../../services/hooks/useServices";
import {
  createClientRpc,
  createOrderRpc,
  fetchOrdersRpc,
  markOrderNotifiedRpc,
  searchClientsRpc,
  updateOrderStatusRpc,
  type CreateOrderInput,
} from "../services/ordersService";

import type {
  Client,
  GetOrdersParams,
  Order,
  RpcResponse,
  UpdateOrderStatusPayload,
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
  const limit = 60;

  // Estados de filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const currentFilters = useCallback(
    (overrideOffset = offset): GetOrdersParams => ({
      search: searchQuery,
      serviceId: selectedService || null,
      startDate: startDate || null,
      endDate: endDate || null,
      limit,
      offset: overrideOffset,
    }),
    [searchQuery, selectedService, startDate, endDate, limit, offset],
  );

  const getOrders = useCallback(
    async (
      params: GetOrdersParams = {},
    ): Promise<{ orders: Order[]; total: number }> => {
      setLoadingOrders(true);
      try {
        const result = await fetchOrdersRpc(params);

        if (!result.ok) {
          setToast({ message: result.message, type: "error" });
          return { orders: [], total: 0 };
        }

        setOrders(result.orders);
        setTotalOrders(result.total);
        return { orders: result.orders, total: result.total };
      } finally {
        setLoadingOrders(false);
      }
    },
    [],
  );

  useEffect(() => {
    setLoadingOrders(true);

    const timerId = window.setTimeout(() => {
      getOrders(currentFilters());
    }, 300);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [currentFilters, getOrders]);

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
    orderData: CreateOrderInput,
  ): Promise<RpcResponse> => {
    const response = await createOrderRpc(orderData);
    const message = response.message ?? (
      response.success ? "¡Pedido creado con éxito!" : "Error al crear pedido."
    );

    if (response.success) {
      setToast({ message, type: "success" });
      await getOrders(currentFilters());
    } else {
      setToast({ message, type: "error" });
    }

    return { ...response, message };
  };

  const updateOrderStatus = async (
    payload: UpdateOrderStatusPayload,
  ): Promise<RpcResponse> => {
    const { orderId, status, notifyWhatsApp, paymentAmount, paymentMethod } =
      payload;

    const response = await updateOrderStatusRpc(payload);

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
      setToast({
        message: response.message || "Error al actualizar estado.",
        type: "error",
      });
    }

    return response;
  };

  const createClient = async (clientData: {
    name: string;
    phone?: string;
    email?: string;
  }): Promise<Client | null> => {
    const response = await createClientRpc(clientData);
    const message = response.message ?? (
      response.success
        ? "¡Cliente creado con éxito!"
        : "No se pudo crear el cliente."
    );

    if (response.success && response.data) {
      setClients((prev) => [...prev, response.data!]);
      setToast({ message, type: "success" });
      return response.data;
    }

    setToast({ message, type: "error" });
    return null;
  };

  const searchClients = useCallback(
    async (query: string, limitClients = 20): Promise<Client[]> => {
      const response = await searchClientsRpc(query, limitClients);

      if (!response.success) {
        setToast({
          message: response.message || "No se pudieron obtener los clientes.",
          type: "error",
        });
        return [];
      }

      return Array.isArray(response.data) ? response.data : [];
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

    const response = await markOrderNotifiedRpc(orderId);

    if (response.success) {
      const serverNotifiedAt =
        response.data?.notified_at ?? optimisticNotifiedAt;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, notified_at: serverNotifiedAt } : o,
        ),
      );
      setToast({
        message: response.message || "Cliente notificado.",
        type: "success",
      });
    } else {
      setOrders(previousOrders);
      setToast({
        message: response.message || "No se pudo marcar como notificado.",
        type: "error",
      });
    }
  };

  const refreshData = useCallback(async () => {
    await Promise.all([getOrders(currentFilters()), refetchServices()]);
  }, [getOrders, currentFilters, refetchServices]);

  return {
    orders,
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
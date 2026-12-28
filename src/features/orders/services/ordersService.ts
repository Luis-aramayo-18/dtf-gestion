// services/ordersService.ts
import { supabase } from "../../../lib/supabase/supabaseClient";
import { extractRpcMessage } from "../../../lib/supabase/rpc";
import type {
  Client,
  GetOrdersParams,
  Order,
  CreateOrderInput,
  RpcResponse,
  UpdateOrderStatusPayload,
} from "../types/orders";

const ordersRpc = () => supabase.schema("orders_rpc");



export async function fetchOrdersRpc(
  params: GetOrdersParams,
): Promise<{ ok: boolean; message: string; orders: Order[]; total: number }> {
  try {
    const { data, error } = await ordersRpc().rpc("get_orders", {
      p_client_id: params.clientId || null,
      p_service_id: params.serviceId || null,
      p_start_date: params.startDate || null,
      p_end_date: params.endDate || null,
      p_search: params.search?.trim() || null,
      p_limit: params.limit ?? 10,
      p_offset: params.offset ?? 0,
    });

    if (error) {
      return {
        ok: false,
        message: extractRpcMessage(error, "Error al obtener las órdenes."),
        orders: [],
        total: 0,
      };
    }

    const response = data as RpcResponse<{
      orders?: Order[];
      total?: number;
    }> | null;
    if (!response?.success) {
      return {
        ok: false,
        message: extractRpcMessage(
          response,
          "No se pudieron cargar las órdenes.",
        ),
        orders: [],
        total: 0,
      };
    }

    const rawList = Array.isArray(response.data?.orders)
      ? response.data.orders
      : [];
    const orders: Order[] = rawList.map((row) => ({
      ...row,
      meters: Number(row.meters ?? 0),
      discount: Number(row.discount ?? 0),
      total: Number(row.total ?? 0),
    }));

    return {
      ok: true,
      message: "",
      orders,
      total: Number(response.data?.total ?? orders.length),
    };
  } catch (err: unknown) {
    return {
      ok: false,
      message: extractRpcMessage(
        err,
        "Error inesperado al obtener las órdenes.",
      ),
      orders: [],
      total: 0,
    };
  }
}

export async function createOrderRpc(
  orderData: CreateOrderInput,
): Promise<RpcResponse> {
  try {
    if (!orderData.client_id) {
      throw new Error("Debe seleccionar un cliente.");
    }

    const hasItems =
      Array.isArray(orderData.items) && orderData.items.length > 0;
    if (!hasItems && !orderData.service_id) {
      throw new Error("Debe seleccionar al menos un servicio.");
    }

    if (
      orderData.total === undefined ||
      Number.isNaN(Number(orderData.total)) ||
      Number(orderData.total) < 0
    ) {
      throw new Error("El monto total del pedido no es válido.");
    }

    const safeTotal = Math.max(0, Number(orderData.total));
    const safeDiscount = Math.max(0, Number(orderData.discount ?? 0));
    const safeSubtotal =
      orderData.subtotal !== undefined &&
      !Number.isNaN(Number(orderData.subtotal))
        ? Math.max(0, Number(orderData.subtotal))
        : safeTotal + safeDiscount;
    const safeDeposit = Math.min(
      Math.max(0, Number(orderData.deposit ?? 0)),
      safeTotal,
    );

    const normalizedItems = hasItems
      ? orderData.items!.map((item) => {
          const metersNum = Math.max(0, Number(item.meters ?? 0));
          const subtotalNum = Math.max(0, Number(item.subtotal ?? 0));
          const unitPriceNum =
            item.unit_price !== undefined &&
            !Number.isNaN(Number(item.unit_price))
              ? Math.max(0, Number(item.unit_price))
              : metersNum > 0
                ? Number((subtotalNum / metersNum).toFixed(2))
                : 0;

          return {
            service_id: item.service_id,
            meters: metersNum,
            unit_price: unitPriceNum,
            subtotal: subtotalNum,
          };
        })
      : null;

    const firstItem = normalizedItems?.[0];
    const { data, error } = await ordersRpc().rpc("create_order", {
      p_client_id: orderData.client_id,
      p_service_id: firstItem?.service_id ?? orderData.service_id,
      p_meters: Number(firstItem?.meters ?? orderData.meters ?? 0),
      p_subtotal: safeSubtotal,
      p_discount: safeDiscount,
      p_total: safeTotal,
      p_deposit: safeDeposit,
      p_payment_method: orderData.payment_method ?? null,
      p_status: orderData.status || "production",
      p_notes: orderData.notes?.trim() || null,
      p_items: normalizedItems,
    });

    if (error) {
      return {
        success: false,
        message: extractRpcMessage(
          error,
          "Error al comunicarse con el servidor al crear el pedido.",
        ),
      };
    }

    const response = (data as RpcResponse) || {
      success: false,
      message: "Respuesta vacía del servidor.",
    };

    return {
      ...response,
      message: extractRpcMessage(
        response,
        response.success
          ? "¡Pedido creado con éxito!"
          : "Error al crear pedido.",
      ),
    };
  } catch (err: unknown) {
    return {
      success: false,
      message: extractRpcMessage(err, "Error al guardar el pedido."),
    };
  }
}

export async function updateOrderStatusRpc(
  payload: UpdateOrderStatusPayload,
): Promise<RpcResponse> {
  try {
    const { data, error } = await ordersRpc().rpc("update_order_status", {
      p_order_id: payload.orderId,
      p_new_status: payload.status,
      p_notify_whatsapp: payload.notifyWhatsApp ?? false,
      p_payment_amount: payload.paymentAmount ?? null,
      p_payment_method: payload.paymentMethod ?? null,
    });

    if (error) {
      return {
        success: false,
        message: extractRpcMessage(error, "Error al actualizar el estado."),
      };
    }

    return (data ?? { success: true }) as RpcResponse;
  } catch (err: unknown) {
    return {
      success: false,
      message: extractRpcMessage(err, "Error al actualizar el estado."),
    };
  }
}

export async function createClientRpc(clientData: {
  name: string;
  phone?: string;
  email?: string;
}): Promise<RpcResponse<Client>> {
  try {
    const { data, error } = await ordersRpc().rpc("create_client", {
      p_name: clientData.name,
      p_phone: clientData.phone?.trim() || null,
      p_email: clientData.email?.trim() || null,
    });

    if (error) {
      return {
        success: false,
        message: extractRpcMessage(
          error,
          "Error al comunicarse con el servidor al crear el cliente.",
        ),
      };
    }

    const response = (data as RpcResponse<Client>) || {
      success: false,
      message: "No se pudo crear el cliente.",
    };

    return {
      ...response,
      message: extractRpcMessage(
        response,
        response.success
          ? "¡Cliente creado con éxito!"
          : "No se pudo crear el cliente.",
      ),
    };
  } catch (err: unknown) {
    return {
      success: false,
      message: extractRpcMessage(err, "Error inesperado al crear el cliente."),
    };
  }
}

export async function searchClientsRpc(
  query: string,
  limit = 20,
): Promise<RpcResponse<Client[]>> {
  try {
    const { data, error } = await ordersRpc().rpc("search_clients", {
      p_query: query.trim() || null,
      p_limit: limit,
    });

    if (error) {
      return {
        success: false,
        message: extractRpcMessage(error, "Error al buscar clientes."),
      };
    }

    return (
      (data as RpcResponse<Client[]>) || {
        success: false,
        message: "No se pudieron obtener los clientes.",
      }
    );
  } catch (err: unknown) {
    return {
      success: false,
      message: extractRpcMessage(err, "Error inesperado al buscar clientes."),
    };
  }
}

export async function markOrderNotifiedRpc(
  orderId: string,
): Promise<RpcResponse<{ notified_at?: string }>> {
  try {
    const { data, error } = await ordersRpc().rpc("mark_order_notified", {
      p_order_id: orderId,
    });

    if (error) {
      return {
        success: false,
        message: extractRpcMessage(
          error,
          "Error al registrar la notificación.",
        ),
      };
    }

    return (
      (data as RpcResponse<{ notified_at?: string }>) || {
        success: false,
        message: "No se pudo marcar como notificado.",
      }
    );
  } catch (err: unknown) {
    return {
      success: false,
      message: extractRpcMessage(err, "Error al registrar la notificación."),
    };
  }
}

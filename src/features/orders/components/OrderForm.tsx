import { useState, useEffect, useMemo, useRef } from "react";
import {
  UserPlus,
  Check,
  X,
  RotateCcw,
  Tag,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { ORDER_STATUS_OPTIONS, PAYMENT_METHOD_OPTIONS } from "../types/orders";
import type {
  OrderStatus,
  PaymentMethod,
  Client,
  Order,
} from "../types/orders";

import { ModalHeader } from "../../../components/ModalHeader";
import { ActionButton } from "../../../components/ActionButton";
import { SearchInput } from "../../../components/SearchInput";

interface OrderItemDraft {
  rowId: string;
  serviceId: string;
  meters: number;
  metersInput: string;
  manualPrice: number | null;
}

export interface OrderItemPayload {
  service_id: string;
  meters: number;
  unit_price: number;
  subtotal: number;
}

export type OrderFormSubmitPayload = Partial<Order> & {
  items?: OrderItemPayload[];
};

interface OrderFormProps {
  clients: Client[];
  services: any[];
  initialClientId?: string;
  onSubmit: (orderData: OrderFormSubmitPayload) => Promise<void>;
  onOpenClientForm: () => void;
  onSearchClients?: (query: string, limit?: number) => Promise<Client[]>;
}

type DiscountType = "percent" | "amount";

const LABEL_CLASS =
  "block text-xs font-semibold uppercase tracking-wider text-gray-500";

const INPUT_CLASS =
  "w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500";

const LINK_CLASS =
  "text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer";

const ITEM_TRANSITION = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1] as const,
};

function createEmptyItem(defaultServiceId = ""): OrderItemDraft {
  const rowId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  return {
    rowId,
    serviceId: defaultServiceId,
    meters: 1,
    metersInput: "1",
    manualPrice: null,
  };
}

function formatClientLabel(client: Client): string {
  return client.phone ? `${client.name} (${client.phone})` : client.name;
}

function filterClientsLocal(list: Client[], query: string): Client[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (c) =>
      c.name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q),
  );
}

function getUnitPriceForMeters(service: any, meters: number): number {
  if (!service) return 0;
  const tiers = service.service_tiers || [];
  const matchingTier = tiers.find((tier: any) => {
    const overMin = meters >= tier.min_meters;
    const underMax = tier.max_meters === null || meters <= tier.max_meters;
    return overMin && underMax;
  });
  return matchingTier
    ? Number(matchingTier.price_per_unit)
    : Number(service.price_per_unit) || 0;
}

function calculateDiscount(
  basePrice: number,
  enabled: boolean,
  type: DiscountType,
  value: number,
): number {
  if (!enabled || value <= 0 || basePrice <= 0) return 0;
  if (type === "percent") {
    const percent = Math.min(100, Math.max(0, value));
    return Number(((basePrice * percent) / 100).toFixed(2));
  }
  return Math.min(basePrice, Math.max(0, value));
}

export function OrderForm({
  clients,
  services,
  initialClientId = "",
  onSubmit,
  onOpenClientForm,
  onSearchClients,
}: OrderFormProps) {
  const [status, setStatus] = useState<Order["status"]>("production");
  const [clientId, setClientId] = useState(initialClientId);
  const [clientSearch, setClientSearch] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [clientResults, setClientResults] = useState<Client[]>(clients);
  const [isSearchingClients, setIsSearchingClients] = useState(false);
  const skipNextSearchRef = useRef(false);
  const clientBoxRef = useRef<HTMLDivElement>(null);

  const [items, setItems] = useState<OrderItemDraft[]>(() => [
    createEmptyItem(""),
  ]);

  const [manualPrice, setManualPrice] = useState<number | null>(null);
  const [showDiscount, setShowDiscount] = useState(false);
  const [discountType, setDiscountType] = useState<DiscountType>("percent");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [deposit, setDeposit] = useState<number>(0);

  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(
    null,
  );
  const [showDepositCard, setShowDepositCard] = useState<boolean>(
    Boolean(deposit && deposit > 0),
  );

  const handleToggleDeposit = () => {
    if (showDepositCard) {
      setShowDepositCard(false);
      setDeposit(0);
      setPaymentMethod(null);
    } else {
      setShowDepositCard(true);
    }
  };

  useEffect(() => {
    if (!initialClientId) return;
    const found = clients.find((c) => c.id === initialClientId);
    if (!found) return;
    skipNextSearchRef.current = true;
    setClientId(found.id);
    setClientSearch(formatClientLabel(found));
  }, [initialClientId, clients]);

  useEffect(() => {
    if (!clientSearch.trim()) {
      setClientResults(clients);
    }
  }, [clients, clientSearch]);

  useEffect(() => {
    if (!isDropdownOpen) return;

    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    const trimmed = clientSearch.trim();
    if (!trimmed) {
      setClientResults(clients);
      setIsSearchingClients(false);
      return;
    }

    if (!onSearchClients) {
      setClientResults(filterClientsLocal(clients, trimmed));
      setIsSearchingClients(false);
      return;
    }

    let cancelled = false;
    setIsSearchingClients(true);

    const timerId = window.setTimeout(async () => {
      const found = await onSearchClients(trimmed, 20);
      if (!cancelled) {
        setClientResults(found);
        setIsSearchingClients(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [clientSearch, isDropdownOpen, clients, onSearchClients]);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        clientBoxRef.current &&
        !clientBoxRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  const computedItems = useMemo(() => {
    return items.map((item) => {
      const service = services.find((s) => s.id === item.serviceId);
      const safeMeters = Math.max(0, Number(item.meters) || 0);
      const unitPrice = getUnitPriceForMeters(service, safeMeters);
      const autoSubtotal = Number((unitPrice * safeMeters).toFixed(2));
      const subtotal =
        item.manualPrice !== null ? item.manualPrice : autoSubtotal;

      return {
        ...item,
        service,
        unitPrice,
        subtotal,
      };
    });
  }, [items, services]);

  const autoPrice = useMemo(
    () =>
      Number(
        computedItems.reduce((acc, row) => acc + row.subtotal, 0).toFixed(2),
      ),
    [computedItems],
  );

  const totalMeters = useMemo(
    () =>
      Number(
        items.reduce((acc, row) => acc + (Number(row.meters) || 0), 0).toFixed(2),
      ),
    [items],
  );

  const basePrice = manualPrice !== null ? manualPrice : autoPrice;
  const discountAmount = useMemo(
    () =>
      calculateDiscount(basePrice, showDiscount, discountType, discountValue),
    [basePrice, showDiscount, discountType, discountValue],
  );

  const afterDiscount = Math.max(0, basePrice - discountAmount);
  const safeDeposit = Math.min(Math.max(0, deposit), afterDiscount);
  const finalPrice = Math.max(0, afterDiscount - safeDeposit);

  const updateItem = (
    rowId: string,
    patch: Partial<OrderItemDraft> | ((prev: OrderItemDraft) => OrderItemDraft),
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.rowId !== rowId) return item;
        return typeof patch === "function" ? patch(item) : { ...item, ...patch };
      }),
    );
    setManualPrice(null);
  };

  const addItem = () => {
    setItems((prev) => [...prev, createEmptyItem("")]);
    setManualPrice(null);
  };

  const removeItem = (rowId: string) => {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((i) => i.rowId !== rowId) : prev,
    );
    setManualPrice(null);
  };

  const handleSelectClient = (client: Client) => {
    skipNextSearchRef.current = true;
    setClientId(client.id);
    setClientSearch(formatClientLabel(client));
    setIsDropdownOpen(false);
  };

  const handleClearClient = () => {
    skipNextSearchRef.current = true;
    setClientId("");
    setClientSearch("");
    setClientResults(clients);
    setIsDropdownOpen(true);
  };

  const resetForm = () => {
    setStatus("production");
    setClientId("");
    setClientSearch("");
    setClientResults(clients);
    setItems([createEmptyItem("")]);
    setManualPrice(null);
    setShowDiscount(false);
    setDiscountType("percent");
    setDiscountValue(0);
    setDeposit(0);
    setPaymentMethod(null);
    setShowDepositCard(false);
    setNotes("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payloadItems: OrderItemPayload[] = computedItems.map((row) => {
      const metersNum = Number(row.meters) || 0;
      const subtotalNum = Number(row.subtotal) || 0;
      const unitPriceNum =
        row.unitPrice > 0
          ? row.unitPrice
          : metersNum > 0
            ? Number((subtotalNum / metersNum).toFixed(2))
            : 0;

      return {
        service_id: row.serviceId,
        meters: metersNum,
        unit_price: unitPriceNum,
        subtotal: subtotalNum,
      };
    });

    const primaryItem = payloadItems[0];

    await onSubmit({
      client_id: clientId,
      service_id: primaryItem?.service_id,
      meters: totalMeters,
      items: payloadItems,
      subtotal: basePrice,
      discount: discountAmount,
      total: afterDiscount,
      deposit: safeDeposit,
      payment_method: paymentMethod,
      status,
      notes,
    });

    setLoading(false);
    resetForm();
  };

  return (
    <>
      {/* HEADER */}
      <div className="pb-4 mx-4 mb-4 border-b border-gray-100 dark:border-gray-800/80 shrink-0">
        <ModalHeader
          title="Crear Orden de Impresión"
          subtitle="Completá los datos del pedido y guardalo para iniciar la producción"
          icon={<ShoppingCart size={14} />}
        />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        <div className="space-y-4 h-[60vh] max-h-135 overflow-y-auto subtle-scroll px-4 pb-4">
          {/* Cliente */}
          <div ref={clientBoxRef} className="relative">
            <div className="flex items-center justify-between mb-1.5">
              <label className={LABEL_CLASS}>Cliente</label>
              <button
                type="button"
                onClick={onOpenClientForm}
                className={LINK_CLASS}
              >
                <UserPlus size={14} /> Crear nuevo cliente
              </button>
            </div>

            <input
              type="text"
              tabIndex={-1}
              required
              value={clientId}
              onChange={() => {}}
              aria-hidden="true"
              className="sr-only"
            />

            <div className="relative flex items-center">
              <SearchInput
                value={clientSearch}
                onChange={(val) => {
                  setClientSearch(val);
                  setClientId("");
                  setIsDropdownOpen(true);
                }}
                placeholder="Buscar cliente por nombre, teléfono o email..."
                className="w-full"
              />
              {clientSearch && (
                <button
                  type="button"
                  onClick={handleClearClient}
                  title="Limpiar selección"
                  className="absolute right-3 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {isDropdownOpen && (
              <div className="absolute z-20 mt-1.5 w-full max-h-48 overflow-y-auto subtle-scroll bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl divide-y divide-gray-100 dark:divide-gray-700/60">
                {isSearchingClients ? (
                  <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                    Buscando clientes...
                  </div>
                ) : clientResults.length > 0 ? (
                  clientResults.map((c) => {
                    const isSelected = c.id === clientId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleSelectClient(c)}
                        className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-orange-500/10 text-orange-600 dark:text-orange-400 font-medium"
                            : "text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700/60"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <span className="truncate">{c.name}</span>
                          {c.phone && (
                            <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                              ({c.phone})
                            </span>
                          )}
                          {c.email && (
                            <span className="ml-2 text-xs text-gray-400 dark:text-gray-500">
                              {c.email}
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <Check
                            size={16}
                            className="text-orange-600 dark:text-orange-400 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 flex items-center justify-between gap-2">
                    <span>No se encontraron clientes.</span>
                    <button
                      type="button"
                      onClick={onOpenClientForm}
                      className={LINK_CLASS}
                    >
                      + Crear cliente
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Servicios y Metros (multi-ítem) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className={LABEL_CLASS}>Servicios y metros</span>
              <button
                type="button"
                onClick={addItem}
                className="text-xs font-medium text-orange-600 dark:text-orange-400 hover:underline inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus size={13} /> Agregar servicio
              </button>
            </div>

            <AnimatePresence initial={false} mode="popLayout">
              {computedItems.map((item, index) => (
                <motion.div
                  key={item.rowId}
                  layout="position"
                  initial={{ opacity: 0, y: -8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.985 }}
                  transition={ITEM_TRANSITION}
                  className="grid grid-cols-12 gap-2.5 items-end rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/35 p-2.5"
                >
                  <div
                    className={items.length > 1 ? "col-span-7" : "col-span-8"}
                  >
                    <label className={`${LABEL_CLASS} mb-1.5`}>
                      Servicio {items.length > 1 ? `#${index + 1}` : ""}
                    </label>
                    <select
                      required
                      value={item.serviceId}
                      onChange={(e) =>
                        updateItem(item.rowId, {
                          serviceId: e.target.value,
                          manualPrice: null,
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="">Seleccionar servicio...</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.roll_width_cm} cm)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-4">
                    <label className={`${LABEL_CLASS} mb-1.5`}>Metros</label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        enterKeyHint="done"
                        required
                        value={item.metersInput}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/[^0-9.,]/g, "");
                          const parsed = Number(raw.replace(",", "."));
                          const isValid =
                            raw !== "" && !Number.isNaN(parsed) && parsed > 0;

                          updateItem(item.rowId, (prev) => ({
                            ...prev,
                            metersInput: raw,
                            meters: isValid ? parsed : prev.meters,
                            manualPrice: isValid ? null : prev.manualPrice,
                          }));
                        }}
                        onBlur={() => {
                          const parsed = Number(
                            item.metersInput.replace(",", "."),
                          );
                          const finalMeters =
                            item.metersInput.trim() === "" ||
                            Number.isNaN(parsed) ||
                            parsed < 0.1
                              ? 0.1
                              : parsed;

                          updateItem(item.rowId, {
                            meters: finalMeters,
                            metersInput: String(finalMeters),
                            manualPrice: null,
                          });
                        }}
                        className={`${INPUT_CLASS} pr-9`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                        mts
                      </span>
                    </div>
                  </div>

                  {items.length > 1 && (
                    <div className="col-span-1 flex justify-end pb-1">
                      <button
                        type="button"
                        onClick={() => removeItem(item.rowId)}
                        aria-label={`Quitar servicio ${index + 1}`}
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}

                  {item.serviceId && (
                    <div className="col-span-12 flex items-center justify-between pt-1 text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                      <span>
                        Unitario: ${item.unitPrice.toLocaleString("es-AR")} / m
                      </span>
                      <span className="font-medium text-gray-700 dark:text-gray-200">
                        Subtotal: ${item.subtotal.toLocaleString("es-AR")}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Botón discreto para agregar / quitar seña */}
          <div className="flex items-center justify-between">
            <span className={LABEL_CLASS}>Anticipo / Seña</span>

            <button
              type="button"
              onClick={handleToggleDeposit}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 text-gray-700 dark:text-gray-200 hover:border-orange-500/50 hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
            >
              {showDepositCard ? (
                <>
                  <X size={13} />
                  <span>Quitar seña</span>
                </>
              ) : (
                <>
                  <Plus size={13} />
                  <span>Agregar seña</span>
                </>
              )}
            </button>
          </div>

          {/* Card unificada: oculta hasta que el usuario decida agregar seña */}
          <AnimatePresence initial={false}>
            {showDepositCard && (
              <motion.div
                key="deposit-payment-card"
                initial={{ opacity: 0, height: 0, y: -4 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -4 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/40 divide-y divide-gray-200/80 dark:divide-gray-700/70">
                  {/* Fila 1: Seña */}
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className={LABEL_CLASS}>Monto de seña</span>

                    <div className="relative w-32">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                        $
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={afterDiscount}
                        value={deposit || ""}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          setDeposit(
                            Number.isNaN(val)
                              ? 0
                              : Math.min(val, afterDiscount),
                          );
                        }}
                        placeholder="0"
                        className="w-full pl-6 pr-2.5 py-1 text-right bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-semibold text-gray-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  {/* Fila 2: Método de Pago */}
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <label className={LABEL_CLASS}>Método de Pago</label>

                    <div className="inline-flex rounded-lg bg-gray-200/80 dark:bg-gray-700 p-0.5 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod(null)}
                        className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                          paymentMethod === null
                            ? "bg-white dark:bg-gray-900 text-orange-600 dark:text-orange-400 font-semibold shadow-2xs"
                            : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                        }`}
                      >
                        Pendiente
                      </button>

                      {PAYMENT_METHOD_OPTIONS.map((option) => {
                        const active = paymentMethod === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setPaymentMethod(option.value)}
                            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                              active
                                ? "bg-white dark:bg-gray-900 text-orange-600 dark:text-orange-400 font-semibold shadow-2xs"
                                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Subtotal, Descuento y Total */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/40 px-4 py-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className={LABEL_CLASS}>
                  {manualPrice !== null ? "Monto manual" : "Subtotal"}
                </span>
                {manualPrice !== null && (
                  <button
                    type="button"
                    onClick={() => setManualPrice(null)}
                    title="Volver al cálculo automático"
                    className="text-[11px] font-medium text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <RotateCcw size={11} /> Auto
                  </button>
                )}
              </div>

              <div className="relative w-32">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={basePrice}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setManualPrice(Number.isNaN(val) ? 0 : Math.max(0, val));
                  }}
                  className="w-full pl-6 pr-2.5 py-1 text-right bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setShowDiscount((prev) => {
                    if (prev) setDiscountValue(0);
                    return !prev;
                  })
                }
                className="text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Tag size={13} className="text-orange-500" />
                <span>
                  {showDiscount ? "Quitar descuento" : "Aplicar descuento"}
                </span>
              </button>

              {showDiscount && (
                <div className="flex items-center gap-1.5">
                  <div className="inline-flex rounded-lg bg-gray-200/80 dark:bg-gray-700 p-0.5 text-[11px] font-semibold">
                    {(["percent", "amount"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setDiscountType(mode)}
                        className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                          discountType === mode
                            ? "bg-white dark:bg-gray-900 text-orange-600 dark:text-orange-400 shadow-2xs"
                            : "text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        {mode === "percent" ? "%" : "$"}
                      </button>
                    ))}
                  </div>

                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max={discountType === "percent" ? 100 : basePrice}
                    value={discountValue || ""}
                    onChange={(e) =>
                      setDiscountValue(Math.max(0, Number(e.target.value)))
                    }
                    placeholder={discountType === "percent" ? "0%" : "$0"}
                    className="w-20 px-2.5 py-1 text-right bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-gray-200/80 dark:border-gray-700/70 flex items-baseline justify-between">
              <div className="space-y-0.5">
                <span className={`block ${LABEL_CLASS}`}>
                  {safeDeposit > 0 ? "Saldo a cobrar" : "Total a cobrar"}
                </span>
                {(discountAmount > 0 || safeDeposit > 0) && (
                  <span className="block text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="line-through text-gray-400 mr-1.5">
                      ${basePrice.toLocaleString("es-AR")}
                    </span>
                    {discountAmount > 0 && (
                      <span className="mr-1.5">
                        -${discountAmount.toLocaleString("es-AR")} dto.
                      </span>
                    )}
                    {safeDeposit > 0 && (
                      <span>-${safeDeposit.toLocaleString("es-AR")} seña</span>
                    )}
                  </span>
                )}
              </div>

              <span className="text-lg font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                ${finalPrice.toLocaleString("es-AR")}
              </span>
            </div>
          </div>

          {/* Estado */}
          <div>
            <label className={`${LABEL_CLASS} mb-1.5`}>Estado</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              className={INPUT_CLASS}
            >
              {ORDER_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Notas */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={LABEL_CLASS}>Notas</label>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                Opcional
              </span>
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Instrucciones especiales para la impresión..."
              className={`${INPUT_CLASS} resize-none`}
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="py-4 mx-4 mt-4 border-t border-gray-100 dark:border-gray-800/80 shrink-0">
          <ActionButton
            type="submit"
            disabled={loading}
            className="w-full justify-center"
          >
            {loading ? "Guardando pedido..." : "Registrar Pedido"}
          </ActionButton>
        </div>
      </form>
    </>
  );
}
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import type { Client, Order } from "../types/orders";
import { OrderForm } from "./OrderForm";
import { ClientForm } from "./ClientForm";
import { Modal } from "../../../components/Modal";

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (orderData: Partial<Order>) => Promise<void>;
  onCreateClient: (client: {
    name: string;
    phone: string;
    email: string;
  }) => Promise<any>;
  onSearchClient?: (query: string) => Promise<Client[]>;
  clients: Client[];
  services: any[];
}

export function OrderModal({
  isOpen,
  onClose,
  onSubmit,
  onCreateClient,
  onSearchClient,
  clients,
  services,
}: OrderModalProps) {
  const [activeView, setActiveView] = useState<"order" | "client">("order");
  const [selectedClientId, setSelectedClientId] = useState("");

  useEffect(() => {
    if (isOpen) {
      setActiveView("order");
    }
  }, [isOpen]);

  const handleOrderSubmit = async (orderData: Partial<Order>) => {
    await onSubmit(orderData);
    setSelectedClientId("");
    onClose();
  };

  const handleClientCreated = (created: Client) => {
    if (created?.id) {
      setSelectedClientId(created.id);
    }
    setActiveView("order");
  };

  const isOrder = activeView === "order";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
    >
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeView}
            initial={{ opacity: 0, x: isOrder ? -14 : 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isOrder ? 14 : -14 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex flex-col flex-1 min-h-0"
          >
            {isOrder ? (
              <OrderForm
                clients={clients}
                services={services}
                initialClientId={selectedClientId}
                onSubmit={handleOrderSubmit}
                onOpenClientForm={() => setActiveView("client")}
                onSearchClients={onSearchClient}
              />
            ) : (
              <ClientForm
                onSave={onCreateClient}
                onSuccess={handleClientCreated}
                onBack={() => setActiveView("order")}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Modal>
  );
}

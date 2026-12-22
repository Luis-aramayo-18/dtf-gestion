import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase/supabaseClient";
import type { Session } from "@supabase/supabase-js";

import { Routes, Route, Navigate } from "react-router-dom";

import { AuthPage } from "./features/auth/AuthPage";
import { ServicesPage } from "./features/services/ServicesPage";
import { OrdersPage } from "./features/orders/OrdersPage";
import { CashPage } from "./features/cash/CashPage";
import { LoadingScreen } from "./features/loading/LoadingScreen";
import { Sidebar } from "./components/Sidebar";
import { DashboardPage } from "./features/dashboard/DashboardPage";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <LoadingScreen message="Verificando sesión..." />;
  }

  if (!session) {
    return <AuthPage />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      <Sidebar />

      <main className="flex-1 p-4 md:p-8 md:ml-20 overflow-y-auto">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pedidos" element={<OrdersPage />} />
          <Route path="/servicios" element={<ServicesPage />} />
          <Route path="/caja" element={<CashPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

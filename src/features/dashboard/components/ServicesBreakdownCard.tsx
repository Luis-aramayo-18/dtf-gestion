import { Printer } from "lucide-react";
import type { ServiceMetric } from "../types/dashboard";

interface ServicesBreakdownCardProps {
  services: ServiceMetric[];
  loading?: boolean;
}

function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function ServicesBreakdownCard({
  services,
  loading = false,
}: ServicesBreakdownCardProps) {
  const totalMeters = services.reduce((acc, s) => acc + (s.meters_total || 0), 0);

  return (
    <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Rendimiento por servicio
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Metros y órdenes por tipo de impresión
          </p>
        </div>
        <span className="p-2 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
          <Printer size={16} />
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-12 rounded-xl bg-gray-100 dark:bg-gray-800/70 animate-pulse"
            />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Sin producción registrada en este período.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((service) => {
            const pct =
              totalMeters > 0
                ? Math.round((service.meters_total / totalMeters) * 100)
                : 0;

            return (
              <div key={service.service_id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-gray-900 dark:text-white truncate">
                      {service.service_name}
                    </span>
                    {service.roll_width_cm && (
                      <span className="ml-1.5 text-[11px] text-gray-400">
                        {service.roll_width_cm} cm
                      </span>
                    )}
                  </div>
                  <div className="shrink-0 tabular-nums text-right">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {service.meters_total.toLocaleString("es-AR", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      m
                    </span>
                    <span className="ml-2 text-gray-400">
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-orange-500 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                  <span>{service.orders_count} órdenes</span>
                  <span>{formatCurrency(service.revenue_total)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export function formatArgentineWhatsAppPhone(
  rawPhone?: string | null,
): string | null {
  if (!rawPhone) return null;

  // Dejar solo dígitos
  let digits = rawPhone.replace(/\D/g, "");
  if (!digits) return null;

  // Quitar 0 inicial de característica (ej: 0381 -> 381)
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  // Si ya empieza con 54, asegurarse de que tenga 9 para móviles si tiene 10 dígitos locales
  if (digits.startsWith("54")) {
    const rest = digits.slice(2);
    if (!rest.startsWith("9") && rest.length === 10) {
      return `549${rest}`;
    }
    return digits;
  }

  // Si es número local de 10 dígitos (ej: 3815123456), anteponer 549
  if (digits.length === 10) {
    return `549${digits}`;
  }

  return digits;
}

export function buildOrderReadyWhatsAppUrl(params: {
  phone?: string | null;
  clientName?: string | null;
  serviceName?: string | null;
  meters?: number;
  total: number;
}): string | null {
  const cleanPhone = formatArgentineWhatsAppPhone(params.phone);
  if (!cleanPhone) return null;

  const clientName = params.clientName?.trim() || "Cliente";
  const formattedTotal = `$${Number(params.total).toLocaleString("es-AR")}`;
  const detail = params.serviceName
    ? ` (${params.serviceName}${params.meters ? ` - ${params.meters} m` : ""})`
    : "";

  const message = `Hola ${clientName}, tu impresión ya está lista para ser retirada de calle Av Salta 785 (atras de la garita), tocar timbre
Horario 9:30 a 20:00 hs
Sábado 10:00 a 17:00 hs

Te paso tu saldo: $${formattedTotal}
Alias: dtf.pablo
Titular: Barrionuevo Micaela`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

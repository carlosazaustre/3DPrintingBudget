/**
 * Utilidades para formatear valores de manera consistente en toda la aplicación
 */

/**
 * Formatea un número como moneda
 * @param amount - Cantidad a formatear
 * @param currency - Código de moneda (EUR, USD, etc.)
 * @param locale - Locale para el formato (por defecto es-ES)
 * @returns Cantidad formateada como moneda
 */
export function formatCurrency(
  amount: number,
  currency: string = 'EUR',
  locale: string = 'es-ES'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Formatea un peso en gramos
 * @param grams - Peso en gramos
 * @param showUnit - Si mostrar la unidad
 * @returns Peso formateado
 */
export function formatWeight(grams: number, showUnit: boolean = true): string {
  const formatted = grams.toLocaleString('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });

  return showUnit ? `${formatted} g` : formatted;
}

/**
 * Formatea un peso en gramos a kilogramos si es mayor a 1000g
 * @param grams - Peso en gramos
 * @returns Peso formateado con la unidad apropiada
 */
export function formatWeightAuto(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    return `${kg.toFixed(2)} kg`;
  }
  return formatWeight(grams);
}

/**
 * Formatea tiempo en minutos a formato legible
 * @param minutes - Tiempo en minutos
 * @returns Tiempo formateado (ej: "2h 30min", "45min")
 */
export function formatTime(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)}min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}min`;
}

/**
 * Formatea tiempo en minutos a horas decimales
 * @param minutes - Tiempo en minutos
 * @returns Horas con 2 decimales
 */
export function formatTimeAsHours(minutes: number): string {
  const hours = minutes / 60;
  return `${hours.toFixed(2)}h`;
}

/**
 * Formatea una fecha ISO a formato local
 * @param isoDate - Fecha en formato ISO string
 * @param locale - Locale para el formato
 * @returns Fecha formateada
 */
export function formatDate(isoDate: string, locale: string = 'es-ES'): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

/**
 * Formatea una fecha ISO a formato largo
 * @param isoDate - Fecha en formato ISO string
 * @param locale - Locale para el formato
 * @returns Fecha formateada en formato largo
 */
export function formatDateLong(isoDate: string, locale: string = 'es-ES'): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Formatea una fecha ISO a formato con hora
 * @param isoDate - Fecha en formato ISO string
 * @param locale - Locale para el formato
 * @returns Fecha y hora formateadas
 */
export function formatDateTime(isoDate: string, locale: string = 'es-ES'): string {
  const date = new Date(isoDate);
  return date.toLocaleString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Formatea un porcentaje
 * @param value - Valor a formatear
 * @param decimals - Número de decimales
 * @returns Porcentaje formateado
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Formatea un número con separadores de miles
 * @param value - Valor a formatear
 * @param decimals - Número de decimales
 * @returns Número formateado
 */
export function formatNumber(value: number, decimals: number = 2): string {
  return value.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

/**
 * Formatea el consumo eléctrico en kWh
 * @param minutes - Tiempo en minutos
 * @param watts - Potencia en Watts
 * @returns Consumo formateado en kWh
 */
export function formatElectricityConsumption(minutes: number, watts: number): string {
  const hours = minutes / 60;
  const kwh = (watts / 1000) * hours;
  return `${kwh.toFixed(3)} kWh`;
}

/**
 * Formatea el ROI (Return on Investment)
 * @param roi - ROI en porcentaje
 * @returns ROI formateado con indicador de positivo/negativo
 */
export function formatROI(roi: number): string {
  const sign = roi >= 0 ? '+' : '';
  return `${sign}${roi.toFixed(2)}%`;
}

/**
 * Trunca un texto a una longitud máxima
 * @param text - Texto a truncar
 * @param maxLength - Longitud máxima
 * @returns Texto truncado con "..." si es necesario
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
}

/**
 * Formatea el nombre del tipo de filamento
 * @param type - Tipo de filamento
 * @returns Tipo formateado
 */
export function formatFilamentType(type: string): string {
  return type.toUpperCase();
}

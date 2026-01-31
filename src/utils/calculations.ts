import type { Filament, Print, Sale, Statistics } from '../types';

/**
 * Calcula el coste por gramo de un filamento
 * @param cost - Coste total del rollo
 * @param weight - Peso original del rollo en gramos
 * @returns Coste por gramo
 */
export function calculateCostPerGram(cost: number, weight: number): number {
  if (weight <= 0) return 0;
  return cost / weight;
}

/**
 * Calcula el coste del filamento usado en una impresión
 * @param weightUsed - Peso de filamento usado en gramos
 * @param costPerGram - Coste por gramo del filamento
 * @returns Coste del filamento usado
 */
export function calculateFilamentCost(weightUsed: number, costPerGram: number): number {
  return weightUsed * costPerGram;
}

/**
 * Calcula el coste eléctrico de una impresión
 * @param printTime - Tiempo de impresión en minutos
 * @param printerPower - Potencia de la impresora en Watts
 * @param electricityRate - Tarifa eléctrica en €/kWh
 * @returns Coste eléctrico
 */
export function calculateElectricityCost(
  printTime: number,
  printerPower: number,
  electricityRate: number
): number {
  // Convertir Watts a kW
  const powerInKw = printerPower / 1000;

  // Convertir minutos a horas
  const timeInHours = printTime / 60;

  // Calcular consumo en kWh
  const consumptionKwh = powerInKw * timeInHours;

  // Calcular coste
  return consumptionKwh * electricityRate;
}

/**
 * Calcula el coste total de una impresión
 * @param filamentCost - Coste del filamento
 * @param electricityCost - Coste eléctrico
 * @returns Coste total
 */
export function calculateTotalPrintCost(
  filamentCost: number,
  electricityCost: number
): number {
  return filamentCost + electricityCost;
}

/**
 * Calcula el precio sugerido con un margen de beneficio
 * @param totalCost - Coste total de producción
 * @param marginPercentage - Margen deseado en porcentaje (ej: 30 = 30%)
 * @returns Precio sugerido de venta
 */
export function calculateSuggestedPrice(
  totalCost: number,
  marginPercentage: number
): number {
  return totalCost * (1 + marginPercentage / 100);
}

/**
 * Calcula el coste de envío basado en el peso
 * @param weight - Peso del objeto en gramos
 * @param shippingRates - Tarifas de envío disponibles
 * @returns Objeto con el método de envío y su coste
 */
export function calculateShippingCost(
  weight: number,
  shippingRates: Array<{ name: string; maxWeight: number; cost: number }>
): { method: string; cost: number } | null {
  // Ordenar tarifas por peso máximo (ascendente)
  const sortedRates = [...shippingRates].sort((a, b) => a.maxWeight - b.maxWeight);

  // Encontrar la primera tarifa que cubra el peso
  const applicableRate = sortedRates.find(rate => weight <= rate.maxWeight);

  if (!applicableRate) {
    return null; // No hay tarifa disponible para ese peso
  }

  return {
    method: applicableRate.name,
    cost: applicableRate.cost
  };
}

/**
 * Calcula los ingresos totales de una venta
 * @param salePrice - Precio de venta
 * @param shippingCost - Coste de envío
 * @returns Ingresos totales
 */
export function calculateTotalRevenue(salePrice: number, shippingCost: number): number {
  return salePrice + shippingCost;
}

/**
 * Calcula el beneficio de una venta
 * @param salePrice - Precio de venta
 * @param totalCost - Coste total de producción
 * @param shippingCost - Coste de envío
 * @returns Beneficio neto
 */
export function calculateProfit(
  salePrice: number,
  totalCost: number,
  shippingCost: number
): number {
  return salePrice - totalCost - shippingCost;
}

/**
 * Calcula el margen de beneficio en porcentaje
 * @param profit - Beneficio neto
 * @param totalCost - Coste total
 * @returns Margen en porcentaje
 */
export function calculateProfitMargin(profit: number, totalCost: number): number {
  if (totalCost <= 0) return 0;
  return (profit / totalCost) * 100;
}

/**
 * Calcula el ROI (Return on Investment)
 * @param totalRevenue - Ingresos totales
 * @param totalCosts - Costes totales
 * @returns ROI en porcentaje
 */
export function calculateROI(totalRevenue: number, totalCosts: number): number {
  if (totalCosts <= 0) return 0;
  return ((totalRevenue - totalCosts) / totalCosts) * 100;
}

/**
 * Calcula estadísticas generales de la aplicación
 * @param filaments - Lista de filamentos
 * @param prints - Lista de impresiones
 * @param sales - Lista de ventas
 * @returns Objeto con todas las estadísticas
 */
export function calculateStatistics(
  filaments: Filament[],
  prints: Print[],
  sales: Sale[]
): Statistics {
  // Total invertido en filamentos
  const totalFilamentCost = filaments.reduce((sum, f) => sum + f.cost, 0);

  // Total de costes de impresión
  const totalPrintCost = prints.reduce((sum, p) => sum + p.totalCost, 0);

  // Total de ingresos
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalRevenue, 0);

  // Total de beneficios
  const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);

  // Beneficio promedio por venta
  const averageProfit = sales.length > 0 ? totalProfit / sales.length : 0;

  // ROI general
  const totalCosts = totalFilamentCost + totalPrintCost;
  const roi = calculateROI(totalRevenue, totalCosts);

  return {
    totalFilamentCost,
    totalPrintCost,
    totalRevenue,
    totalProfit,
    totalPrints: prints.length,
    totalSales: sales.length,
    averageProfit,
    roi
  };
}

/**
 * Calcula el peso restante de filamento después de actualizar con una impresión
 * @param currentWeight - Peso actual del filamento
 * @param weightUsed - Peso usado en la impresión
 * @returns Peso restante
 */
export function calculateRemainingFilament(
  currentWeight: number,
  weightUsed: number
): number {
  return Math.max(0, currentWeight - weightUsed);
}

/**
 * Valida si hay suficiente filamento para una impresión
 * @param currentWeight - Peso actual del filamento
 * @param weightNeeded - Peso necesario para la impresión
 * @returns true si hay suficiente, false si no
 */
export function hasEnoughFilament(
  currentWeight: number,
  weightNeeded: number
): boolean {
  return currentWeight >= weightNeeded;
}

/**
 * Calcula el precio de equilibrio (break-even)
 * @param productionCost - Coste total de producción
 * @param shippingCost - Coste de envío (opcional)
 * @returns Precio mínimo de venta para no perder dinero
 */
export function calculateBreakEven(
  productionCost: number,
  shippingCost: number = 0
): number {
  return productionCost + shippingCost;
}

export interface PriceScenario {
  price: number;
  profit: number;
  profitMargin: number;
  roi: number;
  isBreakEven: boolean;
  isLoss: boolean;
}

/**
 * Genera diferentes escenarios de precio para análisis comparativo
 * @param baseCost - Coste total de producción + envío
 * @param productionCost - Coste de producción (para calcular margen correcto)
 * @param count - Número de escenarios a generar
 * @returns Array de escenarios con diferentes precios
 */
export function generatePriceScenarios(
  baseCost: number,
  productionCost: number,
  count: number = 5
): PriceScenario[] {
  if (baseCost <= 0) return [];

  const scenarios: PriceScenario[] = [];

  // Generar escenarios con diferentes márgenes
  const margins = [0, 25, 50, 100, 150, 200]; // 0%, 25%, 50%, 100%, 150%, 200%

  for (let i = 0; i < Math.min(count, margins.length); i++) {
    const margin = margins[i];
    const price = productionCost * (1 + margin / 100);
    const profit = price - baseCost;
    const profitMargin = price > 0 ? (profit / price) * 100 : 0;
    const roi = baseCost > 0 ? (profit / baseCost) * 100 : 0;

    scenarios.push({
      price,
      profit,
      profitMargin,
      roi,
      isBreakEven: Math.abs(profit) < 0.01,
      isLoss: profit < 0
    });
  }

  return scenarios;
}

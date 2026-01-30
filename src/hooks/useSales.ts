import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { Sale, SaleFormData } from '../types';
import { STORAGE_KEYS } from '../utils/constants';
import { calculateTotalRevenue, calculateProfit } from '../utils/calculations';

/**
 * Hook personalizado para gestionar ventas
 * @returns Objeto con sales y funciones para gestionarlas
 */
export function useSales() {
  const [sales, setSales] = useLocalStorage<Sale[]>(STORAGE_KEYS.SALES, []);

  /**
   * Añade una nueva venta calculando automáticamente ingresos y beneficios
   */
  const addSale = useCallback((
    data: SaleFormData,
    printCost: number
  ) => {
    const totalRevenue = calculateTotalRevenue(data.salePrice, data.shippingCost);
    const profit = calculateProfit(data.salePrice, printCost, data.shippingCost);

    const newSale: Sale = {
      id: crypto.randomUUID(),
      ...data,
      totalRevenue,
      profit,
      saleDate: new Date().toISOString()
    };

    setSales((prev) => [newSale, ...prev]); // Añadir al principio
    return newSale;
  }, [setSales]);

  /**
   * Actualiza una venta existente
   */
  const updateSale = useCallback((
    id: string,
    data: Partial<SaleFormData>,
    printCost?: number
  ) => {
    setSales((prev) =>
      prev.map((sale) => {
        if (sale.id === id) {
          const updated = { ...sale, ...data };

          // Recalcular si cambió el precio o el coste de envío
          if (
            (data.salePrice !== undefined || data.shippingCost !== undefined) &&
            printCost !== undefined
          ) {
            updated.totalRevenue = calculateTotalRevenue(
              updated.salePrice,
              updated.shippingCost
            );
            updated.profit = calculateProfit(
              updated.salePrice,
              printCost,
              updated.shippingCost
            );
          }

          return updated;
        }
        return sale;
      })
    );
  }, [setSales]);

  /**
   * Elimina una venta
   */
  const deleteSale = useCallback((id: string) => {
    setSales((prev) => prev.filter((sale) => sale.id !== id));
  }, [setSales]);

  /**
   * Obtiene una venta por ID
   */
  const getSaleById = useCallback((id: string): Sale | undefined => {
    return sales.find((sale) => sale.id === id);
  }, [sales]);

  /**
   * Obtiene ventas por impresión
   */
  const getSalesByPrint = useCallback((printId: string): Sale[] => {
    return sales.filter((sale) => sale.printId === printId);
  }, [sales]);

  /**
   * Obtiene ventas recientes (últimos N días)
   */
  const getRecentSales = useCallback((days: number = 30): Sale[] => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return sales.filter(
      (sale) => new Date(sale.saleDate) >= cutoffDate
    );
  }, [sales]);

  /**
   * Calcula los ingresos totales de todas las ventas
   */
  const getTotalRevenue = useCallback((): number => {
    return sales.reduce((sum, sale) => sum + sale.totalRevenue, 0);
  }, [sales]);

  /**
   * Calcula el beneficio total de todas las ventas
   */
  const getTotalProfit = useCallback((): number => {
    return sales.reduce((sum, sale) => sum + sale.profit, 0);
  }, [sales]);

  /**
   * Calcula el coste total de envíos
   */
  const getTotalShippingCost = useCallback((): number => {
    return sales.reduce((sum, sale) => sum + sale.shippingCost, 0);
  }, [sales]);

  /**
   * Obtiene estadísticas de ventas
   */
  const getSalesStats = useCallback(() => {
    const totalSales = sales.length;
    const totalRevenue = getTotalRevenue();
    const totalProfit = getTotalProfit();
    const totalShippingCost = getTotalShippingCost();
    const averageRevenue = totalSales > 0 ? totalRevenue / totalSales : 0;
    const averageProfit = totalSales > 0 ? totalProfit / totalSales : 0;

    // Calcular margen promedio
    const totalSalePrice = sales.reduce((sum, s) => sum + s.salePrice, 0);
    const averageMargin = totalSalePrice > 0
      ? (totalProfit / totalSalePrice) * 100
      : 0;

    // Ventas con beneficio positivo vs negativo
    const profitableSales = sales.filter(s => s.profit > 0).length;
    const unprofitableSales = sales.filter(s => s.profit <= 0).length;

    return {
      totalSales,
      totalRevenue,
      totalProfit,
      totalShippingCost,
      averageRevenue,
      averageProfit,
      averageMargin,
      profitableSales,
      unprofitableSales
    };
  }, [sales, getTotalRevenue, getTotalProfit, getTotalShippingCost]);

  /**
   * Busca ventas por cliente o notas
   */
  const searchSales = useCallback((query: string): Sale[] => {
    const lowerQuery = query.toLowerCase();
    return sales.filter((sale) =>
      sale.customer?.toLowerCase().includes(lowerQuery) ||
      sale.notes?.toLowerCase().includes(lowerQuery)
    );
  }, [sales]);

  /**
   * Obtiene el método de envío más usado
   */
  const getMostUsedShippingMethod = useCallback((): string => {
    if (sales.length === 0) return '-';

    const methodCounts = sales.reduce((acc, sale) => {
      acc[sale.shippingMethod] = (acc[sale.shippingMethod] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostUsed = Object.entries(methodCounts).sort(
      ([, a], [, b]) => b - a
    )[0];

    return mostUsed ? mostUsed[0] : '-';
  }, [sales]);

  return {
    sales,
    addSale,
    updateSale,
    deleteSale,
    getSaleById,
    getSalesByPrint,
    getRecentSales,
    getTotalRevenue,
    getTotalProfit,
    getTotalShippingCost,
    getSalesStats,
    searchSales,
    getMostUsedShippingMethod
  };
}

import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { Print, PrintFormData, Settings } from '../types';
import { STORAGE_KEYS } from '../utils/constants';
import {
  calculateFilamentCost,
  calculateElectricityCost,
  calculateTotalPrintCost
} from '../utils/calculations';

/**
 * Hook personalizado para gestionar impresiones
 * @returns Objeto con prints y funciones para gestionarlos
 */
export function usePrints() {
  const [prints, setPrints] = useLocalStorage<Print[]>(STORAGE_KEYS.PRINTS, []);

  /**
   * Añade una nueva impresión calculando automáticamente los costes
   */
  const addPrint = useCallback((
    data: PrintFormData,
    costPerGram: number,
    settings: Settings
  ) => {
    // Calcular costes
    const filamentCost = calculateFilamentCost(data.weightUsed, costPerGram);
    const electricityCost = calculateElectricityCost(
      data.printTime,
      settings.printerPower,
      settings.electricityRate
    );
    const totalCost = calculateTotalPrintCost(filamentCost, electricityCost);

    const newPrint: Print = {
      id: crypto.randomUUID(),
      ...data,
      filamentCost,
      electricityCost,
      totalCost,
      date: new Date().toISOString()
    };

    setPrints((prev) => [newPrint, ...prev]); // Añadir al principio
    return newPrint;
  }, [setPrints]);

  /**
   * Actualiza una impresión existente
   */
  const updatePrint = useCallback((
    id: string,
    data: Partial<PrintFormData>,
    costPerGram?: number,
    settings?: Settings
  ) => {
    setPrints((prev) =>
      prev.map((print) => {
        if (print.id === id) {
          const updated = { ...print, ...data };

          // Recalcular costes si cambió el peso usado o el tiempo
          if (
            (data.weightUsed !== undefined || data.printTime !== undefined) &&
            costPerGram !== undefined &&
            settings !== undefined
          ) {
            updated.filamentCost = calculateFilamentCost(
              updated.weightUsed,
              costPerGram
            );
            updated.electricityCost = calculateElectricityCost(
              updated.printTime,
              settings.printerPower,
              settings.electricityRate
            );
            updated.totalCost = calculateTotalPrintCost(
              updated.filamentCost,
              updated.electricityCost
            );
          }

          return updated;
        }
        return print;
      })
    );
  }, [setPrints]);

  /**
   * Elimina una impresión
   */
  const deletePrint = useCallback((id: string) => {
    setPrints((prev) => prev.filter((print) => print.id !== id));
  }, [setPrints]);

  /**
   * Obtiene una impresión por ID
   */
  const getPrintById = useCallback((id: string): Print | undefined => {
    return prints.find((print) => print.id === id);
  }, [prints]);

  /**
   * Obtiene impresiones por filamento
   */
  const getPrintsByFilament = useCallback((filamentId: string): Print[] => {
    return prints.filter((print) => print.filamentId === filamentId);
  }, [prints]);

  /**
   * Obtiene impresiones recientes (últimos N días)
   */
  const getRecentPrints = useCallback((days: number = 30): Print[] => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return prints.filter(
      (print) => new Date(print.date) >= cutoffDate
    );
  }, [prints]);

  /**
   * Calcula el coste total de todas las impresiones
   */
  const getTotalPrintCost = useCallback((): number => {
    return prints.reduce((sum, print) => sum + print.totalCost, 0);
  }, [prints]);

  /**
   * Calcula el peso total de filamento usado
   */
  const getTotalFilamentUsed = useCallback((): number => {
    return prints.reduce((sum, print) => sum + print.weightUsed, 0);
  }, [prints]);

  /**
   * Calcula el tiempo total de impresión (en minutos)
   */
  const getTotalPrintTime = useCallback((): number => {
    return prints.reduce((sum, print) => sum + print.printTime, 0);
  }, [prints]);

  /**
   * Obtiene estadísticas de impresiones
   */
  const getPrintStats = useCallback(() => {
    const totalPrints = prints.length;
    const totalCost = getTotalPrintCost();
    const totalFilamentUsed = getTotalFilamentUsed();
    const totalTime = getTotalPrintTime();
    const averageCost = totalPrints > 0 ? totalCost / totalPrints : 0;
    const averageTime = totalPrints > 0 ? totalTime / totalPrints : 0;

    // Coste promedio de filamento vs electricidad
    const totalFilamentCost = prints.reduce(
      (sum, p) => sum + p.filamentCost,
      0
    );
    const totalElectricityCost = prints.reduce(
      (sum, p) => sum + p.electricityCost,
      0
    );

    return {
      totalPrints,
      totalCost,
      totalFilamentUsed,
      totalTime,
      averageCost,
      averageTime,
      totalFilamentCost,
      totalElectricityCost
    };
  }, [prints, getTotalPrintCost, getTotalFilamentUsed, getTotalPrintTime]);

  /**
   * Busca impresiones por nombre
   */
  const searchPrints = useCallback((query: string): Print[] => {
    const lowerQuery = query.toLowerCase();
    return prints.filter((print) =>
      print.name.toLowerCase().includes(lowerQuery) ||
      print.notes?.toLowerCase().includes(lowerQuery)
    );
  }, [prints]);

  return {
    prints,
    addPrint,
    updatePrint,
    deletePrint,
    getPrintById,
    getPrintsByFilament,
    getRecentPrints,
    getTotalPrintCost,
    getTotalFilamentUsed,
    getTotalPrintTime,
    getPrintStats,
    searchPrints
  };
}

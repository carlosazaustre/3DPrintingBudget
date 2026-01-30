import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { Filament, FilamentFormData } from '../types';
import { STORAGE_KEYS } from '../utils/constants';
import { calculateCostPerGram } from '../utils/calculations';

/**
 * Hook personalizado para gestionar filamentos
 * @returns Objeto con filaments y funciones para gestionarlos
 */
export function useFilaments() {
  const [filaments, setFilaments] = useLocalStorage<Filament[]>(STORAGE_KEYS.FILAMENTS, []);

  /**
   * Añade un nuevo filamento
   */
  const addFilament = useCallback((data: FilamentFormData) => {
    const newFilament: Filament = {
      id: crypto.randomUUID(),
      ...data,
      costPerGram: calculateCostPerGram(data.cost, data.originalWeight)
    };

    setFilaments((prev) => [...prev, newFilament]);
    return newFilament;
  }, [setFilaments]);

  /**
   * Actualiza un filamento existente
   */
  const updateFilament = useCallback((id: string, data: Partial<FilamentFormData>) => {
    setFilaments((prev) =>
      prev.map((filament) => {
        if (filament.id === id) {
          const updated = { ...filament, ...data };

          // Recalcular costPerGram si cambió el coste o el peso original
          if (data.cost !== undefined || data.originalWeight !== undefined) {
            updated.costPerGram = calculateCostPerGram(
              updated.cost,
              updated.originalWeight
            );
          }

          return updated;
        }
        return filament;
      })
    );
  }, [setFilaments]);

  /**
   * Elimina un filamento
   */
  const deleteFilament = useCallback((id: string) => {
    setFilaments((prev) => prev.filter((filament) => filament.id !== id));
  }, [setFilaments]);

  /**
   * Obtiene un filamento por ID
   */
  const getFilamentById = useCallback((id: string): Filament | undefined => {
    return filaments.find((filament) => filament.id === id);
  }, [filaments]);

  /**
   * Actualiza el peso actual de un filamento
   */
  const updateFilamentWeight = useCallback((id: string, newWeight: number) => {
    setFilaments((prev) =>
      prev.map((filament) =>
        filament.id === id
          ? { ...filament, currentWeight: Math.max(0, newWeight) }
          : filament
      )
    );
  }, [setFilaments]);

  /**
   * Reduce el peso de un filamento (usado al registrar una impresión)
   */
  const reduceFilamentWeight = useCallback((id: string, weightUsed: number) => {
    setFilaments((prev) =>
      prev.map((filament) => {
        if (filament.id === id) {
          const newWeight = Math.max(0, filament.currentWeight - weightUsed);
          return { ...filament, currentWeight: newWeight };
        }
        return filament;
      })
    );
  }, [setFilaments]);

  /**
   * Obtiene filamentos con stock disponible
   */
  const getAvailableFilaments = useCallback((): Filament[] => {
    return filaments.filter((filament) => filament.currentWeight > 0);
  }, [filaments]);

  /**
   * Obtiene filamentos con stock bajo (menos del 20% del original)
   */
  const getLowStockFilaments = useCallback((): Filament[] => {
    return filaments.filter(
      (filament) => filament.currentWeight < filament.originalWeight * 0.2
    );
  }, [filaments]);

  /**
   * Calcula el valor total del inventario
   */
  const getTotalInventoryValue = useCallback((): number => {
    return filaments.reduce((total, filament) => {
      return total + (filament.currentWeight * filament.costPerGram);
    }, 0);
  }, [filaments]);

  /**
   * Obtiene estadísticas de filamentos
   */
  const getFilamentStats = useCallback(() => {
    const totalFilaments = filaments.length;
    const availableFilaments = getAvailableFilaments().length;
    const lowStockFilaments = getLowStockFilaments().length;
    const totalWeightRemaining = filaments.reduce(
      (sum, f) => sum + f.currentWeight,
      0
    );
    const totalInvested = filaments.reduce((sum, f) => sum + f.cost, 0);
    const currentValue = getTotalInventoryValue();

    return {
      totalFilaments,
      availableFilaments,
      lowStockFilaments,
      totalWeightRemaining,
      totalInvested,
      currentValue
    };
  }, [filaments, getAvailableFilaments, getLowStockFilaments, getTotalInventoryValue]);

  return {
    filaments,
    addFilament,
    updateFilament,
    deleteFilament,
    getFilamentById,
    updateFilamentWeight,
    reduceFilamentWeight,
    getAvailableFilaments,
    getLowStockFilaments,
    getTotalInventoryValue,
    getFilamentStats
  };
}

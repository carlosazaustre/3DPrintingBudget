// Tipos principales de la aplicación

export interface Filament {
  id: string;
  brand: string;
  type: FilamentType;
  color: string;
  originalWeight: number; // gramos
  currentWeight: number; // gramos
  cost: number; // precio del rollo en €
  costPerGram: number; // calculado automáticamente
  purchaseDate: string; // ISO date string
}

export interface Print {
  id: string;
  name: string;
  filamentId: string;
  weightUsed: number; // gramos de filamento usado
  finalWeight: number; // peso del objeto terminado en gramos
  printTime: number; // minutos
  filamentCost: number; // calculado
  electricityCost: number; // calculado
  totalCost: number; // calculado
  date: string; // ISO date string
  notes?: string;
}

export interface Sale {
  id: string;
  printId: string;
  salePrice: number; // precio de venta en €
  shippingCost: number; // coste de envío en €
  shippingMethod: string;
  totalRevenue: number; // calculado
  profit: number; // calculado
  saleDate: string; // ISO date string
  customer?: string;
  notes?: string;
}

export interface Settings {
  electricityRate: number; // €/kWh
  printerPower: number; // Watts
  defaultMargin: number; // % margen deseado (ej: 30 = 30%)
  currency: string; // EUR, USD, etc.
  shippingRates: ShippingRate[];
}

export interface ShippingRate {
  id: string;
  name: string; // ej: "Correos - Carta", "Seur - Paquete"
  maxWeight: number; // gramos
  cost: number; // € coste fijo
}

// Tipos auxiliares
export type FilamentType =
  | 'PLA'
  | 'ABS'
  | 'PETG'
  | 'TPU'
  | 'ASA'
  | 'Nylon'
  | 'PC'
  | 'PVA'
  | 'HIPS'
  | 'Wood'
  | 'Metal'
  | 'Carbon'
  | 'Other';

export interface Statistics {
  totalFilamentCost: number;
  totalPrintCost: number;
  totalRevenue: number;
  totalProfit: number;
  totalPrints: number;
  totalSales: number;
  averageProfit: number;
  roi: number; // Return on Investment en %
}

// Tipos para formularios
export type FilamentFormData = Omit<Filament, 'id' | 'costPerGram'>;
export type PrintFormData = Omit<Print, 'id' | 'filamentCost' | 'electricityCost' | 'totalCost'>;
export type SaleFormData = Omit<Sale, 'id' | 'totalRevenue' | 'profit'>;

// Tipo para el estado de la aplicación
export interface AppState {
  filaments: Filament[];
  prints: Print[];
  sales: Sale[];
  settings: Settings;
}

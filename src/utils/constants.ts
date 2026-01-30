import type { Settings, FilamentType } from '../types';

/**
 * Constantes de la aplicación
 */

// Claves de localStorage
export const STORAGE_KEYS = {
  FILAMENTS: '3dprinting_filaments',
  PRINTS: '3dprinting_prints',
  SALES: '3dprinting_sales',
  SETTINGS: '3dprinting_settings'
} as const;

// Configuración por defecto
export const DEFAULT_SETTINGS: Settings = {
  electricityRate: 0.15, // €/kWh - Tarifa media en España
  printerPower: 200, // Watts - Consumo típico de impresora 3D
  defaultMargin: 30, // 30% de margen por defecto
  currency: 'EUR',
  shippingRates: [
    {
      id: 'carta',
      name: 'Correos - Carta',
      maxWeight: 50, // 50 gramos
      cost: 1.6
    },
    {
      id: 'carta-grande',
      name: 'Correos - Carta Grande',
      maxWeight: 100, // 100 gramos
      cost: 2.5
    },
    {
      id: 'paquete-s',
      name: 'Paquete Pequeño',
      maxWeight: 500, // 500 gramos
      cost: 5.0
    },
    {
      id: 'paquete-m',
      name: 'Paquete Mediano',
      maxWeight: 1000, // 1 kg
      cost: 7.5
    },
    {
      id: 'paquete-l',
      name: 'Paquete Grande',
      maxWeight: 2000, // 2 kg
      cost: 10.0
    }
  ]
};

// Tipos de filamento disponibles
export const FILAMENT_TYPES: FilamentType[] = [
  'PLA',
  'ABS',
  'PETG',
  'TPU',
  'ASA',
  'Nylon',
  'PC',
  'PVA',
  'HIPS',
  'Wood',
  'Metal',
  'Carbon',
  'Other'
];

// Pesos estándar de rollos de filamento (en gramos)
export const STANDARD_FILAMENT_WEIGHTS = [
  250,  // Mini rollo
  500,  // Medio rollo
  750,  // Rollo grande
  1000, // Rollo estándar (1kg)
  2000, // Rollo profesional (2kg)
  5000  // Rollo industrial (5kg)
];

// Colores comunes de filamento
export const COMMON_FILAMENT_COLORS = [
  'Blanco',
  'Negro',
  'Gris',
  'Rojo',
  'Azul',
  'Verde',
  'Amarillo',
  'Naranja',
  'Morado',
  'Rosa',
  'Marrón',
  'Transparente',
  'Dorado',
  'Plateado',
  'Multicolor'
];

// Marcas comunes de filamento
export const COMMON_FILAMENT_BRANDS = [
  'Prusament',
  'eSUN',
  'Creality',
  'Sunlu',
  'Polymaker',
  'MatterHackers',
  'Hatchbox',
  'Overture',
  'Amazon Basics',
  'Eryone',
  'Geeetech',
  'Elegoo',
  'Otra'
];

// Consumos típicos de impresoras 3D (Watts)
export const PRINTER_POWER_PRESETS = [
  { name: 'Ender 3 / Similar', power: 200 },
  { name: 'Prusa i3 MK3', power: 120 },
  { name: 'Creality CR-10', power: 260 },
  { name: 'Bambu Lab X1', power: 350 },
  { name: 'Ultimaker S5', power: 500 },
  { name: 'Personalizado', power: 0 }
];

// Rangos de margen de beneficio sugeridos
export const PROFIT_MARGIN_PRESETS = [
  { name: 'Bajo (15%)', value: 15 },
  { name: 'Medio (30%)', value: 30 },
  { name: 'Alto (50%)', value: 50 },
  { name: 'Premium (75%)', value: 75 },
  { name: 'Personalizado', value: 0 }
];

// Rutas de navegación
export const ROUTES = {
  DASHBOARD: '/',
  FILAMENTS: '/filaments',
  PRINTS: '/prints',
  SALES: '/sales',
  CALCULATOR: '/calculator',
  SETTINGS: '/settings'
} as const;

// Límites de validación
export const VALIDATION_LIMITS = {
  MIN_WEIGHT: 0.01, // gramos
  MAX_WEIGHT: 10000, // gramos (10kg)
  MIN_COST: 0.01, // €
  MAX_COST: 10000, // €
  MIN_TIME: 1, // minutos
  MAX_TIME: 10080, // minutos (1 semana)
  MIN_MARGIN: 0, // %
  MAX_MARGIN: 500, // %
  MIN_POWER: 1, // Watts
  MAX_POWER: 2000, // Watts
  MIN_ELECTRICITY_RATE: 0.01, // €/kWh
  MAX_ELECTRICITY_RATE: 1.0 // €/kWh
} as const;

// Mensajes de la aplicación
export const MESSAGES = {
  NO_FILAMENTS: 'No hay filamentos registrados. Añade tu primer rollo de filamento.',
  NO_PRINTS: 'No hay impresiones registradas. Registra tu primera impresión.',
  NO_SALES: 'No hay ventas registradas. Registra tu primera venta.',
  INSUFFICIENT_FILAMENT: 'No hay suficiente filamento disponible.',
  DELETE_CONFIRM: '¿Estás seguro de que quieres eliminar este elemento?',
  SAVE_SUCCESS: 'Guardado correctamente',
  SAVE_ERROR: 'Error al guardar',
  DELETE_SUCCESS: 'Eliminado correctamente',
  DELETE_ERROR: 'Error al eliminar'
} as const;

// Formato de fecha por defecto
export const DATE_FORMAT = 'es-ES';

// Versión de la aplicación
export const APP_VERSION = '1.0.0';

// Nombre de la aplicación
export const APP_NAME = '3D Printing Budget';

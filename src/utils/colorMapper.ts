/**
 * Mapea nombres de colores en español a códigos hexadecimales CSS
 */

export const COLOR_MAP: Record<string, string> = {
  // Colores básicos
  'Blanco': '#FFFFFF',
  'Negro': '#000000',
  'Gris': '#808080',
  'Rojo': '#E53E3E',
  'Azul': '#3182CE',
  'Verde': '#38A169',
  'Amarillo': '#ECC94B',
  'Naranja': '#ED8936',
  'Morado': '#805AD5',
  'Rosa': '#ED64A6',
  'Marrón': '#8B4513',
  'Transparente': '#E2E8F0',
  'Dorado': '#D4AF37',
  'Plateado': '#C0C0C0',
  'Multicolor': 'linear-gradient(90deg, #E53E3E, #ECC94B, #38A169, #3182CE, #805AD5)',

  // Variantes
  'Rojo Oscuro': '#C53030',
  'Azul Oscuro': '#2C5282',
  'Verde Oscuro': '#276749',
  'Gris Oscuro': '#4A5568',
  'Gris Claro': '#CBD5E0',
  'Azul Claro': '#63B3ED',
  'Verde Claro': '#68D391',
  'Rosa Claro': '#FBB6CE',
  'Amarillo Claro': '#FAF089',
  'Naranja Claro': '#F6AD55',
  'Morado Claro': '#B794F4',

  // Colores específicos de filamentos
  'Rojo Ferrari': '#FF2800',
  'Azul Prusament': '#0066CC',
  'Verde Lima': '#84CC16',
  'Azul Cielo': '#7DD3FC',
  'Púrpura': '#9333EA',
  'Turquesa': '#14B8A6',
  'Coral': '#FB7185',
  'Lavanda': '#C4B5FD',
  'Menta': '#6EE7B7',
  'Beige': '#D4C4A8',
  'Cobre': '#B87333',
  'Bronce': '#CD7F32',

  // Metálicos
  'Oro': '#FFD700',
  'Plata': '#C0C0C0',
  'Cobre Metálico': '#B87333',
  'Bronce Metálico': '#CD7F32',

  // Neones/Fluorescentes
  'Verde Neón': '#39FF14',
  'Rosa Neón': '#FF10F0',
  'Amarillo Neón': '#DFFF00',
  'Naranja Neón': '#FF6600',

  // Otros
  'Cyan': '#06B6D4',
  'Magenta': '#EC4899',
  'Lima': '#84CC16',
  'Índigo': '#6366F1',
  'Teal': '#14B8A6',
  'Ámbar': '#F59E0B',
  'Esmeralda': '#10B981'
};

/**
 * Obtiene el código de color CSS a partir de un nombre de color
 * @param colorName - Nombre del color (puede estar en español o inglés)
 * @returns Código de color CSS (hex o gradiente)
 */
export function getColorCode(colorName: string): string {
  // Normalizar el nombre (primera letra mayúscula)
  const normalized = colorName.charAt(0).toUpperCase() + colorName.slice(1).toLowerCase();

  // Buscar en el mapa
  if (COLOR_MAP[normalized]) {
    return COLOR_MAP[normalized];
  }

  // Si no está en el mapa, intentar usarlo directamente (por si es un color CSS válido)
  // o devolver un color por defecto
  const lowerCase = colorName.toLowerCase();

  // Verificar si es un código hex válido
  if (/^#[0-9A-F]{6}$/i.test(colorName)) {
    return colorName;
  }

  // Lista de colores CSS válidos en inglés
  const validCSSColors = [
    'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown',
    'black', 'white', 'gray', 'grey', 'cyan', 'magenta', 'lime', 'indigo',
    'teal', 'amber', 'emerald', 'gold', 'silver', 'bronze', 'copper'
  ];

  if (validCSSColors.includes(lowerCase)) {
    return lowerCase;
  }

  // Color por defecto si no se encuentra
  return '#94A3B8'; // Gris medio
}

/**
 * Obtiene todos los nombres de colores disponibles
 * @returns Array con todos los nombres de colores
 */
export function getAvailableColors(): string[] {
  return Object.keys(COLOR_MAP).sort();
}

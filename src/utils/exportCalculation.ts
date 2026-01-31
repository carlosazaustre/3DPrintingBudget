import { formatCurrency, formatWeight } from './formatters';

export interface CalculationData {
  // Input data
  mode: 'basic' | 'detailed';
  costPerGram: number;
  weightUsed: number;
  printTimeHours: number;
  printTimeMinutes: number;
  customMargin: number;
  filamentName?: string;
  finalWeight?: number;
  simulatedSalePrice?: number;

  // Calculated costs
  filamentCost: number;
  electricityCost: number;
  totalProductionCost: number;
  suggestedPrice: number;
  breakEvenPrice: number;

  // Shipping (if applicable)
  shippingMethod?: string;
  shippingCost?: number;

  // Sale analysis (if applicable)
  netProfit?: number;
  profitMargin?: number;

  // Config
  electricityRate: number;
  printerPower: number;

  // Timestamp
  timestamp: string;
}

/**
 * Exporta los cálculos como archivo JSON
 */
export function exportAsJSON(data: CalculationData): void {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `calculo-impresion-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exporta los cálculos como archivo de texto formateado
 */
export function exportAsText(data: CalculationData): void {
  const lines: string[] = [];

  // Header
  lines.push('═══════════════════════════════════════════════');
  lines.push('       CÁLCULO DE IMPRESIÓN 3D');
  lines.push('═══════════════════════════════════════════════');
  lines.push('');
  lines.push(`Fecha: ${new Date(data.timestamp).toLocaleString('es-ES')}`);
  lines.push(`Modo: ${data.mode === 'basic' ? 'Básico' : 'Detallado'}`);
  lines.push('');

  // Input section
  lines.push('─── DATOS DE ENTRADA ───');
  lines.push('');
  if (data.filamentName) {
    lines.push(`Filamento: ${data.filamentName}`);
  }
  lines.push(`Coste por gramo: ${formatCurrency(data.costPerGram)}/g`);
  lines.push(`Peso usado: ${formatWeight(data.weightUsed)}`);
  lines.push(`Tiempo de impresión: ${data.printTimeHours}h ${data.printTimeMinutes}min`);
  if (data.finalWeight) {
    lines.push(`Peso final del objeto: ${formatWeight(data.finalWeight)}`);
  }
  lines.push(`Margen deseado: ${data.customMargin}%`);
  lines.push('');

  // Configuration
  lines.push('─── CONFIGURACIÓN ───');
  lines.push('');
  lines.push(`Tarifa eléctrica: ${formatCurrency(data.electricityRate)}/kWh`);
  lines.push(`Potencia impresora: ${data.printerPower}W`);
  lines.push('');

  // Costs
  lines.push('─── COSTES DE PRODUCCIÓN ───');
  lines.push('');
  lines.push(`Filamento:     ${formatCurrency(data.filamentCost)}`);
  lines.push(`Electricidad:  ${formatCurrency(data.electricityCost)}`);
  lines.push(`${'─'.repeat(30)}`);
  lines.push(`TOTAL:         ${formatCurrency(data.totalProductionCost)}`);
  lines.push('');

  // Pricing
  lines.push('─── PRECIOS ───');
  lines.push('');
  lines.push(`Precio sugerido (${data.customMargin}%): ${formatCurrency(data.suggestedPrice)}`);
  lines.push(`Punto de equilibrio: ${formatCurrency(data.breakEvenPrice)}`);
  lines.push('');

  // Shipping (if applicable)
  if (data.shippingMethod && data.shippingCost) {
    lines.push('─── ENVÍO ───');
    lines.push('');
    lines.push(`Método: ${data.shippingMethod}`);
    lines.push(`Coste: ${formatCurrency(data.shippingCost)}`);
    lines.push('');
  }

  // Sale analysis (if applicable)
  if (data.simulatedSalePrice && data.netProfit !== undefined && data.profitMargin !== undefined) {
    lines.push('─── ANÁLISIS DE VENTA ───');
    lines.push('');
    lines.push(`Precio de venta: ${formatCurrency(data.simulatedSalePrice)}`);
    lines.push(`Beneficio neto: ${formatCurrency(data.netProfit)}`);
    lines.push(`Margen de beneficio: ${data.profitMargin.toFixed(1)}%`);

    if (data.netProfit < 0) {
      lines.push('');
      lines.push('⚠️  ALERTA: Esta venta generaría PÉRDIDAS');
    } else {
      lines.push('');
      lines.push('✓ Venta rentable');
    }
    lines.push('');
  }

  // Footer
  lines.push('═══════════════════════════════════════════════');
  lines.push('Generado por 3D Printing Budget Calculator');
  lines.push('═══════════════════════════════════════════════');

  const textContent = lines.join('\n');
  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `calculo-impresion-${new Date().toISOString().split('T')[0]}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copia los cálculos al portapapeles
 */
export async function copyToClipboard(data: CalculationData): Promise<boolean> {
  const lines: string[] = [];

  lines.push('🧮 CÁLCULO DE IMPRESIÓN 3D');
  lines.push('');
  lines.push(`📅 ${new Date(data.timestamp).toLocaleString('es-ES')}`);
  lines.push('');
  lines.push('💰 COSTES:');
  lines.push(`• Filamento: ${formatCurrency(data.filamentCost)}`);
  lines.push(`• Electricidad: ${formatCurrency(data.electricityCost)}`);
  lines.push(`• TOTAL: ${formatCurrency(data.totalProductionCost)}`);
  lines.push('');
  lines.push(`💡 Precio sugerido: ${formatCurrency(data.suggestedPrice)} (margen ${data.customMargin}%)`);

  if (data.simulatedSalePrice && data.netProfit !== undefined) {
    lines.push('');
    lines.push(`💵 Venta simulada: ${formatCurrency(data.simulatedSalePrice)}`);
    lines.push(`💸 Beneficio: ${formatCurrency(data.netProfit)}`);
  }

  const textContent = lines.join('\n');

  try {
    await navigator.clipboard.writeText(textContent);
    return true;
  } catch (err) {
    console.error('Error copying to clipboard:', err);
    return false;
  }
}

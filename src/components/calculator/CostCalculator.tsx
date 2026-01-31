import { useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useFilaments } from '../../hooks/useFilaments';
import type { Settings } from '../../types';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../../utils/constants';
import {
  calculateFilamentCost,
  calculateElectricityCost,
  calculateTotalPrintCost,
  calculateSuggestedPrice,
  calculateBreakEven,
  calculateShippingCost,
  hasEnoughFilament
} from '../../utils/calculations';
import { formatCurrency, formatWeight } from '../../utils/formatters';
import PriceSimulator from './PriceSimulator';
import CostChart from './CostChart';
import {
  exportAsJSON,
  exportAsText,
  copyToClipboard,
  type CalculationData
} from '../../utils/exportCalculation';
import './CostCalculator.css';

type CalculatorMode = 'basic' | 'detailed';

interface CostCalculatorProps {
  onNavigateToPrints?: () => void;
}

export default function CostCalculator({ onNavigateToPrints }: CostCalculatorProps) {
  const [settings] = useLocalStorage<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  const { filaments } = useFilaments();

  // Calcular coste promedio por gramo del inventario
  const averageCostPerGram = filaments.length > 0
    ? filaments.reduce((sum, f) => sum + f.costPerGram, 0) / filaments.length
    : 0;

  // Mode state
  const [mode, setMode] = useState<CalculatorMode>('basic');

  // Input state - Modo Básico
  const [costPerGram, setCostPerGram] = useState<number>(averageCostPerGram);
  const [weightUsed, setWeightUsed] = useState<number>(0);
  const [printTimeHours, setPrintTimeHours] = useState<number>(0);
  const [printTimeMinutes, setPrintTimeMinutes] = useState<number>(0);
  const [customMargin, setCustomMargin] = useState<number>(settings.defaultMargin);

  // Input state - Modo Detallado
  const [selectedFilamentId, setSelectedFilamentId] = useState<string>('');
  const [finalWeight, setFinalWeight] = useState<number>(0);

  // Input state - Simulación de Venta
  const [showSaleSimulation, setShowSaleSimulation] = useState<boolean>(false);
  const [simulatedSalePrice, setSimulatedSalePrice] = useState<number>(0);

  // Obtener filamento seleccionado
  const selectedFilament = filaments.find(f => f.id === selectedFilamentId);

  // Determinar el coste por gramo según el modo
  const effectiveCostPerGram = mode === 'detailed' && selectedFilament
    ? selectedFilament.costPerGram
    : costPerGram;

  // Validación de stock (solo en modo detallado)
  const stockValidation = mode === 'detailed' && selectedFilament
    ? {
        hasEnough: hasEnoughFilament(selectedFilament.currentWeight, weightUsed),
        available: selectedFilament.currentWeight,
        needed: weightUsed
      }
    : null;

  // Calcular envío sugerido (solo en modo detallado)
  const suggestedShipping = mode === 'detailed' && finalWeight > 0
    ? calculateShippingCost(finalWeight, settings.shippingRates)
    : null;

  // Cálculos derivados
  const totalPrintMinutes = printTimeHours * 60 + printTimeMinutes;
  const filamentCost = calculateFilamentCost(weightUsed, effectiveCostPerGram);
  const electricityCost = calculateElectricityCost(
    totalPrintMinutes,
    settings.printerPower,
    settings.electricityRate
  );
  const totalProductionCost = calculateTotalPrintCost(filamentCost, electricityCost);
  const suggestedPrice = calculateSuggestedPrice(totalProductionCost, customMargin);
  const breakEvenPrice = calculateBreakEven(totalProductionCost);

  // Análisis de venta simulada
  const shippingCost = suggestedShipping?.cost || 0;
  const saleAnalysis = simulatedSalePrice > 0 ? {
    salePrice: simulatedSalePrice,
    totalCosts: totalProductionCost + shippingCost,
    netProfit: simulatedSalePrice - totalProductionCost - shippingCost,
    profitMargin: totalProductionCost > 0
      ? ((simulatedSalePrice - totalProductionCost - shippingCost) / simulatedSalePrice) * 100
      : 0,
    isLoss: simulatedSalePrice < (totalProductionCost + shippingCost),
    breakEvenWithShipping: totalProductionCost + shippingCost
  } : null;

  // Preparar datos para exportación
  const calculationData: CalculationData = {
    mode,
    costPerGram: effectiveCostPerGram,
    weightUsed,
    printTimeHours,
    printTimeMinutes,
    customMargin,
    filamentName: selectedFilament ? `${selectedFilament.brand} - ${selectedFilament.color}` : undefined,
    finalWeight: finalWeight > 0 ? finalWeight : undefined,
    simulatedSalePrice: simulatedSalePrice > 0 ? simulatedSalePrice : undefined,
    filamentCost,
    electricityCost,
    totalProductionCost,
    suggestedPrice,
    breakEvenPrice,
    shippingMethod: suggestedShipping?.method,
    shippingCost: suggestedShipping?.cost,
    netProfit: saleAnalysis?.netProfit,
    profitMargin: saleAnalysis?.profitMargin,
    electricityRate: settings.electricityRate,
    printerPower: settings.printerPower,
    timestamp: new Date().toISOString()
  };

  // Export handlers
  const handleExportJSON = () => {
    exportAsJSON(calculationData);
  };

  const handleExportText = () => {
    exportAsText(calculationData);
  };

  const handleCopyToClipboard = async () => {
    const success = await copyToClipboard(calculationData);
    if (success) {
      alert('✅ Cálculo copiado al portapapeles');
    } else {
      alert('❌ Error al copiar al portapapeles');
    }
  };

  // Save as Print
  const handleSaveAsPrint = () => {
    // Validar que hay datos suficientes
    if (!weightUsed || !totalPrintMinutes) {
      alert('⚠️ Debes introducir al menos el peso usado y el tiempo de impresión');
      return;
    }

    // Preparar datos para pre-llenar el formulario de impresión
    const printData = {
      name: '', // El usuario lo completará
      filamentId: selectedFilamentId || '',
      weightUsed,
      finalWeight: finalWeight || weightUsed, // Si no hay peso final, usar el peso usado
      printTime: totalPrintMinutes,
      notes: `Calculado el ${new Date().toLocaleDateString('es-ES')} - Margen aplicado: ${customMargin}%`
    };

    // Guardar en localStorage temporalmente
    localStorage.setItem('CALCULATOR_TO_PRINT_DATA', JSON.stringify(printData));

    // Navegar a prints
    if (onNavigateToPrints) {
      onNavigateToPrints();
    }
  };

  // Reset
  const handleReset = () => {
    setCostPerGram(averageCostPerGram || 0);
    setWeightUsed(0);
    setPrintTimeHours(0);
    setPrintTimeMinutes(0);
    setCustomMargin(settings.defaultMargin);
    setSelectedFilamentId('');
    setFinalWeight(0);
    setSimulatedSalePrice(0);
    setShowSaleSimulation(false);
  };

  // Usar coste promedio
  const handleUseAverageCost = () => {
    if (averageCostPerGram > 0) {
      setCostPerGram(averageCostPerGram);
    }
  };

  // Cambiar modo
  const handleModeChange = (newMode: CalculatorMode) => {
    setMode(newMode);
    // Limpiar campos específicos del otro modo
    if (newMode === 'basic') {
      setSelectedFilamentId('');
      setFinalWeight(0);
    } else {
      setCostPerGram(0);
    }
  };

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>🧮 Calculadora de Costes</h2>
          <p>Simula costes y precios antes de imprimir</p>
        </div>
        <button className="btn-secondary" onClick={handleReset}>
          🔄 Limpiar
        </button>
      </div>

      {/* Mode Selector */}
      <div className="mode-selector">
        <button
          className={`mode-btn ${mode === 'basic' ? 'active' : ''}`}
          onClick={() => handleModeChange('basic')}
        >
          📝 Modo Básico
        </button>
        <button
          className={`mode-btn ${mode === 'detailed' ? 'active' : ''}`}
          onClick={() => handleModeChange('detailed')}
        >
          🎨 Modo Detallado
        </button>
      </div>

      <div className="calculator-layout">
        {/* Panel de Inputs */}
        <div className="calculator-inputs">
          <h3>📋 Datos de la Impresión</h3>

          {/* Modo Básico: Input manual de coste */}
          {mode === 'basic' && (
            <div className="input-group">
              <label htmlFor="costPerGram" className="input-label">
                Coste por Gramo (€/g)
              </label>
              <input
                type="number"
                id="costPerGram"
                className="form-input"
                value={costPerGram === 0 ? '' : costPerGram}
                onChange={(e) => {
                  const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                  setCostPerGram(isNaN(value) ? 0 : value);
                }}
                step="0.001"
                min="0"
                placeholder="0.025"
              />
              {averageCostPerGram > 0 && (
                <button
                  type="button"
                  className="suggestion-btn"
                  onClick={handleUseAverageCost}
                  style={{ marginTop: '0.5rem' }}
                >
                  📊 Usar promedio de inventario: {formatCurrency(averageCostPerGram)}/g
                </button>
              )}
              <span className="input-help">
                {filaments.length > 0
                  ? `Promedio calculado de ${filaments.length} filamento(s) en stock`
                  : 'Ejemplo: PLA básico ~0.020€/g, Premium ~0.030€/g'}
              </span>
            </div>
          )}

          {/* Modo Detallado: Selector de filamentos */}
          {mode === 'detailed' && (
            <div className="input-group">
              <label htmlFor="filamentSelect" className="input-label">
                Filamento del Inventario
              </label>
              {filaments.length === 0 ? (
                <div className="warning-box" style={{ marginBottom: '0.5rem' }}>
                  ⚠️ No hay filamentos en el inventario. Añade filamentos primero.
                </div>
              ) : (
                <>
                  <select
                    id="filamentSelect"
                    className="form-select"
                    value={selectedFilamentId}
                    onChange={(e) => setSelectedFilamentId(e.target.value)}
                  >
                    <option value="">-- Seleccionar filamento --</option>
                    {filaments.map(f => (
                      <option key={f.id} value={f.id}>
                        {f.brand} - {f.color} ({formatCurrency(f.costPerGram)}/g) - Stock: {formatWeight(f.currentWeight)}
                      </option>
                    ))}
                  </select>
                  {selectedFilament && (
                    <div className="filament-info" style={{ marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '0.85rem', color: '#4a5568' }}>
                        Coste: {formatCurrency(selectedFilament.costPerGram)}/g |
                        Stock disponible: {formatWeight(selectedFilament.currentWeight)}
                      </div>
                    </div>
                  )}
                </>
              )}
              <span className="input-help">
                Selecciona un filamento de tu inventario
              </span>
            </div>
          )}

          {/* Validación de stock */}
          {stockValidation && !stockValidation.hasEnough && (
            <div className="warning-box" style={{ marginBottom: '1rem' }}>
              <strong>⚠️ Stock Insuficiente:</strong> Necesitas {formatWeight(stockValidation.needed)}
              pero solo tienes {formatWeight(stockValidation.available)} disponibles.
            </div>
          )}
          {stockValidation && stockValidation.hasEnough && weightUsed > 0 && (
            <div className="success-box" style={{ marginBottom: '1rem' }}>
              <strong>✅ Stock Suficiente:</strong> Quedarán {formatWeight(stockValidation.available - stockValidation.needed)}
              después de esta impresión.
            </div>
          )}

          <div className="input-group">
            <label htmlFor="weightUsed" className="input-label">
              Peso Usado (g)
            </label>
            <input
              type="number"
              id="weightUsed"
              className="form-input"
              value={weightUsed === 0 ? '' : weightUsed}
              onChange={(e) => {
                const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                setWeightUsed(isNaN(value) ? 0 : value);
              }}
              step="any"
              min="0"
              placeholder="50"
            />
            <span className="input-help">Gramos de filamento consumidos en la impresión</span>
          </div>

          <div className="input-group">
            <label className="input-label">Tiempo de Impresión</label>
            <div className="time-inputs">
              <div className="time-input-wrapper">
                <input
                  type="number"
                  className="form-input"
                  value={printTimeHours === 0 ? '' : printTimeHours}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                    setPrintTimeHours(isNaN(value) ? 0 : value);
                  }}
                  min="0"
                  placeholder="0"
                />
                <span className="time-unit">horas</span>
              </div>
              <div className="time-input-wrapper">
                <input
                  type="number"
                  className="form-input"
                  value={printTimeMinutes === 0 ? '' : printTimeMinutes}
                  onChange={(e) => {
                    const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                    setPrintTimeMinutes(isNaN(value) ? 0 : value);
                  }}
                  min="0"
                  max="59"
                  placeholder="0"
                />
                <span className="time-unit">min</span>
              </div>
            </div>
            <span className="input-help">
              Duración total de la impresión
            </span>
          </div>

          {/* Peso Final (solo en modo detallado) */}
          {mode === 'detailed' && (
            <div className="input-group">
              <label htmlFor="finalWeight" className="input-label">
                Peso Final del Objeto (g)
              </label>
              <input
                type="number"
                id="finalWeight"
                className="form-input"
                value={finalWeight === 0 ? '' : finalWeight}
                onChange={(e) => {
                  const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                  setFinalWeight(isNaN(value) ? 0 : value);
                }}
                step="any"
                min="0"
                placeholder="45"
              />
              <span className="input-help">
                Peso final del objeto impreso (para calcular envío)
              </span>
            </div>
          )}

          <div className="input-group">
            <label htmlFor="customMargin" className="input-label">
              Margen de Beneficio Deseado (%)
            </label>
            <input
              type="number"
              id="customMargin"
              className="form-input"
              value={customMargin === 0 ? '' : customMargin}
              onChange={(e) => {
                const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                setCustomMargin(isNaN(value) ? 0 : value);
              }}
              step="1"
              min="0"
              max="500"
              placeholder="50"
            />
            <span className="input-help">
              Ajusta el margen para ver diferentes precios sugeridos
            </span>
          </div>

          {/* Simulación de Venta (Colapsable) */}
          {totalProductionCost > 0 && (
            <div className="sale-simulation">
              <button
                type="button"
                className="simulation-toggle"
                onClick={() => setShowSaleSimulation(!showSaleSimulation)}
              >
                <span>{showSaleSimulation ? '▼' : '▶'}</span>
                <span>💰 Simular Venta</span>
              </button>

              {showSaleSimulation && (
                <div className="simulation-content">
                  <div className="input-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="simulatedPrice" className="input-label">
                      Precio de Venta Propuesto (€)
                    </label>
                    <input
                      type="number"
                      id="simulatedPrice"
                      className="form-input"
                      value={simulatedSalePrice === 0 ? '' : simulatedSalePrice}
                      onChange={(e) => {
                        const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                        setSimulatedSalePrice(isNaN(value) ? 0 : value);
                      }}
                      step="0.01"
                      min="0"
                      placeholder={suggestedPrice.toFixed(2)}
                    />
                    <span className="input-help">
                      Introduce un precio para analizar la ganancia
                    </span>
                  </div>

                  {saleAnalysis && (
                    <div className="quick-analysis">
                      <div className="quick-analysis-item">
                        <span>Beneficio:</span>
                        <span style={{
                          color: saleAnalysis.netProfit > 0 ? '#48bb78' : '#f56565',
                          fontWeight: 600
                        }}>
                          {formatCurrency(saleAnalysis.netProfit)}
                        </span>
                      </div>
                      <div className="quick-analysis-item">
                        <span>Margen:</span>
                        <span style={{
                          color: saleAnalysis.profitMargin > 0 ? '#48bb78' : '#f56565',
                          fontWeight: 600
                        }}>
                          {saleAnalysis.profitMargin.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="config-info">
            <h4>⚙️ Configuración Actual</h4>
            <div className="config-item">
              <span>Tarifa eléctrica:</span>
              <span>{formatCurrency(settings.electricityRate)}/kWh</span>
            </div>
            <div className="config-item">
              <span>Potencia impresora:</span>
              <span>{settings.printerPower}W</span>
            </div>
            <div className="config-item">
              <span>Margen por defecto:</span>
              <span>{settings.defaultMargin}%</span>
            </div>
          </div>
        </div>

        {/* Panel de Resultados */}
        <div className="calculator-results">
          <h3>📊 Resultados</h3>

          {totalProductionCost > 0 ? (
            <>
              {/* Costes de Producción */}
              <div className="result-card production">
                <div className="result-header">
                  <span className="result-icon">💰</span>
                  <h4>Costes de Producción (sin margen)</h4>
                </div>
                <div className="result-breakdown">
                  <div className="breakdown-item">
                    <span>Filamento:</span>
                    <span className="breakdown-value">{formatCurrency(filamentCost)}</span>
                  </div>
                  <div className="breakdown-item">
                    <span>Electricidad:</span>
                    <span className="breakdown-value">{formatCurrency(electricityCost)}</span>
                  </div>
                  <div className="breakdown-divider" />
                  <div className="breakdown-item total">
                    <span>COSTE TOTAL:</span>
                    <span className="breakdown-value">{formatCurrency(totalProductionCost)}</span>
                  </div>
                </div>
                {weightUsed > 0 && (
                  <div className="result-info">
                    Coste por gramo producido: {formatCurrency(totalProductionCost / weightUsed)}/g
                  </div>
                )}
                <div className="result-info" style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#718096' }}>
                  ℹ️ Este es tu coste, no el precio de venta
                </div>
              </div>

              {/* Precio Sugerido */}
              <div className="result-card suggested">
                <div className="result-header">
                  <span className="result-icon">💡</span>
                  <h4>Precio de Venta Recomendado</h4>
                </div>
                <div className="result-value-large" style={{ color: '#48bb78' }}>
                  {formatCurrency(suggestedPrice)}
                </div>
                <div className="result-info" style={{ fontSize: '0.95rem', fontWeight: 600, color: '#48bb78' }}>
                  👆 Este es el precio que debes cobrar
                </div>
                <div className="result-info" style={{ marginTop: '0.5rem' }}>
                  Con margen del {customMargin}%
                </div>
                <div className="result-details">
                  <div className="detail-item">
                    <span>Tu beneficio neto:</span>
                    <span style={{ color: '#48bb78', fontWeight: 600, fontSize: '1.1rem' }}>
                      {formatCurrency(suggestedPrice - totalProductionCost)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Punto de Equilibrio */}
              <div className="result-card breakeven">
                <div className="result-header">
                  <span className="result-icon">⚖️</span>
                  <h4>Punto de Equilibrio</h4>
                </div>
                <div className="result-value-large">
                  {formatCurrency(breakEvenPrice)}
                </div>
                <div className="result-info">
                  Precio mínimo para no perder dinero
                </div>
                <div className="warning-notice">
                  ⚠️ Cualquier precio inferior resultará en pérdidas
                </div>
              </div>

              {/* Envío Sugerido (solo en modo detallado) */}
              {mode === 'detailed' && suggestedShipping && (
                <div className="result-card shipping">
                  <div className="result-header">
                    <span className="result-icon">📦</span>
                    <h4>Envío Sugerido</h4>
                  </div>
                  <div className="result-breakdown">
                    <div className="breakdown-item">
                      <span>Método:</span>
                      <span className="breakdown-value">{suggestedShipping.method}</span>
                    </div>
                    <div className="breakdown-item">
                      <span>Peso del objeto:</span>
                      <span className="breakdown-value">{formatWeight(finalWeight)}</span>
                    </div>
                    <div className="breakdown-divider" />
                    <div className="breakdown-item total">
                      <span>COSTE ENVÍO:</span>
                      <span className="breakdown-value">{formatCurrency(suggestedShipping.cost)}</span>
                    </div>
                  </div>
                  <div className="result-info" style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#718096' }}>
                    ℹ️ Precio total con envío: {formatCurrency(suggestedPrice + suggestedShipping.cost)}
                  </div>
                </div>
              )}

              {/* Mensaje si no hay envío en modo detallado */}
              {mode === 'detailed' && !suggestedShipping && finalWeight > 0 && (
                <div className="result-card">
                  <div className="result-header">
                    <span className="result-icon">📦</span>
                    <h4>Envío</h4>
                  </div>
                  <div className="warning-notice">
                    ⚠️ No hay tarifas de envío configuradas para {formatWeight(finalWeight)}.
                    Ve a <a href="/settings">Configuración</a> para añadir tarifas.
                  </div>
                </div>
              )}

              {/* Análisis de Venta Simulada */}
              {saleAnalysis && (
                <div className={`result-card sale-analysis ${saleAnalysis.isLoss ? 'loss' : 'profit'}`}>
                  <div className="result-header">
                    <span className="result-icon">💰</span>
                    <h4>Análisis de Venta</h4>
                  </div>

                  {/* Warning si es pérdida */}
                  {saleAnalysis.isLoss && (
                    <div className="loss-warning">
                      <strong>🚨 ¡ALERTA DE PÉRDIDA!</strong>
                      <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem' }}>
                        Vendiendo a {formatCurrency(saleAnalysis.salePrice)} perderás dinero.
                        Precio mínimo recomendado: {formatCurrency(saleAnalysis.breakEvenWithShipping)}
                      </p>
                    </div>
                  )}

                  <div className="result-breakdown">
                    <div className="breakdown-item">
                      <span>Precio de venta:</span>
                      <span className="breakdown-value">{formatCurrency(saleAnalysis.salePrice)}</span>
                    </div>
                    <div className="breakdown-item">
                      <span>Coste producción:</span>
                      <span className="breakdown-value">-{formatCurrency(totalProductionCost)}</span>
                    </div>
                    {shippingCost > 0 && (
                      <div className="breakdown-item">
                        <span>Coste envío:</span>
                        <span className="breakdown-value">-{formatCurrency(shippingCost)}</span>
                      </div>
                    )}
                    <div className="breakdown-divider" />
                    <div className="breakdown-item total">
                      <span>BENEFICIO NETO:</span>
                      <span
                        className="breakdown-value"
                        style={{
                          color: saleAnalysis.netProfit > 0 ? '#48bb78' : '#f56565'
                        }}
                      >
                        {formatCurrency(saleAnalysis.netProfit)}
                      </span>
                    </div>
                  </div>

                  <div className="result-details" style={{ marginTop: '1rem' }}>
                    <div className="detail-item">
                      <span>Margen de beneficio:</span>
                      <span style={{
                        color: saleAnalysis.profitMargin > 0 ? '#48bb78' : '#f56565',
                        fontWeight: 600,
                        fontSize: '1.1rem'
                      }}>
                        {saleAnalysis.profitMargin.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {!saleAnalysis.isLoss && saleAnalysis.netProfit > 0 && (
                    <div className="success-box" style={{ marginTop: '1rem' }}>
                      <strong>✅ Venta Rentable:</strong> Ganarás {formatCurrency(saleAnalysis.netProfit)} con esta venta.
                    </div>
                  )}
                </div>
              )}

              {/* Simulador de Precios */}
              <PriceSimulator
                productionCost={totalProductionCost}
                shippingCost={shippingCost}
                currentPrice={simulatedSalePrice > 0 ? simulatedSalePrice : undefined}
              />

              {/* Gráfico de Distribución de Costes */}
              <CostChart
                filamentCost={filamentCost}
                electricityCost={electricityCost}
                shippingCost={shippingCost}
                profit={saleAnalysis ? saleAnalysis.netProfit : undefined}
              />
            </>
          ) : (
            <div className="empty-calculator">
              <span className="empty-icon">🧮</span>
              <p>Introduce los datos de tu impresión para ver los cálculos</p>
            </div>
          )}
        </div>
      </div>

      {/* Save as Print Action */}
      {totalProductionCost > 0 && onNavigateToPrints && (
        <div className="save-print-action">
          <h3>💾 Guardar Impresión</h3>
          <p className="save-description">
            Registra esta impresión en tu historial y actualiza el inventario de filamentos
          </p>
          <button className="btn-save-print" onClick={handleSaveAsPrint}>
            🖨️ Guardar como Impresión
          </button>
          {mode === 'basic' && (
            <p className="save-help">
              💡 Tip: Cambia a <strong>Modo Detallado</strong> para seleccionar el filamento y validar el stock antes de guardar
            </p>
          )}
          {mode === 'detailed' && !selectedFilamentId && (
            <p className="save-warning">
              ⚠️ Selecciona un filamento para poder guardar la impresión
            </p>
          )}
        </div>
      )}

      {/* Export Actions */}
      {totalProductionCost > 0 && (
        <div className="export-actions">
          <h3>📤 Exportar Cálculo</h3>
          <p className="export-description">
            Guarda o comparte este cálculo en diferentes formatos
          </p>
          <div className="export-buttons">
            <button className="btn-export" onClick={handleCopyToClipboard}>
              📋 Copiar al Portapapeles
            </button>
            <button className="btn-export" onClick={handleExportText}>
              📄 Exportar como Texto
            </button>
            <button className="btn-export" onClick={handleExportJSON}>
              💾 Exportar como JSON
            </button>
          </div>
        </div>
      )}

      {/* Info Footer */}
      <div className="calculator-footer">
        <div className="info-box">
          <strong>💡 Consejo:</strong> Esta calculadora te ayuda a planificar antes de imprimir. Los cálculos se basan en tu configuración actual de electricidad y margen por defecto. Puedes ajustar estos valores en{' '}
          <a href="/settings" style={{ color: '#667eea', fontWeight: 600 }}>Configuración</a>.
        </div>
      </div>
    </div>
  );
}
